"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";

/* ── Book Data ── */
const ALL_BOOKS = [
  {
    id: 1,
    title: "Introduction to Algorithms",
    author: "Cormen, Leiserson, Rivest & Stein",
    category: "Computer Science",
    format: "Physical Book",
    status: "available",
    shelf: "CS-A1",
    edition: "4th Ed.",
    color: "from-violet-600 to-indigo-700",
    accent: "#7c3aed",
  },
  {
    id: 2,
    title: "The Art of Electronics",
    author: "Paul Horowitz & Winfield Hill",
    category: "Electronics",
    format: "Physical Book",
    status: "borrowed",
    dueDate: "May 02",
    color: "from-amber-500 to-orange-600",
    accent: "#d97706",
  },
  {
    id: 3,
    title: "Fluid Mechanics",
    author: "Frank M. White",
    category: "Mechanical",
    format: "Physical Book",
    status: "available",
    shelf: "ME-B3",
    color: "from-cyan-500 to-blue-600",
    accent: "#0891b2",
  },
  {
    id: 4,
    title: "Signals & Systems",
    author: "Alan V. Oppenheim",
    category: "Electronics",
    format: "E-Book",
    status: "available",
    shelf: "Digital",
    color: "from-emerald-500 to-teal-600",
    accent: "#059669",
  },
  {
    id: 5,
    title: "Structural Analysis",
    author: "R.C. Hibbeler",
    category: "Civil",
    format: "Physical Book",
    status: "borrowed",
    dueDate: "Apr 28",
    color: "from-rose-500 to-pink-600",
    accent: "#e11d48",
  },
  {
    id: 6,
    title: "Clean Code",
    author: "Robert C. Martin",
    category: "Computer Science",
    format: "Physical Book",
    status: "available",
    shelf: "CS-B2",
    color: "from-slate-600 to-gray-700",
    accent: "#475569",
  },
  {
    id: 7,
    title: "Thermodynamics: An Engineering Approach",
    author: "Yunus Çengel & Michael Boles",
    category: "Mechanical",
    format: "Physical Book",
    status: "available",
    shelf: "ME-A4",
    color: "from-red-500 to-rose-600",
    accent: "#dc2626",
  },
  {
    id: 8,
    title: "Digital Design and Computer Architecture",
    author: "David Harris & Sarah Harris",
    category: "Computer Science",
    format: "E-Book",
    status: "available",
    shelf: "Digital",
    color: "from-blue-500 to-indigo-600",
    accent: "#2563eb",
  },
  {
    id: 9,
    title: "Engineering Electromagnetics",
    author: "William H. Hayt Jr.",
    category: "Electronics",
    format: "Physical Book",
    status: "borrowed",
    dueDate: "May 10",
    color: "from-fuchsia-500 to-purple-600",
    accent: "#a21caf",
  },
  {
    id: 10,
    title: "Concrete Structures",
    author: "Mark Fintel",
    category: "Civil",
    format: "Physical Book",
    status: "available",
    shelf: "CE-C1",
    color: "from-stone-500 to-neutral-600",
    accent: "#78716c",
  },
  {
    id: 11,
    title: "Machine Learning: A Probabilistic Perspective",
    author: "Kevin P. Murphy",
    category: "Computer Science",
    format: "E-Book",
    status: "available",
    shelf: "Digital",
    color: "from-lime-500 to-green-600",
    accent: "#65a30d",
  },
  {
    id: 12,
    title: "Microelectronic Circuits",
    author: "Sedra & Smith",
    category: "Electronics",
    format: "Physical Book",
    status: "available",
    shelf: "EC-A2",
    color: "from-yellow-500 to-amber-600",
    accent: "#ca8a04",
  },
  {
    id: 13,
    title: "Robotics: Modelling, Planning and Control",
    author: "Bruno Siciliano et al.",
    category: "Mechanical",
    format: "Physical Book",
    status: "borrowed",
    dueDate: "May 15",
    color: "from-teal-500 to-cyan-600",
    accent: "#0d9488",
  },
  {
    id: 14,
    title: "Database System Concepts",
    author: "Abraham Silberschatz",
    category: "Computer Science",
    format: "Physical Book",
    status: "available",
    shelf: "CS-C3",
    color: "from-indigo-500 to-blue-700",
    accent: "#4338ca",
  },
  {
    id: 15,
    title: "Finite Element Analysis",
    author: "S.S. Bhavikatti",
    category: "Civil",
    format: "Physical Book",
    status: "available",
    shelf: "CE-B2",
    color: "from-orange-500 to-red-600",
    accent: "#ea580c",
  },
  {
    id: 16,
    title: "Control Systems Engineering",
    author: "Norman S. Nise",
    category: "Electronics",
    format: "E-Book",
    status: "available",
    shelf: "Digital",
    color: "from-sky-500 to-blue-600",
    accent: "#0284c7",
  },
  {
    id: 17,
    title: "Design of Reinforced Concrete Structures",
    author: "M.L. Gambhir",
    category: "Civil",
    format: "Physical Book",
    status: "borrowed",
    dueDate: "Apr 30",
    color: "from-zinc-500 to-slate-600",
    accent: "#71717a",
  },
  {
    id: 18,
    title: "Operating System Concepts",
    author: "Silberschatz, Galvin & Gagne",
    category: "Computer Science",
    format: "Physical Book",
    status: "available",
    shelf: "CS-A3",
    color: "from-purple-500 to-violet-700",
    accent: "#7c3aed",
  },
  {
    id: 19,
    title: "Manufacturing Engineering & Technology",
    author: "Kalpakjian & Schmid",
    category: "Mechanical",
    format: "Physical Book",
    status: "available",
    shelf: "ME-C1",
    color: "from-green-500 to-emerald-700",
    accent: "#16a34a",
  },
  {
    id: 20,
    title: "Power Systems Analysis",
    author: "John J. Grainger",
    category: "Electronics",
    format: "E-Book",
    status: "borrowed",
    dueDate: "May 20",
    color: "from-pink-500 to-rose-700",
    accent: "#ec4899",
  },
  {
    id: 21,
    title: "Applied Numerical Methods with MATLAB",
    author: "Steven C. Chapra",
    category: "Computer Science",
    format: "Physical Book",
    status: "available",
    shelf: "CS-D1",
    color: "from-blue-400 to-sky-600",
    accent: "#0ea5e9",
  },
  {
    id: 22,
    title: "Geotechnical Engineering",
    author: "Braja M. Das",
    category: "Civil",
    format: "Physical Book",
    status: "available",
    shelf: "CE-A1",
    color: "from-amber-600 to-yellow-700",
    accent: "#b45309",
  },
  {
    id: 23,
    title: "Heat Transfer: A Practical Approach",
    author: "Yunus Çengel",
    category: "Mechanical",
    format: "Physical Book",
    status: "borrowed",
    dueDate: "May 08",
    color: "from-red-400 to-orange-600",
    accent: "#ef4444",
  },
  {
    id: 24,
    title: "Computer Networks",
    author: "Andrew S. Tanenbaum",
    category: "Computer Science",
    format: "E-Book",
    status: "available",
    shelf: "Digital",
    color: "from-violet-400 to-purple-700",
    accent: "#8b5cf6",
  },
  {
    id: 25,
    title: "VLSI Design",
    author: "Neil H. E. Weste & David Harris",
    category: "Electronics",
    format: "Physical Book",
    status: "available",
    shelf: "EC-B3",
    color: "from-emerald-400 to-green-700",
    accent: "#10b981",
  },
];

