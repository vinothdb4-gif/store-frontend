import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="hero-3d text-white py-20 lg:py-32">
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
        <div className="hero-orb hero-orb-3" />
        <div className="container mx-auto px-4">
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
          </div>
        </div>
      </section>

      {/* Browse by Tier */}
      <section className="py-16 lg:py-24 -mt-8">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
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
            <Link href="/garments/tier/casual" className="card-3d group relative block bg-white/80 backdrop-blur-xl rounded-3xl overflow-hidden border border-white/70">
              <div className="relative aspect-[4/3] overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-slate-400 to-slate-500" />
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

            {/* Occasion Tier */}
            <Link href="/garments/tier/occasion" className="card-3d group relative block bg-white/80 backdrop-blur-xl rounded-3xl overflow-hidden border border-white/70">
              <div className="relative aspect-[4/3] overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-400 to-indigo-500" />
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

            {/* Luxury Tier */}
            <Link href="/garments/tier/luxury" className="card-3d group relative block bg-white/80 backdrop-blur-xl rounded-3xl overflow-hidden border border-white/70">
              <div className="relative aspect-[4/3] overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-rose-400 to-rose-500" />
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
      </section>

      {/* Thrift Sale */}
      <section className="py-16 lg:py-24 bg-gradient-to-b from-rose-50 to-white">
        <div className="container mx-auto px-4">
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
      </section>

      {/* Services */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-3">More Ways to Experience DRS</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">Custom designs, easy booking, and seamless delivery</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <Link href="/designer-requests" className="card-3d group relative block bg-white/80 backdrop-blur-xl rounded-3xl p-8 border border-white/70 hover:border-violet-200">
              <div className="icon-3d w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-600 group-hover:from-violet-600 group-hover:to-indigo-600 group-hover:text-white transition-all flex items-center justify-center mb-6">
                <svg className="w-7 h-7 text-purple-600 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17a4 4 0 118 0h.01M7 17h.01M18 17h-.01a4 4 0 11-8 0h.01M18 17h.01" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Custom Designer Requests</h3>
              <p className="text-slate-600 mb-4">Submit detailed design requests for custom-made garments tailored to your exact specifications.</p>
              <span className="inline-flex items-center gap-1 text-purple-600 font-medium group-hover:gap-2 transition-all">
                Submit Request
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </span>
            </Link>

            <Link href="/garments" className="card-3d group relative block bg-white/80 backdrop-blur-xl rounded-3xl p-8 border border-white/70 hover:border-violet-200">
              <div className="icon-3d w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-100 to-cyan-100 text-blue-600 group-hover:from-blue-600 group-hover:to-cyan-600 group-hover:text-white transition-all flex items-center justify-center mb-6">
                <svg className="w-7 h-7 text-blue-600 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Live Availability & Booking</h3>
              <p className="text-slate-600 mb-4">Real-time availability checks with 3-day dry cleaning buffer. Instant confirmation and conflict prevention.</p>
              <span className="inline-flex items-center gap-1 text-blue-600 font-medium group-hover:gap-2 transition-all">
                Browse Garments
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </span>
            </Link>

            <Link href="/cart" className="card-3d group relative block bg-white/80 backdrop-blur-xl rounded-3xl p-8 border border-white/70 hover:border-violet-200">
              <div className="icon-3d w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-100 text-emerald-600 group-hover:from-emerald-600 group-hover:to-teal-600 group-hover:text-white transition-all flex items-center justify-center mb-6">
                <svg className="w-7 h-7 text-green-600 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Smart Cart & Checkout</h3>
              <p className="text-slate-600 mb-4">Redis-powered cart with stock reservations, conditional delivery fees, and transparent pricing with refundable deposits.</p>
              <span className="inline-flex items-center gap-1 text-green-600 font-medium group-hover:gap-2 transition-all">
                View Cart
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="hero-3d py-16 text-white">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-4 text-center">
            <div className="hero-stat rounded-2xl px-4 py-6">
              <p className="text-4xl lg:text-5xl font-bold bg-gradient-to-br from-violet-300 to-blue-300 bg-clip-text text-transparent mb-2">10,000+</p>
              <p className="text-slate-300">Garments Rented</p>
            </div>
            <div className="hero-stat rounded-2xl px-4 py-6">
              <p className="text-4xl lg:text-5xl font-bold bg-gradient-to-br from-violet-300 to-blue-300 bg-clip-text text-transparent mb-2">500+</p>
              <p className="text-slate-300">Designer Partners</p>
            </div>
            <div className="hero-stat rounded-2xl px-4 py-6">
              <p className="text-4xl lg:text-5xl font-bold bg-gradient-to-br from-violet-300 to-blue-300 bg-clip-text text-transparent mb-2">99.9%</p>
              <p className="text-slate-300">Customer Satisfaction</p>
            </div>
            <div className="hero-stat rounded-2xl px-4 py-6">
              <p className="text-4xl lg:text-5xl font-bold bg-gradient-to-br from-violet-300 to-blue-300 bg-clip-text text-transparent mb-2">24/7</p>
              <p className="text-slate-300">Support Available</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="hero-3d py-16 lg:py-24 text-white">
        <div className="container mx-auto px-4 text-center">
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
      </section>
    </main>
  );
}