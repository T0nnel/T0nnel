import { useEffect, useMemo, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { App as CapApp } from "@capacitor/app";
import { StatusBar, Style } from "@capacitor/status-bar";
import {
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ChevronRight,
  CircleDollarSign,
  Grid2X2,
  Leaf,
  LockKeyhole,
  Menu,
  Moon,
  Plus,
  Search,
  Settings2,
  Sparkles,
  Sun,
  Target,
  TrendingUp,
  UserRound,
  WalletCards,
  X,
} from "lucide-react";
import { toast } from "sonner";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DEFAULT_PIN = "2016";

type IconType = typeof Grid2X2;

function BrandMark() {
  return <div className="brand-mark" aria-label="Tonnel mark"><span /><span /></div>;
}

async function hashPin(value: string) {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const bytes = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest)).map(byte => byte.toString(16).padStart(2, "0")).join("");
  }
  // Deterministic fallback if WebCrypto subtle is unavailable
  let h1 = 0xdeadbeef ^ value.length;
  let h2 = 0x41c6ce57 ^ value.length;
  for (let i = 0; i < value.length; i++) {
    const ch = value.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  return (h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0");
}

function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const [pin, setPin] = useState("");
  const [hasPin, setHasPin] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const [setupPin, setSetupPin] = useState("");

  useEffect(() => {
    const customized = localStorage.getItem("tonnel-pin-customized") === "1";
    const existing = localStorage.getItem("tonnel-pin-hash");
    if (existing && customized) setHasPin(true);
    else hashPin(DEFAULT_PIN).then(hash => {
      localStorage.setItem("tonnel-pin-hash", hash);
      setHasPin(true);
    });
  }, []);
  const submit = async () => {
    if (hasPin) {
      if (await hashPin(pin) === localStorage.getItem("tonnel-pin-hash")) onUnlock();
      else toast.error("That PIN doesn’t match. Try again.");
    } else if (setupPin.length >= 4) {
      localStorage.setItem("tonnel-pin-hash", await hashPin(setupPin));
      localStorage.setItem("tonnel-pin-customized", "1");
      setHasPin(true);
      setShowSetup(false);
      toast.success("Your private workspace is ready.");
    } else toast.error("Use at least 4 digits for your PIN.");
  };
  return <main className="lock-screen">
    <div className="lock-orbit orbit-one" /><div className="lock-orbit orbit-two" />
    <div className="lock-card">
      <div className="lock-top"><BrandMark /><span className="lock-status"><span className="status-dot" /> Private space</span></div>
      <div className="lock-copy"><p className="eyebrow">TONNEL 2027</p><h1>Your year,<br /><em>intentionally.</em></h1><p className="lock-subtitle">A quiet place to plan your money, ambitions, and the small moves that make a year meaningful.</p></div>
      {!showSetup ? <>
        <label className="field-label" htmlFor="pin">{hasPin ? "Enter your PIN" : "Create your private PIN"}</label>
        <input autoFocus id="pin" inputMode="numeric" type="password" maxLength={6} value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, ""))} onKeyDown={e => e.key === "Enter" && submit()} placeholder="••••" className="pin-input" />
        <button className="primary-button full" onClick={submit}>{hasPin ? "Unlock workspace" : "Create private space"}<ArrowUpRight size={16} /></button>
        {hasPin && <button className="text-button" onClick={() => setShowSetup(true)}>Reset PIN</button>}
      </> : <>
        <label className="field-label" htmlFor="setup">New PIN</label>
        <input autoFocus id="setup" inputMode="numeric" type="password" maxLength={6} value={setupPin} onChange={e => setSetupPin(e.target.value.replace(/\D/g, ""))} className="pin-input" placeholder="••••" />
        <button className="primary-button full" onClick={submit}>Save new PIN <Check size={16} /></button>
        <button className="text-button" onClick={() => setShowSetup(false)}>Cancel</button>
      </>}
      <div className="lock-footer"><LockKeyhole size={14} /> Your information stays private to this workspace</div>
    </div>
  </main>;
}

function NavItem({ icon: Icon, label, active, onClick }: { icon: IconType; label: string; active?: boolean; onClick: () => void }) {
  return <button className={`nav-item ${active ? "active" : ""}`} onClick={onClick}><Icon size={18} strokeWidth={active ? 2.2 : 1.8} /><span>{label}</span>{active && <span className="nav-active-line" />}</button>;
}

function EmptyModule({ type, icon: Icon, title, text, action }: { type: string; icon: IconType; title: string; text: string; action: string }) {
  return <section className={`module-card ${type}`}>
    <div className="module-head"><div className="module-icon"><Icon size={18} /></div><div><p className="eyebrow">{type}</p><h3>{title}</h3></div><button className="icon-button"><ArrowUpRight size={17} /></button></div>
    <div className="empty-module"><div className="empty-orbit"><Icon size={23} /></div><p>{text}</p><button className="outline-button"><Plus size={15} /> {action}</button></div>
  </section>;
}