const CATEGORIES = ["All", "Computer Science", "Electronics", "Mechanical", "Civil"];
const FORMATS = ["All Formats", "Physical Book", "E-Book", "Audiobook"];
const SORT_OPTIONS = [
  { value: "relevance", label: "Relevance" },
  { value: "alpha-asc", label: "Title (A → Z)" },
  { value: "alpha-desc", label: "Title (Z → A)" },
  { value: "author-asc", label: "Author (A → Z)" },
  { value: "available-first", label: "Available First" },
];

/* ── Icons ── */
function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
    </svg>
  );
}
function FilterIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </svg>
  );
}
function SortIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18M7 12h10M11 18h2" />
    </svg>
  );
}
function ChevronIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeFormat, setActiveFormat] = useState("All Formats");
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);
  const [sortBy, setSortBy] = useState("relevance");

  const filtered = useMemo(() => {
    let books = [...ALL_BOOKS];

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      books = books.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q)
      );
    }
    if (activeCategory !== "All") {
      books = books.filter((b) => b.category === activeCategory);
    }
    if (activeFormat !== "All Formats") {
      books = books.filter((b) => b.format === activeFormat);
    }
    if (showAvailableOnly) {
      books = books.filter((b) => b.status === "available");
    }

    switch (sortBy) {
      case "alpha-asc":
        books.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "alpha-desc":
        books.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case "author-asc":
        books.sort((a, b) => a.author.localeCompare(b.author));
        break;
      case "available-first":
        books.sort((a, b) =>
          a.status === b.status ? 0 : a.status === "available" ? -1 : 1
        );
        break;
      default:
        break;
    }

    return books;
  }, [query, activeCategory, activeFormat, showAvailableOnly, sortBy]);

  const clearFilters = () => {
    setQuery("");
    setActiveCategory("All");
    setActiveFormat("All Formats");
    setShowAvailableOnly(false);
    setSortBy("relevance");
  };

  return (
    <>
      <Navbar activePage="search" forceDark={true} />

      {/* ── Hero ── */}
      <section className="search-hero-section">
        <div className="search-hero-bg" />
        <div className="search-hero-content">
          <p className="search-hero-eyebrow">Engineering Library</p>
          <h1 className="search-hero-title">Find Your Next <span className="search-hero-highlight">Great Discovery</span></h1>
          <p className="search-hero-sub">
            Access over 10,000 engineering titles, digital archives, and research papers in one unified catalog.
          </p>
          <div className="search-bar-wrap">
            <span className="search-bar-icon"><SearchIcon /></span>
            <input
              id="book-search-input"
              className="search-bar-input"
              type="text"
              placeholder="Search by title, author, ISBN, or category…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button className="search-bar-clear" onClick={() => setQuery("")}>✕</button>
            )}
          </div>
        </div>
      </section>

      {/* ── Stats row ── */}
      <div className="search-stats-bar">
        <div className="search-stats-inner">
          {[
            { num: "10k+", label: "Books Cataloged" },
            { num: "25+", label: "Engineering Disciplines" },
            { num: "500+", label: "E-Books Available" },
          ].map((s) => (
            <div key={s.label} className="search-stat">
              <span className="search-stat-num">{s.num}</span>
              <span className="search-stat-label">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Main Layout ── */}
      <div className="catalog-wrap">
        {/* Sidebar */}
        <aside className="catalog-sidebar">
          <div className="sidebar-header">
            <FilterIcon />
            <span>Filters</span>
          </div>

          {/* Availability */}
          <div className="filter-section">
            <p className="filter-label">AVAILABILITY</p>
            <label className="toggle-row">
              <span>Available Now</span>
              <button
                id="toggle-available"
                role="switch"
                aria-checked={showAvailableOnly}
                className={`toggle-switch ${showAvailableOnly ? "toggle-on" : ""}`}
                onClick={() => setShowAvailableOnly((v) => !v)}
              >
                <span className="toggle-thumb" />
              </button>
            </label>
          </div>

          {/* Category Pills */}
          <div className="filter-section">
            <p className="filter-label">CATEGORIES</p>
            <div className="pill-group">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  id={`cat-${cat.replace(/\s/g, "-").toLowerCase()}`}
                  className={`pill ${activeCategory === cat ? "pill-active" : ""}`}
                  onClick={() => setActiveCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Format */}
          <div className="filter-section">
            <p className="filter-label">FORMAT</p>
            {FORMATS.map((fmt) => (
              <label key={fmt} className="radio-row">
                <input
                  type="radio"
                  name="format"
                  className="radio-input"
                  checked={activeFormat === fmt}
                  onChange={() => setActiveFormat(fmt)}
                />
                <span>{fmt}</span>
              </label>
            ))}
          </div>

          <button className="clear-btn" onClick={clearFilters}>Clear All Filters</button>
        </aside>

        {/* Results */}
        <main className="catalog-results">
          {/* Toolbar */}
          <div className="results-toolbar">
            <p className="results-count">
              <strong>{filtered.length}</strong>&nbsp;
              <span className="results-count-muted">
                {filtered.length === 1 ? "book" : "books"} found
              </span>
            </p>
            <div className="sort-wrap">
              <SortIcon />
              <span className="sort-label">Sort by:</span>
              <div className="sort-select-wrap">
                <select
                  id="sort-select"
                  className="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
                <span className="sort-chevron"><ChevronIcon /></span>
              </div>
            </div>
          </div>

          {/* Grid */}
          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📚</div>
              <h3>No books found</h3>
              <p>Try adjusting your search or clearing some filters.</p>
              <button className="clear-btn" style={{ marginTop: "1rem" }} onClick={clearFilters}>
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="book-grid">
              {filtered.map((book, idx) => (
                <div
                  key={book.id}
                  className="book-card"
                  style={{ animationDelay: `${idx * 40}ms` }}
                >
                  {/* Cover */}
                  <div className={`book-cover bg-gradient-to-br ${book.color}`}>
                    <div className="cover-spine" />
                    <div className="cover-title">{book.title}</div>
                  </div>

                  {/* Badge */}
                  <span className={`book-badge ${book.status === "available" ? "badge-available" : "badge-borrowed"}`}>
                    {book.status === "available" ? "Available" : "Borrowed"}
                  </span>

                  {/* Info */}
                  <div className="book-body">
                    <div className="book-category">{book.category}</div>
                    <h3 className="book-title">{book.title}</h3>
                    <p className="book-author">by {book.author}</p>
                    <div className="book-meta">
                      <span className="book-format-tag">{book.format}</span>
                      {book.edition && <span className="book-edition">{book.edition}</span>}
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="book-footer">
                    <span className="book-location">
                      {book.status === "available"
                        ? `📍 ${book.shelf}`
                        : `⏰ Due: ${book.dueDate}`}
                    </span>
                    <button
                      className="book-action-btn"
                      style={{ "--accent": book.accent }}
                      id={`book-action-${book.id}`}
                    >
                      {book.status === "available"
                        ? book.format === "E-Book" ? "Download" : "Reserve"
                        : "Join Queue"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* ── Scoped Styles ── */}
      <style>{`
        /* ── Hero ── */
        .search-hero-section {
          position: relative;
          background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%);
          padding: 5rem 1.5rem 4rem;
          text-align: center;
          overflow: hidden;
        }
        .search-hero-bg {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(circle at 60% 30%, rgba(139,92,246,0.15) 0%, transparent 55%),
                            radial-gradient(circle at 20% 70%, rgba(16,185,129,0.10) 0%, transparent 50%);
          pointer-events: none;
        }
        .search-hero-content { position: relative; max-width: 720px; margin: 0 auto; }
        .search-hero-eyebrow {
          display: inline-block;
          font-size: 0.75rem;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #a78bfa;
          background: rgba(139,92,246,0.15);
          border: 1px solid rgba(139,92,246,0.3);
          padding: 0.35rem 1rem;
          border-radius: 9999px;
          margin-bottom: 1.25rem;
        }
        .search-hero-title {
          font-size: clamp(2rem, 5vw, 3.5rem);
          font-weight: 800;
          color: #fff;
          line-height: 1.1;
          margin-bottom: 1rem;
          letter-spacing: -0.02em;
        }
        .search-hero-highlight {
          background: linear-gradient(90deg, #a78bfa, #34d399);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .search-hero-sub {
          color: #94a3b8;
          font-size: 1.05rem;
          margin-bottom: 2rem;
          line-height: 1.7;
        }
        .search-bar-wrap {
          position: relative;
          display: flex;
          align-items: center;
          max-width: 600px;
          margin: 0 auto;
        }
        .search-bar-icon {
          position: absolute;
          left: 1.1rem;
          color: #64748b;
          display: flex;
          pointer-events: none;
        }
        .search-bar-input {
          width: 100%;
          padding: 1rem 3rem 1rem 3rem;
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 1rem;
          color: #fff;
          font-size: 0.95rem;
          outline: none;
          transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
          backdrop-filter: blur(8px);
        }
        .search-bar-input::placeholder { color: #64748b; }
        .search-bar-input:focus {
          border-color: #a78bfa;
          background: rgba(255,255,255,0.1);
          box-shadow: 0 0 0 3px rgba(167,139,250,0.15);
        }
        .search-bar-clear {
          position: absolute;
          right: 1rem;
          color: #64748b;
          background: none;
          border: none;
          cursor: pointer;
          font-size: 1rem;
          line-height: 1;
          padding: 0.25rem;
          transition: color 0.2s;
        }
        .search-bar-clear:hover { color: #e2e8f0; }

        /* ── Stats Bar ── */
        .search-stats-bar {
          background: #1e293b;
          border-bottom: 1px solid rgba(255,255,255,0.06);
        }
        .search-stats-inner {
          max-width: 1280px;
          margin: 0 auto;
          padding: 1rem 2rem;
          display: flex;
          gap: 3rem;
        }
        .search-stat { display: flex; align-items: center; gap: 0.6rem; }
        .search-stat-num { font-size: 1.1rem; font-weight: 700; color: #a78bfa; }
        .search-stat-label { font-size: 0.8rem; color: #64748b; }

        /* ── Catalog Layout ── */
        .catalog-wrap {
          display: flex;
          max-width: 1280px;
          margin: 0 auto;
          padding: 2rem 1.5rem 4rem;
          gap: 2rem;
          min-height: 60vh;
          background: #f8fafc;
        }

        /* ── Sidebar ── */
        .catalog-sidebar {
          width: 240px;
          flex-shrink: 0;
          background: #fff;
          border-radius: 1rem;
          border: 1px solid #e2e8f0;
          padding: 1.5rem;
          height: fit-content;
          position: sticky;
          top: 5rem;
          box-shadow: 0 1px 8px rgba(0,0,0,0.05);
        }
        .sidebar-header {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 700;
          font-size: 0.95rem;
          color: #1e293b;
          margin-bottom: 1.5rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid #f1f5f9;
        }
        .filter-section { margin-bottom: 1.5rem; }
        .filter-label {
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #94a3b8;
          margin-bottom: 0.75rem;
          display: block;
        }

        /* Toggle */
        .toggle-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 0.875rem;
          color: #475569;
          cursor: pointer;
        }
        .toggle-switch {
          width: 40px;
          height: 22px;
          background: #e2e8f0;
          border-radius: 9999px;
          border: none;
          cursor: pointer;
          position: relative;
          transition: background 0.2s;
          flex-shrink: 0;
        }
        .toggle-on { background: #8b5cf6; }
        .toggle-thumb {
          position: absolute;
          top: 3px;
          left: 3px;
          width: 16px;
          height: 16px;
          background: #fff;
          border-radius: 50%;
          transition: transform 0.2s;
          box-shadow: 0 1px 3px rgba(0,0,0,0.2);
        }
        .toggle-on .toggle-thumb { transform: translateX(18px); }

        /* Pills */
        .pill-group { display: flex; flex-wrap: wrap; gap: 0.4rem; }
        .pill {
          padding: 0.3rem 0.75rem;
          border-radius: 9999px;
          border: 1px solid #e2e8f0;
          background: #f8fafc;
          color: #64748b;
          font-size: 0.78rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.15s;
        }
        .pill:hover { border-color: #a78bfa; color: #7c3aed; background: #f5f3ff; }
        .pill-active { background: #7c3aed; color: #fff; border-color: #7c3aed; }
        .pill-active:hover { background: #6d28d9; color: #fff; }

        /* Radio */
        .radio-row {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
          color: #475569;
          cursor: pointer;
          margin-bottom: 0.5rem;
        }
        .radio-input { accent-color: #7c3aed; cursor: pointer; }

        .clear-btn {
          width: 100%;
          padding: 0.6rem;
          border-radius: 0.6rem;
          border: 1px solid #e2e8f0;
          background: #f8fafc;
          color: #475569;
          font-size: 0.85rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.15s;
        }
        .clear-btn:hover { border-color: #cbd5e1; background: #f1f5f9; color: #1e293b; }

        /* ── Results ── */
        .catalog-results { flex: 1; min-width: 0; }
        .results-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
          gap: 0.75rem;
        }
        .results-count { font-size: 0.95rem; color: #1e293b; }
        .results-count-muted { color: #94a3b8; }
        .sort-wrap {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #64748b;
        }
        .sort-label { font-size: 0.875rem; }
        .sort-select-wrap { position: relative; display: flex; align-items: center; }
        .sort-select {
          appearance: none;
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 0.6rem;
          padding: 0.45rem 2.2rem 0.45rem 0.8rem;
          font-size: 0.85rem;
          font-weight: 600;
          color: #1e293b;
          cursor: pointer;
          outline: none;
          transition: border-color 0.15s;
        }
        .sort-select:focus { border-color: #a78bfa; }
        .sort-chevron {
          position: absolute;
          right: 0.6rem;
          pointer-events: none;
          color: #64748b;
          display: flex;
        }

        /* ── Book Grid ── */
        .book-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
          gap: 1.25rem;
        }
        .book-card {
          background: #fff;
          border-radius: 1rem;
          border: 1px solid #e2e8f0;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          position: relative;
          transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s;
          animation: cardFadeIn 0.4s ease both;
          box-shadow: 0 1px 6px rgba(0,0,0,0.05);
        }
        .book-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 32px rgba(0,0,0,0.12);
          border-color: #c4b5fd;
        }
        @keyframes cardFadeIn {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* Cover */
        .book-cover {
          height: 140px;
          position: relative;
          display: flex;
          align-items: flex-end;
          padding: 0.75rem;
          overflow: hidden;
        }
        .cover-spine {
          position: absolute;
          top: 0; left: 0;
          width: 8px;
          height: 100%;
          background: rgba(0,0,0,0.2);
        }
        .cover-title {
          font-size: 0.72rem;
          font-weight: 700;
          color: rgba(255,255,255,0.9);
          line-height: 1.3;
          text-shadow: 0 1px 4px rgba(0,0,0,0.4);
          max-width: 100%;
          overflow: hidden;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
        }

        /* Badge */
        .book-badge {
          position: absolute;
          top: 0.65rem;
          right: 0.65rem;
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          padding: 0.2rem 0.55rem;
          border-radius: 9999px;
          text-transform: uppercase;
        }
        .badge-available { background: #dcfce7; color: #15803d; }
        .badge-borrowed  { background: #fee2e2; color: #b91c1c; }

        /* Body */
        .book-body { padding: 0.9rem 0.9rem 0.5rem; flex: 1; }
        .book-category {
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.07em;
          text-transform: uppercase;
          color: #7c3aed;
          margin-bottom: 0.3rem;
        }
        .book-title {
          font-size: 0.875rem;
          font-weight: 700;
          color: #1e293b;
          line-height: 1.4;
          margin-bottom: 0.3rem;
        }
        .book-author { font-size: 0.78rem; color: #94a3b8; margin-bottom: 0.5rem; }
        .book-meta { display: flex; gap: 0.4rem; flex-wrap: wrap; }
        .book-format-tag, .book-edition {
          font-size: 0.68rem;
          padding: 0.18rem 0.5rem;
          border-radius: 0.3rem;
          background: #f1f5f9;
          color: #64748b;
          font-weight: 500;
        }

        /* Footer */
        .book-footer {
          padding: 0.75rem 0.9rem;
          border-top: 1px solid #f1f5f9;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
        }
        .book-location { font-size: 0.75rem; color: #94a3b8; }
        .book-action-btn {
          font-size: 0.75rem;
          font-weight: 600;
          padding: 0.35rem 0.75rem;
          border-radius: 0.5rem;
          border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
          background: color-mix(in srgb, var(--accent) 8%, transparent);
          color: var(--accent);
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.15s;
        }
        .book-action-btn:hover {
          background: var(--accent);
          color: #fff;
        }

        /* ── Empty State ── */
        .empty-state {
          text-align: center;
          padding: 5rem 2rem;
          color: #64748b;
        }
        .empty-icon { font-size: 3rem; margin-bottom: 1rem; }
        .empty-state h3 { font-size: 1.25rem; font-weight: 700; color: #1e293b; margin-bottom: 0.5rem; }
        .empty-state p { font-size: 0.9rem; }

        /* ── Responsive ── */
        @media (max-width: 768px) {
          .catalog-wrap { flex-direction: column; }
          .catalog-sidebar { width: 100%; position: static; }
          .search-stats-inner { gap: 1.5rem; flex-wrap: wrap; }
        }
      `}</style>
    </>
  );
}
