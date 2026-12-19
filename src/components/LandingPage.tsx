"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  ChefHat,
  LogOut,
  Refrigerator,
} from "lucide-react";
import SiteHeaderBar from "@/components/SiteHeaderBar";
import { useAuth } from "@/providers/AuthProvider";

const steps = [
  {
    title: "Crie sua conta",
    text: "Sua despensa fica salva e acompanha o que você realmente tem em casa.",
  },
  {
    title: "Cadastre o que tem",
    text: "Informe os ingredientes e quantidades aproximadas — 1 pacote, 1/2 xícara, o que fizer sentido.",
  },
  {
    title: "Faça a receita",
    text: "Veja o que dá para cozinhar agora, siga os passos e só dê baixa no que confirmar.",
  },
];

const features = [
  {
    href: "/despensa",
    icon: Refrigerator,
    title: "Despensa organizada",
    text: "Cadastre e ajuste os itens de casa com um toque e quantidades livres.",
  },
  {
    href: "/cozinhar",
    icon: ChefHat,
    title: "Fazer receita",
    text: "Descubra pratos prontos para fazer agora ou que faltam só um ingrediente.",
  },
  {
    href: "/receitas",
    icon: BookOpen,
    title: "Catálogo interativo",
    text: "Explore receitas por tags, acompanhe o preparo passo a passo e veja o status da despensa em cada item.",
  },
];

