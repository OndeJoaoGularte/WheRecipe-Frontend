const PRODUCTION_API_URL = "https://wherecipe-backend.onrender.com/api/v1";
const DEVELOPMENT_API_URL = "http://localhost:3333/api/v1";

function resolveApiBaseUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (fromEnv) return fromEnv;

  // `next dev` — never point a local UI at the production API.
  if (process.env.NODE_ENV === "development") {
    return DEVELOPMENT_API_URL;
  }

  // Production builds keep the documented Render default when the env is unset.
  if (process.env.NODE_ENV === "production") {
    return PRODUCTION_API_URL;
  }

  throw new Error(
    "NEXT_PUBLIC_API_URL não está definido. Copie .env.example e defina a URL da API.",
  );
}

const API_BASE_URL = resolveApiBaseUrl();

const TOKEN_KEY = "wherecipe.token";

export function getApiBaseUrl() {
  return API_BASE_URL;
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setAccessToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (!token) {
    localStorage.removeItem(TOKEN_KEY);
    return;
  }
  localStorage.setItem(TOKEN_KEY, token);
}

type ApiErrorBody = {
  message?: string;
  errors?: Array<{ message?: string; field?: string }>;
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function extractMessage(body: ApiErrorBody | null, fallback: string) {
  if (!body) return fallback;
  if (body.errors?.[0]?.message) return body.errors[0].message;
  if (body.message) return body.message;
  return fallback;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  const hasBody = options.body !== undefined && options.body !== null;
  if (hasBody && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const token = getAccessToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  let body: (ApiErrorBody & T) | null = null;

  if (text) {
    try {
      body = JSON.parse(text) as ApiErrorBody & T;
    } catch {
      if (!response.ok) {
        throw new ApiError(
          "Não foi possível concluir a requisição.",
          response.status,
        );
      }
      throw new ApiError("Resposta inválida do servidor.", response.status);
    }
  }

  if (!response.ok) {
    if (response.status === 401 && token && !path.startsWith("/auth/")) {
      setAccessToken(null);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("wherecipe:unauthorized"));
      }
    }

    throw new ApiError(
      extractMessage(body, "Não foi possível concluir a requisição."),
      response.status,
    );
  }

  if (body === null) {
    throw new ApiError("Resposta inválida do servidor.", response.status);
  }

  return body as T;
}
