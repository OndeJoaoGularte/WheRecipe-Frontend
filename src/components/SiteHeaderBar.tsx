import type { ReactNode } from "react";
import BrandMark from "@/components/BrandMark";

type SiteHeaderBarProps = {
  children?: ReactNode;
  bordered?: boolean;
  className?: string;
};

export default function SiteHeaderBar({
  children,
  bordered = false,
  className = "",
}: SiteHeaderBarProps) {
  return (
    <header
      className={`sticky top-0 z-30 shrink-0 border-b transition-colors ${
        bordered
          ? "border-[var(--line)] bg-[var(--background)]/90 backdrop-blur-md"
          : "border-transparent bg-[var(--background)]/80 backdrop-blur-sm"
      } ${className}`}
    >
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <BrandMark href="/" size="sm" variant="horizontal" className="min-w-0 shrink-0" />
        <div className="flex min-w-0 items-center justify-end">{children}</div>
      </div>
    </header>
  );
}
