import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Header } from "@/components/ui/Header";
import { TiltEnhancer } from "@/components/ui/TiltEnhancer";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { BackToTop } from "@/components/ui/BackToTop";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Designer Rental System - Storefront",
  description: "Rent designer garments for any occasion",
  metadataBase: new URL("http://localhost:3000"),
  openGraph: {
    title: "DRS Storefront",
    description: "Rent designer garments for any occasion",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`}>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className="min-h-screen font-sans">
        <Providers>
          <TiltEnhancer />
          <ScrollReveal />
          <Header />
          <main className="min-h-[calc(100vh-80px)]">
            {children}
          </main>
          <Footer />
          <BackToTop />
        </Providers>
      </body>
    </html>
  );
}

function Footer() {
  return (
    <footer className="mt-auto border-t border-white/60 bg-white/60 backdrop-blur-xl">
      <div className="container mx-auto px-4 py-8 lg:py-12">
        <div className="grid lg:grid-cols-4 gap-8 mb-8">
          <div className="lg:col-span-2">
            <h3 className="text-xl font-bold text-slate-900 mb-4">Designer Rental System</h3>
            <p className="text-slate-600 max-w-md">
              Rent premium designer garments for any occasion. From casual wear to luxury evening gowns,
              find the perfect outfit for your next event.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900 mb-3">Browse</h4>
            <ul className="space-y-2 text-slate-600">
              <li><a href="/garments/tier/casual" className="hover:text-purple-600 transition-colors">Casual Wear</a></li>
              <li><a href="/garments/tier/occasion" className="hover:text-purple-600 transition-colors">Occasion Wear</a></li>
              <li><a href="/garments/tier/luxury" className="hover:text-purple-600 transition-colors">Luxury</a></li>
              <li><a href="/thrift" className="hover:text-purple-600 transition-colors">Thrift Sale</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900 mb-3">Services</h4>
            <ul className="space-y-2 text-slate-600">
              <li><a href="/designer-requests" className="hover:text-purple-600 transition-colors">Custom Designer Requests</a></li>
              <li><a href="/garments" className="hover:text-purple-600 transition-colors">All Garments</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-200 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-500">&copy; 2024 Designer Rental System. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="text-slate-400 hover:text-slate-600 transition-colors" aria-label="Twitter">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg>
            </a>
            <a href="#" className="text-slate-400 hover:text-slate-600 transition-colors" aria-label="Instagram">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
            </a>
            <a href="#" className="text-slate-400 hover:text-slate-600 transition-colors" aria-label="Facebook">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}