"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

/* ── Mock student data (replace with real DB later) ── */
const MOCK_STATS = [
  { label: "Books Borrowed",   value: "3",  icon: "📚", color: "#6366f1", bg: "#eef2ff" },
  { label: "Active Seat",      value: "1",  icon: "🪑", color: "#22c55e", bg: "#f0fdf4" },
  { label: "Days as Member",   value: "142",icon: "📅", color: "#f59e0b", bg: "#fffbeb" },
  { label: "Books Returned",   value: "18", icon: "✅", color: "#0ea5e9", bg: "#f0f9ff" },
];

const ACTIVITY = [
  { action: "Reserved Seat R1-3A",          time: "Today, 9:15 AM",   icon: "🪑" },
  { action: "Borrowed 'Introduction to Algorithms'", time: "Apr 10, 2:30 PM",  icon: "📖" },
  { action: "Renewed 'Fluid Mechanics'",    time: "Apr 08, 11:00 AM", icon: "🔄" },
  { action: "Returned 'Clean Code'",         time: "Apr 05, 4:45 PM",  icon: "✅" },
  { action: "QR Check-in – Room 2",          time: "Apr 03, 10:00 AM", icon: "📱" },
];

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  if (status === "loading" || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const user     = session.user;
  const initials = user.name?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || "?";
  const rollNo   = user.email?.split("@")[0] || "—";

  return (
    <>
      <Navbar activePage="" forceDark={true} />

      <div className="prof-root">
        {/* ── Hero Banner ── */}
        <div className="prof-banner">
          <div className="prof-banner-glow" />
          <div className="prof-banner-content">
            {/* Avatar */}
            <div className="prof-avatar-wrap">
              {user.image ? (
                <img src={user.image} alt={user.name} className="prof-avatar-img" referrerPolicy="no-referrer" />
              ) : (
                <div className="prof-avatar-fallback">{initials}</div>
              )}
              <span className="prof-avatar-badge">✓</span>
            </div>

            <div className="prof-hero-info">
              <h1 className="prof-name">{user.name}</h1>
              <p className="prof-email">{user.email}</p>
              <div className="prof-tags">
                <span className="prof-tag prof-tag-green">NITC Student</span>
                <span className="prof-tag prof-tag-blue">Active Member</span>
              </div>
            </div>

            <Link href="/dashboard" className="prof-dashboard-btn">
              📊 My Dashboard
            </Link>
          </div>
        </div>

        <div className="prof-body">
          {/* Stats */}
          <div className="prof-stats">
            {MOCK_STATS.map(s => (
              <div key={s.label} className="prof-stat-card" style={{ "--ac": s.color, "--ab": s.bg }}>
                <div className="prof-stat-ico" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
                <div className="prof-stat-val" style={{ color: s.color }}>{s.value}</div>
                <div className="prof-stat-lbl">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="prof-grid">
            {/* Account Details */}
            <div className="prof-card">
              <h3 className="prof-card-title">👤 Account Details</h3>
              <div className="prof-detail-list">
                {[
                  ["Full Name",     user.name],
                  ["Email",         user.email],
                  ["Roll Number",   rollNo.toUpperCase()],
                  ["Institution",   "NIT Calicut"],
                  ["Member Since",  "November 2023"],
                  ["Library Card",  `LIB-${rollNo.slice(-6).toUpperCase()}`],
                ].map(([label, value]) => (
                  <div key={label} className="prof-detail-row">
                    <span className="prof-detail-label">{label}</span>
                    <span className="prof-detail-value">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Library Card */}
            <div className="lib-card-wrap">
              <div className="lib-card">
                <div className="lib-card-header">
                  <span className="lib-card-logo">Librigo</span>
                  <span className="lib-card-type">Student Library Card</span>
                </div>
                <div className="lib-card-avatar">
                  {user.image
                    ? <img src={user.image} alt={user.name} className="lib-card-img" referrerPolicy="no-referrer" />
                    : <div className="lib-card-initials">{initials}</div>}
                </div>
                <div className="lib-card-name">{user.name?.toUpperCase()}</div>
                <div className="lib-card-id">LIB-{rollNo.slice(-6).toUpperCase()}</div>
                <div className="lib-card-footer">
                  <span>NIT Calicut</span>
                  <span>Valid: 2023–2027</span>
                </div>
                <div className="lib-card-shine" />
              </div>

              {/* Preferences card */}
              <div className="prof-card" style={{ marginTop: "1.25rem" }}>
                <h3 className="prof-card-title">⚙️ Preferences</h3>
                <div className="pref-list">
                  {[
                    ["Email Notifications", true],
                    ["Due Date Reminders",  true],
                    ["Seat Hold Alerts",    false],
                  ].map(([label, active]) => (
                    <div key={label} className="pref-row">
                      <span className="pref-label">{label}</span>
                      <div className={`pref-toggle ${active ? "pref-on" : ""}`}>
                        <div className="pref-thumb" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="prof-card">
            <h3 className="prof-card-title">🕒 Recent Activity</h3>
            <div className="activity-list">
              {ACTIVITY.map((a, i) => (
                <div key={i} className="activity-row">
                  <div className="activity-icon">{a.icon}</div>
                  <div className="activity-info">
                    <p className="activity-action">{a.action}</p>
                    <p className="activity-time">{a.time}</p>
                  </div>
                  {i === 0 && <span className="activity-new">New</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .prof-root { min-height: 100vh; background: #f8fafc; font-family: 'Inter', system-ui, sans-serif; }

        /* Banner */
        .prof-banner {
          position: relative; overflow: hidden;
          background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 55%, #0f172a 100%);
          padding: 3rem 2rem 4rem;
        }
        .prof-banner-glow {
          position: absolute; inset: 0; pointer-events: none;
          background: radial-gradient(ellipse at 30% 50%, rgba(99,102,241,0.2) 0%, transparent 60%),
                      radial-gradient(ellipse at 80% 20%, rgba(16,185,129,0.12) 0%, transparent 50%);
        }
        .prof-banner-content {
          position: relative; max-width: 900px; margin: 0 auto;
          display: flex; align-items: center; gap: 2rem; flex-wrap: wrap;
        }
        .prof-avatar-wrap { position: relative; flex-shrink: 0; }
        .prof-avatar-img, .prof-avatar-fallback {
          width: 100px; height: 100px; border-radius: 50%;
          border: 4px solid rgba(255,255,255,0.2);
          box-shadow: 0 0 0 4px rgba(99,102,241,0.3);
        }
        .prof-avatar-img { object-fit: cover; display: block; }
        .prof-avatar-fallback {
          background: linear-gradient(135deg,#6366f1,#8b5cf6);
          display: flex; align-items: center; justify-content: center;
          font-size: 2rem; font-weight: 900; color: #fff;
        }
        .prof-avatar-badge {
          position: absolute; bottom: 4px; right: 4px;
          width: 24px; height: 24px; border-radius: 50%;
          background: #22c55e; border: 3px solid #0f172a;
          display: flex; align-items: center; justify-content: center;
          font-size: 0.6rem; color: #fff; font-weight: 800;
        }
        .prof-hero-info { flex: 1; min-width: 0; }
        .prof-name  { font-size: clamp(1.4rem, 3vw, 2rem); font-weight: 900; color: #fff; margin-bottom: 0.25rem; }
        .prof-email { font-size: 0.875rem; color: #94a3b8; margin-bottom: 0.75rem; }
        .prof-tags  { display: flex; gap: 0.5rem; flex-wrap: wrap; }
        .prof-tag   { font-size: 0.68rem; font-weight: 700; letter-spacing: 0.05em; padding: 0.2rem 0.7rem; border-radius: 9999px; }
        .prof-tag-green { background: rgba(34,197,94,0.2); color: #4ade80; border: 1px solid rgba(34,197,94,0.3); }
        .prof-tag-blue  { background: rgba(99,102,241,0.2); color: #a5b4fc; border: 1px solid rgba(99,102,241,0.3); }
        .prof-dashboard-btn {
          padding: 0.7rem 1.4rem; border-radius: 0.85rem;
          background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2);
          color: #fff; font-size: 0.875rem; font-weight: 600;
          text-decoration: none; white-space: nowrap;
          backdrop-filter: blur(8px);
          transition: all 0.2s;
        }
        .prof-dashboard-btn:hover { background: rgba(255,255,255,0.18); border-color: rgba(255,255,255,0.35); }

        /* Body */
        .prof-body { max-width: 900px; margin: -2rem auto 4rem; padding: 0 1.5rem; display: flex; flex-direction: column; gap: 1.25rem; }

        /* Stats */
        .prof-stats { display: grid; grid-template-columns: repeat(4,1fr); gap: 1rem; }
        .prof-stat-card {
          background: #fff; border: 1px solid #e2e8f0; border-radius: 1.1rem;
          padding: 1.25rem; text-align: center;
          border-top: 3px solid var(--ac);
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .prof-stat-card:hover { transform: translateY(-3px); box-shadow: 0 10px 28px rgba(0,0,0,0.09); }
        .prof-stat-ico { width: 40px; height: 40px; border-radius: 0.75rem; display: flex; align-items: center; justify-content: center; font-size: 1.1rem; margin: 0 auto 0.6rem; }
        .prof-stat-val { font-size: 1.8rem; font-weight: 900; line-height: 1; margin-bottom: 0.25rem; }
        .prof-stat-lbl { font-size: 0.72rem; color: #94a3b8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }

        /* Grid */
        .prof-grid { display: grid; grid-template-columns: 1fr 300px; gap: 1.25rem; }

        /* Card */
        .prof-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 1.1rem; padding: 1.35rem; box-shadow: 0 1px 5px rgba(0,0,0,0.04); }
        .prof-card-title { font-size: 0.95rem; font-weight: 700; color: #1e293b; margin-bottom: 1rem; }

        /* Detail list */
        .prof-detail-list { display: flex; flex-direction: column; }
        .prof-detail-row { display: flex; justify-content: space-between; align-items: center; padding: 0.65rem 0; border-bottom: 1px solid #f8fafc; font-size: 0.85rem; }
        .prof-detail-row:last-child { border-bottom: none; }
        .prof-detail-label { color: #94a3b8; font-weight: 500; }
        .prof-detail-value { font-weight: 600; color: #1e293b; text-align: right; max-width: 220px; word-break: break-all; }

        /* Library Card */
        .lib-card-wrap { display: flex; flex-direction: column; }
        .lib-card {
          position: relative; overflow: hidden;
          background: linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4f46e5 100%);
          border-radius: 1.1rem; padding: 1.5rem;
          box-shadow: 0 10px 30px rgba(99,102,241,0.35);
          color: #fff;
        }
        .lib-card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; }
        .lib-card-logo   { font-size: 1.1rem; font-weight: 900; letter-spacing: -0.02em; }
        .lib-card-type   { font-size: 0.65rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #a5b4fc; }
        .lib-card-avatar { margin-bottom: 0.75rem; }
        .lib-card-img, .lib-card-initials { width: 52px; height: 52px; border-radius: 50%; border: 2px solid rgba(255,255,255,0.3); }
        .lib-card-img    { object-fit: cover; display: block; }
        .lib-card-initials { background: rgba(255,255,255,0.15); display: flex; align-items: center; justify-content: center; font-size: 1rem; font-weight: 800; }
        .lib-card-name   { font-size: 0.85rem; font-weight: 800; letter-spacing: 0.05em; margin-bottom: 0.2rem; }
        .lib-card-id     { font-size: 0.72rem; color: #a5b4fc; font-family: monospace; letter-spacing: 0.1em; margin-bottom: 1rem; }
        .lib-card-footer { display: flex; justify-content: space-between; font-size: 0.7rem; color: #c4b5fd; }
        .lib-card-shine  {
          position: absolute; top: -60%; right: -30%;
          width: 120px; height: 200%;
          background: linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.08) 50%, transparent 60%);
          transform: rotate(15deg); pointer-events: none;
        }

        /* Preferences */
        .pref-list { display: flex; flex-direction: column; gap: 0.75rem; }
        .pref-row  { display: flex; align-items: center; justify-content: space-between; }
        .pref-label{ font-size: 0.84rem; color: #374151; }
        .pref-toggle { width: 38px; height: 21px; border-radius: 9999px; background: #e2e8f0; position: relative; cursor: pointer; transition: background 0.2s; flex-shrink: 0; }
        .pref-on     { background: #22c55e; }
        .pref-thumb  { position: absolute; top: 3px; left: 3px; width: 15px; height: 15px; border-radius: 50%; background: #fff; transition: transform 0.2s; box-shadow: 0 1px 3px rgba(0,0,0,0.2); }
        .pref-on .pref-thumb { transform: translateX(17px); }

        /* Activity */
        .activity-list { display: flex; flex-direction: column; gap: 0; }
        .activity-row  { display: flex; align-items: center; gap: 1rem; padding: 0.85rem 0; border-bottom: 1px solid #f8fafc; }
        .activity-row:last-child { border-bottom: none; }
        .activity-icon { width: 36px; height: 36px; border-radius: 0.65rem; background: #f1f5f9; display: flex; align-items: center; justify-content: center; font-size: 1rem; flex-shrink: 0; }
        .activity-info { flex: 1; min-width: 0; }
        .activity-action { font-size: 0.84rem; font-weight: 600; color: #1e293b; }
        .activity-time   { font-size: 0.73rem; color: #94a3b8; margin-top: 0.1rem; }
        .activity-new    { font-size: 0.65rem; font-weight: 700; background: #dcfce7; color: #15803d; padding: 0.15rem 0.5rem; border-radius: 9999px; flex-shrink: 0; }

        @media (max-width: 768px) {
          .prof-stats { grid-template-columns: repeat(2,1fr); }
          .prof-grid  { grid-template-columns: 1fr; }
          .prof-banner-content { flex-direction: column; align-items: flex-start; }
        }
      `}</style>
    </>
  );
}
