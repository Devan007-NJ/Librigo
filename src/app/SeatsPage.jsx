"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { getAvailableSeats, reserveSeat } from "@/app/actions/seatActions";

/* ─────────────── Room Data ─────────────── */
// status: "available" | "occupied" | "reserved" | "maintenance"
function makeSeats(roomId, rows, cols, occupiedIds = [], reservedIds = [], maintenanceIds = []) {
  const seats = [];
  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= cols; c++) {
      const id = `${roomId}-${r}${String.fromCharCode(64 + c)}`;
      const status = maintenanceIds.includes(id)
        ? "maintenance"
        : occupiedIds.includes(id)
        ? "occupied"
        : reservedIds.includes(id)
        ? "reserved"
        : "available";
      seats.push({ id, row: r, col: c, status, label: `${r}${String.fromCharCode(64 + c)}` });
    }
  }
  return seats;
}

const ROOMS = [
  {
    id: "R1",
    name: "Room 1",
    subtitle: "Ground Floor · Air-Conditioned",
    rows: 6,
    cols: 8,
    features: ["Air-Conditioned", "Power Outlets", "WiFi 6", "CCTV"],
    seats: makeSeats(
      "R1", 6, 8,
      // occupied
      ["R1-1B","R1-1D","R1-1F","R1-2A","R1-2C","R1-2E","R1-2G","R1-3B","R1-3D","R1-3F","R1-4A","R1-4C","R1-4G","R1-4H","R1-5C","R1-5E","R1-6B","R1-6D","R1-6F"],
      // reserved
      ["R1-1G","R1-3A","R1-5A","R1-5G"],
      // maintenance
      ["R1-6H"]
    ),
  },
  {
    id: "R2",
    name: "Room 2",
    subtitle: "First Floor · Silent Study Zone",
    rows: 5,
    cols: 10,
    features: ["Silent Zone", "Standing Desks", "Power Outlets", "Natural Light"],
    seats: makeSeats(
      "R2", 5, 10,
      // occupied
      ["R2-1B","R2-1D","R2-1F","R2-1H","R2-2A","R2-2C","R2-2E","R2-2G","R2-2I","R2-3B","R2-3D","R2-3F","R2-3H","R2-3J","R2-4A","R2-4C","R2-4E","R2-4G","R2-5B","R2-5D","R2-5F","R2-5H"],
      // reserved
      ["R2-1J","R2-2J","R2-4I","R2-5J"],
      // maintenance
      ["R2-3E"]
    ),
  },
];

/* ─────────────── Icons ─────────────── */
function ChairIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 15V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v8" />
      <path d="M3 15h18" />
      <path d="M6 15v4" /><path d="M18 15v4" />
      <path d="M8 19h8" />
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
function XIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
function WrenchIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
    </svg>
  );
}
function LocationIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
    </svg>
  );
}
function ClockIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
    </svg>
  );
}
function ZapIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
    </svg>
  );
}