const sectionMeta: Record<string, { icon: IconType; eyebrow: string; title: string; intro: string; empty: string; cta: string }> = {
  Finances: { icon: WalletCards, eyebrow: "Money & business", title: "Financial clarity, one month at a time.", intro: "Separate projected plans from actual movement, then see the difference clearly.", empty: "Your financial workspace is ready for its first record.", cta: "Add financial record" },
  "Personal goals": { icon: Target, eyebrow: "Ambition & growth", title: "Give your ambitions a place to land.", intro: "Collect the goals, action steps, habits, and milestones that make 2027 yours.", empty: "Your personal goals will appear here as you define them.", cta: "Add personal goal" },
  "Monthly plan": { icon: CalendarDays, eyebrow: "12 chapters", title: "A clear year is built one month at a time.", intro: "Plan money, goals, habits, and reflections together without losing the thread.", empty: "January is ready for your first monthly intention.", cta: "Plan this month" },
  "Annual report": { icon: TrendingUp, eyebrow: "Year in review", title: "See what the year became.", intro: "Your annual view will connect the plans you made with the progress you actually achieved.", empty: "Your annual report will grow as you track the year.", cta: "Start tracking" },
  Reminders: { icon: Bell, eyebrow: "Gentle nudges", title: "Keep what matters close.", intro: "Deadlines, contributions, milestones, and personal commitments in one calm place.", empty: "No reminders have been added yet.", cta: "Add reminder" },
  Settings: { icon: Settings2, eyebrow: "Workspace", title: "Make TONNEL feel like yours.", intro: "Privacy, appearance, and the small details that keep your system working for you.", empty: "Your workspace is private and protected.", cta: "Review settings" },
};

function SectionPage({ activeNav, onAction }: { activeNav: string; onAction: (label: string) => void }) {
  const meta = sectionMeta[activeNav] ?? sectionMeta["Personal goals"];
  const Icon = meta.icon;
  const actions = activeNav === "Finances" ? ["Income", "Expenses", "Savings", "Investments", "Business portfolio", "Financial calculators"] : activeNav === "Personal goals" ? ["All goals", "Habits", "Tasks", "Categories"] : activeNav === "Monthly plan" ? monthNames : activeNav === "Settings" ? ["PIN & privacy", "Appearance", "Workspace profile", "Data export"] : [meta.cta, "View overview", "Archive completed"];
  return <div className="section-view">
    <div className="section-page-intro"><div><p className="eyebrow">{meta.eyebrow}</p><h1>{meta.title}</h1><p className="page-subtitle section-intro-copy">{meta.intro}</p></div><button className="primary-button" onClick={() => onAction(meta.cta)}><Plus size={16} /> {meta.cta}</button></div>
    <section className="section-page-banner"><div className="section-banner-mark"><Icon size={23} /></div><div><p className="eyebrow light">A fresh workspace</p><h2>{meta.empty}</h2><p>Nothing is prefilled. Start with one real thing and let the system grow around you.</p></div><div className="section-banner-stat"><strong>0</strong><span>tracked</span></div></section>
    <div className="section-page-columns"><section className="section-list-card"><div className="card-heading"><div><p className="eyebrow">Explore this space</p><h3>What would you like to work on?</h3></div><Sparkles size={18} color="var(--emerald)" /></div><div className="action-grid">{actions.map(action => <button key={action} className="action-tile" onClick={() => onAction(`${action} opened`)}><span>{action}</span><ArrowUpRight size={15} /></button>)}</div></section><section className="section-list-card focus-card"><div className="card-heading"><div><p className="eyebrow">Your next move</p><h3>Start small, stay consistent.</h3></div><Leaf size={18} color="var(--emerald)" /></div><div className="focus-empty"><div className="focus-ring"><Icon size={22} /></div><p>{activeNav === "Settings" ? "Choose an appearance or privacy preference to make the workspace feel right." : "Your first entry will appear here with a clear next step and a place in your year."}</p><button className="outline-button" onClick={() => onAction(meta.cta)}><Plus size={15} /> {meta.cta}</button></div></section></div>
  </div>;
}

