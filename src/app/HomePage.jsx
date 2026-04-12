"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Navbar from "@/components/Navbar";

/* ══════════════════════════════════════
   SCROLL REVEAL HOOK
   Watches an element with IntersectionObserver
   and returns { ref, visible }
══════════════════════════════════════ */
function useReveal(options = {}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px", ...options }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, visible };
}

/* ── Helper: animated counter ── */
function Counter({ end, suffix = "" }) {
  const { ref, visible } = useReveal();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!visible) return;
    let start = 0;
    const duration = 1600;
    const step = Math.ceil(end / (duration / 16));
    const id = setInterval(() => {
      start = Math.min(start + step, end);
      setCount(start);
      if (start >= end) clearInterval(id);
    }, 16);
    return () => clearInterval(id);
  }, [visible, end]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

/* ── SVG Icons ── */
const SeatIcon = () => (
  <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 18v-5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5" />
    <path d="M7 11V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v4" />
    <path d="M4 18h16" /><path d="M6 18v2" /><path d="M18 18v2" />
  </svg>
);
const QrIcon = () => (
  <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" /><path d="M14 14h3v3h-3z" />
    <path d="M20 14v7h-3" /><path d="M14 20h3" />
  </svg>
);
const BookIcon = () => (
  <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    <path d="M8 7h8" /><path d="M8 11h6" />
  </svg>
);
const DashIcon = () => (
  <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="9" rx="1" /><rect x="14" y="3" width="7" height="5" rx="1" />
    <rect x="14" y="12" width="7" height="9" rx="1" /><rect x="3" y="16" width="7" height="5" rx="1" />
  </svg>
);

const features = [
  { href: "/seats",     icon: <SeatIcon />, iconBg: "bg-emerald-100 text-emerald-600", accent: "#10b981", hoverBorder: "hover:border-emerald-300", title: "Seat Availability",  description: "Real-time tracking of every workspace. Never circle the floors looking for a desk again." },
  { href: "/qr-checkin",icon: <QrIcon />,   iconBg: "bg-blue-100 text-blue-600",       accent: "#3b82f6", hoverBorder: "hover:border-blue-300",    title: "QR Check-in",        description: "Contactless access via your smartphone. Secure, fast, and integrated with your digital ID." },
  { href: "/search",    icon: <BookIcon />, iconBg: "bg-violet-100 text-violet-600",   accent: "#8b5cf6", hoverBorder: "hover:border-violet-300",  title: "Book Search",        description: "Instant digital catalog with AI-powered recommendations. Locate any book immediately." },
  { href: "/dashboard", icon: <DashIcon />, iconBg: "bg-amber-100 text-amber-600",     accent: "#f59e0b", hoverBorder: "hover:border-amber-300",   title: "Dashboard",          description: "Manage active study sessions, reserved books, and library history in one unified view." },
];

const howSteps = [
  { num: "01", icon: "📱", title: "Scan to Enter",   desc: "Use the QR Check-in on your phone to instantly verify your student ID and reserve your space." },
  { num: "02", icon: "🪑", title: "Pick Your Seat",  desc: "Browse the live floor map and reserve the perfect desk — silent room, AC wing, or group study area." },
  { num: "03", icon: "📚", title: "Find Your Book",  desc: "Search thousands of titles, check live availability, and request digital or physical copies instantly." },
  { num: "04", icon: "✅", title: "Checkout & Go",   desc: "Walk in, scan out — the system handles everything. No queues, no manual sign-ins, no hassle." },
];

