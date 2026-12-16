import AppNav from "@/components/AppNav";
import AuthGate from "@/components/AuthGate";

export default function AppSectionLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AuthGate>
      <div className="flex min-h-dvh flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[var(--secondary)] focus:px-4 focus:py-2 focus:font-display focus:text-sm focus:font-bold focus:text-[var(--background)] focus:shadow-lg"
        >
          Pular para o conteúdo
        </a>
        <AppNav />
        <main
          id="main-content"
          className="flex-1 pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-8"
        >
          {children}
        </main>
      </div>
    </AuthGate>
  );
}