export default function LandingPage() {
  const { user, isLoading, sessionError, retrySession, logout } = useAuth();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const isLoggedIn = Boolean(user);

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="min-h-dvh">
      <SiteHeaderBar>
        <div className="flex items-center gap-2 sm:gap-3">
          {isLoading ? (
            <div className="h-9 w-28 animate-pulse rounded-full bg-[var(--surface-subtle)] sm:w-36" />
          ) : sessionError ? (
            <button
              type="button"
              onClick={() => void retrySession()}
              className="rounded-full bg-[var(--accent)] px-4 py-2 font-display text-sm font-bold text-[var(--ink)] transition hover:bg-[var(--highlight)]"
            >
              Tentar novamente
            </button>
          ) : isLoggedIn ? (
            <>
              <Link
                href="/despensa"
                className="rounded-full bg-[var(--accent)] px-4 py-2 font-display text-sm font-bold text-[var(--ink)] transition hover:bg-[var(--highlight)]"
              >
                <span className="sm:hidden">Despensa</span>
                <span className="hidden sm:inline">Abrir despensa</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 py-2 font-display text-sm font-semibold text-[var(--secondary)] hover:bg-[var(--secondary-soft)] disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" aria-hidden />
                Sair
              </button>
            </>
          ) : (
            <>
              <Link
                href="/entrar"
                className="min-h-10 rounded-full px-3.5 py-2 font-display text-sm font-bold text-[var(--secondary)] transition hover:bg-[var(--secondary-soft)]"
              >
                Entrar
              </Link>
              <Link
                href="/cadastro"
                className="min-h-10 rounded-full bg-[var(--accent)] px-4 py-2 font-display text-sm font-bold text-[var(--ink)] transition hover:bg-[var(--highlight)]"
              >
                Criar conta
              </Link>
            </>
          )}
        </div>
      </SiteHeaderBar>

      {/* Hero with official logo + tagline */}
      <section className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-4xl flex-col items-center justify-center px-4 py-12 text-center sm:px-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3.5 py-1.5 shadow-xs">
          <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden />
          <span className="font-display text-xs font-bold tracking-wide text-[var(--secondary)] uppercase">
            Receitas com o que você tem
          </span>
        </div>

        <div className="mt-8 w-full max-w-lg px-2">
          <Image
            src="/brand/wherecipe-logo-frase-cor.svg"
            alt="WheRecipe — o que eu faço com o que tenho aqui?"
            width={1051}
            height={329}
            className="mx-auto h-auto w-full max-w-[340px] sm:max-w-[460px]"
            priority
          />
        </div>

        <h1 className="mt-6 max-w-2xl font-display text-2xl font-bold leading-snug text-[var(--ink)] sm:text-4xl">
          Cozinhe com o que já está na sua despensa.
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
          Cadastre o que você tem em casa, descubra receitas compatíveis na hora
          e atualize os itens com calma — nada desaparece sem a sua confirmação.
        </p>

        <div className="mt-8 flex w-full max-w-sm flex-col items-stretch gap-3 sm:mt-10 sm:max-w-none sm:flex-row sm:items-center sm:justify-center">
          {isLoading ? (
            <div className="mx-auto h-12 w-full max-w-xs animate-pulse rounded-full bg-[var(--surface-subtle)]" />
          ) : sessionError ? (
            <div className="w-full space-y-3 text-center">
              <p className="text-sm text-red-700">{sessionError}</p>
              <button
                type="button"
                onClick={() => void retrySession()}
                className="inline-flex items-center justify-center rounded-full bg-[var(--accent)] px-7 py-3.5 font-display text-base font-bold text-[var(--ink)] transition hover:bg-[var(--highlight)]"
              >
                Tentar novamente
              </button>
            </div>
          ) : isLoggedIn ? (
            <>
              <Link
                href="/despensa"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-7 py-3.5 font-display text-base font-bold text-[var(--ink)] shadow-[0_12px_28px_rgba(249,115,22,0.25)] transition hover:bg-[var(--highlight)]"
              >
                Ir para a despensa
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                href="/cozinhar"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--secondary)] px-6 py-3.5 font-display text-base font-bold text-[var(--background)] transition hover:bg-[var(--secondary-strong)]"
              >
                <ChefHat className="h-4 w-4" aria-hidden />
                Fazer receita
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/cadastro"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-7 py-3.5 font-display text-base font-bold text-[var(--ink)] shadow-[0_12px_28px_rgba(249,115,22,0.25)] transition hover:bg-[var(--highlight)]"
              >
                Começar agora
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                href="/entrar"
                className="inline-flex items-center justify-center rounded-full bg-[var(--secondary)] px-6 py-3.5 font-display text-base font-bold text-[var(--background)] transition hover:bg-[var(--secondary-strong)]"
              >
                Já tenho conta
              </Link>
            </>
          )}
        </div>

        <a
          href="#como-funciona"
          className="mt-5 font-display text-sm font-bold text-[var(--accent-text)] underline-offset-4 hover:underline"
        >
          Como funciona ↓
        </a>
      </section>

      {/* Como funciona */}
      <section
        id="como-funciona"
        className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20"
      >
        <div className="max-w-2xl">
          <p className="font-display text-xs font-bold tracking-wider text-[var(--accent-text)] uppercase">
            Simples no dia a dia
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold text-[var(--ink)]">
            Como funciona
          </h2>
          <p className="mt-2 text-[var(--muted)]">
            Três passos diretos para responder “o que eu faço com o que tenho
            aqui?”.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <article
              key={step.title}
              className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[0_2px_10px_rgba(41,37,36,0.03)]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--highlight)] font-display text-sm font-bold text-[var(--ink)]">
                {index + 1}
              </span>
              <h3 className="mt-4 font-display text-xl font-bold text-[var(--ink)]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                {step.text}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Brand Indigo Band — brings the 16% Indigo balance from the Brand Guide */}
      <section className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6">
        <div className="rounded-3xl bg-[var(--secondary)] p-6 text-[var(--background)] shadow-[0_16px_40px_rgba(66,72,116,0.22)] sm:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <div className="flex items-center gap-3">
                <Image
                  src="/brand/wherecipe-simbolo-cor.svg"
                  alt=""
                  width={36}
                  height={48}
                  className="h-10 w-auto"
                />
                <span className="font-display text-sm font-bold text-[var(--highlight)]">
                  A tigela sorri.
                </span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[var(--background)] sm:text-3xl">
                Tudo o que você precisa na cozinha
              </h2>
              <p className="text-sm leading-relaxed text-[var(--background)]/80 sm:text-base">
                Despensa conectada às receitas, famílias de ingredientes (como
                qualquer queijo ou leite) e modo de preparo interativo.
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link
                  key={feature.href}
                  href={
                    isLoggedIn || sessionError
                      ? feature.href
                      : `/entrar?next=${encodeURIComponent(feature.href)}`
                  }
                  className="group rounded-2xl border border-white/15 bg-white/8 p-5 transition hover:border-[var(--highlight)]/60 hover:bg-white/14"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--ink)]">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-[var(--background)] group-hover:text-[var(--highlight)]">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--background)]/80">
                    {feature.text}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
