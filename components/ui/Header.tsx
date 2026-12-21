"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { useCart } from "@/context/CartContext";
import { Menu, X } from "lucide-react";

const navLinks = [
  { label: "Casual", href: "/garments/tier/casual", accent: "violet" },
  { label: "Occasion", href: "/garments/tier/occasion", accent: "violet" },
  { label: "Luxury", href: "/garments/tier/luxury", accent: "violet" },
  { label: "Thrift Sale", href: "/thrift", accent: "rose" },
  { label: "Designer Requests", href: "/designer-requests", accent: "violet" },
];

export function Header() {
  const { getTotalItems } = useCart();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [progress, setProgress] = useState(0);

  // Sync cart count
  useEffect(() => {
    setCartCount(getTotalItems());
  }, [getTotalItems]);

  // Reading / scroll progress indicator
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 border-b border-white/60 bg-white/70 backdrop-blur-xl shadow-[0_10px_35px_-18px_rgba(15,23,42,0.35)]">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link href="/" className="group flex items-center gap-2.5" aria-label="DRS Storefront Home">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 ring-1 ring-white/40 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-3">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 22V12h6v10" />
              </svg>
            </div>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-slate-900 via-indigo-900 to-violet-700 bg-clip-text text-transparent hidden sm:block">Designer Rental System</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 rounded-full border border-white/60 bg-white/50 px-2 py-1 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_16px_30px_-22px_rgba(15,23,42,0.45)]">
            {navLinks.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`px-4 py-2 rounded-full font-medium transition-all ${
                    active
                      ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_10px_20px_-10px_rgba(79,70,229,0.85)]"
                      : `text-slate-600 hover:bg-white/80 ${item.accent === "rose" ? "hover:text-rose-600" : "hover:text-violet-700"}`
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="lg:hidden p-2.5 rounded-xl border border-white/60 bg-white/60 hover:bg-white shadow-sm hover:shadow-md transition-all"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6 text-slate-600" /> : <Menu className="w-6 h-6 text-slate-600" />}
            </button>

            {/* Cart */}
            <Link href="/cart" className="relative p-2.5 rounded-xl border border-white/60 bg-white/60 hover:bg-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all" aria-label="Shopping cart">
              <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-gradient-to-br from-violet-600 to-indigo-600 text-white text-xs font-semibold w-5 h-5 rounded-full flex items-center justify-center shadow-lg shadow-indigo-500/40 ring-2 ring-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            {/* Account */}
            <Link href="/account" className="p-2.5 rounded-xl border border-white/60 bg-white/60 hover:bg-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all" aria-label="Account">
              <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h18a7 7 0 00-7-7z" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Mobile Menu */}
        <div className={`lg:hidden ${mobileMenuOpen ? "block" : "hidden"}`}>
          <div className="py-4 space-y-1 border-t border-white/60">
            {navLinks.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`block px-4 py-2.5 rounded-xl transition-colors ${
                    active
                      ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-medium"
                      : "text-slate-600 hover:text-violet-700 hover:bg-white/70"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link href="/cart" className="block px-4 py-2.5 text-slate-600 hover:text-violet-700 hover:bg-white/70 rounded-xl transition-colors">Cart ({cartCount})</Link>
          </div>
        </div>
      </div>

      {/* Scroll progress */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] overflow-hidden">
        <div
          className="h-full rounded-r-full bg-gradient-to-r from-violet-500 via-indigo-500 to-sky-400 shadow-[0_0_12px_rgba(99,102,241,0.8)] transition-[width] duration-150 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </header>
  );
}
