"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { getUserBookings, releaseSeat, extendSeat } from "@/app/actions/seatActions";
import { createReport } from "@/app/actions/reportActions";

/* ── Mock Data ── */
const SEAT_BOOKING = {
  seatId:    "R1-3A",
  room:      "Room 1 · Ground Floor (A/C)",
  bookedAt:  "Today, 9:15 AM",
  duration:  "3 hours",
  expiresAt: "Today, 12:15 PM",
  features:  ["Power Outlet", "WiFi 6", "Wide Desk"],
  msLeft:    2 * 60 * 60 * 1000 + 44 * 60 * 1000, // 2h 44m from now
};

const BORROWED_BOOKS = [
  {
    id: 1, title: "Introduction to Algorithms", author: "Cormen et al.",
    cat: "CS", issuedOn: "Apr 10, 2026", dueDate: "Apr 24, 2026",
    daysLeft: 12, renewals: 1, maxRenewals: 2,
    color: "from-violet-600 to-indigo-700",
  },
  {
    id: 2, title: "Signals & Systems", author: "Alan V. Oppenheim",
    cat: "EC", issuedOn: "Apr 05, 2026", dueDate: "Apr 19, 2026",
    daysLeft: 7, renewals: 0, maxRenewals: 2,
    color: "from-emerald-500 to-teal-600",
  },
  {
    id: 3, title: "Fluid Mechanics", author: "Frank M. White",
    cat: "ME", issuedOn: "Mar 28, 2026", dueDate: "Apr 11, 2026",
    daysLeft: -1, renewals: 2, maxRenewals: 2,
    color: "from-rose-500 to-pink-600",
  },
];

const HISTORY = [
  { title: "Clean Code",          author: "Robert C. Martin", returnedOn: "Apr 05, 2026", status: "returned" },
  { title: "Operating System Concepts", author: "Silberschatz", returnedOn: "Mar 20, 2026", status: "returned" },
  { title: "Database System Concepts",  author: "Silberschatz", returnedOn: "Feb 28, 2026", status: "returned" },
];

