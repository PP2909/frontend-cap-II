import { useState, useEffect, useCallback } from "react";

const BADGES = [
  { id: "b1", icon: "🌱", label: "First Sip", req: (d) => d >= 1 },
  { id: "b2", icon: "🌸", label: "Blooming", req: (d) => d >= 5 },
  { id: "b3", icon: "🔥", label: "On Fire", req: (d) => d >= 10 },
  { id: "b4", icon: "🏆", label: "Champion", req: (d) => d >= 20 },
];

const XP_MAP = { high: 30, med: 20, low: 10 };
const LEVEL_ICONS = ["🌱", "🌿", "🌸", "⭐", "🔥", "💫", "🏆"];
const CAT_LABELS = {
  work: "💼 Work",
  personal: "🌟 Personal",
  health: "💪 Health",
  study: "📚 Study",
  other: "🎯 Other",
};
const PRI_LABELS = { high: "🔴 High", med: "🟡 Med", low: "🟢 Low" };
const BLOOM_EMOJIS = ["🌸", "🌺", "🌼", "✨", "🌷", "💐", "⭐", "🎊", "🍀", "🌻"];
const ADD_EMOJIS = ["🌱", "✨", "🎯", "⚡", "🌿"];

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=DM+Sans:wght@300;400;500&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    font-family: 'DM Sans', sans-serif;
    background: #F2E8DA;
    min-height: 100vh;
    display: flex;
    align-items: flex-start;
    justify-content: center;
    padding: 2rem;
  }

  .xp-app {
    width: 100%;
    max-width: 1100px;
    min-height: 90vh;
    display: grid;
    grid-template-columns: 230px 1fr;
    border-radius: 22px;
    overflow: hidden;
    box-shadow: 0 20px 60px rgba(60,20,0,0.18);
  }

  /* SIDEBAR */
  .xp-side {
    background: #F7F0E6;
    border-right: 1px solid #E8D9C4;
    padding: 28px 18px;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .xp-logo {
    font-family: 'Playfair Display', serif;
    font-size: 1.65rem;
    color: #5C3A1E;
    letter-spacing: 0.5px;
  }
  .xp-logo-sub {
    display: block;
    font-family: 'DM Sans', sans-serif;
    font-size: 10px;
    font-weight: 300;
    color: #A07850;
    letter-spacing: 2px;
    text-transform: uppercase;
    margin-top: 2px;
  }

  .xp-level-card {
    background: #FFF8EF;
    border: 1px solid #E8D9C4;
    border-radius: 14px;
    padding: 14px;
  }
  .xp-level-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }
  .xp-lv { font-family: 'Playfair Display', serif; font-size: 1rem; color: #5C3A1E; }
  .xp-pts { font-size: 11px; color: #A07850; font-weight: 500; }
  .xp-track { height: 6px; background: #E8D9C4; border-radius: 99px; overflow: hidden; margin-bottom: 5px; }
  .xp-prog {
    height: 100%; border-radius: 99px;
    background: linear-gradient(90deg, #C17F3A, #E8B572);
    transition: width 0.6s cubic-bezier(.4,0,.2,1);
  }
  .xp-sub { font-size: 10px; color: #C4A882; text-align: right; }

  .streak-pill {
    display: flex; align-items: center; gap: 8px;
    background: #FFF3E0; border: 1px solid #F0C878;
    border-radius: 10px; padding: 10px 12px;
  }
  .streak-icon { font-size: 18px; }
  .streak-text { font-size: 12px; color: #8B5E26; font-weight: 500; }
  .streak-sub { font-size: 10px; color: #C4A060; }

  .xp-nav { display: flex; flex-direction: column; gap: 3px; flex: 1; }
  .nav-btn {
    display: flex; align-items: center; gap: 10px;
    padding: 9px 10px; border-radius: 10px;
    border: none; background: none;
    font-family: 'DM Sans', sans-serif; font-size: 13px;
    color: #A07850; cursor: pointer; text-align: left;
    transition: all 0.15s; width: 100%;
  }
  .nav-btn:hover { background: #F0E4D0; color: #5C3A1E; }
  .nav-btn.active { background: #5C3A1E; color: #F7F0E6; }
  .nav-icon { font-size: 15px; width: 20px; text-align: center; flex-shrink: 0; }
  .nav-ct {
    margin-left: auto; font-size: 10px; font-weight: 500;
    background: #E8D9C4; color: #8B5E26;
    padding: 2px 7px; border-radius: 99px;
  }
  .nav-btn.active .nav-ct { background: #3D2210; color: #E8B572; }

  .ach-label {
    font-size: 9px; letter-spacing: 2px; text-transform: uppercase;
    color: #C4A882; padding: 0 4px;
  }
  .ach-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
  .ach-chip {
    border-radius: 10px; padding: 9px 6px; text-align: center;
    background: #FFF8EF; border: 1px solid #E8D9C4;
    font-size: 10px; color: #C4A882; font-weight: 500; transition: all 0.2s;
  }
  .ach-chip.earned { border-color: #C17F3A; color: #8B5E26; background: #FFF3E0; }
  .ach-icon { font-size: 18px; display: block; margin-bottom: 3px; }

  /* MAIN */
  .xp-main {
    background: #1C1108;
    padding: 28px 24px;
    display: flex; flex-direction: column; gap: 16px;
    overflow-y: auto;
  }

  .pg-title { font-family: 'Playfair Display', serif; font-size: 1.5rem; color: #F5ECD8; }
  .pg-sub { font-size: 11px; color: #7A5530; margin-top: 3px; font-weight: 300; letter-spacing: 0.5px; }

  .stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .stat-c {
    background: #F7F0E6; border: 1px solid #E8D9C4;
    border-radius: 12px; padding: 12px 14px;
  }
  .stat-n { font-family: 'Playfair Display', serif; font-size: 1.5rem; color: #5C3A1E; }
  .stat-l { font-size: 10px; color: #A07850; letter-spacing: 1px; text-transform: uppercase; margin-top: 2px; }

  .add-block {
    background: #F7F0E6; border: 1px solid #E8D9C4;
    border-radius: 14px; padding: 14px;
    display: flex; flex-direction: column; gap: 8px;
  }
  .add-row { display: flex; gap: 8px; }
  .add-in {
    flex: 1; background: #FFF8EF; border: 1px solid #E8D9C4;
    border-radius: 9px; padding: 9px 12px;
    font-family: 'DM Sans', sans-serif; font-size: 13px; color: #3D2210;
    outline: none; transition: border 0.15s;
  }
  .add-in:focus { border-color: #C17F3A; }
  .add-in::placeholder { color: #C4A882; }
  .add-sel {
    background: #FFF8EF; border: 1px solid #E8D9C4;
    border-radius: 9px; padding: 9px 10px;
    font-family: 'DM Sans', sans-serif; font-size: 12px;
    color: #8B5E26; outline: none; cursor: pointer;
  }
  .add-go {
    padding: 9px 18px; background: #5C3A1E; border: none;
    border-radius: 9px; font-family: 'Playfair Display', serif;
    font-size: 14px; color: #F7F0E6; cursor: pointer; font-weight: 700;
    transition: background 0.15s, transform 0.1s; white-space: nowrap;
  }
  .add-go:hover { background: #7A4E28; }
  .add-go:active { transform: scale(0.97); }

  .cats-row { display: flex; gap: 5px; flex-wrap: wrap; }
  .cat-f {
    padding: 4px 11px; border-radius: 99px;
    border: 1px solid #3D2210; background: transparent;
    font-size: 11px; font-weight: 500; color: #7A5530;
    cursor: pointer; transition: all 0.15s; font-family: 'DM Sans', sans-serif;
  }
  .cat-f:hover { border-color: #C17F3A; color: #E8B572; }
  .cat-f.active { background: #C17F3A; border-color: #C17F3A; color: #1C1108; }

  .task-list { display: flex; flex-direction: column; gap: 6px; }
  .t-card {
    background: #F7F0E6; border: 1px solid #E8D9C4;
    border-radius: 12px; padding: 12px 14px;
    display: flex; align-items: center; gap: 12px;
    transition: border-color 0.2s;
    animation: fadeUp 0.25s ease;
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(-8px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .t-card:hover { border-color: #C17F3A; }
  .t-card.done { opacity: 0.55; background: #FFF8EF; }

  .t-chk {
    width: 22px; height: 22px; border-radius: 6px;
    border: 1.5px solid #D4B896; cursor: pointer; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    transition: all 0.15s; background: #FFF8EF; font-size: 13px;
    user-select: none;
  }
  .t-chk:hover { border-color: #C17F3A; }
  .t-chk.ok { background: #5C3A1E; border-color: #5C3A1E; color: #F7F0E6; }

  .t-info { flex: 1; min-width: 0; }
  .t-name { font-size: 13px; font-weight: 500; color: #3D2210; transition: all 0.2s; }
  .t-card.done .t-name { text-decoration: line-through; color: #C4A882; }
  .t-meta { display: flex; align-items: center; gap: 6px; margin-top: 4px; flex-wrap: wrap; }

  .t-tag { font-size: 10px; font-weight: 500; padding: 2px 8px; border-radius: 99px; }
  .tc-work { background: #DDEEFF; color: #185FA5; border: 1px solid rgba(181,212,244,0.3); }
  .tc-personal { background: #FFF3E0; color: #BA7517; border: 1px solid rgba(250,199,117,0.3); }
  .tc-health { background: #EAF3DE; color: #3B6D11; border: 1px solid rgba(192,221,151,0.3); }
  .tc-study { background: #FBEAF0; color: #993556; border: 1px solid rgba(244,192,209,0.3); }
  .tc-other { background: #F1EFE8; color: #5F5E5A; border: 1px solid rgba(211,209,199,0.3); }

  .t-xp { font-size: 10px; color: #C17F3A; font-weight: 500; }
  .t-pri { font-size: 10px; font-weight: 500; }
  .pri-high { color: #A32D2D; }
  .pri-med { color: #BA7517; }
  .pri-low { color: #3B6D11; }

  .t-del {
    background: none; border: none; cursor: pointer;
    color: #D4B896; font-size: 13px; padding: 2px;
    opacity: 0; transition: opacity 0.15s, color 0.15s; line-height: 1;
  }
  .t-card:hover .t-del { opacity: 1; }
  .t-del:hover { color: #A32D2D; }

  .empty { text-align: center; padding: 3rem; color: #7A5530; }
  .empty-i { font-size: 2.5rem; margin-bottom: 8px; }
  .empty-t { font-size: 13px; color: #A07850; }

  .toast-box {
    background: #F7F0E6; border: 1px solid rgba(193,127,58,0.4);
    border-radius: 10px; padding: 10px 14px;
    font-size: 12px; color: #5C3A1E; font-weight: 500;
    text-align: center; animation: fadeUp 0.3s ease;
  }

  .bloom {
    position: fixed; pointer-events: none;
    font-size: 20px; z-index: 9999;
    animation: bloomAnim 1.1s ease forwards;
  }
  @keyframes bloomAnim {
    0%   { opacity: 1; transform: translateY(0) scale(0.5) rotate(0deg); }
    60%  { opacity: 1; transform: translateY(-70px) scale(1.3) rotate(20deg); }
    100% { opacity: 0; transform: translateY(-120px) scale(0.8) rotate(45deg); }
  }
`;

function spawnBlooms(x, y, emojis, count = 5) {
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const el = document.createElement("div");
      el.className = "bloom";
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      el.style.left = x + Math.random() * 60 - 30 + "px";
      el.style.top = y - 10 + "px";
      el.style.animationDelay = Math.random() * 0.2 + "s";
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1400);
    }, i * 70);
  }
}

export default function App() {
  const [tasks, setTasks] = useState(() => {
    try { return JSON.parse(localStorage.getItem("xp_tasks") || "[]"); } catch { return []; }
  });
  const [xp, setXp] = useState(() => {
    try { return parseInt(localStorage.getItem("xp_points") || "0"); } catch { return 0; }
  });
  const [streak] = useState(1);
  const [view, setView] = useState("all");
  const [catFilter, setCatFilter] = useState("all");
  const [taskInput, setTaskInput] = useState("");
  const [catInput, setCatInput] = useState("work");
  const [priInput, setPriInput] = useState("high");
  const [toast, setToast] = useState("");

  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = styles;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("xp_tasks", JSON.stringify(tasks));
      localStorage.setItem("xp_points", String(xp));
    } catch {}
  }, [tasks, xp]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  }, []);

  const addTask = useCallback((e) => {
    const n = taskInput.trim();
    if (!n) return;
    setTasks((prev) => [{ id: Date.now(), name: n, cat: catInput, pri: priInput, done: false }, ...prev]);
    setTaskInput("");
    if (e?.currentTarget) {
      const r = e.currentTarget.getBoundingClientRect();
      spawnBlooms(r.left + r.width / 2, r.top, ADD_EMOJIS, 4);
    }
    showToast("🌱 Task added — let's brew it!");
  }, [taskInput, catInput, priInput, showToast]);

  const toggleTask = useCallback((id, el) => {
    let gained = 0;
    let nowDone = false;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        nowDone = !t.done;
        gained = XP_MAP[t.pri] || 20;
        return { ...t, done: nowDone };
      })
    );
    if (el) {
      const r = el.getBoundingClientRect();
      spawnBlooms(r.left + r.width / 2, r.top, BLOOM_EMOJIS, 7);
    }
    setXp((prev) => {
      const newXp = nowDone ? prev + gained : Math.max(0, prev - gained);
      const oldLv = Math.floor(prev / 100) + 1;
      const newLv = Math.floor(newXp / 100) + 1;
      if (nowDone && newLv > oldLv) {
        const icon = LEVEL_ICONS[Math.min(newLv - 1, LEVEL_ICONS.length - 1)];
        setTimeout(() => showToast(`${icon} Level up! You reached Level ${newLv}! 🎊`), 300);
        spawnBlooms(window.innerWidth / 2, window.innerHeight / 2, ["🌸", "⭐", "🏆", "💫", "🎊"], 12);
      } else if (nowDone) {
        showToast(`🌸 +${gained} XP — beautifully done!`);
      } else {
        showToast("💨 Task unchecked");
      }
      return newXp;
    });
  }, [showToast]);

  const deleteTask = useCallback((id) => {
    setTasks((prev) => {
      const t = prev.find((x) => x.id === id);
      if (t && t.done) setXp((p) => Math.max(0, p - (XP_MAP[t.pri] || 20)));
      return prev.filter((x) => x.id !== id);
    });
  }, []);

  const done = tasks.filter((t) => t.done).length;
  const level = Math.floor(xp / 100) + 1;
  const pct = xp % 100;
  const levelIcon = LEVEL_ICONS[Math.min(level - 1, LEVEL_ICONS.length - 1)];

  const viewTitles = { all: "🌿 All tasks", active: "⚡ Active tasks", done: "🌸 Completed" };
  const viewSubs = { all: "let's get brewing ☕", active: "time to grind 💪", done: "beans well spent 🌺" };

  let filtered = tasks;
  if (view === "active") filtered = filtered.filter((t) => !t.done);
  if (view === "done") filtered = filtered.filter((t) => t.done);
  if (catFilter !== "all") filtered = filtered.filter((t) => t.cat === catFilter);

  return (
    <div className="xp-app">
      {/* SIDEBAR */}
      <aside className="xp-side">
        <div className="xp-logo">
          ☕ Xpresso
          <span className="xp-logo-sub">✨ brew your day</span>
        </div>

        <div className="xp-level-card">
          <div className="xp-level-row">
            <span className="xp-lv">{levelIcon} Level {level}</span>
            <span className="xp-pts">{xp} XP</span>
          </div>
          <div className="xp-track">
            <div className="xp-prog" style={{ width: pct + "%" }} />
          </div>
          <div className="xp-sub">{pct} / 100 to next level</div>
        </div>

        <div className="streak-pill">
          <span className="streak-icon">🔥</span>
          <div>
            <div className="streak-text">🔥 {streak} day streak</div>
            <div className="streak-sub">keep the flame alive!</div>
          </div>
        </div>

        <nav className="xp-nav">
          {[
            { v: "all", icon: "📋", label: "All tasks", ct: tasks.length },
            { v: "active", icon: "⚡", label: "Active", ct: tasks.length - done },
            { v: "done", icon: "🌸", label: "Done", ct: done },
          ].map(({ v, icon, label, ct }) => (
            <button
              key={v}
              className={`nav-btn ${view === v ? "active" : ""}`}
              onClick={() => setView(v)}
            >
              <span className="nav-icon">{icon}</span>
              {label}
              <span className="nav-ct">{ct}</span>
            </button>
          ))}
        </nav>

        <div className="ach-label">✨ achievements</div>
        <div className="ach-grid">
          {BADGES.map((b) => (
            <div key={b.id} className={`ach-chip ${b.req(done) ? "earned" : ""}`}>
              <span className="ach-icon">{b.req(done) ? b.icon : "🔒"}</span>
              {b.label}
            </div>
          ))}
        </div>
      </aside>

      {/* MAIN */}
      <main className="xp-main">
        <div>
          <div className="pg-title">{viewTitles[view]}</div>
          <div className="pg-sub">{viewSubs[view]}</div>
        </div>

        <div className="stats-row">
          <div className="stat-c"><div className="stat-n">{tasks.length}</div><div className="stat-l">📋 total</div></div>
          <div className="stat-c"><div className="stat-n">{done}</div><div className="stat-l">🌸 done</div></div>
          <div className="stat-c"><div className="stat-n">{xp}</div><div className="stat-l">✨ XP</div></div>
        </div>

        {toast && <div className="toast-box">{toast}</div>}

        <div className="add-block">
          <div className="add-row">
            <input
              className="add-in"
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTask(e)}
              placeholder="🖊️ what needs brewing today?"
            />
            <button className="add-go" onClick={addTask}>🌱 Add</button>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <select className="add-sel" value={catInput} onChange={(e) => setCatInput(e.target.value)}>
              <option value="work">💼 Work</option>
              <option value="personal">🌟 Personal</option>
              <option value="health">💪 Health</option>
              <option value="study">📚 Study</option>
              <option value="other">🎯 Other</option>
            </select>
            <select className="add-sel" value={priInput} onChange={(e) => setPriInput(e.target.value)}>
              <option value="high">🔴 High</option>
              <option value="med">🟡 Medium</option>
              <option value="low">🟢 Low</option>
            </select>
          </div>
        </div>

        <div className="cats-row">
          {[
            { v: "all", label: "🌿 All" },
            { v: "work", label: "💼 Work" },
            { v: "personal", label: "🌟 Personal" },
            { v: "health", label: "💪 Health" },
            { v: "study", label: "📚 Study" },
            { v: "other", label: "🎯 Other" },
          ].map(({ v, label }) => (
            <button
              key={v}
              className={`cat-f ${catFilter === v ? "active" : ""}`}
              onClick={() => setCatFilter(v)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="task-list">
          {filtered.length === 0 ? (
            <div className="empty">
              <div className="empty-i">🌸</div>
              <div className="empty-t">Nothing here yet.<br />Add a task and start brewing! ☕</div>
            </div>
          ) : (
            filtered.map((t) => (
              <div key={t.id} className={`t-card ${t.done ? "done" : ""}`}>
                <div
                  className={`t-chk ${t.done ? "ok" : ""}`}
                  onClick={(e) => toggleTask(t.id, e.currentTarget)}
                >
                  {t.done ? "✓" : ""}
                </div>
                <div className="t-info">
                  <div className="t-name">{t.name}</div>
                  <div className="t-meta">
                    <span className={`t-tag tc-${t.cat}`}>{CAT_LABELS[t.cat]}</span>
                    <span className="t-xp">+{XP_MAP[t.pri]} XP ✨</span>
                    <span className={`t-pri pri-${t.pri}`}>{PRI_LABELS[t.pri]}</span>
                  </div>
                </div>
                <button className="t-del" onClick={() => deleteTask(t.id)}>✕</button>
              </div>
            ))
          )}
        </div>

        {/* FOOTER */}
        <footer style={{
          marginTop: "auto",
          paddingTop: "24px",
          borderTop: "1px solid #2E1A0A",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "8px",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ fontSize: "18px" }}>☕</span>
            <span style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "13px",
              color: "#7A5530",
            }}>Xpresso</span>
            <span style={{ fontSize: "11px", color: "#4A3020" }}>— brew your productivity</span>
          </div>
          <div style={{
            fontSize: "12px",
            color: "#7A5530",
            display: "flex",
            alignItems: "center",
            gap: "4px",
          }}>
            <span>Made with</span>
            <span style={{ color: "#C17F3A", fontSize: "14px" }}>♥</span>
            <span>by</span>
            <span style={{
              fontFamily: "'Playfair Display', serif",
              background: "linear-gradient(90deg, #C17F3A, #E8B572)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              fontWeight: "700",
              fontSize: "13px",
            }}>Pragya Sinha</span>
            <span style={{ fontSize: "14px" }}>🌸</span>
          </div>
          <div style={{ display: "flex", gap: "14px" }}>
            {["About", "GitHub", "Contact"].map((l) => (
              <span key={l} style={{
                fontSize: "11px", color: "#4A3020", cursor: "pointer",
                transition: "color 0.15s",
              }}
                onMouseEnter={e => e.target.style.color = "#C17F3A"}
                onMouseLeave={e => e.target.style.color = "#4A3020"}
              >{l}</span>
            ))}
          </div>
        </footer>
      </main>
    </div>
  );
}