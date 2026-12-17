"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { Menu, X } from "lucide-react";
import { Button } from "./Button";
import { Badge } from "./Badge";

export function Header() {
  const { getTotalItems } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  // Sync cart count
  useEffect(() => {
    setCartCount(getTotalItems());
  }, [getTotalItems]);

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2" aria-label="DRS Storefront Home">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 22V12h6v10" />
              </svg>
            </div>
            <span className="text-xl font-bold text-slate-900 hidden sm:block">Designer Rental System</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            <Link href="/garments/tier/casual" className="text-slate-600 hover:text-purple-600 transition-colors font-medium">
              Casual
            </Link>
            <Link href="/garments/tier/occasion" className="text-slate-600 hover:text-purple-600 transition-colors font-medium">
              Occasion
            </Link>
            <Link href="/garments/tier/luxury" className="text-slate-600 hover:text-purple-600 transition-colors font-medium">
              Luxury
            </Link>
            <Link href="/thrift" className="text-slate-600 hover:text-purple-600 transition-colors font-medium">
              Thrift Sale
            </Link>
            <Link href="/designer-requests" className="text-slate-600 hover:text-purple-600 transition-colors font-medium">
              Designer Requests
            </Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-4">
            {/* Cart */}
            <Link href="/cart" className="relative p-2 rounded-lg hover:bg-slate-100 transition-colors" aria-label="Shopping cart">
              <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-purple-600 text-white text-xs font-medium w-5 h-5 rounded-full flex items-center justify-center">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            {/* Account */}
            <Link href="/account" className="p-2 rounded-lg hover:bg-slate-100 transition-colors" aria-label="Account">
              <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h18a7 7 0 00-7-7z" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Mobile Menu */}
        <div className={`lg:hidden ${mobileMenuOpen ? "block" : "hidden"}`}>
          <div className="py-4 space-y-2 border-t border-slate-200">
            <Link href="/garments/tier/casual" className="block px-4 py-2 text-slate-600 hover:text-purple-600 hover:bg-slate-50 rounded-lg transition-colors">Casual</Link>
            <Link href="/garments/tier/occasion" className="block px-4 py-2 text-slate-600 hover:text-purple-600 hover:bg-slate-50 rounded-lg transition-colors">Occasion</Link>
            <Link href="/garments/tier/luxury" className="block px-4 py-2 text-slate-600 hover:text-purple-600 hover:bg-slate-50 rounded-lg transition-colors">Luxury</Link>
            <Link href="/thrift" className="block px-4 py-2 text-slate-600 hover:text-purple-600 hover:bg-slate-50 rounded-lg transition-colors">Thrift Sale</Link>
            <Link href="/designer-requests" className="block px-4 py-2 text-slate-600 hover:text-purple-600 hover:bg-slate-50 rounded-lg transition-colors">Designer Requests</Link>
            <Link href="/cart" className="block px-4 py-2 text-slate-600 hover:text-purple-600 hover:bg-slate-50 rounded-lg transition-colors">Cart ({cartCount})</Link>
          </div>
        </div>
      </div>
    </header>
  );
}

import { useEffect } from "react";