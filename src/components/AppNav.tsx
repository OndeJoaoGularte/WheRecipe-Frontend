"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, ChefHat, LogOut, Refrigerator } from "lucide-react";
import SiteHeaderBar from "@/components/SiteHeaderBar";
import { useAuth } from "@/providers/AuthProvider";

const links = [
  { href: "/despensa", label: "Despensa", shortLabel: "Despensa", icon: Refrigerator },
  { href: "/cozinhar", label: "Fazer receita", shortLabel: "Cozinhar", icon: ChefHat },
  { href: "/receitas", label: "Receitas", shortLabel: "Receitas", icon: BookOpen },
] as const;

function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return (parts[0]?.slice(0, 2) || "WR").toUpperCase();
}

export default function AppNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
      router.replace("/entrar");
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <>
      <SiteHeaderBar bordered>
        {/* Desktop navigation */}
        <div className="hidden items-center gap-4 md:flex">
          <nav
            className="flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--surface)] p-1 shadow-[0_1px_2px_rgba(41,37,36,0.04)]"
            aria-label="Principal"
          >
            {links.map((link) => {
              const isActive = isActivePath(pathname, link.href);
              const Icon = link.icon;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={
                    isActive
                      ? "inline-flex items-center gap-2 rounded-full bg-[var(--secondary)] px-3.5 py-1.5 font-display text-sm font-bold text-[var(--background)] shadow-xs transition"
                      : "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-display text-sm font-semibold text-[var(--muted)] transition hover:bg-[var(--secondary-soft)] hover:text-[var(--secondary)]"
                  }
                >
                  <Icon className="h-4 w-4" aria-hidden />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {user && (
            <div className="flex items-center gap-2.5 border-l border-[var(--line)] pl-4">
              <span
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--secondary-soft)] font-display text-xs font-bold text-[var(--secondary)]"
                aria-hidden
              >
                {getInitials(user.name)}
              </span>
              <span className="max-w-28 truncate text-xs font-medium text-[var(--ink)]">
                {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                title="Sair"
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 font-display text-xs font-semibold text-[var(--muted)] transition hover:bg-[var(--secondary-soft)] hover:text-[var(--secondary)] disabled:opacity-50"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden />
                Sair
              </button>
            </div>
          )}
        </div>

        {/* Mobile top bar action */}
        <div className="flex items-center gap-2 md:hidden">
          {user && (
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 py-2 font-display text-sm font-semibold text-[var(--secondary)] transition hover:bg-[var(--secondary-soft)] disabled:opacity-50"
            >
              <LogOut className="h-4 w-4" aria-hidden />
              Sair
            </button>
          )}
        </div>
      </SiteHeaderBar>

      {/* Mobile bottom tab bar */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--line)] bg-[var(--surface)]/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(41,37,36,0.06)] backdrop-blur-md md:hidden"
        aria-label="Principal"
      >
        <div className="mx-auto grid h-16 max-w-lg grid-cols-3">
          {links.map((link) => {
            const isActive = isActivePath(pathname, link.href);
            const Icon = link.icon;

            return (
              <Link
                key={link.href}
                href={link.href}
                className={
                  isActive
                    ? "flex flex-col items-center justify-center gap-1 font-display text-[11px] font-bold text-[var(--secondary)]"
                    : "flex flex-col items-center justify-center gap-1 font-display text-[11px] font-medium text-[var(--muted)]"
                }
              >
                <span
                  className={
                    isActive
                      ? "flex h-7 w-12 items-center justify-center rounded-full bg-[var(--highlight)] text-[var(--ink)] transition"
                      : "flex h-7 w-12 items-center justify-center rounded-full bg-transparent text-[var(--muted)] transition"
                  }
                >
                  <Icon className="h-4 w-4" aria-hidden />
                </span>
                {link.shortLabel}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