/* ─────────────── Component ─────────────── */
export default function SeatsPage() {
  const [activeRoom, setActiveRoom] = useState(0);
  const [seatStates, setSeatStates] = useState(() => {
    const map = {};
    ROOMS.forEach((room) => room.seats.forEach((s) => (map[s.id] = s.status)));
    return map;
  });
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [confirmed, setConfirmed] = useState(null);
  const router = useRouter();

  useEffect(() => {
    getAvailableSeats().then(dbSeats => {
      if (dbSeats.length > 0) {
        setSeatStates(prev => {
          const newState = { ...prev };
          dbSeats.forEach(dbS => {
            if (newState[dbS.id]) {
              newState[dbS.id] = dbS.status.toLowerCase();
            }
          });
          return newState;
        });
      }
    });
  }, []);

  const room = ROOMS[activeRoom];

  const stats = useMemo(() => {
    const seats = room.seats.map((s) => ({ ...s, status: seatStates[s.id] }));
    const total = seats.length;
    const occupied = seats.filter((s) => s.status === "occupied").length;
    const reserved = seats.filter((s) => s.status === "reserved").length;
    const maintenance = seats.filter((s) => s.status === "maintenance").length;
    const available = total - occupied - reserved - maintenance;
    const pct = Math.round(((occupied + reserved) / total) * 100);
    return { total, available, occupied, reserved, maintenance, pct };
  }, [room, seatStates]);

  const handleSeatClick = (seat) => {
    const status = seatStates[seat.id];
    if (status !== "available") return;
    setSelectedSeat((prev) => (prev?.id === seat.id ? null : { ...seat, status }));
    setConfirmed(null);
  };

  const handleReserve = async () => {
    if (!selectedSeat) return;
    const oldStatus = seatStates[selectedSeat.id];
    setSeatStates((prev) => ({ ...prev, [selectedSeat.id]: "reserved" }));
    
    try {
      const res = await reserveSeat(selectedSeat.id);
      if (res.success) {
        setConfirmed(selectedSeat.id);
        setSelectedSeat(null);
        setTimeout(() => router.push("/qr-checkin"), 1500);
      } else {
        alert("Failed to reserve: " + res.error);
        setSeatStates((prev) => ({ ...prev, [selectedSeat.id]: oldStatus }));
      }
    } catch(err) {
      alert("Error reserving seat.");
      setSeatStates((prev) => ({ ...prev, [selectedSeat.id]: oldStatus }));
    }
  };

  const seatColor = (id) => {
    if (selectedSeat?.id === id) return "seat-selected";
    switch (seatStates[id]) {
      case "occupied":    return "seat-occupied";
      case "reserved":    return "seat-reserved";
      case "maintenance": return "seat-maintenance";
      default:            return "seat-available";
    }
  };

  // Group seats by row
  const rows = useMemo(() => {
    const map = {};
    room.seats.forEach((s) => {
      if (!map[s.row]) map[s.row] = [];
      map[s.row].push(s);
    });
    return Object.values(map);
  }, [room]);

  const pctColor = stats.pct < 50 ? "#22c55e" : stats.pct < 75 ? "#f59e0b" : "#ef4444";

  return (
    <>
      <Navbar activePage="seats" forceDark={true} />

      {/* ── Hero Banner ── */}
      <section className="seats-hero">
        <div className="seats-hero-glow" />
        <div className="seats-hero-content">
          <span className="seats-eyebrow">
            <span className="live-dot" />&nbsp;Live Tracking
          </span>
          <h1 className="seats-hero-title">
            Seat <span className="seats-hero-accent">Availability</span>
          </h1>
          <p className="seats-hero-sub">
            Real-time occupancy tracking across the NITC Library. Pick your perfect study spot.
          </p>
        </div>
      </section>

      <div className="seats-page-wrap">

        {/* ── Room Tabs ── */}
        <div className="room-tabs">
          {ROOMS.map((r, i) => (
            <button
              key={r.id}
              id={`tab-${r.id}`}
              className={`room-tab ${activeRoom === i ? "room-tab-active" : ""}`}
              onClick={() => { setActiveRoom(i); setSelectedSeat(null); setConfirmed(null); }}
            >
              <span className="room-tab-name">{r.name}</span>
              <span className="room-tab-sub">{r.subtitle}</span>
            </button>
          ))}
        </div>

        {/* ── Stats Bar ── */}
        <div className="stats-bar">
          {[
            { label: "Total Seats", value: stats.total, color: "#6366f1" },
            { label: "Available",   value: stats.available, color: "#22c55e" },
            { label: "Occupied",    value: stats.occupied,  color: "#ef4444" },
            { label: "Reserved",    value: stats.reserved,  color: "#f59e0b" },
          ].map((s) => (
            <div key={s.label} className="stat-chip">
              <span className="stat-chip-value" style={{ color: s.color }}>{s.value}</span>
              <span className="stat-chip-label">{s.label}</span>
            </div>
          ))}
        </div>

        {/* ── Main Grid ── */}
        <div className="seats-main">

          {/* Floor Plan */}
          <div className="floor-wrap">
            <div className="floor-header">
              <div className="floor-room-name">{room.name} — Floor Plan</div>
              <div className="floor-legend">
                {[
                  { cls: "seat-available",    label: "Available" },
                  { cls: "seat-occupied",     label: "Occupied" },
                  { cls: "seat-reserved",     label: "Reserved" },
                  { cls: "seat-selected",     label: "Selected" },
                  { cls: "seat-maintenance",  label: "Maintenance" },
                ].map((l) => (
                  <span key={l.label} className="legend-item">
                    <span className={`legend-dot ${l.cls}`} />
                    {l.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Entrance label */}
            <div className="entrance-label">⬆ Entrance / Exit</div>

            <div className="floor-plan-scroll">
              <div className="floor-plan">
                {/* Column headers */}
                <div className="col-headers">
                  <div className="row-label-spacer" />
                  {room.seats.filter(s => s.row === 1).map(s => (
                    <div key={s.col} className="col-header">{String.fromCharCode(64 + s.col)}</div>
                  ))}
                </div>

                {/* Rows */}
                {rows.map((rowSeats) => (
                  <div key={rowSeats[0].row} className="seat-row">
                    <div className="row-label">{rowSeats[0].row}</div>
                    {rowSeats.map((seat) => (
                      <button
                        key={seat.id}
                        id={`seat-${seat.id}`}
                        className={`seat ${seatColor(seat.id)}`}
                        onClick={() => handleSeatClick(seat)}
                        title={`Seat ${seat.label} — ${seatStates[seat.id]}`}
                        disabled={seatStates[seat.id] !== "available"}
                      >
                        {seatStates[seat.id] === "available" && selectedSeat?.id !== seat.id && (
                          <ChairIcon size={14} />
                        )}
                        {selectedSeat?.id === seat.id && <CheckIcon />}
                        {seatStates[seat.id] === "occupied" && <XIcon />}
                        {seatStates[seat.id] === "reserved" && <span className="seat-r">R</span>}
                        {seatStates[seat.id] === "maintenance" && <WrenchIcon />}
                        <span className="seat-label">{seat.label}</span>
                      </button>
                    ))}
                    {/* Aisle gap after col 4 */}
                    {rowSeats[0].row % 2 === 0 && <div className="aisle" />}
                  </div>
                ))}

                {/* Front board */}
                <div className="front-board">📋 FRONT BOARD / PROJECTOR SCREEN</div>
              </div>
            </div>

            {/* Room features */}
            <div className="room-features">
              {room.features.map((f) => (
                <span key={f} className="feature-tag">{f}</span>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <aside className="seats-sidebar">
            {/* Occupancy Card */}
            <div className="sidebar-card occ-card">
              <h3 className="sidebar-card-title">Live Occupancy</h3>
              <div className="occ-ring-wrap">
                <svg className="occ-ring" viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r="34" fill="none" stroke="#f1f5f9" strokeWidth="8" />
                  <circle
                    cx="40" cy="40" r="34" fill="none"
                    stroke={pctColor} strokeWidth="8"
                    strokeDasharray={`${2 * Math.PI * 34 * stats.pct / 100} ${2 * Math.PI * 34}`}
                    strokeLinecap="round"
                    transform="rotate(-90 40 40)"
                    style={{ transition: "stroke-dasharray 0.6s ease" }}
                  />
                </svg>
                <div className="occ-ring-text">
                  <span className="occ-pct" style={{ color: pctColor }}>{stats.pct}%</span>
                  <span className="occ-pct-label">Full</span>
                </div>
              </div>
              <div className="occ-bar-bg">
                <div className="occ-bar-fill" style={{ width: `${stats.pct}%`, background: pctColor }} />
              </div>
              <p className="occ-note">
                {stats.pct < 50
                  ? "🟢 Plenty of space. Great time to study!"
                  : stats.pct < 75
                  ? "🟡 Moderate traffic. Some spots still open."
                  : "🔴 Almost full. Reserve quickly!"}
              </p>
            </div>

            {/* Selection / Confirmation Card */}
            {confirmed ? (
              <div className="sidebar-card confirm-card">
                <div className="confirm-icon">✅</div>
                <h3 className="confirm-title">Seat Reserved!</h3>
                <p className="confirm-sub">Seat <strong>{confirmed.replace(`${room.id}-`, "")}</strong> in {room.name} has been reserved for you.</p>
                <div className="confirm-detail">
                  <ClockIcon /> Valid for 15 minutes
                </div>
                <button className="reserve-btn" onClick={() => setConfirmed(null)}>Reserve Another</button>
              </div>
            ) : selectedSeat ? (
              <div className="sidebar-card detail-card">
                <p className="detail-label">SELECTED SEAT</p>
                <h2 className="detail-seat-id">Seat {selectedSeat.label}</h2>
                <div className="detail-rows">
                  <div className="detail-row">
                    <LocationIcon />
                    <span>{room.name} · {room.subtitle}</span>
                  </div>
                  <div className="detail-row">
                    <ZapIcon />
                    <span>Power Outlet, WiFi 6</span>
                  </div>
                  <div className="detail-row">
                    <ClockIcon />
                    <span>Available now</span>
                  </div>
                </div>
                <span className="detail-badge">AVAILABLE</span>
                <button className="reserve-btn" id="btn-reserve" onClick={handleReserve}>
                  Reserve & Check-In
                </button>
                <button className="cancel-btn" onClick={() => setSelectedSeat(null)}>Cancel</button>
              </div>
            ) : (
              <div className="sidebar-card hint-card">
                <div className="hint-icon">🪑</div>
                <p className="hint-title">Select a Seat</p>
                <p className="hint-sub">Click any <span className="hint-green">green seat</span> on the floor plan to see details and reserve it.</p>
              </div>
            )}

            {/* Quick info */}
            <div className="sidebar-card info-card">
              <h4 className="info-title">Library Hours</h4>
              {[
                { day: "Mon – Fri", time: "8:00 AM – 10:00 PM" },
                { day: "Saturday",  time: "9:00 AM – 8:00 PM" },
                { day: "Sunday",    time: "10:00 AM – 6:00 PM" },
              ].map((h) => (
                <div key={h.day} className="info-row">
                  <span className="info-day">{h.day}</span>
                  <span className="info-time">{h.time}</span>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>

      {/* ── Scoped Styles ── */}
      <style>{`
        /* Hero */
        .seats-hero {
          position: relative;
          background: linear-gradient(135deg, #0f172a 0%, #1a1035 55%, #0f172a 100%);
          padding: 4rem 1.5rem 3rem;
          text-align: center;
          overflow: hidden;
        }
        .seats-hero-glow {
          position: absolute; inset: 0; pointer-events: none;
          background: radial-gradient(ellipse at 50% 0%, rgba(99,102,241,0.18) 0%, transparent 65%);
        }
        .seats-hero-content { position: relative; max-width: 640px; margin: 0 auto; }
        .seats-eyebrow {
          display: inline-flex; align-items: center; gap: 0.4rem;
          font-size: 0.72rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase;
          color: #a5b4fc;
          background: rgba(99,102,241,0.15); border: 1px solid rgba(99,102,241,0.3);
          padding: 0.3rem 0.9rem; border-radius: 9999px; margin-bottom: 1rem;
        }
        .live-dot {
          display: inline-block; width: 7px; height: 7px;
          background: #22c55e; border-radius: 50%;
          box-shadow: 0 0 0 3px rgba(34,197,94,0.3);
          animation: pulse 2s infinite;
        }
        @keyframes pulse { 0%,100% { box-shadow: 0 0 0 3px rgba(34,197,94,0.3); } 50% { box-shadow: 0 0 0 6px rgba(34,197,94,0.1); } }
        .seats-hero-title {
          font-size: clamp(2rem,5vw,3.2rem); font-weight: 800; color: #fff;
          line-height: 1.1; letter-spacing: -0.02em; margin-bottom: 0.75rem;
        }
        .seats-hero-accent {
          background: linear-gradient(90deg, #818cf8, #c084fc);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
        }
        .seats-hero-sub { color: #94a3b8; font-size: 1rem; line-height: 1.6; }

        /* Page wrap */
        .seats-page-wrap {
          max-width: 1300px; margin: 0 auto;
          padding: 1.5rem 1.5rem 4rem;
          background: #f8fafc; min-height: 60vh;
        }

        /* Room tabs */
        .room-tabs {
          display: flex; gap: 0.75rem; margin-bottom: 1.25rem; flex-wrap: wrap;
        }
        .room-tab {
          display: flex; flex-direction: column; align-items: flex-start;
          padding: 0.8rem 1.4rem;
          border-radius: 0.85rem;
          border: 2px solid #e2e8f0;
          background: #fff;
          cursor: pointer;
          transition: all 0.2s;
          box-shadow: 0 1px 4px rgba(0,0,0,0.05);
        }
        .room-tab:hover { border-color: #a5b4fc; box-shadow: 0 4px 12px rgba(99,102,241,0.1); }
        .room-tab-active { border-color: #6366f1; background: #eef2ff; box-shadow: 0 4px 16px rgba(99,102,241,0.15); }
        .room-tab-name { font-size: 0.95rem; font-weight: 700; color: #1e293b; }
        .room-tab-sub  { font-size: 0.72rem; color: #94a3b8; margin-top: 0.1rem; }
        .room-tab-active .room-tab-name { color: #4338ca; }

        /* Stats bar */
        .stats-bar {
          display: flex; gap: 0.75rem; margin-bottom: 1.5rem; flex-wrap: wrap;
        }
        .stat-chip {
          flex: 1; min-width: 100px;
          background: #fff; border: 1px solid #e2e8f0; border-radius: 0.85rem;
          padding: 0.85rem 1.1rem;
          display: flex; flex-direction: column; align-items: center;
          box-shadow: 0 1px 4px rgba(0,0,0,0.05);
        }
        .stat-chip-value { font-size: 1.5rem; font-weight: 800; line-height: 1; }
        .stat-chip-label { font-size: 0.72rem; color: #94a3b8; margin-top: 0.25rem; font-weight: 500; }

        /* Main layout */
        .seats-main {
          display: flex; gap: 1.5rem; align-items: flex-start;
        }

        /* Floor wrap */
        .floor-wrap {
          flex: 1; min-width: 0;
          background: #fff; border: 1px solid #e2e8f0; border-radius: 1.25rem;
          padding: 1.5rem;
          box-shadow: 0 2px 12px rgba(0,0,0,0.06);
        }
        .floor-header {
          display: flex; align-items: center; justify-content: space-between;
          flex-wrap: wrap; gap: 0.75rem; margin-bottom: 1rem;
        }
        .floor-room-name { font-size: 1rem; font-weight: 700; color: #1e293b; }
        .floor-legend {
          display: flex; flex-wrap: wrap; gap: 0.5rem 1rem;
        }
        .legend-item {
          display: flex; align-items: center; gap: 0.4rem;
          font-size: 0.75rem; color: #64748b;
        }
        .legend-dot {
          width: 14px; height: 14px; border-radius: 4px; flex-shrink: 0;
        }
        .entrance-label {
          text-align: center; font-size: 0.72rem; font-weight: 600; letter-spacing: 0.05em;
          color: #94a3b8; border: 1px dashed #e2e8f0; border-radius: 0.5rem;
          padding: 0.3rem; margin-bottom: 0.75rem;
        }

        /* Floor plan scroll container */
        .floor-plan-scroll { overflow-x: auto; padding-bottom: 0.25rem; }
        .floor-plan { display: flex; flex-direction: column; gap: 0.4rem; min-width: fit-content; }

        /* Column headers */
        .col-headers { display: flex; align-items: center; gap: 0.4rem; margin-bottom: 0.25rem; }
        .row-label-spacer { width: 28px; flex-shrink: 0; }
        .col-header {
          width: 38px; text-align: center; font-size: 0.7rem; font-weight: 700;
          color: #94a3b8; letter-spacing: 0.05em;
        }

        /* Row */
        .seat-row { display: flex; align-items: center; gap: 0.4rem; }
        .row-label {
          width: 28px; text-align: center; font-size: 0.7rem; font-weight: 700;
          color: #94a3b8; flex-shrink: 0;
        }
        .aisle { width: 16px; flex-shrink: 0; }

        /* Seats */
        .seat {
          width: 38px; height: 38px; border-radius: 7px;
          border: 2px solid transparent;
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          gap: 1px; cursor: pointer;
          transition: transform 0.15s, box-shadow 0.15s;
          position: relative; flex-shrink: 0;
        }
        .seat:not(:disabled):hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
        .seat:disabled { cursor: default; }
        .seat-label {
          font-size: 0.55rem; font-weight: 700; line-height: 1;
          pointer-events: none;
        }
        .seat-r { font-size: 0.6rem; font-weight: 800; }

        /* Seat states */
        .seat-available     { background: #dcfce7; border-color: #86efac; color: #15803d; }
        .seat-available:hover { background: #bbf7d0; border-color: #4ade80; }
        .seat-occupied      { background: #fee2e2; border-color: #fca5a5; color: #b91c1c; }
        .seat-reserved      { background: #fef3c7; border-color: #fcd34d; color: #92400e; }
        .seat-selected      { background: #4f46e5; border-color: #4338ca; color: #fff; box-shadow: 0 0 0 3px rgba(99,102,241,0.3); }
        .seat-maintenance   { background: #f1f5f9; border-color: #cbd5e1; color: #94a3b8; }

        /* Legend dot colors */
        .legend-dot.seat-available     { background: #86efac; border: 2px solid #4ade80; }
        .legend-dot.seat-occupied      { background: #fca5a5; border: 2px solid #f87171; }
        .legend-dot.seat-reserved      { background: #fcd34d; border: 2px solid #fbbf24; }
        .legend-dot.seat-selected      { background: #4f46e5; border: 2px solid #4338ca; }
        .legend-dot.seat-maintenance   { background: #e2e8f0; border: 2px solid #cbd5e1; }

        /* Front board */
        .front-board {
          margin-top: 1rem;
          padding: 0.6rem 1rem;
          background: #f1f5f9; border: 2px dashed #cbd5e1; border-radius: 0.6rem;
          text-align: center; font-size: 0.72rem; font-weight: 600; color: #64748b;
          letter-spacing: 0.05em;
        }

        /* Room features */
        .room-features { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-top: 1rem; }
        .feature-tag {
          font-size: 0.72rem; font-weight: 600;
          padding: 0.25rem 0.7rem; border-radius: 9999px;
          background: #eef2ff; color: #4338ca; border: 1px solid #c7d2fe;
        }

        /* Sidebar */
        .seats-sidebar {
          width: 280px; flex-shrink: 0;
          display: flex; flex-direction: column; gap: 1rem;
        }
        .sidebar-card {
          background: #fff; border: 1px solid #e2e8f0; border-radius: 1.1rem;
          padding: 1.25rem;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }

        /* Occupancy card */
        .sidebar-card-title { font-size: 0.9rem; font-weight: 700; color: #1e293b; margin-bottom: 1rem; }
        .occ-ring-wrap { position: relative; width: 80px; height: 80px; margin: 0 auto 0.75rem; }
        .occ-ring { width: 100%; height: 100%; }
        .occ-ring-text {
          position: absolute; inset: 0;
          display: flex; flex-direction: column; align-items: center; justify-content: center;
        }
        .occ-pct { font-size: 1.1rem; font-weight: 800; line-height: 1; }
        .occ-pct-label { font-size: 0.65rem; color: #94a3b8; font-weight: 600; }
        .occ-bar-bg {
          height: 6px; background: #f1f5f9; border-radius: 9999px; overflow: hidden; margin: 0.5rem 0;
        }
        .occ-bar-fill { height: 100%; border-radius: 9999px; transition: width 0.6s ease; }
        .occ-note { font-size: 0.78rem; color: #64748b; text-align: center; line-height: 1.4; }

        /* Detail card */
        .detail-label {
          font-size: 0.65rem; font-weight: 700; letter-spacing: 0.1em;
          color: #94a3b8; margin-bottom: 0.25rem;
        }
        .detail-seat-id { font-size: 1.6rem; font-weight: 800; color: #1e293b; margin-bottom: 0.75rem; }
        .detail-rows { display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 0.75rem; }
        .detail-row {
          display: flex; align-items: center; gap: 0.5rem;
          font-size: 0.8rem; color: #475569;
        }
        .detail-badge {
          display: inline-block;
          font-size: 0.65rem; font-weight: 700; letter-spacing: 0.07em;
          background: #dcfce7; color: #15803d; border-radius: 9999px;
          padding: 0.2rem 0.65rem; margin-bottom: 0.85rem;
        }
        .reserve-btn {
          width: 100%; padding: 0.75rem;
          background: linear-gradient(135deg, #6366f1, #4f46e5);
          color: #fff; font-size: 0.875rem; font-weight: 700;
          border: none; border-radius: 0.7rem; cursor: pointer;
          transition: all 0.2s;
          box-shadow: 0 4px 12px rgba(99,102,241,0.3);
        }
        .reserve-btn:hover {
          background: linear-gradient(135deg, #4f46e5, #4338ca);
          box-shadow: 0 6px 16px rgba(99,102,241,0.4);
          transform: translateY(-1px);
        }
        .cancel-btn {
          width: 100%; padding: 0.6rem;
          background: none; border: 1px solid #e2e8f0;
          color: #64748b; font-size: 0.825rem; font-weight: 500;
          border-radius: 0.7rem; cursor: pointer; margin-top: 0.5rem;
          transition: all 0.15s;
        }
        .cancel-btn:hover { background: #f8fafc; color: #1e293b; }

        /* Confirm card */
        .confirm-card { text-align: center; }
        .confirm-icon { font-size: 2.5rem; margin-bottom: 0.5rem; }
        .confirm-title { font-size: 1rem; font-weight: 800; color: #15803d; margin-bottom: 0.4rem; }
        .confirm-sub { font-size: 0.82rem; color: #475569; margin-bottom: 0.75rem; line-height: 1.5; }
        .confirm-detail {
          display: flex; align-items: center; justify-content: center; gap: 0.4rem;
          font-size: 0.78rem; color: #64748b; margin-bottom: 0.75rem;
        }

        /* Hint card */
        .hint-card { text-align: center; }
        .hint-icon { font-size: 2rem; margin-bottom: 0.5rem; }
        .hint-title { font-size: 0.9rem; font-weight: 700; color: #1e293b; margin-bottom: 0.35rem; }
        .hint-sub { font-size: 0.8rem; color: #64748b; line-height: 1.5; }
        .hint-green { color: #16a34a; font-weight: 700; }

        /* Info card */
        .info-title { font-size: 0.85rem; font-weight: 700; color: #1e293b; margin-bottom: 0.75rem; }
        .info-row {
          display: flex; justify-content: space-between; align-items: center;
          padding: 0.4rem 0; border-bottom: 1px solid #f1f5f9; font-size: 0.78rem;
        }
        .info-row:last-child { border-bottom: none; }
        .info-day { color: #64748b; }
        .info-time { font-weight: 600; color: #1e293b; }

        /* Responsive */
        @media (max-width: 900px) {
          .seats-main { flex-direction: column; }
          .seats-sidebar { width: 100%; }
          .seat { width: 32px; height: 32px; }
          .col-header { width: 32px; }
        }
        @media (max-width: 600px) {
          .stats-bar { gap: 0.5rem; }
          .stat-chip { padding: 0.65rem 0.5rem; }
          .seat { width: 28px; height: 28px; border-radius: 5px; }
          .col-header { width: 28px; }
        }
      `}</style>
    </>
  );
}