/* ── Renew confirmation state ── */
function BookCard({ book, onRenew }) {
  const urgency = book.daysLeft < 0 ? "overdue" : book.daysLeft <= 3 ? "urgent" : "ok";
  const canRenew = book.renewals < book.maxRenewals && book.daysLeft >= 0;

  const urgencyStyles = {
    overdue: { bar: "#ef4444", bg: "#fef2f2", badge: "OVERDUE",   badgeBg: "#fef2f2", badgeColor: "#b91c1c", badgeBorder: "#fecaca" },
    urgent:  { bar: "#f59e0b", bg: "#fffbeb", badge: "DUE SOON",  badgeBg: "#fffbeb", badgeColor: "#92400e", badgeBorder: "#fde68a" },
    ok:      { bar: "#22c55e", bg: "#f0fdf4", badge: "ON LOAN",   badgeBg: "#f0fdf4", badgeColor: "#15803d", badgeBorder: "#bbf7d0" },
  }[urgency];

  return (
    <div className="book-card">
      {/* Cover strip */}
      <div className={`book-strip bg-gradient-to-b ${book.color}`}>
        <div className="book-strip-spine" />
        <div className="book-strip-title">{book.title}</div>
      </div>

      {/* Status bar */}
      <div className="book-status-bar" style={{ background: urgencyStyles.bar }} />

      <div className="book-body">
        {/* Badge */}
        <span className="book-badge" style={{ background: urgencyStyles.badgeBg, color: urgencyStyles.badgeColor, border: `1px solid ${urgencyStyles.badgeBorder}` }}>
          {urgencyStyles.badge}
        </span>

        <div className="book-cat">{book.cat}</div>
        <h3 className="book-title">{book.title}</h3>
        <p className="book-author">by {book.author}</p>

        <div className="book-dates">
          <div className="book-date-row">
            <span className="book-date-label">Issued</span>
            <span className="book-date-val">{book.issuedOn}</span>
          </div>
          <div className="book-date-row">
            <span className="book-date-label">Due</span>
            <span className="book-date-val" style={{ color: urgencyStyles.bar, fontWeight: 700 }}>{book.dueDate}</span>
          </div>
        </div>

        {/* Days left pill */}
        <div className="days-left-wrap">
          <div className="days-left-pill" style={{ background: urgencyStyles.bg, color: urgencyStyles.bar }}>
            {book.daysLeft < 0
              ? `${Math.abs(book.daysLeft)} day${Math.abs(book.daysLeft) > 1 ? "s" : ""} overdue`
              : book.daysLeft === 0
              ? "Due today!"
              : `${book.daysLeft} days remaining`}
          </div>
        </div>

        {/* Progress bar */}
        <div className="days-prog-bg">
          <div className="days-prog-fill" style={{ width: `${Math.min(100, Math.max(2, (1 - book.daysLeft / 14) * 100))}%`, background: urgencyStyles.bar }} />
        </div>

        <div className="book-footer">
          <span className="renewals-txt">Renewals: {book.renewals}/{book.maxRenewals}</span>
          {canRenew ? (
            <button className="renew-btn" onClick={() => onRenew(book.id)}>🔄 Renew</button>
          ) : (
            <span className="no-renew">{book.daysLeft < 0 ? "Return ASAP" : "Max renewed"}</span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function StudentDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [books, setBooks] = useState(BORROWED_BOOKS);
  const [renewed, setRenewed] = useState({});
  const [extendModal, setExtendModal] = useState(false);
  const [reportModal, setReportModal] = useState(false);
  const [reportForm, setReportForm] = useState({ title: "", type: "Infrastructure", location: "", severity: "Medium" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [myBookings, setMyBookings] = useState([]);

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  useEffect(() => {
    if (session) {
      getUserBookings().then(setMyBookings);
    }
  }, [session]);

  if (status === "loading" || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const user = session.user;
  const firstName = user.name?.split(" ")[0] || "Student";

  const handleRenew = (id) => {
    setBooks(prev => prev.map(b =>
      b.id === id
        ? { ...b, daysLeft: b.daysLeft + 14, renewals: b.renewals + 1, dueDate: "May 05, 2026" }
        : b
    ));
    setRenewed(prev => ({ ...prev, [id]: true }));
    setTimeout(() => setRenewed(prev => ({ ...prev, [id]: false })), 2500);
  };

  const handleReleaseSeat = async (bookingId) => {
    if (!confirm("Are you sure you want to release this seat?")) return;
    try {
      const res = await releaseSeat(bookingId);
      if (res.success) {
        setMyBookings(prev => prev.filter(b => b.id !== bookingId));
      } else {
        alert("Failed to release: " + res.error);
      }
    } catch (err) {
      alert("Error releasing seat.");
    }
  };

  const activeBooking = myBookings.length > 0 ? myBookings[0] : null;

  const handleExtendSeat = async (minutes) => {
    if (!activeBooking) return;
    try {
      const res = await extendSeat(activeBooking.id, minutes);
      if (res.success) {
        getUserBookings().then(setMyBookings);
        setExtendModal(false);
      } else {
        alert("Failed to extend: " + res.error);
      }
    } catch (err) {
      alert("Error extending seat.");
    }
  };

  const handleReportIssue = async (e) => {
    e.preventDefault();
    if (!reportForm.title || !reportForm.location) return alert("Please fill in all fields.");
    setIsSubmitting(true);
    try {
      const res = await createReport(reportForm);
      if (res.success) {
        alert("Issue reported successfully. Staff will look into it!");
        setReportModal(false);
        setReportForm({ title: "", type: "Infrastructure", location: "", severity: "Medium" });
      } else {
        alert("Failed to report: " + res.error);
      }
    } catch (err) {
      alert("Error reporting issue.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const overdueCount = books.filter(b => b.daysLeft < 0).length;
  const urgentCount  = books.filter(b => b.daysLeft >= 0 && b.daysLeft <= 3).length;

  return (
    <>
      <Navbar activePage="" forceDark={true} />

      <div className="dash-root">
        {/* ── Header ── */}
        <div className="dash-header">
          <div className="dash-header-bg" />
          <div className="dash-header-content">
            <div>
              <p className="dash-greeting">Good {new Date().getHours() < 12 ? "Morning" : new Date().getHours() < 17 ? "Afternoon" : "Evening"}, {firstName} 👋</p>
              <h1 className="dash-title">My Dashboard</h1>
              <p className="dash-sub">Your library activity at a glance</p>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setReportModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-full text-xs font-bold transition-all"
              >
                <span>⚠️</span> Report Issue
              </button>
              <Link href="/profile" className="dash-profile-btn">
                {user.image
                  ? <img src={user.image} alt={user.name} className="dash-profile-img" referrerPolicy="no-referrer" />
                  : <div className="dash-profile-fallback">{user.name?.slice(0,2).toUpperCase()}</div>}
                <span>{user.name?.split(" ")[0]}</span>
              </Link>
            </div>
          </div>

          {/* Alert banner */}
          {(overdueCount > 0 || urgentCount > 0) && (
            <div className="dash-alert">
              <span>⚠️</span>
              <span>
                {overdueCount > 0 && <strong>{overdueCount} overdue book{overdueCount > 1 ? "s" : ""}. </strong>}
                {urgentCount > 0 && <strong>{urgentCount} book{urgentCount > 1 ? "s" : ""} due within 3 days. </strong>}
                Please return or renew soon.
              </span>
            </div>
          )}
        </div>

        <div className="dash-body">

          {/* ── Active Seat Booking ── */}
          <section>
            <h2 className="section-title">🪑 Active Seat Booking</h2>
            {myBookings.length > 0 ? myBookings.map((booking) => {
              const msLeft = new Date(booking.endTime).getTime() - Date.now();
              return (
                <div key={booking.id} className="seat-booking-card">
                  <div className="seat-booking-left">
                    <div className="seat-id-badge">{booking.seat.id}</div>
                    <div className="seat-info">
                      <h3 className="seat-name">Seat {booking.seat.id}</h3>
                      <p className="seat-room">{booking.seat.zone} (Floor {booking.seat.floor})</p>
                      <div className="seat-features">
                        <span className="seat-feat">Real-time DB Record</span>
                      </div>
                      <div className="seat-time-row">
                        <span className="seat-time-item">📅 Booked: <strong>{new Date(booking.startTime).toLocaleTimeString()}</strong></span>
                        <span className="seat-time-item">🔚 Expires: <strong>{new Date(booking.endTime).toLocaleTimeString()}</strong></span>
                        <span className="seat-time-item">Status: <strong>{booking.status}</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="seat-countdown-wrap">
                    <div className="seat-actions" style={{ marginTop: '1rem' }}>
                      <button className="seat-btn-extend" onClick={() => setExtendModal(true)}>Extend Stay</button>
                      <button className="seat-btn-release" onClick={() => handleReleaseSeat(booking.id)}>Release Seat</button>
                    </div>
                  </div>
                </div>
              );
            }) : (
              <div className="seat-booking-card" style={{ padding: '2rem', textAlign: 'center', opacity: 0.8 }}>
                <p>You have no active seat reservations.</p>
                <Link href="/seats" className="seat-btn-extend" style={{ marginTop: '1rem', display: 'inline-block' }}>Reserve a Seat</Link>
              </div>
            )}
          </section>

          {/* ── Borrowed Books ── */}
          <section>
            <div className="section-head">
              <h2 className="section-title">📚 Borrowed Books</h2>
              <span className="section-count">{books.length} active</span>
            </div>

            {/* Renew toast */}
            {Object.values(renewed).some(Boolean) && (
              <div className="renew-toast">✅ Book renewed successfully! New due date: May 05, 2026</div>
            )}

            <div className="books-grid">
              {books.map(book => (
                <BookCard key={book.id} book={book} onRenew={handleRenew} />
              ))}
            </div>
          </section>

          {/* ── Borrowing History ── */}
          <section>
            <h2 className="section-title">🕒 Borrowing History</h2>
            <div className="history-card">
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Book Title</th>
                    <th>Author</th>
                    <th>Returned On</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {HISTORY.map((h, i) => (
                    <tr key={i}>
                      <td className="fw6">{h.title}</td>
                      <td className="muted">{h.author}</td>
                      <td className="muted">{h.returnedOn}</td>
                      <td>
                        <span className="returned-badge">✓ Returned</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

        </div>
      </div>

      {/* Extend modal */}
      {extendModal && (
        <div className="modal-overlay" onClick={() => setExtendModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <h3 className="modal-title">Extend Seat Booking</h3>
              <button className="modal-close" onClick={() => setExtendModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <p className="modal-sub">Choose an extension duration:</p>
              <div className="extend-options">
                {[
                  { label: "30 minutes", val: 30 },
                  { label: "1 hour", val: 60 },
                  { label: "2 hours", val: 120 }
                ].map(opt => (
                  <button key={opt.label} className="extend-opt" onClick={() => handleExtendSeat(opt.val)}>+ {opt.label}</button>
                ))}
              </div>
              <p className="modal-note">⚠ Extension subject to session limits. Max total cumulative session length: 3.5 hours.</p>
            </div>
          </div>
        </div>
      )}

      {/* Report Issue Modal */}
      {reportModal && (
        <div className="modal-overlay" onClick={() => setReportModal(false)}>
          <div className="modal-box max-w-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <h3 className="modal-title">🚨 Report an Issue</h3>
              <button className="modal-close" onClick={() => setReportModal(false)}>✕</button>
            </div>
            <form onSubmit={handleReportIssue} className="modal-body">
              <p className="modal-sub">Found a problem in the library? Let our staff know immediately.</p>
              
              <div className="grid grid-cols-1 gap-4 mt-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Issue Category</label>
                  <select 
                    value={reportForm.type}
                    onChange={e => setReportForm({...reportForm, type: e.target.value})}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-indigo-500 transition-all font-medium"
                  >
                    <option value="Infrastructure">Infrastructure (Chair/Table/Light)</option>
                    <option value="IT">IT & Connectivity (WiFi/QR/Scanner)</option>
                    <option value="Book Damage">Book Damage (Torn/Missing Pages)</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Describe the Problem</label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. Broken chair leg, WiFi not working..."
                    value={reportForm.title}
                    onChange={e => setReportForm({...reportForm, title: e.target.value})}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-indigo-500 transition-all font-medium"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Location</label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. Seat R1-2C, Near Entrance..."
                    value={reportForm.location}
                    onChange={e => setReportForm({...reportForm, location: e.target.value})}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-indigo-500 transition-all font-medium"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Severity</label>
                  <div className="flex gap-2">
                    {["Low", "Medium", "High"].map(s => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setReportForm({...reportForm, severity: s})}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                          reportForm.severity === s 
                          ? (s === "High" ? "bg-rose-500 border-rose-600 text-white shadow-lg shadow-rose-200" : s === "Medium" ? "bg-amber-500 border-amber-600 text-white shadow-lg shadow-amber-200" : "bg-emerald-500 border-emerald-600 text-white shadow-lg shadow-emerald-200")
                          : "bg-gray-50 border-gray-200 text-gray-400"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isSubmitting}
                className={`mt-4 w-full py-3.5 rounded-xl text-sm font-bold text-white transition-all shadow-lg ${
                  isSubmitting ? "bg-gray-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200"
                }`}
              >
                {isSubmitting ? "Submitting Report..." : "Submit Issue Report"}
              </button>
            </form>
          </div>
        </div>
      )}

      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        .dash-root { min-height: 100vh; background: #f8fafc; font-family: 'Inter', system-ui, sans-serif; }

        /* Header */
        .dash-header { position: relative; overflow: hidden; background: linear-gradient(135deg,#0f172a 0%,#1e1b4b 55%,#0f172a 100%); padding: 2.5rem 2rem 3.5rem; }
        .dash-header-bg { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at 20% 50%,rgba(16,185,129,0.15) 0%,transparent 55%), radial-gradient(ellipse at 80% 20%,rgba(99,102,241,0.18) 0%,transparent 55%); }
        .dash-header-content { position: relative; max-width: 1000px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
        .dash-greeting { font-size: 0.85rem; color: #94a3b8; margin-bottom: 0.25rem; }
        .dash-title    { font-size: clamp(1.6rem,4vw,2.4rem); font-weight: 900; color: #fff; line-height: 1.1; margin-bottom: 0.25rem; }
        .dash-sub      { font-size: 0.85rem; color: #64748b; }
        .dash-profile-btn { display: flex; align-items: center; gap: 0.6rem; padding: 0.5rem 1rem 0.5rem 0.5rem; border-radius: 9999px; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.15); color: #fff; font-size: 0.84rem; font-weight: 600; text-decoration: none; transition: all 0.2s; }
        .dash-profile-btn:hover { background: rgba(255,255,255,0.18); }
        .dash-profile-img      { width: 32px; height: 32px; border-radius: 50%; object-fit: cover; }
        .dash-profile-fallback { width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg,#6366f1,#8b5cf6); display: flex; align-items: center; justify-content: center; font-size: 0.7rem; font-weight: 800; color: #fff; }

        .dash-alert { position: relative; max-width: 1000px; margin: 1rem auto 0; display: flex; align-items: center; gap: 0.65rem; padding: 0.75rem 1.1rem; border-radius: 0.75rem; background: rgba(239,68,68,0.15); border: 1px solid rgba(239,68,68,0.35); color: #fca5a5; font-size: 0.84rem; }

        /* Body */
        .dash-body { max-width: 1000px; margin: -2rem auto 4rem; padding: 0 1.5rem; display: flex; flex-direction: column; gap: 2rem; }

        /* Section */
        .section-title { font-size: 1.05rem; font-weight: 800; color: #1e293b; margin-bottom: 1rem; }
        .section-head  { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1rem; }
        .section-count { font-size: 0.75rem; font-weight: 700; background: #eef2ff; color: #4338ca; padding: 0.2rem 0.65rem; border-radius: 9999px; }

        /* Seat Booking Card */
        .seat-booking-card {
          background: #fff; border: 1px solid #e2e8f0; border-radius: 1.25rem;
          padding: 1.75rem;
          display: flex; align-items: flex-start; justify-content: space-between;
          gap: 2rem; flex-wrap: wrap;
          box-shadow: 0 4px 20px rgba(99,102,241,0.1);
          border-left: 5px solid #6366f1;
        }
        .seat-booking-left { display: flex; align-items: flex-start; gap: 1.25rem; flex: 1; min-width: 0; flex-wrap: wrap; }
        .seat-id-badge { width: 64px; height: 64px; border-radius: 1rem; background: linear-gradient(135deg,#6366f1,#8b5cf6); display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 900; color: #fff; text-align: center; flex-shrink: 0; box-shadow: 0 6px 18px rgba(99,102,241,0.4); }
        .seat-info { flex: 1; min-width: 0; }
        .seat-name { font-size: 1.2rem; font-weight: 800; color: #1e293b; margin-bottom: 0.2rem; }
        .seat-room { font-size: 0.84rem; color: #64748b; margin-bottom: 0.65rem; }
        .seat-features { display: flex; flex-wrap: wrap; gap: 0.35rem; margin-bottom: 0.85rem; }
        .seat-feat { font-size: 0.7rem; font-weight: 600; background: #eef2ff; color: #4338ca; border: 1px solid #c7d2fe; padding: 0.18rem 0.55rem; border-radius: 9999px; }
        .seat-time-row { display: flex; flex-wrap: wrap; gap: 0.75rem 1.25rem; }
        .seat-time-item { font-size: 0.8rem; color: #64748b; }

        /* Countdown */
        .seat-countdown-wrap { text-align: center; flex-shrink: 0; }
        .countdown-label   { font-size: 0.7rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #94a3b8; margin-bottom: 0.65rem; }
        .countdown-display { display: flex; align-items: center; gap: 0.35rem; justify-content: center; margin-bottom: 1.1rem; }
        .countdown-block   { display: flex; flex-direction: column; align-items: center; background: #0f172a; border-radius: 0.75rem; padding: 0.7rem 0.85rem; min-width: 58px; }
        .countdown-num     { font-size: 1.6rem; font-weight: 900; color: #a5b4fc; font-family: 'Courier New', monospace; line-height: 1; }
        .countdown-unit    { font-size: 0.55rem; color: #475569; font-weight: 700; letter-spacing: 0.1em; margin-top: 0.15rem; }
        .countdown-sep     { font-size: 1.6rem; font-weight: 900; color: #334155; line-height: 1; padding-bottom: 0.5rem; }
        .seat-actions      { display: flex; gap: 0.5rem; justify-content: center; }
        .seat-btn-extend   { padding: 0.5rem 1rem; border-radius: 0.6rem; border: none; background: linear-gradient(135deg,#6366f1,#4f46e5); color: #fff; font-size: 0.8rem; font-weight: 700; cursor: pointer; transition: all 0.15s; }
        .seat-btn-extend:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(99,102,241,0.4); }
        .seat-btn-release  { padding: 0.5rem 1rem; border-radius: 0.6rem; border: 1px solid #e2e8f0; background: #f8fafc; color: #64748b; font-size: 0.8rem; font-weight: 600; cursor: pointer; transition: all 0.15s; }
        .seat-btn-release:hover { background: #fef2f2; border-color: #fecaca; color: #b91c1c; }

        /* Book cards grid */
        .books-grid { display: grid; grid-template-columns: repeat(auto-fill,minmax(260px,1fr)); gap: 1.1rem; }
        .book-card  { background: #fff; border: 1px solid #e2e8f0; border-radius: 1.1rem; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.05); transition: transform 0.2s, box-shadow 0.2s; display: flex; flex-direction: column; }
        .book-card:hover { transform: translateY(-3px); box-shadow: 0 10px 28px rgba(0,0,0,0.1); }
        .book-strip { height: 100px; position: relative; display: flex; align-items: flex-end; padding: 0.65rem; }
        .book-strip-spine { position: absolute; top: 0; left: 0; width: 7px; height: 100%; background: rgba(0,0,0,0.2); }
        .book-strip-title { font-size: 0.7rem; font-weight: 700; color: rgba(255,255,255,0.9); text-shadow: 0 1px 4px rgba(0,0,0,0.4); line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
        .book-status-bar { height: 3px; }
        .book-body   { padding: 0.9rem; flex: 1; display: flex; flex-direction: column; gap: 0.35rem; position: relative; }
        .book-badge  { position: absolute; top: 0.7rem; right: 0.7rem; font-size: 0.6rem; font-weight: 800; letter-spacing: 0.06em; padding: 0.18rem 0.5rem; border-radius: 9999px; }
        .book-cat    { font-size: 0.65rem; font-weight: 800; letter-spacing: 0.08em; color: #6366f1; text-transform: uppercase; }
        .book-title  { font-size: 0.87rem; font-weight: 800; color: #1e293b; line-height: 1.3; padding-right: 3rem; }
        .book-author { font-size: 0.76rem; color: #94a3b8; }
        .book-dates  { display: flex; flex-direction: column; gap: 0.25rem; margin: 0.35rem 0; padding: 0.6rem; background: #f8fafc; border-radius: 0.6rem; border: 1px solid #f1f5f9; }
        .book-date-row { display: flex; justify-content: space-between; align-items: center; font-size: 0.76rem; }
        .book-date-label { color: #94a3b8; }
        .book-date-val   { color: #374151; font-weight: 500; }
        .days-left-wrap  { }
        .days-left-pill  { display: inline-block; font-size: 0.75rem; font-weight: 700; padding: 0.3rem 0.75rem; border-radius: 9999px; }
        .days-prog-bg    { height: 5px; background: #f1f5f9; border-radius: 9999px; overflow: hidden; margin: 0.35rem 0; }
        .days-prog-fill  { height: 100%; border-radius: 9999px; transition: width 0.5s ease; }
        .book-footer     { display: flex; align-items: center; justify-content: space-between; margin-top: auto; padding-top: 0.5rem; border-top: 1px solid #f1f5f9; }
        .renewals-txt    { font-size: 0.72rem; color: #94a3b8; }
        .renew-btn       { padding: 0.3rem 0.75rem; border-radius: 0.5rem; border: none; background: linear-gradient(135deg,#6366f1,#4f46e5); color: #fff; font-size: 0.75rem; font-weight: 700; cursor: pointer; transition: all 0.15s; }
        .renew-btn:hover { transform: translateY(-1px); box-shadow: 0 3px 10px rgba(99,102,241,0.35); }
        .no-renew        { font-size: 0.72rem; color: #94a3b8; font-style: italic; }

        /* Toast */
        .renew-toast { padding: 0.75rem 1rem; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 0.75rem; color: #15803d; font-size: 0.84rem; font-weight: 600; margin-bottom: 1rem; }

        /* History */
        .history-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 1.1rem; overflow: hidden; box-shadow: 0 1px 5px rgba(0,0,0,0.04); }
        .history-table { width: 100%; border-collapse: collapse; font-size: 0.84rem; }
        .history-table th { text-align: left; padding: 0.65rem 1rem; font-size: 0.68rem; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.06em; background: #fafafa; border-bottom: 1px solid #f1f5f9; white-space: nowrap; }
        .history-table td { padding: 0.8rem 1rem; border-bottom: 1px solid #f8fafc; vertical-align: middle; color: #374151; }
        .history-table tr:last-child td { border-bottom: none; }
        .history-table tbody tr:hover td { background: #fafafa; }
        .returned-badge { display: inline-block; font-size: 0.7rem; font-weight: 700; background: #f0fdf4; color: #15803d; border: 1px solid #bbf7d0; padding: 0.2rem 0.6rem; border-radius: 9999px; }
        .fw6 { font-weight: 600; }
        .muted{ color: #64748b; }

        /* Modal */
        .modal-overlay { position: fixed; inset: 0; background: rgba(15,23,42,0.5); backdrop-filter: blur(4px); z-index: 100; display: flex; align-items: center; justify-content: center; padding: 1rem; }
        .modal-box { background: #fff; border-radius: 1.25rem; width: 100%; max-width: 400px; box-shadow: 0 20px 60px rgba(0,0,0,0.2); animation: popIn 0.2s ease; }
        @keyframes popIn { from { opacity:0; transform: scale(0.95) translateY(10px); } to { opacity:1; transform: none; } }
        .modal-head { display: flex; align-items: center; justify-content: space-between; padding: 1.25rem 1.5rem; border-bottom: 1px solid #f1f5f9; }
        .modal-title { font-size: 1rem; font-weight: 800; color: #1e293b; }
        .modal-close { background: none; border: none; font-size: 1rem; color: #94a3b8; cursor: pointer; }
        .modal-body  { padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem; }
        .modal-sub   { font-size: 0.85rem; color: #64748b; }
        .extend-options { display: flex; flex-direction: column; gap: 0.5rem; }
        .extend-opt { padding: 0.75rem 1rem; border-radius: 0.75rem; border: 1.5px solid #e2e8f0; background: #f8fafc; font-size: 0.875rem; font-weight: 600; color: #1e293b; cursor: pointer; text-align: left; transition: all 0.15s; }
        .extend-opt:hover { border-color: #6366f1; background: #eef2ff; color: #4338ca; }
        .modal-note { font-size: 0.75rem; color: #f59e0b; }

        @media (max-width: 700px) {
          .seat-booking-card { flex-direction: column; }
          .seat-countdown-wrap { width: 100%; }
          .books-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </>
  );
}
