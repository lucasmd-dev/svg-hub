"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/lib/tokens";
import ThemeToggle from "@/components/ui/ThemeToggle";

const LINKS = [
  { href: "/", label: "Explorar" },
  { href: "/browse", label: "Categorias" },
  { href: "/library", label: "Bibliotecas" },
  { href: "/favorites", label: "Favoritos" },
];

export default function Navbar({ onSearchOpen }: { onSearchOpen?: () => void }) {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-[var(--line)] bg-[var(--surface-overlay)] px-6 backdrop-blur-md">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2.5">
        <div className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--brand-bright)] to-[var(--brand)]">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        </div>
        <span className="text-[15px] font-semibold tracking-tight text-[var(--content)]">SVG Hub</span>
      </Link>

      {/* Nav links */}
      <nav className="flex items-center gap-0.5">
        {LINKS.map(({ href, label }) => (
          <Link key={href} href={href}
            className={cx(
              "rounded-lg px-3 py-1.5 text-[13px] transition-all",
              pathname === href
                ? "text-[var(--content)]"
                : "text-[var(--content-muted)] hover:bg-[var(--surface-card)] hover:text-[var(--content-secondary)]"
            )}
          >{label}</Link>
        ))}
      </nav>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={onSearchOpen}
          className="hub-focus flex items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--surface-card)] px-3 py-1.5 text-[12px] text-[var(--content-muted)] transition-all hover:border-[var(--line-strong)] hover:text-[var(--content-secondary)]"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          Buscar
          <kbd className="ml-1 rounded border border-[var(--line)] px-1.5 py-0.5 font-mono text-[10px]">⌘K</kbd>
        </button>
        <ThemeToggle />
      </div>
    </header>
  );
}
