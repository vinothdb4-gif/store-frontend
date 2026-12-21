import Link from "next/link";

const occasions = [
  { label: "Office", emoji: "💼", href: "/garments/tier/casual" },
  { label: "Wedding", emoji: "💍", href: "/garments/tier/occasion" },
  { label: "Gala night", emoji: "✨", href: "/garments/tier/luxury" },
  { label: "Vacation", emoji: "🌴", href: "/garments/tier/casual" },
  { label: "Thrift deals", emoji: "🏷️", href: "/thrift" },
];

const steps = [
  {
    title: "Pick your look",
    description:
      "Browse curated tiers, filter by occasion, and check real-time availability before you commit.",
    tip: "Live availability",
    icon: "M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z",
  },
  {
    title: "Book in minutes",
    description:
      "Reserve your dates, choose your delivery speed, and get instant confirmation with transparent pricing.",
    tip: "Instant confirmation",
    icon: "M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    title: "Wear, return, repeat",
    description:
      "We deliver to your doorstep. Wear it, send it back, and we handle the 3-day dry-cleaning buffer.",
    tip: "Doorstep delivery",
    icon: "M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="hero-3d text-white py-20 lg:py-32" data-parallax>
        <div className="hero-spotlight" />
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
        <div className="hero-orb hero-orb-3" />
        <div className="scene-3d" aria-hidden="true">
          <span className="float-3d shape-ring" />
          <span className="float-3d shape-cube" />
          <span className="float-3d shape-sphere" />
          <span className="float-3d shape-pill" />
        </div>
        <div className="container relative z-10 mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="hero-badge inline-flex items-center gap-2 bg-white/10 backdrop-blur-md rounded-full px-6 py-2 mb-6">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 22V12h6v10" />
              </svg>
              <span className="text-sm font-medium">Designer Rental System</span>
            </div>
            <h1 className="hero-title text-5xl lg:text-7xl font-bold mb-6 leading-tight tracking-tight">
              Rent Designer Garments<br />for Every Occasion
            </h1>
            <p className="text-xl lg:text-2xl text-white/80 max-w-3xl mx-auto mb-10 leading-relaxed">
              From casual wear to luxury evening gowns. Browse curated collections,
              book with live availability, and enjoy doorstep delivery.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/garments/tier/casual" className="btn-3d w-full sm:w-auto px-8 py-4 text-lg font-semibold bg-white text-violet-700 rounded-2xl hover:bg-violet-50 transition-all">
                Browse Collection
              </Link>
              <Link href="/thrift" className="btn-glass-3d w-full sm:w-auto px-8 py-4 text-lg font-semibold bg-transparent border border-white/50 text-white rounded-2xl hover:bg-white/10 transition-all">
                Thrift Sale - 50% OFF
              </Link>
            </div>

            {/* Occasion picker */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
              <span className="text-sm text-white/60 mr-1">Shopping for</span>
              {occasions.map((occasion) => (
                <Link key={occasion.label} href={occasion.href} className="occasion-chip">
                  <span aria-hidden="true">{occasion.emoji}</span>
                  {occasion.label}
                </Link>
              ))}
            </div>

            <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto text-left">
              <div className="hero-stat rounded-2xl px-5 py-4">
                <p className="text-2xl font-bold text-white">500+</p>
                <p className="text-xs text-white/60 mt-1">Curated garments</p>
              </div>
              <div className="hero-stat rounded-2xl px-5 py-4">
                <p className="text-2xl font-bold text-white">3</p>
                <p className="text-xs text-white/60 mt-1">Style tiers</p>
              </div>
              <div className="hero-stat rounded-2xl px-5 py-4">
                <p className="text-2xl font-bold text-white">24/7</p>
                <p className="text-xs text-white/60 mt-1">Online booking</p>
              </div>
              <div className="hero-stat rounded-2xl px-5 py-4">
                <p className="text-2xl font-bold text-white">Doorstep</p>
                <p className="text-xs text-white/60 mt-1">Delivery included</p>
              </div>
            </div>

            <a href="#tiers" className="scroll-cue">
              <span className="scroll-cue-mouse">
                <span className="scroll-cue-dot" />
              </span>
              Scroll to explore
            </a>
          </div>
        </div>
      </section>

      {/* Browse by Tier */}
      <section id="tiers" className="py-16 lg:py-24 -mt-8 scroll-mt-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12" data-reveal>
            <span className="inline-block px-4 py-1.5 bg-purple-100 text-purple-700 rounded-full text-sm font-medium mb-4">
              Browse by Tier
            </span>
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-3">
              Find Your Perfect Style
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Three distinct tiers to match your occasion and budget
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {/* Casual Tier */}
            <div data-reveal className="reveal-delay-1">
              <Link href="/garments/tier/casual" className="card-3d group relative flex flex-col h-full bg-white/80 backdrop-blur-xl rounded-3xl overflow-hidden border border-white/70">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-slate-400 to-slate-500 transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-slate-900/20 group-hover:bg-slate-900/30 transition-colors" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <span className="inline-block px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-sm font-medium text-slate-900">
                      Casual Wear
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Casual Wear</h3>
                  <p className="text-slate-600 mb-4">Everyday essentials and comfortable styles for daily wear. Quality basics and trendy pieces.</p>
                  <div className="flex items-center gap-4 text-sm text-slate-500">
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                      500+ items
                    </span>
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      From $25/day
                    </span>
                  </div>
                </div>
              </Link>
            </div>

            {/* Occasion Tier */}
            <div data-reveal className="reveal-delay-2">
              <Link href="/garments/tier/occasion" className="card-3d group relative flex flex-col h-full bg-white/80 backdrop-blur-xl rounded-3xl overflow-hidden border border-white/70">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-400 to-indigo-500 transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-indigo-900/20 group-hover:bg-indigo-900/30 transition-colors" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <span className="inline-block px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-sm font-medium text-slate-900">
                      Occasion Wear
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Occasion Wear</h3>
                  <p className="text-slate-600 mb-4">Elegant pieces perfect for special events, weddings, galas, and celebrations.</p>
                  <div className="flex items-center gap-4 text-sm text-slate-500">
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                      300+ items
                    </span>
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      From $75/day
                    </span>
                  </div>
                </div>
              </Link>
            </div>

            {/* Luxury Tier */}
            <div data-reveal className="reveal-delay-3">
              <Link href="/garments/tier/luxury" className="card-3d group relative flex flex-col h-full bg-white/80 backdrop-blur-xl rounded-3xl overflow-hidden border border-white/70">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-rose-400 to-rose-500 transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-rose-900/20 group-hover:bg-rose-900/30 transition-colors" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <span className="inline-block px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-sm font-medium text-slate-900">
                      Luxury
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Luxury</h3>
                  <p className="text-slate-600 mb-4">Exquisite designer pieces for the most discerning occasions. Haute couture and limited editions.</p>
                  <div className="flex items-center gap-4 text-sm text-slate-500">
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                      100+ items
                    </span>
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      From $200/day
                    </span>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Thrift Sale */}
      <section className="py-16 lg:py-24 bg-gradient-to-b from-rose-50 to-white">
        <div className="container mx-auto px-4">
          <div data-reveal>
            <Link href="/thrift" className="card-3d group relative block max-w-4xl mx-auto rounded-3xl overflow-hidden border border-white/70">
              <div className="relative bg-gradient-to-r from-rose-600 to-rose-700 overflow-hidden">
                <div className="absolute inset-0 bg-rose-900/10" />
                <div className="absolute top-0 right-0 w-72 h-72 bg-rose-400/20 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-rose-300/10 rounded-full blur-3xl" />
                <div className="relative p-12 lg:p-16 text-center lg:text-left">
                  <span className="inline-block px-4 py-1.5 bg-white/20 backdrop-blur-sm rounded-full text-sm font-medium mb-4">
                    <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                    THRIFT SALE
                  </span>
                  <h2 className="text-3xl lg:text-4xl font-bold mb-4">Designer Thrift Sale</h2>
                  <p className="text-white/90 text-lg lg:text-xl mb-8 max-w-xl">
                    Premium designer garments converted to thrift sale after reaching maximum rental cycles.
                    Shop luxury pieces at up to 50% off original retail prices.
                  </p>
                  <div className="flex flex-wrap items-center gap-4 text-white/80">
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>50% OFF MRP</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Quality Verified</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Final Sale</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-rose-600 to-transparent" />
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12" data-reveal>
            <span className="inline-block px-4 py-1.5 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium mb-4">
              How it works
            </span>
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-3">
              From closet to doorstep in three easy steps
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Renting designer wear should feel effortless — here is exactly what happens after you tap book.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {steps.map((step, index) => (
              <div key={step.title} data-reveal className={`reveal-delay-${index + 1}`}>
                <div className="card-3d group relative h-full bg-white/80 backdrop-blur-xl rounded-3xl p-8 border border-white/70 hover:border-violet-200">
                  <div className="flex items-center justify-between mb-6">
                    <span className="step-number">{index + 1}</span>
                    <span className="icon-3d w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-600 flex items-center justify-center">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={step.icon} />
                      </svg>
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{step.title}</h3>
                  <p className="text-slate-600 mb-5">{step.description}</p>
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-violet-700 bg-violet-50 border border-violet-100 rounded-full px-3 py-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                    {step.tip}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12" data-reveal>
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-3">More Ways to Experience DRS</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">Custom designs, easy booking, and seamless delivery</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <div data-reveal className="reveal-delay-1">
              <Link href="/designer-requests" className="card-3d group relative flex flex-col h-full bg-white/80 backdrop-blur-xl rounded-3xl p-8 border border-white/70 hover:border-violet-200">
                <div className="icon-3d w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-600 group-hover:from-violet-600 group-hover:to-indigo-600 group-hover:text-white transition-all flex items-center justify-center mb-6">
                  <svg className="w-7 h-7 text-purple-600 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17a4 4 0 118 0h.01M7 17h.01M18 17h-.01a4 4 0 11-8 0h.01M18 17h.01" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Custom Designer Requests</h3>
                <p className="text-slate-600 mb-4">Submit detailed design requests for custom-made garments tailored to your exact specifications.</p>
                <span className="mt-auto inline-flex items-center gap-1 text-purple-600 font-medium group-hover:gap-2 transition-all">
                  Submit Request
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
              </Link>
            </div>

            <div data-reveal className="reveal-delay-2">
              <Link href="/garments" className="card-3d group relative flex flex-col h-full bg-white/80 backdrop-blur-xl rounded-3xl p-8 border border-white/70 hover:border-violet-200">
                <div className="icon-3d w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-100 to-cyan-100 text-blue-600 group-hover:from-blue-600 group-hover:to-cyan-600 group-hover:text-white transition-all flex items-center justify-center mb-6">
                  <svg className="w-7 h-7 text-blue-600 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Live Availability &amp; Booking</h3>
                <p className="text-slate-600 mb-4">Real-time availability checks with 3-day dry cleaning buffer. Instant confirmation and conflict prevention.</p>
                <span className="mt-auto inline-flex items-center gap-1 text-blue-600 font-medium group-hover:gap-2 transition-all">
                  Browse Garments
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
              </Link>
            </div>

            <div data-reveal className="reveal-delay-3">
              <Link href="/cart" className="card-3d group relative flex flex-col h-full bg-white/80 backdrop-blur-xl rounded-3xl p-8 border border-white/70 hover:border-violet-200">
                <div className="icon-3d w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-100 text-emerald-600 group-hover:from-emerald-600 group-hover:to-teal-600 group-hover:text-white transition-all flex items-center justify-center mb-6">
                  <svg className="w-7 h-7 text-green-600 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Smart Cart &amp; Checkout</h3>
                <p className="text-slate-600 mb-4">Redis-powered cart with stock reservations, conditional delivery fees, and transparent pricing with refundable deposits.</p>
                <span className="mt-auto inline-flex items-center gap-1 text-green-600 font-medium group-hover:gap-2 transition-all">
                  View Cart
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="hero-3d py-16 text-white" data-parallax>
        <div className="hero-spotlight" />
        <div className="scene-3d" aria-hidden="true">
          <span className="float-3d shape-ring" />
          <span className="float-3d shape-sphere" />
        </div>
        <div className="container relative z-10 mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-4 text-center">
            <div data-reveal>
              <div className="hero-stat h-full rounded-2xl px-4 py-6">
                <p className="text-4xl lg:text-5xl font-bold bg-gradient-to-br from-violet-300 to-blue-300 bg-clip-text text-transparent mb-2">10,000+</p>
                <p className="text-slate-300">Garments Rented</p>
                <div className="stat-bar mt-4"><span style={{ width: "92%" }} /></div>
              </div>
            </div>
            <div data-reveal className="reveal-delay-1">
              <div className="hero-stat h-full rounded-2xl px-4 py-6">
                <p className="text-4xl lg:text-5xl font-bold bg-gradient-to-br from-violet-300 to-blue-300 bg-clip-text text-transparent mb-2">500+</p>
                <p className="text-slate-300">Designer Partners</p>
                <div className="stat-bar mt-4"><span style={{ width: "80%" }} /></div>
              </div>
            </div>
            <div data-reveal className="reveal-delay-2">
              <div className="hero-stat h-full rounded-2xl px-4 py-6">
                <p className="text-4xl lg:text-5xl font-bold bg-gradient-to-br from-violet-300 to-blue-300 bg-clip-text text-transparent mb-2">99.9%</p>
                <p className="text-slate-300">Customer Satisfaction</p>
                <div className="stat-bar mt-4"><span style={{ width: "99%" }} /></div>
              </div>
            </div>
            <div data-reveal className="reveal-delay-3">
              <div className="hero-stat h-full rounded-2xl px-4 py-6">
                <p className="text-4xl lg:text-5xl font-bold bg-gradient-to-br from-violet-300 to-blue-300 bg-clip-text text-transparent mb-2">24/7</p>
                <p className="text-slate-300">Support Available</p>
                <div className="stat-bar mt-4"><span style={{ width: "100%" }} /></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="hero-3d py-16 lg:py-24 text-white" data-parallax>
        <div className="hero-spotlight" />
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
        <div className="scene-3d" aria-hidden="true">
          <span className="float-3d shape-cube" />
          <span className="float-3d shape-sphere" />
          <span className="float-3d shape-pill" />
        </div>
        <div className="container relative z-10 mx-auto px-4 text-center">
          <div data-reveal>
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Ready to Find Your Perfect Outfit?</h2>
            <p className="text-lg lg:text-xl text-white/75 max-w-2xl mx-auto mb-10">
              Join thousands of satisfied customers renting designer garments for every occasion.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/garments/tier/casual" className="btn-3d w-full sm:w-auto px-8 py-4 text-lg font-semibold bg-white text-violet-700 rounded-2xl hover:bg-violet-50 transition-all">
                Start Browsing
              </Link>
              <Link href="/thrift" className="btn-glass-3d w-full sm:w-auto px-8 py-4 text-lg font-semibold bg-transparent border border-white/50 text-white rounded-2xl hover:bg-white/10 transition-all">
                Shop Thrift Sale
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
