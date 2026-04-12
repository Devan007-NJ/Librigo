"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const VALID_DOMAINS = ["nitc.ac.in", "nitc.edu.in"];

function isNITCEmail(email) {
  if (!email.includes("@")) return false;
  const domain = email.split("@")[1]?.toLowerCase();
  return VALID_DOMAINS.includes(domain);
}

function EyeIcon({ open }) {
  return open ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      <polyline points="9 12 11 14 15 10"/>
    </svg>
  );
}

export default function StaffLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);

  const emailValid = email.length === 0 || isNITCEmail(email);
  const emailError = emailTouched && email.length > 0 && !isNITCEmail(email);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!isNITCEmail(email)) {
      setError("Only @nitc.ac.in institutional email IDs are permitted.");
      return;
    }
    if (password.length < 6) {
      setError("Please enter a valid password.");
      return;
    }

    setIsLoading(true);
    // Simulate auth delay — no real backend
    setTimeout(() => {
      sessionStorage.setItem("librigo_staff", JSON.stringify({ email, name: email.split("@")[0], role: "Staff" }));
      router.push("/staff-dashboard");
    }, 1200);
  };

  return (
    <div className="sl-root">
      {/* Left panel */}
      <div className="sl-left">
        <div className="sl-left-inner">
          <Link href="/" className="sl-back-link">
            ← Back to Librigo
          </Link>

          <div className="sl-brand">
            <span className="sl-brand-logo">Librigo</span>
            <span className="sl-brand-tag">Staff Portal</span>
          </div>

          <div className="sl-shield">
            <ShieldIcon />
          </div>
          <h1 className="sl-headline">Restricted Access</h1>
          <p className="sl-desc">
            This portal is exclusively for NIT Calicut library staff and administrators.
            Sign in with your institutional email to continue.
          </p>

          <div className="sl-info-cards">
            {[
              { icon: "🏛️", title: "Institutional Access", desc: "@nitc.ac.in credentials only" },
              { icon: "🔒", title: "Secure & Encrypted",    desc: "All sessions are monitored" },
              { icon: "📋", title: "Full Admin Control",     desc: "Manage inventory, users & reports" },
            ].map((c) => (
              <div key={c.title} className="sl-info-card">
                <span className="sl-info-icon">{c.icon}</span>
                <div>
                  <div className="sl-info-title">{c.title}</div>
                  <div className="sl-info-desc">{c.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="sl-right">
        <div className="sl-form-card">
          <h2 className="sl-form-title">Staff Sign In</h2>
          <p className="sl-form-sub">Use your NIT Calicut email to access the staff portal.</p>

          <form onSubmit={handleSubmit} className="sl-form" noValidate>

            {/* Email */}
            <div className="sl-field">
              <label className="sl-label" htmlFor="staff-email">Institutional Email</label>
              <div className={`sl-input-wrap ${emailError ? "sl-input-error" : ""}`}>
                <span className="sl-input-icon">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                </span>
                <input
                  id="staff-email"
                  type="email"
                  className="sl-input"
                  placeholder="yourname@nitc.ac.in"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(""); }}
                  onBlur={() => setEmailTouched(true)}
                  required
                  autoComplete="email"
                />
                {email.length > 0 && (
                  <span className={`sl-input-status ${isNITCEmail(email) ? "sl-valid" : "sl-invalid"}`}>
                    {isNITCEmail(email) ? "✓" : "✕"}
                  </span>
                )}
              </div>
              {emailError && (
                <p className="sl-field-error">Must be an @nitc.ac.in institutional email</p>
              )}
              <p className="sl-field-hint">Accepted: @nitc.ac.in · @nitc.edu.in</p>
            </div>

            {/* Password */}
            <div className="sl-field">
              <div className="sl-label-row">
                <label className="sl-label" htmlFor="staff-password">Password</label>
                <button type="button" className="sl-forgot">Forgot password?</button>
              </div>
              <div className="sl-input-wrap">
                <span className="sl-input-icon">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </span>
                <input
                  id="staff-password"
                  type={showPass ? "text" : "password"}
                  className="sl-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="sl-eye-btn"
                  onClick={() => setShowPass((v) => !v)}
                  tabIndex={-1}
                >
                  <EyeIcon open={showPass} />
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="sl-error-box">
                <span>⚠️</span> {error}
              </div>
            )}

            {/* Submit */}
            <button
              id="btn-staff-login"
              type="submit"
              className={`sl-submit ${isLoading ? "sl-loading" : ""}`}
              disabled={isLoading}
            >
              {isLoading ? (
                <><span className="sl-spinner" /> Verifying credentials…</>
              ) : (
                "Sign In to Staff Portal"
              )}
            </button>

            {/* Divider */}
            <div className="sl-divider"><span>or</span></div>

            {/* Google SSO */}
            <button type="button" className="sl-google-btn" onClick={() => {
              const g = prompt("Enter your @nitc.ac.in Gmail address:");
              if (g && isNITCEmail(g)) {
                sessionStorage.setItem("librigo_staff", JSON.stringify({ email: g, name: g.split("@")[0], role: "Staff" }));
                router.push("/staff-dashboard");
              } else if (g) {
                setError("Only @nitc.ac.in Google accounts are permitted.");
              }
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with NITC Google Account
            </button>
          </form>

          <p className="sl-footer-note">
            Not a staff member? <Link href="/login" className="sl-link">Student Login →</Link>
          </p>
        </div>
      </div>

      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        .sl-root {
          display: flex; min-height: 100vh;
          font-family: 'Inter', system-ui, sans-serif;
          background: #f8fafc;
        }

        /* Left Panel */
        .sl-left {
          width: 44%; background: linear-gradient(145deg, #0f172a 0%, #1e1b4b 55%, #0f172a 100%);
          display: flex; align-items: center; justify-content: center;
          padding: 3rem 3rem;
          position: relative; overflow: hidden;
        }
        .sl-left::before {
          content: ''; position: absolute; inset: 0;
          background: radial-gradient(ellipse at 30% 20%, rgba(99,102,241,0.2) 0%, transparent 60%),
                      radial-gradient(ellipse at 80% 80%, rgba(139,92,246,0.15) 0%, transparent 55%);
          pointer-events: none;
        }
        .sl-left-inner { position: relative; max-width: 380px; }
        .sl-back-link {
          display: inline-block; font-size: 0.8rem; color: #94a3b8;
          text-decoration: none; margin-bottom: 2.5rem;
          transition: color 0.2s;
        }
        .sl-back-link:hover { color: #e2e8f0; }
        .sl-brand { display: flex; align-items: center; gap: 0.6rem; margin-bottom: 2rem; }
        .sl-brand-logo { font-size: 1.4rem; font-weight: 800; color: #fff; letter-spacing: -0.02em; }
        .sl-brand-tag {
          font-size: 0.68rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase;
          background: rgba(99,102,241,0.25); color: #a5b4fc;
          border: 1px solid rgba(99,102,241,0.4); border-radius: 9999px; padding: 0.2rem 0.65rem;
        }
        .sl-shield {
          width: 58px; height: 58px; border-radius: 1rem;
          background: rgba(99,102,241,0.2); border: 1px solid rgba(99,102,241,0.35);
          display: flex; align-items: center; justify-content: center;
          color: #a5b4fc; margin-bottom: 1.25rem;
        }
        .sl-headline { font-size: 2rem; font-weight: 800; color: #fff; line-height: 1.15; margin-bottom: 0.75rem; }
        .sl-desc { font-size: 0.9rem; color: #94a3b8; line-height: 1.65; margin-bottom: 2rem; }
        .sl-info-cards { display: flex; flex-direction: column; gap: 0.75rem; }
        .sl-info-card {
          display: flex; align-items: center; gap: 0.85rem;
          padding: 0.75rem 1rem; border-radius: 0.75rem;
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08);
        }
        .sl-info-icon { font-size: 1.2rem; flex-shrink: 0; }
        .sl-info-title { font-size: 0.85rem; font-weight: 600; color: #e2e8f0; margin-bottom: 0.15rem; }
        .sl-info-desc  { font-size: 0.75rem; color: #64748b; }

        /* Right Panel */
        .sl-right {
          flex: 1; display: flex; align-items: center; justify-content: center;
          padding: 2rem 1.5rem;
        }
        .sl-form-card {
          width: 100%; max-width: 420px;
          background: #fff; border-radius: 1.5rem;
          border: 1px solid #e2e8f0;
          padding: 2.5rem 2rem;
          box-shadow: 0 8px 40px rgba(0,0,0,0.08);
        }
        .sl-form-title { font-size: 1.6rem; font-weight: 800; color: #1e293b; margin-bottom: 0.35rem; }
        .sl-form-sub   { font-size: 0.85rem; color: #64748b; margin-bottom: 2rem; line-height: 1.5; }
        .sl-form { display: flex; flex-direction: column; gap: 1.1rem; }

        /* Field */
        .sl-field { display: flex; flex-direction: column; gap: 0.35rem; }
        .sl-label { font-size: 0.82rem; font-weight: 600; color: #374151; }
        .sl-label-row { display: flex; justify-content: space-between; align-items: center; }
        .sl-forgot { font-size: 0.78rem; color: #6366f1; background: none; border: none; cursor: pointer; font-weight: 500; }
        .sl-forgot:hover { text-decoration: underline; }

        .sl-input-wrap {
          position: relative; display: flex; align-items: center;
          border: 1.5px solid #e2e8f0; border-radius: 0.75rem; background: #f8fafc;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .sl-input-wrap:focus-within {
          border-color: #6366f1; background: #fff;
          box-shadow: 0 0 0 3px rgba(99,102,241,0.12);
        }
        .sl-input-error { border-color: #ef4444 !important; }
        .sl-input-error:focus-within { box-shadow: 0 0 0 3px rgba(239,68,68,0.12) !important; }

        .sl-input-icon { position: absolute; left: 0.9rem; color: #94a3b8; display: flex; pointer-events: none; }
        .sl-input {
          flex: 1; padding: 0.8rem 2.5rem 0.8rem 2.75rem;
          background: none; border: none; outline: none;
          font-size: 0.9rem; color: #1e293b;
        }
        .sl-input::placeholder { color: #94a3b8; }
        .sl-input-status {
          position: absolute; right: 0.9rem;
          font-size: 0.8rem; font-weight: 700;
        }
        .sl-valid   { color: #22c55e; }
        .sl-invalid { color: #ef4444; }
        .sl-eye-btn {
          position: absolute; right: 0.9rem; background: none; border: none;
          cursor: pointer; color: #94a3b8; display: flex; padding: 0.2rem;
          transition: color 0.2s;
        }
        .sl-eye-btn:hover { color: #475569; }

        .sl-field-error { font-size: 0.75rem; color: #ef4444; font-weight: 500; }
        .sl-field-hint  { font-size: 0.72rem; color: #94a3b8; }

        /* Error box */
        .sl-error-box {
          display: flex; align-items: center; gap: 0.5rem;
          padding: 0.75rem 1rem; border-radius: 0.65rem;
          background: #fef2f2; border: 1px solid #fecaca;
          color: #b91c1c; font-size: 0.82rem; font-weight: 500;
        }

        /* Submit */
        .sl-submit {
          padding: 0.875rem; border-radius: 0.85rem; border: none;
          background: linear-gradient(135deg, #6366f1, #4f46e5);
          color: #fff; font-size: 0.925rem; font-weight: 700;
          cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem;
          transition: all 0.2s;
          box-shadow: 0 4px 16px rgba(99,102,241,0.35);
        }
        .sl-submit:hover:not(:disabled) {
          background: linear-gradient(135deg, #4f46e5, #4338ca);
          box-shadow: 0 6px 20px rgba(99,102,241,0.45);
          transform: translateY(-1px);
        }
        .sl-submit:disabled { opacity: 0.7; cursor: not-allowed; transform: none; }
        .sl-spinner {
          width: 16px; height: 16px; border-radius: 50%;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          animation: spin 0.7s linear infinite;
          flex-shrink: 0;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* Divider */
        .sl-divider {
          display: flex; align-items: center; gap: 0.75rem;
          color: #cbd5e1; font-size: 0.78rem;
        }
        .sl-divider::before, .sl-divider::after { content: ''; flex: 1; height: 1px; background: #e2e8f0; }
        .sl-divider span { white-space: nowrap; }

        /* Google btn */
        .sl-google-btn {
          display: flex; align-items: center; justify-content: center; gap: 0.65rem;
          padding: 0.8rem; border-radius: 0.85rem;
          border: 1.5px solid #e2e8f0; background: #fff;
          font-size: 0.875rem; font-weight: 600; color: #374151;
          cursor: pointer; transition: all 0.2s;
        }
        .sl-google-btn:hover { border-color: #cbd5e1; background: #f8fafc; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }

        /* Footer */
        .sl-footer-note { text-align: center; margin-top: 1.5rem; font-size: 0.8rem; color: #94a3b8; }
        .sl-link { color: #6366f1; font-weight: 600; text-decoration: none; }
        .sl-link:hover { text-decoration: underline; }

        /* Responsive */
        @media (max-width: 768px) {
          .sl-root { flex-direction: column; }
          .sl-left { width: 100%; padding: 2.5rem 1.5rem; }
          .sl-left-inner { max-width: 100%; }
          .sl-info-cards { display: none; }
          .sl-right { padding: 1.5rem 1rem; }
        }
      `}</style>
    </div>
  );
}
