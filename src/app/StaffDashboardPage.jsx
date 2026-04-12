"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { getAvailableSeats } from "@/app/actions/seatActions";
import { getAllReports, updateReportStatus } from "@/app/actions/reportActions";

/* ══════════════════════════════════════
   DATA
══════════════════════════════════════ */
const INITIAL_ALERTS = [
  { id: 1, status: "Overdue", badge: "danger", userId: "STU-8821", issue: "Book Overdue (3 Days)", location: '"Signals & Systems"', action: "Send Reminder", resolved: false },
  { id: 2, status: "Timeout", badge: "warning", userId: "STU-4199", issue: "QR Session Expired", location: "Seat R1-3A (Room 1)", action: "Clear Seat", resolved: false },
  { id: 3, status: "Report", badge: "warning", userId: "STU-9022", issue: "Broken Desk Lamp", location: "Seat N-42 (North Wing)", action: "Mark Out of Order", resolved: false },
  { id: 4, status: "Ready", badge: "success", userId: "STU-1102", issue: "Hold Ready for Pickup", location: '"Introduction to Algorithms"', action: "Confirm Pickup", resolved: false },
  { id: 5, status: "Overdue", badge: "danger", userId: "STU-3301", issue: "Book Overdue (7 Days)", location: '"Fluid Mechanics"', action: "Issue Fine", resolved: false },
  { id: 6, status: "Report", badge: "warning", userId: "STU-7712", issue: "Torn Pages Reported", location: '"Control Systems Engineering"', action: "Mark Damaged", resolved: false },
  { id: 7, status: "Ready", badge: "success", userId: "STU-5540", issue: "Hold Ready for Pickup", location: '"Database System Concepts"', action: "Confirm Pickup", resolved: false },
];

const INITIAL_BOOKS = [
  { id: 1, title: "Introduction to Algorithms", author: "Cormen et al.", total: 4, avail: 1, cat: "CS", isbn: "978-0262046305", status: "active" },
  { id: 2, title: "Signals & Systems", author: "Oppenheim", total: 3, avail: 0, cat: "EC", isbn: "978-0138147570", status: "active" },
  { id: 3, title: "Fluid Mechanics", author: "Frank M. White", total: 5, avail: 3, cat: "ME", isbn: "978-0073398273", status: "active" },
  { id: 4, title: "Structural Analysis", author: "R.C. Hibbeler", total: 2, avail: 2, cat: "CE", isbn: "978-0134610672", status: "active" },
  { id: 5, title: "Clean Code", author: "Robert C. Martin", total: 3, avail: 2, cat: "CS", isbn: "978-0132350884", status: "active" },
  { id: 6, title: "Microelectronic Circuits", author: "Sedra & Smith", total: 4, avail: 4, cat: "EC", isbn: "978-0199339136", status: "active" },
  { id: 7, title: "Control Systems Engineering", author: "Norman S. Nise", total: 3, avail: 1, cat: "EC", isbn: "978-1118170519", status: "active" },
  { id: 8, title: "Database System Concepts", author: "Silberschatz", total: 2, avail: 1, cat: "CS", isbn: "978-0073523323", status: "active" },
  { id: 9, title: "Engineering Electromagnetics", author: "William Hayt Jr.", total: 3, avail: 3, cat: "EC", isbn: "978-0073380667", status: "active" },
  { id: 10, title: "Thermodynamics: An Engineering Approach", author: "Yunus Çengel", total: 4, avail: 2, cat: "ME", isbn: "978-0073398174", status: "active" },
  { id: 11, title: "Operating System Concepts", author: "Silberschatz", total: 3, avail: 0, cat: "CS", isbn: "978-1118063330", status: "active" },
  { id: 12, title: "Geotechnical Engineering", author: "Braja M. Das", total: 2, avail: 1, cat: "CE", isbn: "978-1305970939", status: "withdrawn" },
];

const INITIAL_USERS = [
  { id: "STU-8821", name: "Aryan Mehta", role: "Student", dept: "CSE", year: "3rd", status: "active", books: 2, overdue: 1 },
  { id: "STU-4199", name: "Priya Nair", role: "Student", dept: "ECE", year: "2nd", status: "active", books: 1, overdue: 0 },
  { id: "STU-9022", name: "Rahul Kumar", role: "Student", dept: "ME", year: "4th", status: "active", books: 3, overdue: 0 },
  { id: "STU-1102", name: "Sneha Pillai", role: "Student", dept: "CE", year: "1st", status: "active", books: 1, overdue: 0 },
  { id: "STU-3301", name: "Aditya Sharma", role: "Student", dept: "CSE", year: "3rd", status: "suspended", books: 1, overdue: 2 },
  { id: "STU-7712", name: "Lakshmi Raj", role: "Student", dept: "ECE", year: "2nd", status: "active", books: 2, overdue: 0 },
  { id: "STU-5540", name: "Kiran Nambiar", role: "Student", dept: "ME", year: "4th", status: "active", books: 0, overdue: 0 },
  { id: "FAC-0012", name: "Dr. Suresh V.", role: "Faculty", dept: "CSE", year: "—", status: "active", books: 5, overdue: 0 },
  { id: "FAC-0034", name: "Prof. Asha M.", role: "Faculty", dept: "ECE", year: "—", status: "active", books: 3, overdue: 0 },
  { id: "STU-2291", name: "Vishnu Gopalan", role: "Student", dept: "CE", year: "2nd", status: "active", books: 1, overdue: 0 },
];

const INITIAL_REPORTS = [
  { id: 1, type: "Infrastructure", severity: "High", title: "Broken chair near window", location: "Room 1 · Seat R1-2C", reporter: "STU-4199", date: "Apr 11", status: "open" },
  { id: 2, type: "Book Damage", severity: "Medium", title: "Torn pages in textbook", location: "EC shelf · Rack 3B", reporter: "STU-7712", date: "Apr 11", status: "open" },
  { id: 3, type: "Infrastructure", severity: "Low", title: "AC not cooling properly", location: "Room 2 · North Side", reporter: "STU-9022", date: "Apr 10", status: "in-progress" },
  { id: 4, type: "IT", severity: "Medium", title: "QR scanner offline", location: "Main Entrance", reporter: "FAC-0012", date: "Apr 10", status: "in-progress" },
  { id: 5, type: "Book Damage", severity: "Low", title: "Missing pages in CS book", location: "CS shelf · Rack 1A", reporter: "STU-8821", date: "Apr 09", status: "resolved" },
  { id: 6, type: "Infrastructure", severity: "High", title: "Light tube flickering", location: "Room 2 · Seat R2-4G", reporter: "STU-3301", date: "Apr 09", status: "open" },
];

// These are the baseline generated IDs. Statuses will be injected dynamically
function generateSeatIds(roomId, rows, cols) {
  const out = [];
  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= cols; c++) {
      out.push({ id: `${roomId}-${r}${String.fromCharCode(64 + c)}`, row: r, col: c });
    }
  }
  return out;
}
const ROOM1_BASE = generateSeatIds("R1", 6, 8);
const ROOM2_BASE = generateSeatIds("R2", 5, 10);