function Home() {
  const [unlocked, setUnlocked] = useState(false);
  const [activeNav, setActiveNav] = useState("Home");
  const [activeMonth, setActiveMonth] = useState(0);
  const [dark, setDark] = useState(() => localStorage.getItem("tonnel-dark-mode") === "1");
  const [menuOpen, setMenuOpen] = useState(false);
  const [activity, setActivity] = useState<string[]>([]);
  const [reminderOpen, setReminderOpen] = useState(false);
  const dateLabel = useMemo(() => new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date()), []);

  useEffect(() => {
    localStorage.setItem("tonnel-dark-mode", dark ? "1" : "0");
    if (!Capacitor.isNativePlatform()) return;
    StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light }).catch(() => {});
    StatusBar.setBackgroundColor({
      color: dark ? "#000000" : unlocked ? "#f5f7f3" : "#e6eee8",
    }).catch(() => {});
  }, [dark, unlocked]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const listener = CapApp.addListener("backButton", () => {
      if (menuOpen) {
        setMenuOpen(false);
      } else if (reminderOpen) {
        setReminderOpen(false);
      } else if (unlocked && activeNav !== "Home") {
        setActiveNav("Home");
      } else {
        CapApp.minimizeApp().catch(() => {});
      }
    });
    return () => {
      listener.then(handle => handle.remove()).catch(() => {});
    };
  }, [menuOpen, reminderOpen, unlocked, activeNav]);

  if (!unlocked) return <LockScreen onUnlock={() => setUnlocked(true)} />;

  const addAction = (label: string) => { setActivity(prev => [label, ...prev].slice(0, 3)); toast.success(label); };
  const nav = (label: string) => { setActiveNav(label); setMenuOpen(false); };
  return <div className={dark ? "app-shell dark-shell" : "app-shell"}>
    <aside className={`sidebar ${menuOpen ? "mobile-open" : ""}`}>
      <div className="sidebar-top"><div className="brand-lockup"><BrandMark /><div><strong>TONNEL</strong><span>2027</span></div></div><button className="close-menu" onClick={() => setMenuOpen(false)}><X size={18} /></button></div>
      <div className="workspace-switcher"><div className="workspace-avatar">T</div><div><span>Personal workspace</span><strong>Tonnel Mbugua</strong></div><ChevronRight size={15} /></div>
      <nav className="nav-section"><p className="nav-label">Workspace</p><NavItem icon={Grid2X2} label="Home" active={activeNav === "Home"} onClick={() => nav("Home")} /><NavItem icon={WalletCards} label="Finances" active={activeNav === "Finances"} onClick={() => nav("Finances")} /><NavItem icon={Target} label="Personal goals" active={activeNav === "Personal goals"} onClick={() => nav("Personal goals")} /><NavItem icon={CalendarDays} label="Monthly plan" active={activeNav === "Monthly plan"} onClick={() => nav("Monthly plan")} /></nav>
      <nav className="nav-section second"><p className="nav-label">Insights</p><NavItem icon={TrendingUp} label="Annual report" active={activeNav === "Annual report"} onClick={() => nav("Annual report")} /><NavItem icon={Bell} label="Reminders" active={activeNav === "Reminders"} onClick={() => nav("Reminders")} /></nav>
      <div className="sidebar-bottom"><button className="nav-item" onClick={() => setDark(!dark)}>{dark ? <Sun size={18} /> : <Moon size={18} />}<span>{dark ? "Light mode" : "Dark mode"}</span></button><button className="nav-item" onClick={() => nav("Settings")}><Settings2 size={18} /><span>Settings</span></button><div className="sidebar-profile"><div className="profile-avatar">TM</div><div><strong>Tonnel</strong><span>Private workspace</span></div><button onClick={() => setUnlocked(false)} title="Lock workspace"><LockKeyhole size={15} /></button></div></div>
    </aside>
    <div className="mobile-backdrop" onClick={() => setMenuOpen(false)} />
    <main className="main-content">
      <header className="topbar"><button className="mobile-menu" onClick={() => setMenuOpen(true)}><Menu size={20} /></button><div className="breadcrumbs"><span>2027</span><ChevronRight size={14} /><strong>{activeNav}</strong></div><div className="top-actions"><button className="search-button"><Search size={17} /><span>Search</span><kbd>⌘ K</kbd></button><button className="round-button" onClick={() => setReminderOpen(!reminderOpen)}><Bell size={17} />{reminderOpen && <span className="notification-pip" />}</button><button className="new-button" onClick={() => addAction("New intention started")}> <Plus size={16} /> <span>New</span></button></div></header>
      <div className="content-wrap">
        {activeNav !== "Home" ? <SectionPage activeNav={activeNav} onAction={addAction} /> : <>
        <div className="welcome-row"><div><p className="eyebrow">{dateLabel} <span className="eyebrow-divider">/</span> Chapter one</p><h1>Good morning, <em>Tonnel.</em></h1><p className="page-subtitle">A clear year is built one month at a time.</p></div><button className="quiet-button" onClick={() => { setUnlocked(false); toast.success("Workspace locked for privacy"); }}><LockKeyhole size={15} /> Lock workspace</button></div>
        <section className="hero-panel"><div className="hero-copy"><p className="eyebrow light">Your 2027 in focus</p><h2>Make the next<br /><em>move visible.</em></h2><p>Set a direction, then give it a place in your month. Your dashboard will grow with you.</p><button className="hero-button" onClick={() => addAction("Let's set your first intention")}>Set an intention <ArrowUpRight size={16} /></button></div><div className="hero-graphic"><div className="hero-ring ring-a" /><div className="hero-ring ring-b" /><div className="hero-ring ring-c" /><div className="hero-center"><span>0%</span><small>yearly progress</small></div><div className="hero-spark spark-a" /><div className="hero-spark spark-b" /></div><div className="hero-foot"><span><span className="pulse-dot" /> Workspace is fresh</span><span>Start with one small thing</span></div></section>
        <div className="section-heading"><div><p className="eyebrow">The overview</p><h2>Start with the big picture</h2></div><button className="link-button" onClick={() => nav("Annual report")}>View annual report <ArrowUpRight size={15} /></button></div>
        <div className="metric-grid"><div className="metric-card featured"><div className="metric-label"><span className="metric-icon green"><Target size={15} /></span>Yearly progress</div><strong>0<span>%</span></strong><div className="metric-progress"><i style={{ width: "0%" }} /></div><small>Nothing tracked yet <span>·</span> 2027</small></div><div className="metric-card"><div className="metric-label"><span className="metric-icon"><CircleDollarSign size={15} /></span>Financial goals</div><strong>0</strong><small>Ready when you are</small><button className="card-arrow" onClick={() => nav("Finances")}><ArrowUpRight size={15} /></button></div><div className="metric-card"><div className="metric-label"><span className="metric-icon"><UserRound size={15} /></span>Personal goals</div><strong>0</strong><small>Your ambitions, collected</small><button className="card-arrow" onClick={() => nav("Personal goals")}><ArrowUpRight size={15} /></button></div><div className="metric-card"><div className="metric-label"><span className="metric-icon"><Check size={15} /></span>Completed</div><strong>0</strong><small>Small wins count too</small><button className="card-arrow" onClick={() => nav("Annual report")}><ArrowUpRight size={15} /></button></div></div>
        <div className="section-heading month-heading"><div><p className="eyebrow">Your year at a glance</p><h2>{monthNames[activeMonth]} is yours to shape.</h2></div><div className="month-controls"><button className="round-button" onClick={() => setActiveMonth(Math.max(0, activeMonth - 1))} disabled={activeMonth === 0}>‹</button><button className="round-button" onClick={() => setActiveMonth(Math.min(11, activeMonth + 1))} disabled={activeMonth === 11}>›</button></div></div>
        <div className="month-strip">{months.map((month, index) => <button key={month} className={`month-tab ${index === activeMonth ? "selected" : ""}`} onClick={() => setActiveMonth(index)}><span>{month}</span><i /></button>)}</div>
        <div className="modules-grid"><EmptyModule type="Financial goals" icon={WalletCards} title="Grow with intention" text="Your financial plans, savings targets, and business ideas will live here." action="Add a financial goal" /><EmptyModule type="Personal goals" icon={Sparkles} title="Make it meaningful" text="Capture the ambitions and milestones that will make 2027 yours." action="Add a personal goal" /></div>
        <div className="lower-grid"><section className="activity-card"><div className="card-heading"><div><p className="eyebrow">Momentum</p><h3>Recent activity</h3></div><button className="icon-button"><ArrowUpRight size={16} /></button></div>{activity.length === 0 ? <div className="activity-empty"><Leaf size={19} /><span>Your story starts here. Every action will appear in this timeline.</span></div> : <div className="activity-list">{activity.map((item, i) => <div className="activity-row" key={`${item}-${i}`}><span className="activity-dot" /><div><strong>{item}</strong><small>Just now</small></div></div>)}</div>}</section><section className="activity-card reminder-card"><div className="card-heading"><div><p className="eyebrow">Stay close to what matters</p><h3>Upcoming reminders</h3></div><button className="icon-button" onClick={() => nav("Reminders")}><ArrowUpRight size={16} /></button></div><div className="reminder-empty"><div className="reminder-icon"><Bell size={18} /></div><div><strong>No reminders yet</strong><span>Add deadlines and gentle nudges when you’re ready.</span></div><button onClick={() => addAction("Reminder space opened")}><Plus size={16} /></button></div></section></div>
        <footer className="page-footer"><span>TONNEL 2027</span><span>Plan intentionally. Track everything. Achieve more.</span><span>Private by design.</span></footer>
        </>}
      </div>
    </main>
  </div>;
}

export default Home;
