"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, isLoading, sessionError, retrySession } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !user && !sessionError) {
      router.replace(`/entrar?next=${encodeURIComponent(pathname)}`);
    }
  }, [isLoading, user, sessionError, router, pathname]);

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center px-4">
        <div className="h-10 w-48 animate-pulse rounded-xl bg-[var(--accent-soft)]" />
      </div>
    );
  }

  if (sessionError) {
    return (
      <div className="flex min-h-dvh flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md space-y-4 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 text-center shadow-[0_12px_32px_rgba(41,37,36,0.06)]">
          <p className="font-display text-lg font-bold text-[var(--ink)]">
            Não foi possível confirmar sua sessão
          </p>
          <p className="text-sm leading-relaxed text-[var(--muted)]">
            {sessionError}
          </p>
          <button
            type="button"
            onClick={() => void retrySession()}
            className="inline-flex min-h-11 items-center rounded-full bg-[var(--accent)] px-6 py-2.5 font-display text-sm font-bold text-[var(--ink)] transition hover:bg-[var(--highlight)]"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-1 items-center justify-center px-4">
        <p className="text-sm text-[var(--muted)]">Redirecionando para entrar...</p>
      </div>
    );
  }

  return children;
}