const BADGE_STYLE = {
  danger: { bg: "#fef2f2", color: "#b91c1c", border: "#fecaca" },
  warning: { bg: "#fffbeb", color: "#92400e", border: "#fde68a" },
  success: { bg: "#f0fdf4", color: "#15803d", border: "#bbf7d0" },
  info: { bg: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe" },
};

const SEV_COLOR = { High: "#ef4444", Medium: "#f59e0b", Low: "#22c55e" };

/* ══════════════════════════════════════
   MODAL
══════════════════════════════════════ */
function Modal({ title, children, onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <h3 className="modal-title">{title}</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════
   SECTION: DASHBOARD
══════════════════════════════════════ */
function DashboardView({ alerts, reports, books, setActive, r1Seats, r2Seats, onAdvanceReport }) {
  const pending = reports.filter(a => a.status !== "resolved").length;

  const floors = [
    { name: "Room 1 · Ground Floor (A/C)", seats: r1Seats },
    { name: "Room 2 · First Floor (Silent)", seats: r2Seats },
  ];

  return (
    <div className="view-body">
      {/* Stats */}
      <div className="stats-grid">
        {[
          { label: "Current Occupancy", value: "68%", trend: "↑ 12% from yesterday", up: true, icon: "🪑", color: "#6366f1", bg: "#eef2ff" },
          { label: "Active QR Sessions", value: "42", trend: "📍 45 check-ins today", up: true, icon: "📱", color: "#22c55e", bg: "#f0fdf4" },
          { label: "Overdue Books", value: "18", trend: "⚠ Requires action", err: true, icon: "📕", color: "#ef4444", bg: "#fef2f2" },
          { label: "Pending Pickups", value: "24", trend: "Shelf B near capacity", icon: "📦", color: "#f59e0b", bg: "#fffbeb" },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ "--a": s.color, "--ab": s.bg }}>
            <div className="stat-top">
              <div className="stat-ico" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
              <div className="stat-val" style={{ color: s.color }}>{s.value}</div>
            </div>
            <div className="stat-lbl">{s.label}</div>
            <div className={`stat-trend ${s.err ? "trend-err" : s.up ? "trend-up" : ""}`}>{s.trend}</div>
          </div>
        ))}
      </div>

      <div className="two-col">
        {/* Alerts table */}
        <div className="card">
          <div className="card-head">
            <div><h3 className="card-title">🚨 Action Items & Alerts</h3>
              <p className="card-sub">{pending} pending</p></div>
            <button className="btn-outline" onClick={() => setActive("reports")}>View All</button>
          </div>
          <div className="table-wrap">
            <table className="tbl">
              <thead><tr><th>Severity</th><th>User</th><th>Issue</th><th>Location</th><th>Action</th></tr></thead>
              <tbody>
                {reports.slice(0, 5).map(row => (
                  <tr key={row.id}>
                    <td><span className="badge-chip" style={{
                      background: row.severity === "High" ? "#fef2f2" : row.severity === "Medium" ? "#fffbeb" : "#f0fdf4",
                      color: row.severity === "High" ? "#b91c1c" : row.severity === "Medium" ? "#92400e" : "#15803d",
                      border: `1px solid ${row.severity === "High" ? "#fecaca" : row.severity === "Medium" ? "#fde68a" : "#bbf7d0"}`
                    }}>{row.severity}</span></td>
                    <td><span className="uid-chip">{row.reporter.email.split("@")[0]}</span></td>
                    <td className="fw5">{row.title}</td>
                    <td className="muted small">{row.location}</td>
                    <td>
                      {row.status === "resolved"
                        ? <span className="done-chip">✓ Done</span>
                        : <button className="act-btn" onClick={() => onAdvanceReport(row.id, row.status)}>
                          {row.status === "open" ? "→ Start" : "✓ Resolve"}
                        </button>
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Side */}
        <div className="side-stack">
          {/* Floor traffic */}
          <div className="card">
            <div className="card-head">
              <h3 className="card-title">🏢 Floor Traffic</h3>
              <button className="link-sm" onClick={() => setActive("map")}>View Map →</button>
            </div>
            {floors.map(f => {
              const occ = f.seats.filter(s => s.status === "occupied" || s.status === "reserved").length;
              const pct = Math.round((occ / f.seats.length) * 100);
              const c = pct < 50 ? "#22c55e" : pct < 75 ? "#f59e0b" : "#ef4444";
              return (
                <div key={f.name} className="floor-item">
                  <div className="floor-row">
                    <span className="floor-name">{f.name}</span>
                    <span className="floor-pct" style={{ color: c }}>{pct}%</span>
                  </div>
                  <div className="prog-bg"><div className="prog-fill" style={{ width: `${pct}%`, background: c }} /></div>
                  <span className="floor-tag" style={{ color: c }}>● {pct < 50 ? "Low" : pct < 75 ? "Moderate" : "High"} Traffic</span>
                </div>
              );
            })}
          </div>

          {/* Inventory */}
          <div className="card">
            <div className="card-head">
              <h3 className="card-title">📚 Inventory</h3>
              <button className="link-sm" onClick={() => setActive("books")}>Manage →</button>
            </div>
            <div className="book-list">
              {books.slice(0, 6).map(b => {
                const c = b.avail === 0 ? "#ef4444" : b.avail === b.total ? "#22c55e" : "#f59e0b";
                return (
                  <div key={b.id} className="book-row">
                    <div className="book-info">
                      <div className="book-title">{b.title}</div>
                      <div className="book-meta">{b.author} · <span className="cat-tag">{b.cat}</span></div>
                    </div>
                    <div className="avail-num" style={{ color: c }}>{b.avail}/{b.total}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════
   SECTION: FLOOR MAP
══════════════════════════════════════ */
function FloorMapView({ r1Seats, r2Seats }) {
  const [activeRoom, setActiveRoom] = useState(0);
  const rooms = [
    { label: "Room 1 · Ground Floor (A/C)", seats: r1Seats, rows: 6, cols: 8 },
    { label: "Room 2 · First Floor (Silent)", seats: r2Seats, rows: 5, cols: 10 },
  ];
  const room = rooms[activeRoom];
  const byRow = useMemo(() => {
    const m = {};
    room.seats.forEach(s => { if (!m[s.row]) m[s.row] = []; m[s.row].push(s); });
    return Object.values(m);
  }, [room]);
  const occ = room.seats.filter(s => s.status === "occupied").length;
  const res = room.seats.filter(s => s.status === "reserved").length;
  const avail = room.seats.filter(s => s.status === "available").length;
  const pct = Math.round(((occ + res) / room.seats.length) * 100);
  const barColor = pct < 50 ? "#22c55e" : pct < 75 ? "#f59e0b" : "#ef4444";

  return (
    <div className="view-body">
      <div className="room-tabs">
        {rooms.map((r, i) => (
          <button key={i} className={`room-tab ${activeRoom === i ? "room-tab-active" : ""}`} onClick={() => setActiveRoom(i)}>
            {r.label}
          </button>
        ))}
      </div>

      <div className="map-layout">
        <div className="card map-card">
          <div className="map-legend">
            {[["#86efac", "#4ade80", "Available"], ["#fca5a5", "#f87171", "Occupied"], ["#fcd34d", "#fbbf24", "Reserved"]].map(([bg, br, lbl]) => (
              <span key={lbl} className="legend-item">
                <span className="legend-dot" style={{ background: bg, border: `2px solid ${br}` }} />{lbl}
              </span>
            ))}
          </div>
          <div className="floor-scroll">
            <div className="floor-grid">
              <div className="col-headers">
                <div style={{ width: 28 }} />
                {room.seats.filter(s => s.row === 1).map(s => (
                  <div key={s.col} className="col-hdr">{String.fromCharCode(64 + s.col)}</div>
                ))}
              </div>
              {byRow.map(rowSeats => (
                <div key={rowSeats[0].row} className="seat-row-g">
                  <div className="row-lbl">{rowSeats[0].row}</div>
                  {rowSeats.map(seat => (
                    <div key={seat.id}
                      className={`seat-dot ${seat.status === "occupied" ? "s-occ" : seat.status === "reserved" ? "s-res" : "s-avail"}`}
                      title={`${seat.id} · ${seat.status}`}
                    />
                  ))}
                </div>
              ))}
              <div className="front-board">📋 FRONT BOARD</div>
            </div>
          </div>
        </div>

        <div className="side-stack">
          <div className="card">
            <h3 className="card-title" style={{ marginBottom: "1rem" }}>Live Occupancy</h3>
            <div className="occ-ring-wrap">
              <svg width="90" height="90" viewBox="0 0 90 90">
                <circle cx="45" cy="45" r="38" fill="none" stroke="#f1f5f9" strokeWidth="9" />
                <circle cx="45" cy="45" r="38" fill="none" stroke={barColor} strokeWidth="9"
                  strokeDasharray={`${2 * Math.PI * 38 * pct / 100} ${2 * Math.PI * 38}`}
                  strokeLinecap="round" transform="rotate(-90 45 45)"
                  style={{ transition: "stroke-dasharray 0.6s ease" }}
                />
              </svg>
              <div className="occ-ring-center">
                <span style={{ color: barColor, fontSize: "1.2rem", fontWeight: 900 }}>{pct}%</span>
                <span style={{ fontSize: "0.65rem", color: "#94a3b8" }}>Full</span>
              </div>
            </div>
            <div className="occ-legend">
              {[["#22c55e", "Available", avail], ["#ef4444", "Occupied", occ], ["#f59e0b", "Reserved", res]].map(([c, l, n]) => (
                <div key={l} className="occ-row"><span className="occ-dot" style={{ background: c }} /><span className="occ-l">{l}</span><span className="occ-n">{n}</span></div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="card-title" style={{ marginBottom: "0.75rem" }}>Quick Actions</h3>
            <div className="qa-btns">
              <button className="qa-btn">🔄 Refresh Map</button>
              <button className="qa-btn">📤 Export Report</button>
              <button className="qa-btn">🚨 Clear Expired Sessions</button>
              <Link href="/seats" className="qa-btn" style={{ textDecoration: "none", textAlign: "center" }}>👁 Student View →</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════
   SECTION: BOOK INVENTORY
══════════════════════════════════════ */
function BookInventoryView() {
  const [books, setBooks] = useState(INITIAL_BOOKS);
  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [modal, setModal] = useState(null); // "add" | {book}
  const [form, setForm] = useState({ title: "", author: "", cat: "CS", total: 1, isbn: "" });

  const filtered = useMemo(() => {
    let b = books;
    if (query) b = b.filter(x => x.title.toLowerCase().includes(query.toLowerCase()) || x.author.toLowerCase().includes(query.toLowerCase()));
    if (catFilter !== "All") b = b.filter(x => x.cat === catFilter);
    return b;
  }, [books, query, catFilter]);

  const handleAdd = () => {
    if (!form.title || !form.author) return;
    setBooks(p => [...p, { ...form, id: Date.now(), total: Number(form.total), avail: Number(form.total), status: "active" }]);
    setModal(null);
    setForm({ title: "", author: "", cat: "CS", total: 1, isbn: "" });
  };
  const toggleStatus = (id) => setBooks(p => p.map(b => b.id === id ? { ...b, status: b.status === "active" ? "withdrawn" : "active" } : b));

  return (
    <div className="view-body">
      <div className="toolbar">
        <div className="search-bar">
          <span className="search-ico">🔍</span>
          <input className="search-input" placeholder="Search title or author…" value={query} onChange={e => setQuery(e.target.value)} />
        </div>
        <div className="cat-pills">
          {["All", "CS", "EC", "ME", "CE"].map(c => (
            <button key={c} className={`pill ${catFilter === c ? "pill-active" : ""}`} onClick={() => setCatFilter(c)}>{c}</button>
          ))}
        </div>
        <button className="btn-primary" onClick={() => setModal("add")}>+ Add Book</button>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th>#</th><th>Title</th><th>Author</th><th>Cat</th><th>ISBN</th><th>Avail</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(b => {
                const c = b.avail === 0 ? "#ef4444" : b.avail < b.total ? "#f59e0b" : "#22c55e";
                return (
                  <tr key={b.id} className={b.status === "withdrawn" ? "row-dim" : ""}>
                    <td className="muted small">{b.id}</td>
                    <td className="fw5">{b.title}</td>
                    <td className="muted">{b.author}</td>
                    <td><span className="cat-tag">{b.cat}</span></td>
                    <td className="muted small">{b.isbn}</td>
                    <td><span className="avail-badge" style={{ color: c }}>{b.avail}/{b.total}</span></td>
                    <td>
                      <span className="badge-chip" style={b.status === "active" ? { background: "#f0fdf4", color: "#15803d", border: "1px solid #bbf7d0" } : { background: "#f8fafc", color: "#94a3b8", border: "1px solid #e2e8f0" }}>
                        {b.status === "active" ? "Active" : "Withdrawn"}
                      </span>
                    </td>
                    <td>
                      <div className="action-row">
                        <button className="icon-btn" title="Edit" onClick={() => setModal(b)}>✏️</button>
                        <button className="icon-btn" title={b.status === "active" ? "Withdraw" : "Restore"} onClick={() => toggleStatus(b.id)}>
                          {b.status === "active" ? "🚫" : "♻️"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      {modal === "add" && (
        <Modal title="Add New Book" onClose={() => setModal(null)}>
          <div className="form-fields">
            {[["title", "Title"], ["author", "Author"], ["isbn", "ISBN"]].map(([key, label]) => (
              <div key={key} className="form-field">
                <label className="form-label">{label}</label>
                <input className="form-input" value={form[key]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))} />
              </div>
            ))}
            <div className="form-row">
              <div className="form-field">
                <label className="form-label">Category</label>
                <select className="form-input" value={form.cat} onChange={e => setForm(p => ({ ...p, cat: e.target.value }))}>
                  {["CS", "EC", "ME", "CE"].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-field">
                <label className="form-label">Copies</label>
                <input className="form-input" type="number" min="1" value={form.total} onChange={e => setForm(p => ({ ...p, total: e.target.value }))} />
              </div>
            </div>
            <button className="btn-primary full-w" onClick={handleAdd}>Add Book</button>
          </div>
        </Modal>
      )}

      {/* Edit Modal */}
      {modal && modal !== "add" && (
        <Modal title={`Edit: ${modal.title}`} onClose={() => setModal(null)}>
          <div className="form-fields">
            <div className="form-field">
              <label className="form-label">Available Copies</label>
              <input className="form-input" type="number" min="0" max={modal.total}
                defaultValue={modal.avail}
                onChange={e => setBooks(p => p.map(b => b.id === modal.id ? { ...b, avail: Number(e.target.value) } : b))}
              />
            </div>
            <button className="btn-primary full-w" onClick={() => setModal(null)}>Save Changes</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ══════════════════════════════════════
   SECTION: USER MANAGEMENT
══════════════════════════════════════ */
function UserManagementView() {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [modal, setModal] = useState(null);

  const filtered = useMemo(() => {
    let u = users;
    if (query) u = u.filter(x => x.name.toLowerCase().includes(query.toLowerCase()) || x.id.toLowerCase().includes(query.toLowerCase()));
    if (roleFilter !== "All") u = u.filter(x => x.role === roleFilter);
    return u;
  }, [users, query, roleFilter]);

  const toggleSuspend = (id) => setUsers(p => p.map(u => u.id === id ? { ...u, status: u.status === "suspended" ? "active" : "suspended" } : u));

  return (
    <div className="view-body">
      <div className="toolbar">
        <div className="search-bar">
          <span className="search-ico">🔍</span>
          <input className="search-input" placeholder="Search by name or ID…" value={query} onChange={e => setQuery(e.target.value)} />
        </div>
        <div className="cat-pills">
          {["All", "Student", "Faculty"].map(r => (
            <button key={r} className={`pill ${roleFilter === r ? "pill-active" : ""}`} onClick={() => setRoleFilter(r)}>{r}</button>
          ))}
        </div>
        <div className="muted small">{filtered.length} users</div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="tbl">
            <thead><tr><th>User ID</th><th>Name</th><th>Role</th><th>Dept</th><th>Year</th><th>Books</th><th>Overdue</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id} className={u.status === "suspended" ? "row-dim" : ""}>
                  <td><span className="uid-chip">{u.id}</span></td>
                  <td className="fw5">{u.name}</td>
                  <td><span className="cat-tag" style={u.role === "Faculty" ? { background: "#f5f3ff", color: "#6d28d9", border: "1px solid #ddd6fe" } : {}}>{u.role}</span></td>
                  <td className="muted">{u.dept}</td>
                  <td className="muted">{u.year}</td>
                  <td><span className="fw5">{u.books}</span></td>
                  <td>
                    {u.overdue > 0
                      ? <span className="badge-chip" style={BADGE_STYLE.danger}>{u.overdue} overdue</span>
                      : <span className="muted">—</span>}
                  </td>
                  <td>
                    <span className="badge-chip" style={u.status === "active" ? { background: "#f0fdf4", color: "#15803d", border: "1px solid #bbf7d0" } : { background: "#fef2f2", color: "#b91c1c", border: "1px solid #fecaca" }}>
                      {u.status === "active" ? "Active" : "Suspended"}
                    </span>
                  </td>
                  <td>
                    <div className="action-row">
                      <button className="icon-btn" title="View" onClick={() => setModal(u)}>👁</button>
                      <button className="icon-btn" title={u.status === "active" ? "Suspend" : "Activate"} onClick={() => toggleSuspend(u.id)}>
                        {u.status === "active" ? "🔒" : "🔓"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <Modal title="User Profile" onClose={() => setModal(null)}>
          <div className="profile-card">
            <div className="profile-avatar-lg">{modal.name.split(" ").map(w => w[0]).join("").slice(0, 2)}</div>
            <h3 className="profile-name">{modal.name}</h3>
            <p className="profile-role">{modal.role} · {modal.dept} {modal.year !== "—" && `· ${modal.year} Year`}</p>
            <div className="profile-stats">
              {[["ID", modal.id], ["Books Checked Out", modal.books], ["Overdue", modal.overdue], ["Status", modal.status]].map(([l, v]) => (
                <div key={l} className="profile-stat"><div className="ps-label">{l}</div><div className="ps-val">{v}</div></div>
              ))}
            </div>
            <div className="form-row" style={{ marginTop: "1rem" }}>
              <button className="btn-outline full-w" onClick={() => { toggleSuspend(modal.id); setModal(null); }}>
                {modal.status === "active" ? "🔒 Suspend User" : "🔓 Reactivate User"}
              </button>
              <button className="btn-primary full-w" onClick={() => setModal(null)}>Close</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ══════════════════════════════════════
   SECTION: ISSUE REPORTS
══════════════════════════════════════ */
function IssueReportsView({ reports, onAdvanceReport }) {
  const [sevFilter, setSevFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [modal, setModal] = useState(null);

  const filtered = useMemo(() => {
    let r = reports;
    if (sevFilter !== "All") r = r.filter(x => x.severity === sevFilter);
    if (statusFilter !== "All") r = r.filter(x => x.status === statusFilter);
    return r;
  }, [reports, sevFilter, statusFilter]);

  const advance = (id, status) => onAdvanceReport(id, status);

  const STATUS_STYLE = {
    "open": { bg: "#fef2f2", color: "#b91c1c", border: "1px solid #fecaca", label: "Open" },
    "in-progress": { bg: "#fffbeb", color: "#92400e", border: "1px solid #fde68a", label: "In Progress" },
    "resolved": { bg: "#f0fdf4", color: "#15803d", border: "1px solid #bbf7d0", label: "Resolved" },
  };

  return (
    <div className="view-body">
      <div className="toolbar" style={{ flexWrap: "wrap" }}>
        <div className="cat-pills">
          <span className="muted small" style={{ marginRight: "0.25rem" }}>Severity:</span>
          {["All", "High", "Medium", "Low"].map(s => (
            <button key={s} className={`pill ${sevFilter === s ? "pill-active" : ""}`} onClick={() => setSevFilter(s)}>{s}</button>
          ))}
        </div>
        <div className="cat-pills">
          <span className="muted small" style={{ marginRight: "0.25rem" }}>Status:</span>
          {["All", "open", "in-progress", "resolved"].map(s => (
            <button key={s} className={`pill ${statusFilter === s ? "pill-active" : ""}`} onClick={() => setStatusFilter(s)}>{s}</button>
          ))}
        </div>
      </div>

      <div className="reports-grid">
        {filtered.map(r => (
          <div key={r.id} className="report-card">
            <div className="report-head">
              <div className="report-badges">
                <span className="badge-chip" style={{ background: `${SEV_COLOR[r.severity]}18`, color: SEV_COLOR[r.severity], border: `1px solid ${SEV_COLOR[r.severity]}40` }}>
                  {r.severity}
                </span>
                <span className="badge-chip" style={STATUS_STYLE[r.status]}>{STATUS_STYLE[r.status].label}</span>
              </div>
              <span className="report-type">{r.type}</span>
            </div>
            <h4 className="report-title">{r.title}</h4>
            <p className="report-loc">📍 {r.location}</p>
            <div className="report-footer">
              <div className="muted small">By {r.reporter.name || r.reporter.email.split("@")[0]} · {new Date(r.createdAt).toLocaleDateString()}</div>
              <div className="action-row">
                <button className="icon-btn" onClick={() => setModal(r)} title="Details">👁</button>
                {r.status !== "resolved" && (
                  <button className="act-btn" onClick={() => advance(r.id, r.status)}>
                    {r.status === "open" ? "→ Start" : "✓ Resolve"}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <Modal title="Report Details" onClose={() => setModal(null)}>
          <div className="form-fields">
            {[["Type", modal.type], ["Severity", modal.severity], ["Location", modal.location], ["Reported By", modal.reporter.name || modal.reporter.email], ["Date", new Date(modal.createdAt).toLocaleString()], ["Status", modal.status]].map(([l, v]) => (
              <div key={l} className="detail-row-modal"><span className="form-label">{l}</span><span className="fw5">{v}</span></div>
            ))}
            <p className="fw5" style={{ marginTop: "0.5rem" }}>{modal.title}</p>
            {modal.status !== "resolved" && (
              <button className="btn-primary full-w" onClick={() => { advance(modal.id, modal.status); setModal(null); }}>
                {modal.status === "open" ? "Mark In Progress" : "Mark Resolved"}
              </button>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ══════════════════════════════════════
   ROOT COMPONENT
══════════════════════════════════════ */
const NAV = [
  { id: "dashboard", emoji: "📊", label: "Dashboard" },
  { id: "map", emoji: "🪑", label: "Live Floor Map" },
  { id: "books", emoji: "📚", label: "Book Inventory" },
  { id: "users", emoji: "👥", label: "User Management" },
  { id: "reports", emoji: "⚠️", label: "Issue Reports" },
];

export default function StaffDashboardPage() {
  const [active, setActive] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [alerts] = useState(INITIAL_ALERTS);
  const [books]                 = useState(INITIAL_BOOKS);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [dbSeats, setDbSeats] = useState([]);
  const [dbReports, setDbReports] = useState([]);

  const [date, setDate] = useState("");

  // Polling database for seats and reports to show true live state
  useEffect(() => {
    function fetchData() {
      getAvailableSeats().then(setDbSeats);
      getAllReports().then(setDbReports);
    }
    fetchData();
    setDate(new Date().toLocaleDateString("en-IN", { 
      weekday: "long", year: "numeric", month: "long", day: "numeric" 
    }));
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleAdvanceReport = async (reportId, currentStatus) => {
    const nextStatus = currentStatus === "open" ? "in-progress" : "resolved";
    const res = await updateReportStatus(reportId, nextStatus);
    if (res.success) {
      getAllReports().then(setDbReports);
    } else {
      alert("Failed to update status: " + res.error);
    }
  };

  const getSeatStatus = (id) => dbSeats.find(s => s.id === id)?.status.toLowerCase() || "available";

  const r1Seats = useMemo(() => ROOM1_BASE.map(s => ({ ...s, status: getSeatStatus(s.id) })), [dbSeats]);
  const r2Seats = useMemo(() => ROOM2_BASE.map(s => ({ ...s, status: getSeatStatus(s.id) })), [dbSeats]);

  const VIEWS = {
    dashboard: <DashboardView
      alerts={INITIAL_ALERTS}
      reports={dbReports}
      books={books}
      setActive={setActive}
      r1Seats={r1Seats}
      r2Seats={r2Seats}
      onAdvanceReport={handleAdvanceReport}
    />,
    map: <FloorMapView r1Seats={r1Seats} r2Seats={r2Seats} />,
    books: <BookInventoryView />,
    users: <UserManagementView />,
    reports: <IssueReportsView
      reports={dbReports}
      onAdvanceReport={handleAdvanceReport}
    />,
  };

  const pageTitle = NAV.find(n => n.id === active)?.label || "Dashboard";

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  return (
    <div className="root">

      {/* MOBILE OVERLAY */}
      {isMobileMenuOpen && <div className="mobile-overlay" onClick={closeMobileMenu} />}

      {/* SIDEBAR */}
      <aside className={`sidebar ${collapsed ? "collapsed" : ""} ${isMobileMenuOpen ? "mob-open" : ""}`}>
        <div className="sb-brand">
          <div className="sb-icon">L</div>
          {!collapsed && <div><div className="sb-name">Librigo</div><div className="sb-sub">Staff Portal</div></div>}
          <button className="collapse-btn" onClick={() => setCollapsed(v => !v)}>{collapsed ? "›" : "‹"}</button>
        </div>
        <nav className="sb-nav">
          {NAV.map(n => (
            <button key={n.id} id={`nav-${n.id}`}
              className={`nav-link ${active === n.id ? "nav-active" : ""}`}
              onClick={() => { setActive(n.id); closeMobileMenu(); }} 
              title={collapsed ? n.label : ""}
            >
              <span className="nav-emoji">{n.emoji}</span>
              {!collapsed && <span>{n.label}</span>}
            </button>
          ))}
        </nav>
        <div className="sb-footer">
          <button className="nav-link" title={collapsed ? "Settings" : ""}>
            <span className="nav-emoji">⚙️</span>{!collapsed && <span>Settings</span>}
          </button>
          <Link href="/staff-login" className="nav-link nav-logout" title={collapsed ? "Logout" : ""}>
            <span className="nav-emoji">🚪</span>{!collapsed && <span>Secure Logout</span>}
          </Link>
        </div>
      </aside>

      {/* MAIN */}
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mob-menu-btn" onClick={() => setIsMobileMenuOpen(true)}>☰</button>
            <div>
              <h2 className="page-title">{pageTitle}</h2>
              <p className="page-date">{date}</p>
            </div>
          </div>
          <div className="topbar-right">
            <div className="profile-chip">
              <div className="avatar">MT</div>
              <div className="profile-text"><div className="pname">Mr Mihir Thomas</div><div className="prole">Head Librarian</div></div>
            </div>
          </div>
        </header>

        {VIEWS[active]}
      </main>

      {/* GLOBAL STYLES */}
      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #f1f5f9; font-family: 'Inter', system-ui, sans-serif; }

        .root { display: flex; min-height: 100vh; }

        /* — Sidebar — */
        .sidebar {
          width: 230px; flex-shrink: 0;
          background: linear-gradient(160deg, #0f172a 0%, #1e1b4b 100%);
          display: flex; flex-direction: column;
          position: sticky; top: 0; height: 100vh;
          transition: width 0.22s ease; overflow: hidden;
        }
        .collapsed { width: 64px; }

        .sb-brand { display: flex; align-items: center; gap: 0.75rem; padding: 1.15rem 0.9rem; border-bottom: 1px solid rgba(255,255,255,0.07); }
        .sb-icon { width: 34px; height: 34px; flex-shrink: 0; border-radius: 0.6rem; background: linear-gradient(135deg,#6366f1,#8b5cf6); display: flex; align-items: center; justify-content: center; font-size: 0.95rem; font-weight: 900; color: #fff; }
        .sb-name { font-size: 0.9rem; font-weight: 800; color: #fff; white-space: nowrap; }
        .sb-sub  { font-size: 0.62rem; color: #64748b; white-space: nowrap; margin-top: 1px; }
        .collapse-btn { margin-left: auto; flex-shrink: 0; background: none; border: none; color: #475569; cursor: pointer; font-size: 1rem; padding: 0.15rem 0.3rem; border-radius: 0.3rem; transition: color 0.15s; }
        .collapse-btn:hover { color: #94a3b8; }

        .sb-nav { flex: 1; padding: 0.65rem 0.5rem; display: flex; flex-direction: column; gap: 0.18rem; overflow-y: auto; }
        .nav-link { display: flex; align-items: center; gap: 0.7rem; padding: 0.6rem 0.8rem; border-radius: 0.6rem; background: none; border: none; color: #94a3b8; font-size: 0.84rem; font-weight: 500; cursor: pointer; text-align: left; width: 100%; text-decoration: none; transition: all 0.15s; white-space: nowrap; }
        .nav-link:hover { background: rgba(255,255,255,0.07); color: #e2e8f0; }
        .nav-active { background: rgba(99,102,241,0.22) !important; color: #a5b4fc !important; }
        .nav-emoji  { font-size: 1rem; flex-shrink: 0; }
        .nav-logout { color: #f87171 !important; }
        .nav-logout:hover { background: rgba(239,68,68,0.1) !important; }
        .sb-footer  { padding: 0.65rem 0.5rem; border-top: 1px solid rgba(255,255,255,0.07); display: flex; flex-direction: column; gap: 0.18rem; }

        /* — Main — */
        .main-area { flex: 1; min-width: 0; display: flex; flex-direction: column; }

        .topbar { background: #fff; border-bottom: 1px solid #e2e8f0; padding: 0.9rem 1.6rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap; position: sticky; top: 0; z-index: 20; box-shadow: 0 1px 0 #e2e8f0; }
        .page-title { font-size: 1.05rem; font-weight: 800; color: #1e293b; }
        .page-date  { font-size: 0.7rem; color: #94a3b8; margin-top: 0.1rem; }
        .topbar-right { display: flex; align-items: center; gap: 0.75rem; }
        .profile-chip { display: flex; align-items: center; gap: 0.6rem; background: #f8fafc; border: 1px solid #e2e8f0; padding: 0.4rem 0.9rem 0.4rem 0.5rem; border-radius: 9999px; }
        .avatar { width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg,#6366f1,#8b5cf6); display: flex; align-items: center; justify-content: center; font-size: 0.7rem; font-weight: 800; color: #fff; flex-shrink: 0; }
        .pname { font-size: 0.8rem; font-weight: 700; color: #1e293b; }
        .prole { font-size: 0.65rem; color: #94a3b8; }

        /* View body */
        .view-body { padding: 1.4rem 1.6rem 3rem; display: flex; flex-direction: column; gap: 1.25rem; }

        /* Stats */
        .stats-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 1rem; }
        .stat-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 1.1rem; padding: 1.1rem; border-top: 3px solid var(--a); box-shadow: 0 1px 4px rgba(0,0,0,0.04); transition: transform 0.2s, box-shadow 0.2s; }
        .stat-card:hover { transform: translateY(-3px); box-shadow: 0 10px 28px rgba(0,0,0,0.08); }
        .stat-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.65rem; }
        .stat-ico { width: 38px; height: 38px; border-radius: 0.65rem; display: flex; align-items: center; justify-content: center; font-size: 1rem; }
        .stat-val  { font-size: 1.8rem; font-weight: 900; line-height: 1; }
        .stat-lbl  { font-size: 0.7rem; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.25rem; }
        .stat-trend { font-size: 0.73rem; color: #64748b; }
        .trend-up  { color: #16a34a; }
        .trend-err { color: #b91c1c; }

        /* Two-col */
        .two-col { display: grid; grid-template-columns: 1fr 300px; gap: 1.15rem; }
        .side-stack { display: flex; flex-direction: column; gap: 1.15rem; }

        /* Card */
        .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 1.1rem; padding: 1.25rem; box-shadow: 0 1px 5px rgba(0,0,0,0.04); }
        .card-head { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 1rem; gap: 0.75rem; }
        .card-title { font-size: 0.93rem; font-weight: 700; color: #1e293b; }
        .card-sub   { font-size: 0.72rem; color: #94a3b8; margin-top: 0.12rem; }

        /* Table */
        .table-wrap { overflow-x: auto; border-radius: 0.75rem; border: 1px solid #f1f5f9; }
        .tbl { width: 100%; border-collapse: collapse; font-size: 0.82rem; }
        .tbl th { text-align: left; padding: 0.55rem 0.9rem; font-size: 0.67rem; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.06em; background: #fafafa; border-bottom: 1px solid #f1f5f9; white-space: nowrap; }
        .tbl td { padding: 0.75rem 0.9rem; border-bottom: 1px solid #f8fafc; color: #374151; vertical-align: middle; }
        .tbl tr:last-child td { border-bottom: none; }
        .tbl tbody tr:hover td { background: #fafafa; }
        .row-dim td { opacity: 0.4; }

        /* Atoms */
        .badge-chip { display: inline-block; font-size: 0.67rem; font-weight: 700; letter-spacing: 0.04em; padding: 0.2rem 0.6rem; border-radius: 9999px; white-space: nowrap; }
        .uid-chip   { font-size: 0.72rem; font-weight: 700; color: #6366f1; font-family: monospace; background: #eef2ff; padding: 0.15rem 0.45rem; border-radius: 0.3rem; white-space: nowrap; }
        .cat-tag    { display: inline-block; font-size: 0.65rem; font-weight: 700; background: #eef2ff; color: #4338ca; border: 1px solid #c7d2fe; padding: 0.1rem 0.45rem; border-radius: 9999px; }
        .avail-badge{ font-size: 0.9rem; font-weight: 800; }
        .done-chip  { display: inline-block; font-size: 0.7rem; font-weight: 700; color: #15803d; background: #dcfce7; padding: 0.2rem 0.6rem; border-radius: 9999px; }
        .fw5  { font-weight: 500; }
        .muted{ color: #64748b; }
        .small{ font-size: 0.78rem; }

        /* Buttons */
        .btn-primary { padding: 0.5rem 1rem; border-radius: 0.65rem; border: none; background: linear-gradient(135deg,#6366f1,#4f46e5); color: #fff; font-size: 0.82rem; font-weight: 700; cursor: pointer; white-space: nowrap; box-shadow: 0 3px 10px rgba(99,102,241,0.3); transition: all 0.15s; }
        .btn-primary:hover { background: linear-gradient(135deg,#4f46e5,#4338ca); box-shadow: 0 5px 14px rgba(99,102,241,0.4); transform: translateY(-1px); }
        .btn-outline { padding: 0.35rem 0.85rem; border-radius: 0.55rem; border: 1px solid #e2e8f0; background: #f8fafc; font-size: 0.78rem; font-weight: 600; color: #475569; cursor: pointer; white-space: nowrap; transition: all 0.15s; }
        .btn-outline:hover { background: #f1f5f9; border-color: #cbd5e1; color: #1e293b; }
        .full-w { width: 100%; }
        .link-sm { font-size: 0.77rem; font-weight: 600; color: #6366f1; background: none; border: none; cursor: pointer; white-space: nowrap; text-decoration: none; }
        .link-sm:hover { text-decoration: underline; }
        .act-btn { padding: 0.28rem 0.7rem; border-radius: 0.42rem; border: 1px solid #e2e8f0; background: #f8fafc; font-size: 0.74rem; font-weight: 600; color: #374151; cursor: pointer; white-space: nowrap; transition: all 0.15s; }
        .act-btn:hover { background: #6366f1; color: #fff; border-color: #6366f1; }
        .icon-btn { background: none; border: none; cursor: pointer; font-size: 0.95rem; padding: 0.15rem 0.2rem; border-radius: 0.3rem; transition: transform 0.1s; }
        .icon-btn:hover { transform: scale(1.2); }
        .action-row { display: flex; align-items: center; gap: 0.35rem; }

        /* Floor items */
        .floor-item { display: flex; flex-direction: column; gap: 0.3rem; margin-bottom: 0.85rem; }
        .floor-item:last-child { margin-bottom: 0; }
        .floor-row  { display: flex; justify-content: space-between; align-items: center; }
        .floor-name { font-size: 0.79rem; font-weight: 600; color: #1e293b; }
        .floor-pct  { font-size: 0.82rem; font-weight: 800; }
        .prog-bg    { height: 6px; background: #f1f5f9; border-radius: 9999px; overflow: hidden; }
        .prog-fill  { height: 100%; border-radius: 9999px; transition: width 0.6s ease; }
        .floor-tag  { font-size: 0.68rem; font-weight: 600; }

        /* Book list */
        .book-list { display: flex; flex-direction: column; }
        .book-row   { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; padding: 0.5rem 0; border-bottom: 1px solid #f8fafc; }
        .book-row:last-child { border-bottom: none; }
        .book-info  { min-width: 0; }
        .book-title { font-size: 0.79rem; font-weight: 600; color: #1e293b; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 190px; }
        .book-meta  { font-size: 0.68rem; color: #94a3b8; margin-top: 0.08rem; }
        .avail-num  { font-size: 0.88rem; font-weight: 800; flex-shrink: 0; }

        /* Toolbar */
        .toolbar { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; }
        .search-bar { display: flex; align-items: center; gap: 0.5rem; background: #fff; border: 1px solid #e2e8f0; border-radius: 0.65rem; padding: 0.45rem 0.85rem; flex: 1; min-width: 180px; }
        .search-ico   { color: #94a3b8; }
        .search-input { background: none; border: none; outline: none; font-size: 0.85rem; color: #1e293b; width: 100%; }
        .search-input::placeholder { color: #94a3b8; }
        .cat-pills    { display: flex; align-items: center; gap: 0.35rem; flex-wrap: wrap; }
        .pill { padding: 0.3rem 0.7rem; border-radius: 9999px; border: 1px solid #e2e8f0; background: #f8fafc; color: #64748b; font-size: 0.77rem; font-weight: 500; cursor: pointer; transition: all 0.15s; white-space: nowrap; }
        .pill:hover     { border-color: #a5b4fc; color: #4338ca; }
        .pill-active    { background: #6366f1; color: #fff; border-color: #6366f1; }
        .pill-active:hover { background: #4f46e5; }

        /* Room tabs */
        .room-tabs { display: flex; gap: 0.65rem; }
        .room-tab { padding: 0.6rem 1.2rem; border-radius: 0.75rem; border: 2px solid #e2e8f0; background: #fff; font-size: 0.84rem; font-weight: 600; color: #64748b; cursor: pointer; transition: all 0.15s; }
        .room-tab:hover { border-color: #a5b4fc; color: #4338ca; }
        .room-tab-active { border-color: #6366f1; background: #eef2ff; color: #4338ca; }

        /* Map */
        .map-layout { display: grid; grid-template-columns: 1fr 240px; gap: 1.25rem; }
        .map-card   { overflow: hidden; }
        .map-legend { display: flex; flex-wrap: wrap; gap: 0.5rem 1rem; margin-bottom: 0.85rem; }
        .legend-item { display: flex; align-items: center; gap: 0.35rem; font-size: 0.75rem; color: #64748b; }
        .legend-dot  { width: 14px; height: 14px; border-radius: 4px; flex-shrink: 0; }
        .floor-scroll{ overflow-x: auto; }
        .floor-grid  { display: flex; flex-direction: column; gap: 0.35rem; min-width: fit-content; }
        .col-headers { display: flex; align-items: center; gap: 0.35rem; margin-bottom: 0.2rem; }
        .col-hdr     { width: 30px; text-align: center; font-size: 0.65rem; font-weight: 700; color: #94a3b8; }
        .seat-row-g  { display: flex; align-items: center; gap: 0.35rem; }
        .row-lbl     { width: 22px; text-align: center; font-size: 0.65rem; font-weight: 700; color: #94a3b8; flex-shrink: 0; }
        .seat-dot    { width: 30px; height: 30px; border-radius: 6px; flex-shrink: 0; cursor: default; transition: transform 0.1s; }
        .seat-dot:hover { transform: scale(1.15); }
        .s-avail { background: #dcfce7; border: 2px solid #86efac; }
        .s-occ   { background: #fee2e2; border: 2px solid #fca5a5; }
        .s-res   { background: #fef3c7; border: 2px solid #fcd34d; }
        .front-board { margin-top: 0.75rem; padding: 0.45rem 1rem; background: #f1f5f9; border: 2px dashed #cbd5e1; border-radius: 0.5rem; text-align: center; font-size: 0.7rem; font-weight: 600; color: #64748b; letter-spacing: 0.05em; }

        /* Occ ring */
        .occ-ring-wrap { position: relative; width: 90px; height: 90px; margin: 0 auto 1rem; }
        .occ-ring-center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
        .occ-legend { display: flex; flex-direction: column; gap: 0.4rem; margin-top: 0.75rem; }
        .occ-row { display: flex; align-items: center; gap: 0.5rem; font-size: 0.78rem; }
        .occ-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
        .occ-l   { flex: 1; color: #64748b; }
        .occ-n   { font-weight: 700; color: #1e293b; }

        /* QA buttons */
        .qa-btns { display: flex; flex-direction: column; gap: 0.5rem; }
        .qa-btn  { padding: 0.6rem 0.85rem; border-radius: 0.65rem; border: 1px solid #e2e8f0; background: #f8fafc; font-size: 0.82rem; font-weight: 600; color: #374151; cursor: pointer; text-align: left; transition: all 0.15s; }
        .qa-btn:hover { background: #eef2ff; border-color: #c7d2fe; color: #4338ca; }

        /* Reports grid */
        .reports-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px,1fr)); gap: 1rem; }
        .report-card  { background: #fff; border: 1px solid #e2e8f0; border-radius: 1rem; padding: 1.1rem; box-shadow: 0 1px 4px rgba(0,0,0,0.04); transition: transform 0.2s, box-shadow 0.2s; display: flex; flex-direction: column; gap: 0.5rem; }
        .report-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.08); }
        .report-head { display: flex; align-items: center; justify-content: space-between; }
        .report-badges{ display: flex; gap: 0.35rem; }
        .report-type  { font-size: 0.68rem; font-weight: 600; color: #94a3b8; }
        .report-title { font-size: 0.87rem; font-weight: 700; color: #1e293b; }
        .report-loc   { font-size: 0.77rem; color: #64748b; }
        .report-footer{ display: flex; align-items: center; justify-content: space-between; margin-top: 0.25rem; }

        /* Modal */
        .modal-overlay { position: fixed; inset: 0; background: rgba(15,23,42,0.55); backdrop-filter: blur(4px); z-index: 100; display: flex; align-items: center; justify-content: center; padding: 1rem; }
        .modal-box { background: #fff; border-radius: 1.25rem; width: 100%; max-width: 440px; box-shadow: 0 20px 60px rgba(0,0,0,0.2); animation: modalIn 0.2s ease; }
        @keyframes modalIn { from { opacity:0; transform: scale(0.95) translateY(10px); } to { opacity:1; transform: none; } }
        .modal-head { display: flex; align-items: center; justify-content: space-between; padding: 1.25rem 1.5rem; border-bottom: 1px solid #f1f5f9; }
        .modal-title { font-size: 1rem; font-weight: 800; color: #1e293b; }
        .modal-close { background: none; border: none; font-size: 1rem; color: #94a3b8; cursor: pointer; padding: 0.2rem; transition: color 0.15s; }
        .modal-close:hover { color: #1e293b; }
        .modal-body { padding: 1.5rem; }

        /* Form */
        .form-fields { display: flex; flex-direction: column; gap: 1rem; }
        .form-field  { display: flex; flex-direction: column; gap: 0.3rem; }
        .form-row    { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
        .form-label  { font-size: 0.78rem; font-weight: 600; color: #374151; }
        .form-input  { padding: 0.62rem 0.85rem; border: 1.5px solid #e2e8f0; border-radius: 0.65rem; font-size: 0.875rem; color: #1e293b; outline: none; background: #f8fafc; transition: border-color 0.15s, box-shadow 0.15s; }
        .form-input:focus { border-color: #6366f1; background: #fff; box-shadow: 0 0 0 3px rgba(99,102,241,0.12); }

        /* Profile modal */
        .profile-card { display: flex; flex-direction: column; align-items: center; gap: 0.5rem; }
        .profile-avatar-lg { width: 60px; height: 60px; border-radius: 50%; background: linear-gradient(135deg,#6366f1,#8b5cf6); display: flex; align-items: center; justify-content: center; font-size: 1.2rem; font-weight: 800; color: #fff; }
        .profile-name  { font-size: 1.1rem; font-weight: 800; color: #1e293b; }
        .profile-role  { font-size: 0.8rem; color: #94a3b8; }
        .profile-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; width: 100%; margin-top: 0.75rem; }
        .profile-stat  { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 0.65rem; padding: 0.6rem; }
        .ps-label { font-size: 0.68rem; color: #94a3b8; font-weight: 600; text-transform: uppercase; margin-bottom: 0.2rem; }
        .ps-val   { font-size: 0.9rem; font-weight: 700; color: #1e293b; }
        .detail-row-modal { display: flex; justify-content: space-between; align-items: center; padding: 0.45rem 0; border-bottom: 1px solid #f8fafc; font-size: 0.83rem; }
        .detail-row-modal:last-of-type { border-bottom: none; }

        .mob-menu-btn { display: none; }
        .topbar-left { display: flex; align-items: center; }

        /* Responsive */
        @media (max-width: 1024px) { 
          .two-col { grid-template-columns: 1fr; } 
          .map-layout { grid-template-columns: 1fr; } 
        }
        @media (max-width: 768px) {
          .sidebar {
            position: fixed;
            left: 0; top: 0; bottom: 0;
            z-index: 1000;
            transform: translateX(-100%);
            transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            width: 260px;
          }
          .sidebar.mob-open { transform: translateX(0); }
          .collapsed { width: 260px; }
          .collapse-btn { display: none; }
          
          .mobile-overlay {
            position: fixed;
            inset: 0;
            background: rgba(15, 23, 42, 0.4);
            backdrop-filter: blur(2px);
            z-index: 999;
          }
          
          .mob-menu-btn {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 38px;
            height: 38px;
            background: #f1f5f9;
            border: 1px solid #e2e8f0;
            border-radius: 0.6rem;
            font-size: 1.25rem;
            cursor: pointer;
            margin-right: 0.75rem;
          }
          
          .topbar { padding: 0.75rem 1rem; }
          .topbar-left { display: flex; align-items: center; }
          .profile-text { display: none; }
          .profile-chip { padding: 0.3rem; }
          
          .stats-grid { grid-template-columns: repeat(2, 1fr); }
          .side-stack { display: grid; grid-template-columns: 1fr; }
          .view-body { padding: 1rem; }
          
          .toolbar { gap: 0.5rem; }
          .search-bar { min-width: 100%; order: 1; }
          .cat-pills { order: 2; width: 100%; overflow-x: auto; padding-bottom: 0.5rem; }
          .pill { flex-shrink: 0; }
          
          .report-card { padding: 1rem; }
        }
        
        @media (max-width: 480px) {
          .stats-grid { grid-template-columns: 1fr; }
          .page-title { font-size: 0.95rem; }
          .page-date { font-size: 0.65rem; }
          .card-head { flex-direction: column; align-items: flex-start; }
          .card-head .btn-outline { width: 100%; text-align: center; margin-top: 0.5rem; }
          .modal-box { border-radius: 0; height: 100%; max-width: none; }
        }
      `}</style>
    </div>
  );
}
