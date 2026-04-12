"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";

const navItems = [
  { href: "/",           label: "Home",             id: "home" },
  { href: "/search",     label: "Book Search",       id: "search" },
  { href: "/seats",      label: "Seat Availability", id: "seats" },
  { href: "/qr-checkin", label: "QR Check-in",       id: "qr-checkin" },
];

export default function Navbar({ activePage = "home", forceDark = false }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropOpen,   setDropOpen]   = useState(false);
  const [scrolled,   setScrolled]   = useState(false);
  const { data: session }           = useSession();

  const user     = session?.user;
  const initials = user?.name
    ? user.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()
    : null;

  /* Detect scroll so we can change navbar style */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Close dropdown when clicking outside */
  useEffect(() => {
    const handler = (e) => {
      if (!e.target.closest("#user-dropdown-anchor")) setDropOpen(false);
    };
    if (dropOpen) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [dropOpen]);

  return (
    <>
      <nav
        className={`
          fixed top-0 inset-x-0 z-50
          transition-all duration-300
          bg-[#0a0f1e]/95 backdrop-blur-xl shadow-lg shadow-black/20 border-b border-white/[0.06]
        `}
      >
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="flex items-center justify-between h-[62px]">

            {/* ── Logo ── */}
            <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 group">
              <div className="nb-logo-icon">
                <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4 text-white">
                  <path d="M3 4.5A1.5 1.5 0 0 1 4.5 3h11A1.5 1.5 0 0 1 17 4.5v2a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 6.5v-2z" fill="currentColor" opacity=".9"/>
                  <path d="M3 10.5A1.5 1.5 0 0 1 4.5 9h7A1.5 1.5 0 0 1 13 10.5v2A1.5 1.5 0 0 1 11.5 14h-7A1.5 1.5 0 0 1 3 12.5v-2z" fill="currentColor" opacity=".6"/>
                  <path d="M3 16.5A1.5 1.5 0 0 1 4.5 15h4A1.5 1.5 0 0 1 10 16.5v.5a.5.5 0 0 1-.5.5h-6A.5.5 0 0 1 3 17v-.5z" fill="currentColor" opacity=".35"/>
                </svg>
              </div>
              <span className="nb-logo-text">Librigo</span>
              <span className="nb-logo-badge">NITC</span>
            </Link>

            {/* ── Desktop Nav Links ── */}
            <ul className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className={`nb-link ${activePage === item.id ? "nb-link-active" : ""}`}
                  >
                    {item.label}
                    {activePage === item.id && <span className="nb-link-dot" />}
                  </Link>
                </li>
              ))}
            </ul>

            {/* ── Right Side ── */}
            <div className="hidden md:flex items-center gap-3">
              {user ? (
                /* Logged-in */
                <div className="relative" id="user-dropdown-anchor">
                  <button
                    onClick={() => setDropOpen(v => !v)}
                    className="nb-user-btn"
                  >
                    {user.image ? (
                      <img src={user.image} alt={user.name} className="nb-avatar-img" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="nb-avatar-fallback">{initials}</div>
                    )}
                    <div className="nb-user-text">
                      <span className="nb-user-name">{user.name?.split(" ")[0]}</span>
                      <span className="nb-user-email">{user.email}</span>
                    </div>
                    <svg
                      className={`nb-chevron ${dropOpen ? "rotate-180" : ""}`}
                      viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                    >
                      <path d="M4 6l4 4 4-4" />
                    </svg>
                  </button>

                  {/* Dropdown */}
                  {dropOpen && (
                    <div className="nb-dropdown">
                      {/* User info header */}
                      <div className="nb-dd-header">
                        {user.image
                          ? <img src={user.image} alt={user.name} className="nb-dd-avatar" referrerPolicy="no-referrer" />
                          : <div className="nb-dd-avatar-fallback">{initials}</div>}
                        <div className="min-w-0">
                          <p className="nb-dd-name">{user.name}</p>
                          <p className="nb-dd-email">{user.email}</p>
                        </div>
                      </div>

                      <div className="nb-dd-divider" />

                      {[
                        { href: "/profile",   icon: "👤", label: "My Profile" },
                        { href: "/dashboard", icon: "📊", label: "Dashboard" },
                      ].map(item => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setDropOpen(false)}
                          className="nb-dd-item"
                        >
                          <span className="nb-dd-item-ico">{item.icon}</span>
                          {item.label}
                        </Link>
                      ))}

                      <div className="nb-dd-divider" />

                      <button
                        onClick={() => { setDropOpen(false); signOut({ callbackUrl: "/login" }); }}
                        className="nb-dd-item nb-dd-logout"
                      >
                        <span className="nb-dd-item-ico">🚪</span>
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* Logged-out */
                <div className="flex items-center gap-2">
                  <Link href="/login" className="nb-signin-ghost">Sign In</Link>
                  <Link href="/login" className="nb-signin-btn">Get Started →</Link>
                </div>
              )}
            </div>

            {/* ── Mobile hamburger ── */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden flex flex-col gap-[5px] p-2 group"
              aria-label="Toggle menu"
            >
              <span className={`block w-5 h-0.5 bg-gray-300 rounded-full transition-all duration-300 ${mobileOpen ? "rotate-45 translate-y-[7px]" : ""}`} />
              <span className={`block w-5 h-0.5 bg-gray-300 rounded-full transition-all duration-300 ${mobileOpen ? "opacity-0 scale-x-0" : ""}`} />
              <span className={`block w-5 h-0.5 bg-gray-300 rounded-full transition-all duration-300 ${mobileOpen ? "-rotate-45 -translate-y-[7px]" : ""}`} />
            </button>
          </div>
        </div>

        {/* ── Mobile Menu ── */}
        <div className={`md:hidden overflow-hidden transition-all duration-300 ${mobileOpen ? "max-h-[400px]" : "max-h-0"}`}>
          <div className="bg-[#0a0f1e]/98 backdrop-blur-xl border-t border-white/[0.08] px-5 py-4 flex flex-col gap-1">
            {navItems.map(item => (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  activePage === item.id
                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                {item.label}
                {activePage === item.id && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400" />}
              </Link>
            ))}

            <div className="my-1 border-t border-white/[0.07]" />

            {user ? (
              <>
                <div className="flex items-center gap-3 px-4 py-3">
                  {user.image
                    ? <img src={user.image} alt="" className="w-8 h-8 rounded-full" referrerPolicy="no-referrer" />
                    : <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-xs font-bold text-white">{initials}</div>}
                  <div>
                    <p className="text-sm font-semibold text-white">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                </div>
                {[
                  { href: "/profile",   label: "My Profile" },
                  { href: "/dashboard", label: "Dashboard" },
                ].map(item => (
                  <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)}
                    className="flex items-center px-4 py-2.5 rounded-xl text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-all">
                    {item.label}
                  </Link>
                ))}
                <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="flex items-center px-4 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-all"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link href="/login" onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center px-4 py-3 rounded-xl text-sm font-semibold bg-emerald-500 text-white hover:bg-emerald-400 transition-all">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Spacer so content doesn't hide under fixed nav */}
      <div className="h-[62px]" />

      <style>{`
        /* Logo */
        .nb-logo-icon {
          width: 32px; height: 32px; border-radius: 9px; flex-shrink: 0;
          background: linear-gradient(135deg, #10b981 0%, #0d9488 100%);
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 0 0 1px rgba(16,185,129,0.4), 0 4px 12px rgba(16,185,129,0.25);
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }
        a:hover .nb-logo-icon { transform: rotate(-6deg) scale(1.05); box-shadow: 0 0 0 1px rgba(16,185,129,0.6), 0 6px 18px rgba(16,185,129,0.35); }
        .nb-logo-text {
          font-size: 1.15rem; font-weight: 800; letter-spacing: -0.03em;
          color: #fff;
        }
        .nb-logo-badge {
          font-size: 0.55rem; font-weight: 800; letter-spacing: 0.08em;
          background: rgba(16,185,129,0.15); color: #34d399;
          border: 1px solid rgba(16,185,129,0.25);
          padding: 0.1rem 0.42rem; border-radius: 9999px;
          margin-top: 1px;
        }

        /* Nav links */
        .nb-link {
          position: relative; display: flex; align-items: center; gap: 0;
          padding: 0.4rem 0.85rem;
          font-size: 0.83rem; font-weight: 500;
          color: rgba(255,255,255,0.55);
          border-radius: 0.55rem;
          text-decoration: none;
          transition: color 0.2s, background 0.2s;
        }
        .nb-link:hover { color: rgba(255,255,255,0.9); background: rgba(255,255,255,0.05); }
        .nb-link-active { color: #fff !important; background: rgba(255,255,255,0.08); font-weight: 600; }
        .nb-link-dot {
          position: absolute; bottom: 5px; left: 50%; transform: translateX(-50%);
          width: 4px; height: 4px; border-radius: 50%;
          background: #10b981;
          box-shadow: 0 0 6px rgba(16,185,129,0.8);
        }

        /* User button */
        .nb-user-btn {
          display: flex; align-items: center; gap: 0.6rem;
          padding: 0.35rem 0.75rem 0.35rem 0.35rem;
          border-radius: 9999px;
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.1);
          cursor: pointer; transition: all 0.2s;
        }
        .nb-user-btn:hover { background: rgba(255,255,255,0.12); border-color: rgba(255,255,255,0.18); }
        .nb-avatar-img { width: 28px; height: 28px; border-radius: 50%; object-fit: cover; border: 1.5px solid rgba(255,255,255,0.2); }
        .nb-avatar-fallback {
          width: 28px; height: 28px; border-radius: 50%; flex-shrink: 0;
          background: linear-gradient(135deg,#10b981,#0d9488);
          display: flex; align-items: center; justify-content: center;
          font-size: 0.65rem; font-weight: 800; color: #fff;
          border: 1.5px solid rgba(255,255,255,0.2);
        }
        .nb-user-text { display: flex; flex-direction: column; align-items: flex-start; }
        .nb-user-name  { font-size: 0.78rem; font-weight: 700; color: #fff; line-height: 1.2; white-space: nowrap; }
        .nb-user-email { font-size: 0.6rem; color: rgba(255,255,255,0.4); white-space: nowrap; max-width: 130px; overflow: hidden; text-overflow: ellipsis; }
        .nb-chevron { width: 12px; height: 12px; color: rgba(255,255,255,0.4); transition: transform 0.2s; flex-shrink: 0; }

        /* Dropdown */
        .nb-dropdown {
          position: absolute; top: calc(100% + 10px); right: 0;
          min-width: 240px;
          background: #111827;
          border: 1px solid rgba(255,255,255,0.09);
          border-radius: 1rem;
          box-shadow: 0 20px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04);
          overflow: hidden;
          animation: ddIn 0.18s ease;
          z-index: 100;
        }
        @keyframes ddIn { from { opacity:0; transform: translateY(-6px) scale(0.97); } to { opacity:1; transform: none; } }
        .nb-dd-header { display: flex; align-items: center; gap: 0.75rem; padding: 0.9rem 1rem; }
        .nb-dd-avatar { width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0; object-fit: cover; border: 1.5px solid rgba(255,255,255,0.1); }
        .nb-dd-avatar-fallback {
          width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0;
          background: linear-gradient(135deg,#10b981,#0d9488);
          display: flex; align-items: center; justify-content: center;
          font-size: 0.75rem; font-weight: 800; color: #fff;
        }
        .nb-dd-name  { font-size: 0.84rem; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .nb-dd-email { font-size: 0.68rem; color: rgba(255,255,255,0.35); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 170px; }
        .nb-dd-divider { height: 1px; background: rgba(255,255,255,0.06); margin: 0.25rem 0; }
        .nb-dd-item {
          display: flex; align-items: center; gap: 0.75rem;
          width: 100%; padding: 0.65rem 1rem;
          font-size: 0.84rem; font-weight: 500; color: rgba(255,255,255,0.65);
          background: none; border: none; cursor: pointer; text-align: left; text-decoration: none;
          transition: all 0.15s;
        }
        .nb-dd-item:hover { background: rgba(255,255,255,0.05); color: #fff; }
        .nb-dd-item-ico { font-size: 0.95rem; width: 18px; text-align: center; }
        .nb-dd-logout { color: rgba(248,113,113,0.75); }
        .nb-dd-logout:hover { background: rgba(239,68,68,0.1); color: #f87171; }

        /* Auth buttons */
        .nb-signin-ghost {
          padding: 0.4rem 0.85rem;
          font-size: 0.82rem; font-weight: 500;
          color: rgba(255,255,255,0.6);
          border-radius: 0.55rem;
          text-decoration: none;
          transition: all 0.2s;
        }
        .nb-signin-ghost:hover { color: #fff; background: rgba(255,255,255,0.06); }
        .nb-signin-btn {
          padding: 0.45rem 1rem;
          font-size: 0.82rem; font-weight: 700;
          background: linear-gradient(135deg, #10b981, #0d9488);
          color: #fff;
          border-radius: 0.6rem;
          text-decoration: none;
          box-shadow: 0 2px 12px rgba(16,185,129,0.35);
          transition: all 0.2s;
          white-space: nowrap;
        }
        .nb-signin-btn:hover { transform: translateY(-1px); box-shadow: 0 4px 18px rgba(16,185,129,0.5); filter: brightness(1.1); }
      `}</style>
    </>
  );
}
