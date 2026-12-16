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
        <AppNav />
        <main className="flex-1 pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-8">
          {children}
        </main>
      </div>
    </AuthGate>
  );
}