/* ══════════════════════════════════════
   FEATURE CARD (individual reveal)
══════════════════════════════════════ */
function FeatureCard({ feature, index }) {
  const { ref, visible } = useReveal();
  return (
    <Link
      ref={ref}
      href={feature.href}
      className={`group relative bg-white rounded-2xl border border-gray-200/80 p-7 shadow-sm transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl ${feature.hoverBorder}`}
      style={{
        transitionProperty: "opacity, transform",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(40px)",
        transition: `opacity 0.6s ease ${index * 120}ms, transform 0.6s ease ${index * 120}ms, box-shadow 0.3s, border-color 0.3s`,
      }}
    >
      {/* Top accent line that grows on hover */}
      <div
        className="absolute top-0 left-6 right-6 h-0.5 rounded-full transition-all duration-500 group-hover:left-0 group-hover:right-0 group-hover:h-1"
        style={{ background: feature.accent }}
      />
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110 ${feature.iconBg}`}>
        {feature.icon}
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
      <p className="text-sm text-gray-500 leading-relaxed">{feature.description}</p>
      <div className="mt-5 flex items-center gap-1 text-sm font-medium text-gray-400 group-hover:text-gray-700 transition-colors">
        Learn more
        <svg className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1.5" viewBox="0 0 16 16" fill="currentColor">
          <path d="M6.22 4.22a.75.75 0 0 1 1.06 0l3.25 3.25a.75.75 0 0 1 0 1.06l-3.25 3.25a.75.75 0 0 1-1.06-1.06L8.94 8 6.22 5.28a.75.75 0 0 1 0-1.06z" />
        </svg>
      </div>
    </Link>
  );
}

/* ══════════════════════════════════════
   HOW-IT-WORKS STEP
══════════════════════════════════════ */
function HowStep({ step, index }) {
  const { ref, visible } = useReveal();
  return (
    <div
      ref={ref}
      className="flex gap-5 items-start"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateX(0)" : "translateX(-40px)",
        transition: `opacity 0.65s ease ${index * 150}ms, transform 0.65s ease ${index * 150}ms`,
      }}
    >
      <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-gray-900 flex items-center justify-center text-2xl shadow-lg">
        {step.icon}
      </div>
      <div>
        <span className="text-xs font-bold text-gray-400 tracking-widest uppercase">{step.num}</span>
        <h4 className="text-lg font-bold text-gray-900 mt-0.5 mb-1">{step.title}</h4>
        <p className="text-sm text-gray-500 leading-relaxed">{step.desc}</p>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════ */
export default function HomePage() {
  /* Section-level reveal refs */
  const featHeader   = useReveal();
  const statsSection = useReveal();
  const howSection   = useReveal();
  const howImage     = useReveal();
  const ctaSection   = useReveal();

  return (
    <>
      <Navbar activePage="home" />

      {/* ══ HERO ══ */}
      <header className="hero-gradient relative overflow-hidden min-h-[92vh] flex items-center">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-emerald-400/10 blur-3xl float-orb" />
          <div className="absolute top-1/2 -left-32 w-[400px] h-[400px] rounded-full bg-teal-300/10 blur-3xl float-orb-reverse" />
          <div className="absolute -bottom-20 right-1/4 w-[350px] h-[350px] rounded-full bg-cyan-400/8 blur-3xl float-orb-slow" />
        </div>
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)`, backgroundSize: "40px 40px" }} />

        <div className="relative max-w-7xl mx-auto px-6 lg:px-8 py-20 md:py-28 w-full">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 text-emerald-200 text-xs font-semibold tracking-wider uppercase mb-8 hero-fade-in">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              Now Live
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-[1.1] tracking-tight mb-6 hero-fade-in hero-delay-1">
              The Future of<br />
              <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300 bg-clip-text text-transparent">Library</span>
              <br />Management
            </h1>

            <p className="text-lg md:text-xl text-gray-300 leading-relaxed mb-10 max-w-lg hero-fade-in hero-delay-2">
              Experience a seamless, digitally-integrated library environment. Smart seat tracking, instant digital catalogs, and contactless check-ins at your fingertips.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 hero-fade-in hero-delay-3">
              <Link href="/qr-checkin" className="inline-flex items-center justify-center px-8 py-4 bg-emerald-500 text-white text-sm font-semibold rounded-xl hover:bg-emerald-400 transition-all duration-300 shadow-lg shadow-emerald-500/30 hover:shadow-emerald-400/40 hover:-translate-y-0.5">
                Get Started
                <svg className="ml-2 w-4 h-4" viewBox="0 0 16 16" fill="currentColor"><path d="M6.22 4.22a.75.75 0 0 1 1.06 0l3.25 3.25a.75.75 0 0 1 0 1.06l-3.25 3.25a.75.75 0 0 1-1.06-1.06L8.94 8 6.22 5.28a.75.75 0 0 1 0-1.06z" /></svg>
              </Link>
              <a href="#features" className="inline-flex items-center justify-center px-8 py-4 bg-white/5 backdrop-blur-sm text-white text-sm font-semibold rounded-xl border border-white/15 hover:bg-white/10 hover:border-white/25 transition-all duration-300 hover:-translate-y-0.5">
                Explore Features
              </a>
            </div>

            <div className="flex gap-10 mt-14 pt-8 border-t border-white/10 hero-fade-in hero-delay-4">
              {[
                { end: 500, suffix: "+", label: "Active Seats" },
                { end: 10000, suffix: "+", label: "Books Cataloged" },
                { end: 99, suffix: ".9%", label: "Uptime" },
              ].map(s => (
                <div key={s.label}>
                  <div className="text-2xl md:text-3xl font-bold text-white">
                    <Counter end={s.end} suffix={s.suffix} />
                  </div>
                  <div className="text-sm text-gray-400 mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 hero-fade-in hero-delay-4">
          <div className="flex flex-col items-center gap-2 text-gray-500">
            <span className="text-xs font-medium tracking-widest uppercase">Scroll</span>
            <div className="w-5 h-8 rounded-full border-2 border-gray-600 flex justify-center pt-1.5">
              <div className="w-1 h-2 rounded-full bg-emerald-400 scroll-dot" />
            </div>
          </div>
        </div>
      </header>

      {/* ══ FEATURES SECTION ══ */}
      <section id="features" className="bg-gray-50 py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">

          {/* Header — slides up */}
          <div
            ref={featHeader.ref}
            className="text-center max-w-2xl mx-auto mb-16"
            style={{
              opacity: featHeader.visible ? 1 : 0,
              transform: featHeader.visible ? "translateY(0)" : "translateY(32px)",
              transition: "opacity 0.7s ease, transform 0.7s ease",
            }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 mb-4">
              <span className="block w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <p className="text-emerald-700 font-semibold text-sm tracking-wider uppercase">Core Features</p>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-5 leading-tight">
              Smarter Spaces,<br />
              <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">Better Learning</span>
            </h2>
            <p className="text-gray-500 text-lg leading-relaxed">
              Our system leverages advanced IoT and AI to make your library experience frictionless and more productive.
            </p>
          </div>

          {/* Feature cards — each reveals individually with stagger */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <FeatureCard key={feature.title} feature={feature} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* ══ STATS BAND ══ */}
      <section className="bg-gray-900 py-16">
        <div
          ref={statsSection.ref}
          className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-8"
        >
          {[
            { icon: "🏛️", value: 500,  suffix: "+", label: "Study Seats",      color: "text-emerald-400" },
            { icon: "📚", value: 10000, suffix: "+", label: "Books Cataloged",  color: "text-blue-400" },
            { icon: "👩‍🎓", value: 5000, suffix: "+", label: "Active Students",  color: "text-violet-400" },
            { icon: "⚡", value: 99,    suffix: ".9%",label: "System Uptime",   color: "text-amber-400" },
          ].map((s, i) => (
            <div
              key={s.label}
              className="text-center"
              style={{
                opacity: statsSection.visible ? 1 : 0,
                transform: statsSection.visible ? "translateY(0) scale(1)" : "translateY(30px) scale(0.95)",
                transition: `opacity 0.6s ease ${i * 100}ms, transform 0.6s ease ${i * 100}ms`,
              }}
            >
              <div className="text-3xl mb-2">{s.icon}</div>
              <div className={`text-3xl md:text-4xl font-black mb-1 ${s.color}`}>
                {statsSection.visible ? <Counter end={s.value} suffix={s.suffix} /> : "0"}
              </div>
              <div className="text-gray-400 text-sm font-medium">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ══ HOW IT WORKS ══ */}
      <section className="bg-white py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">

            {/* Left: Steps */}
            <div>
              <div
                ref={howSection.ref}
                style={{
                  opacity: howSection.visible ? 1 : 0,
                  transform: howSection.visible ? "translateY(0)" : "translateY(24px)",
                  transition: "opacity 0.65s ease, transform 0.65s ease",
                }}
              >
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-50 border border-violet-100 mb-4">
                  <span className="block w-1.5 h-1.5 rounded-full bg-violet-500" />
                  <p className="text-violet-700 font-semibold text-sm tracking-wider uppercase">How It Works</p>
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-10 leading-tight">
                  Your library,<br />
                  <span className="bg-gradient-to-r from-violet-600 to-indigo-500 bg-clip-text text-transparent">in four steps</span>
                </h2>
              </div>

              <div className="flex flex-col gap-8">
                {howSteps.map((step, i) => (
                  <HowStep key={step.num} step={step} index={i} />
                ))}
              </div>
            </div>

            {/* Right: Floating device mockup */}
            <div
              ref={howImage.ref}
              className="relative"
              style={{
                opacity: howImage.visible ? 1 : 0,
                transform: howImage.visible ? "translateX(0) scale(1)" : "translateX(60px) scale(0.95)",
                transition: "opacity 0.8s ease 0.2s, transform 0.8s ease 0.2s",
              }}
            >
              <div className="relative mx-auto w-72 lg:w-80">
                {/* Glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-violet-400/30 to-emerald-400/20 rounded-3xl blur-3xl scale-110" />
                {/* Phone frame */}
                <div className="relative bg-gray-900 rounded-[2.5rem] p-3 shadow-2xl ring-1 ring-white/10">
                  <div className="bg-gray-800 rounded-[2rem] overflow-hidden">
                    {/* Status bar */}
                    <div className="flex justify-between items-center px-5 pt-4 pb-2">
                      <span className="text-white text-xs font-semibold">9:41</span>
                      <div className="flex gap-1.5 items-center">
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 12 12"><rect x="0" y="3" width="2" height="9" rx="0.5"/><rect x="3.5" y="2" width="2" height="10" rx="0.5"/><rect x="7" y="0" width="2" height="12" rx="0.5"/><rect x="10.5" y="0" width="1.5" height="12" rx="0.5" opacity="0.4"/></svg>
                        <svg className="w-4 h-3 text-white" fill="currentColor" viewBox="0 0 16 12"><rect x="0" y="2" width="13" height="8" rx="1.5"/><rect x="13.5" y="4" width="2" height="4" rx="1"/><rect x="1" y="3.5" width="9" height="5" rx="0.75" fill="#10b981"/></svg>
                      </div>
                    </div>
                    {/* App content */}
                    <div className="px-4 pb-6">
                      <div className="bg-gray-900 rounded-2xl p-4 mb-3">
                        <p className="text-gray-400 text-xs mb-1">Current Seat</p>
                        <p className="text-white font-bold text-lg">Room 1 · Seat A-3</p>
                        <div className="mt-2 flex gap-2">
                          <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-semibold">Active</span>
                          <span className="text-xs text-gray-500">2h 44m left</span>
                        </div>
                        {/* mini progress */}
                        <div className="mt-3 h-1 bg-gray-700 rounded-full"><div className="h-full w-3/5 bg-emerald-500 rounded-full" /></div>
                      </div>
                      <div className="space-y-2">
                        {[
                          { title: "Introduction to Algorithms", due: "Apr 24", color: "bg-violet-500" },
                          { title: "Signals & Systems",          due: "Apr 19", color: "bg-blue-500" },
                        ].map(b => (
                          <div key={b.title} className="bg-gray-900 rounded-xl p-3 flex items-center gap-3">
                            <div className={`w-2 h-8 rounded-full ${b.color} flex-shrink-0`} />
                            <div>
                              <p className="text-white text-xs font-semibold leading-tight">{b.title}</p>
                              <p className="text-gray-500 text-xs mt-0.5">Due {b.due}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                {/* Floating chips */}
                <div className="absolute -left-8 top-16 bg-white rounded-2xl px-3 py-2 shadow-xl border border-gray-100 flex items-center gap-2 animate-float-left">
                  <span className="text-lg">🪑</span>
                  <div><p className="text-xs font-bold text-gray-900">Seat Reserved</p><p className="text-xs text-gray-400">Room 2 · B-7</p></div>
                </div>
                <div className="absolute -right-8 bottom-24 bg-white rounded-2xl px-3 py-2 shadow-xl border border-gray-100 flex items-center gap-2 animate-float-right">
                  <span className="text-lg">✅</span>
                  <div><p className="text-xs font-bold text-gray-900">Book Renewed</p><p className="text-xs text-gray-400">+14 days</p></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ CTA SECTION ══ */}
      <section className="bg-gray-50 py-24 md:py-28">
        <div
          ref={ctaSection.ref}
          className="max-w-5xl mx-auto px-6 lg:px-8"
          style={{
            opacity: ctaSection.visible ? 1 : 0,
            transform: ctaSection.visible ? "translateY(0) scale(1)" : "translateY(40px) scale(0.97)",
            transition: "opacity 0.75s ease, transform 0.75s ease",
          }}
        >
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 p-10 md:p-20 text-center">
            <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full bg-white/5 blur-2xl" />
            <div className="absolute -bottom-20 -left-20 w-60 h-60 rounded-full bg-white/5 blur-2xl" />
            <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: `radial-gradient(circle, white 1px, transparent 1px)`, backgroundSize: "28px 28px" }} />
            <div className="relative">
              <span className="inline-block text-4xl mb-4 animate-bounce">🎓</span>
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-5 leading-tight">
                Ready to transform<br />your library experience?
              </h2>
              <p className="text-emerald-100 text-lg mb-10 max-w-xl mx-auto leading-relaxed">
                Join thousands of NITC students already using Librigo for a smarter, more efficient study experience.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/qr-checkin" className="inline-flex items-center justify-center px-8 py-4 bg-white text-emerald-700 text-sm font-bold rounded-xl hover:bg-emerald-50 transition-all duration-300 shadow-lg hover:-translate-y-1 hover:shadow-xl">
                  Start Check-in →
                </Link>
                <Link href="/search" className="inline-flex items-center justify-center px-8 py-4 bg-white/10 backdrop-blur-sm text-white text-sm font-semibold rounded-xl border border-white/20 hover:bg-white/20 transition-all duration-300 hover:-translate-y-1">
                  Browse Catalog
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ FOOTER ══ */}
      <footer className="bg-gray-900 text-gray-400 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
            <div className="md:col-span-1">
              <span className="text-xl font-bold text-white tracking-tight">Librigo</span>
              <p className="mt-3 text-sm leading-relaxed">The future of library management. Smart, seamless, and built for modern learning.</p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Features</h4>
              <ul className="space-y-2.5 text-sm">
                <li><Link href="/seats"     className="hover:text-white transition-colors">Seat Availability</Link></li>
                <li><Link href="/qr-checkin"className="hover:text-white transition-colors">QR Check-in</Link></li>
                <li><Link href="/search"    className="hover:text-white transition-colors">Book Search</Link></li>
                <li><Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Resources</h4>
              <ul className="space-y-2.5 text-sm">
                <li><Link href="#" className="hover:text-white transition-colors">Documentation</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">API Reference</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Help Center</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Legal</h4>
              <ul className="space-y-2.5 text-sm">
                <li><Link href="#" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Terms of Service</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Contact</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm">© {new Date().getFullYear()} Librigo · NIT Calicut. All rights reserved.</p>
            <div className="flex items-center gap-6 text-sm">
              <Link href="#" className="hover:text-white transition-colors">Twitter</Link>
              <Link href="#" className="hover:text-white transition-colors">GitHub</Link>
              <Link href="#" className="hover:text-white transition-colors">Discord</Link>
            </div>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes floatLeft  { 0%,100%{transform:translateY(0) rotate(-2deg)} 50%{transform:translateY(-8px) rotate(-2deg)} }
        @keyframes floatRight { 0%,100%{transform:translateY(0) rotate(2deg)}  50%{transform:translateY(-10px) rotate(2deg)} }
        @keyframes scrollDot  { 0%{transform:translateY(0);opacity:1} 100%{transform:translateY(10px);opacity:0} }

        .animate-float-left  { animation: floatLeft  3s ease-in-out infinite; }
        .animate-float-right { animation: floatRight 3.5s ease-in-out infinite; }
        .scroll-dot          { animation: scrollDot 1.4s ease-in-out infinite; }
      `}</style>
    </>
  );
}
