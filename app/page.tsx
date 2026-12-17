import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-purple-600 via-purple-700 to-purple-800 text-white py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-6 py-2 mb-6">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 22V12h6v10" />
              </svg>
              <span className="text-sm font-medium">Designer Rental System</span>
            </div>
            <h1 className="text-5xl lg:text-7xl font-bold mb-6 leading-tight">
              Rent Designer Garments<br />for Every Occasion
            </h1>
            <p className="text-xl lg:text-2xl opacity-90 max-w-3xl mx-auto mb-10 leading-relaxed">
              From casual wear to luxury evening gowns. Browse curated collections, 
              book with live availability, and enjoy doorstep delivery.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/garments/tier/casual" className="w-full sm:w-auto px-8 py-4 text-lg font-semibold bg-white text-purple-700 rounded-xl hover:bg-purple-50 transition-all shadow-lg">
                Browse Collection
              </Link>
              <Link href="/thrift" className="w-full sm:w-auto px-8 py-4 text-lg font-semibold bg-transparent border-2 border-white text-white rounded-xl hover:bg-white/10 transition-all">
                Thrift Sale - 50% OFF
              </Link>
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
            <Link href="/garments/tier/casual" className="group relative block bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 border border-slate-100">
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
            <Link href="/garments/tier/occasion" className="group relative block bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 border border-slate-100">
              <div className="relative aspect-[4/3] overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-400 to-indigo-500" />
                <div className="absolute inset-0 bg-indigo-900/20 group-hover:bg-indigo-900/30 transition-colors" />
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="inline-block px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-sm font-medium text-white">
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
            <Link href="/garments/tier/luxury" className="group relative block bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 border border-slate-100">
              <div className="relative aspect-[4/3] overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-rose-400 to-rose-500" />
                <div className="absolute inset-0 bg-rose-900/20 group-hover:bg-rose-900/30 transition-colors" />
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="inline-block px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-sm font-medium text-white">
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
          <Link href="/thrift" className="group relative block max-w-4xl mx-auto rounded-2xl overflow-hidden shadow-xl border border-rose-200">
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
          </div>
        </Link>
      </section>

      {/* Services */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-3">More Ways to Experience DRS</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">Custom designs, easy booking, and seamless delivery</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <Link href="/designer-requests" className="group relative block bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 border border-slate-100 hover:border-purple-200">
              <div className="w-14 h-14 rounded-xl bg-purple-100 group-hover:bg-purple-600 group-hover:text-white transition-all flex items-center justify-center mb-6">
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

            <Link href="/garments" className="group relative block bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 border border-slate-100 hover:border-purple-200">
              <div className="w-14 h-14 rounded-xl bg-blue-100 group-hover:bg-blue-600 group-hover:text-white transition-all flex items-center justify-center mb-6">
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

            <Link href="/cart" className="group relative block bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 border border-slate-100 hover:border-purple-200">
              <div className="w-14 h-14 rounded-xl bg-green-100 group-hover:bg-green-600 group-hover:text-white transition-all flex items-center justify-center mb-6">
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
      <section className="py-16 bg-slate-900 text-white">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-4xl lg:text-5xl font-bold text-purple-400 mb-2">10,000+</p>
              <p className="text-slate-300">Garments Rented</p>
            </div>
            <div>
              <p className="text-4xl lg:text-5xl font-bold text-purple-400 mb-2">500+</p>
              <p className="text-slate-300">Designer Partners</p>
            </div>
            <div>
              <p className="text-4xl lg:text-5xl font-bold text-purple-400 mb-2">99.9%</p>
              <p className="text-slate-300">Customer Satisfaction</p>
            </div>
            <div>
              <p className="text-4xl lg:text-5xl font-bold text-purple-400 mb-2">24/7</p>
              <p className="text-slate-300">Support Available</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 lg:py-24 bg-gradient-to-b from-purple-600 to-purple-700 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">Ready to Find Your Perfect Outfit?</h2>
          <p className="text-lg lg:text-xl opacity-90 max-w-2xl mx-auto mb-10">
            Join thousands of satisfied customers renting designer garments for every occasion.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/garments/tier/casual" className="w-full sm:w-auto px-8 py-4 text-lg font-semibold bg-white text-purple-700 rounded-xl hover:bg-purple-50 transition-all shadow-lg">
              Start Browsing
            </Link>
            <Link href="/thrift" className="w-full sm:w-auto px-8 py-4 text-lg font-semibold bg-transparent border-2 border-white text-white rounded-xl hover:bg-white/10 transition-all">
              Shop Thrift Sale
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}