import { useEffect, useMemo, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { App as CapApp } from "@capacitor/app";
import { StatusBar, Style } from "@capacitor/status-bar";
import {
  ArrowUpRight,
  Bell,
  Bot,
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
  Trash2,
  TrendingUp,
  UserRound,
  WalletCards,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  MONTHS_FULL,
  MONTHS_SHORT,
  type PersonalGoal,
  type ReminderItem,
  type TonnelData,
  computeMasterSummary,
  createId,
  createInitialData,
  formatMoney,
  formatRelativeTime,
  loadTonnelData,
  saveTonnelData,
} from "@/lib/tonnelStore";
import { GoalEditorModal, PersonalGoalsView } from "@/components/PersonalGoalsView";
import { FinancesView } from "@/components/FinancesView";
import { AnnualReportView, MonthlyPlanView } from "@/components/AnnualAndMonthlyView";
import { AiAdvisorView } from "@/components/AiAdvisorView";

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
    if (hasPin && !showSetup) {
      if (await hashPin(pin) === localStorage.getItem("tonnel-pin-hash")) onUnlock();
      else toast.error("That PIN doesn’t match. Try again.");
    } else if (setupPin.length >= 4) {
      localStorage.setItem("tonnel-pin-hash", await hashPin(setupPin));
      localStorage.setItem("tonnel-pin-customized", "1");
      setHasPin(true);
      setShowSetup(false);
      setSetupPin("");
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
        <input autoFocus id="setup" inputMode="numeric" type="password" maxLength={6} value={setupPin} onChange={e => setSetupPin(e.target.value.replace(/\D/g, ""))} onKeyDown={e => e.key === "Enter" && submit()} className="pin-input" placeholder="••••" />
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

function SearchModal({
  data,
  onClose,
  onNavigate,
}: {
  data: TonnelData;
  onClose: () => void;
  onNavigate: (nav: string, monthIndex?: number) => void;
}) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const sections = ["Home", "Finances", "Personal goals", "Monthly plan", "Annual report", "AI Advisor", "Reminders", "Settings"];
  const matchingSections = sections.filter(s => !q || s.toLowerCase().includes(q));
  const matchingGoals = data.personalGoals.filter(g => !q || g.title.toLowerCase().includes(q) || g.category.toLowerCase().includes(q)).slice(0, 5);
  const matchingBiz = data.businesses.filter(b => !q || b.name.toLowerCase().includes(q) || b.subtitle.toLowerCase().includes(q));

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-head">
          <div><p className="eyebrow">Quick jump</p><h3>Search workspace</h3></div>
          <button className="icon-button" onClick={onClose}><X size={16} /></button>
        </div>
        <input autoFocus className="modal-input" placeholder="Search goals, businesses, or sections..." value={query} onChange={e => setQuery(e.target.value)} />
        <div className="search-results">
          {matchingSections.length > 0 && (
            <div className="search-group">
              <p className="eyebrow">Sections</p>
              {matchingSections.map(s => (
                <button key={s} className="search-row" onClick={() => { onNavigate(s); onClose(); }}>
                  <span>{s}</span><ArrowUpRight size={14} />
                </button>
              ))}
            </div>
          )}
          {matchingBiz.length > 0 && (
            <div className="search-group">
              <p className="eyebrow">Businesses</p>
              {matchingBiz.map(b => (
                <button key={b.id} className="search-row" onClick={() => { onNavigate("Finances"); onClose(); }}>
                  <span>{b.name} <small>({b.subtitle})</small></span><ArrowUpRight size={14} />
                </button>
              ))}
            </div>
          )}
          {matchingGoals.length > 0 && (
            <div className="search-group">
              <p className="eyebrow">Personal Goals</p>
              {matchingGoals.map(g => (
                <button key={g.id} className="search-row" onClick={() => { onNavigate("Personal goals", g.monthIndex ?? undefined); onClose(); }}>
                  <span>{g.title} <small>({g.status})</small></span><ArrowUpRight size={14} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function RemindersSection({
  reminders,
  onAdd,
  onToggle,
  onDelete,
}: {
  reminders: ReminderItem[];
  onAdd: (title: string, date: string, category: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("2027-01-15");
  const [category, setCategory] = useState("Personal");

  return (
    <div className="section-view">
      <div className="section-page-intro">
        <div>
          <p className="eyebrow">Gentle nudges · 2027</p>
          <h1>Keep what matters close.</h1>
          <p className="page-subtitle section-intro-copy">Deadlines, contributions, milestones, and personal commitments in one calm place.</p>
        </div>
      </div>
      <div className="section-list-card">
        <form className="habit-add-form" onSubmit={e => {
          e.preventDefault();
          if (!title.trim()) return;
          onAdd(title.trim(), date, category);
          setTitle("");
        }}>
          <input className="modal-input" placeholder="Reminder title..." value={title} onChange={e => setTitle(e.target.value)} />
          <input type="date" className="modal-input" style={{ maxWidth: 160 }} value={date} onChange={e => setDate(e.target.value)} />
          <input className="modal-input" style={{ maxWidth: 140 }} value={category} onChange={e => setCategory(e.target.value)} placeholder="Category" />
          <button type="submit" className="primary-button"><Plus size={15} /> Add</button>
        </form>
        {reminders.length === 0 ? (
          <div className="activity-empty" style={{ marginTop: 20 }}><span>No reminders have been added yet.</span></div>
        ) : (
          <div className="entry-list" style={{ marginTop: 14 }}>
            {reminders.map(r => (
              <div key={r.id} className={`entry-row ${r.completed ? "done" : ""}`}>
                <button className={`entry-check ${r.completed ? "checked" : ""}`} onClick={() => onToggle(r.id)}>
                  {r.completed && <Check size={12} />}
                </button>
                <div className="entry-meta"><strong>{r.title}</strong><small>{r.category} · {r.date}</small></div>
                <button className="entry-delete" onClick={() => onDelete(r.id)}><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SettingsSection({
  dark,
  onToggleDark,
  onLock,
  onExportJson,
  onResetAll,
}: {
  dark: boolean;
  onToggleDark: () => void;
  onLock: () => void;
  onExportJson: () => void;
  onResetAll: () => void;
}) {
  return (
    <div className="section-view">
      <div className="section-page-intro">
        <div>
          <p className="eyebrow">Workspace · Security</p>
          <h1>Make TONNEL feel like yours.</h1>
          <p className="page-subtitle section-intro-copy">Privacy, appearance, and backups for your 2027 command centre.</p>
        </div>
      </div>
      <div className="action-grid">
        <button className="action-tile" onClick={onLock}><span>PIN & Lock Workspace</span><LockKeyhole size={15} /></button>
        <button className="action-tile" onClick={onToggleDark}><span>Appearance: {dark ? "Dark mode" : "Light mode"}</span>{dark ? <Sun size={15} /> : <Moon size={15} />}</button>
        <button className="action-tile" onClick={onExportJson}><span>Export Full Backup (JSON)</span><ArrowUpRight size={15} /></button>
        <button className="action-tile" onClick={onResetAll}><span>Reset to Clean 2027 Defaults</span><Trash2 size={15} /></button>
      </div>
    </div>
  );
}

function Home() {
  const [unlocked, setUnlocked] = useState(false);
  const [activeNav, setActiveNav] = useState("Home");
  const [activeMonth, setActiveMonth] = useState(0);
  const [dark, setDark] = useState(() => localStorage.getItem("tonnel-dark-mode") === "1");
  const [menuOpen, setMenuOpen] = useState(false);
  const [data, setData] = useState<TonnelData>(() => loadTonnelData());
  const [editingGoal, setEditingGoal] = useState<PersonalGoal | null | undefined>(undefined);
  const [searchOpen, setSearchOpen] = useState(false);
  const dateLabel = useMemo(() => new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date()), []);

  useEffect(() => {
    saveTonnelData(data);
  }, [data]);

  useEffect(() => {
    localStorage.setItem("tonnel-dark-mode", dark ? "1" : "0");
    if (!Capacitor.isNativePlatform()) return;
    StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light }).catch(() => {});
    StatusBar.setBackgroundColor({
      color: dark ? "#000000" : unlocked ? "#f5f7f3" : "#e6eee8",
    }).catch(() => {});
  }, [dark, unlocked]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && unlocked) {
        e.preventDefault();
        setSearchOpen(prev => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [unlocked]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const listener = CapApp.addListener("backButton", () => {
      if (editingGoal !== undefined) setEditingGoal(undefined);
      else if (searchOpen) setSearchOpen(false);
      else if (menuOpen) setMenuOpen(false);
      else if (unlocked && activeNav !== "Home") setActiveNav("Home");
      else CapApp.minimizeApp().catch(() => {});
    });
    return () => {
      listener.then(handle => handle.remove()).catch(() => {});
    };
  }, [editingGoal, searchOpen, menuOpen, unlocked, activeNav]);

  if (!unlocked) return <LockScreen onUnlock={() => setUnlocked(true)} />;

  const logActivity = (label: string) => {
    setData(prev => ({
      ...prev,
      activity: [{ id: createId(), label, createdAt: new Date().toISOString() }, ...prev.activity].slice(0, 12),
    }));
  };

  const nav = (label: string, monthIdx?: number) => {
    setActiveNav(label);
    if (typeof monthIdx === "number") setActiveMonth(monthIdx);
    setMenuOpen(false);
  };

  const handleSaveGoal = (goal: PersonalGoal) => {
    setData(prev => {
      const exists = prev.personalGoals.some(g => g.id === goal.id);
      return {
        ...prev,
        personalGoals: exists
          ? prev.personalGoals.map(g => (g.id === goal.id ? goal : g))
          : [goal, ...prev.personalGoals],
      };
    });
    logActivity(`Saved goal "${goal.title}"`);
    toast.success("Goal saved.");
  };

  const handleToggleGoalComplete = (id: string) => {
    setData(prev => ({
      ...prev,
      personalGoals: prev.personalGoals.map(g => {
        if (g.id !== id) return g;
        const nextDone = g.status !== "Completed";
        logActivity(`${nextDone ? "Completed" : "Reopened"} "${g.title}"`);
        return {
          ...g,
          status: nextDone ? "Completed" : "In progress",
          progress: nextDone ? 100 : g.progress === 100 ? 50 : g.progress,
          completionDate: nextDone ? new Date().toISOString().slice(0, 10) : "",
        };
      }),
    }));
  };

  const handleDeleteGoal = (id: string) => {
    setData(prev => ({
      ...prev,
      personalGoals: prev.personalGoals.filter(g => g.id !== id),
    }));
    toast.success("Goal removed.");
  };

  const master = computeMasterSummary(data.transactions);
  const completedGoals = data.personalGoals.filter(g => g.status === "Completed").length;
  const totalGoals = data.personalGoals.length;
  const overallProgress = totalGoals === 0 ? 0 : Math.round(data.personalGoals.reduce((acc, g) => acc + (g.status === "Completed" ? 100 : g.progress), 0) / totalGoals);

  const monthGoals = data.personalGoals.filter(g => {
    if (g.ongoing) return true;
    if (g.monthIndex === null) return false;
    if (typeof g.endMonthIndex === "number") return activeMonth >= g.monthIndex && activeMonth <= g.endMonthIndex;
    return g.monthIndex === activeMonth;
  });

  return <div className={dark ? "app-shell dark-shell" : "app-shell"}>
    <aside className={`sidebar ${menuOpen ? "mobile-open" : ""}`}>
      <div className="sidebar-top"><div className="brand-lockup"><BrandMark /><div><strong>TONNEL</strong><span>2027</span></div></div><button className="close-menu" onClick={() => setMenuOpen(false)}><X size={18} /></button></div>
      <div className="workspace-switcher"><div className="workspace-avatar">T</div><div><span>Personal workspace</span><strong>Tonnel Mbugua</strong></div><ChevronRight size={15} /></div>
      <nav className="nav-section"><p className="nav-label">Workspace</p><NavItem icon={Grid2X2} label="Home" active={activeNav === "Home"} onClick={() => nav("Home")} /><NavItem icon={WalletCards} label="Finances" active={activeNav === "Finances"} onClick={() => nav("Finances")} /><NavItem icon={Target} label="Personal goals" active={activeNav === "Personal goals"} onClick={() => nav("Personal goals")} /><NavItem icon={CalendarDays} label="Monthly plan" active={activeNav === "Monthly plan"} onClick={() => nav("Monthly plan")} /></nav>
      <nav className="nav-section second"><p className="nav-label">Insights</p><NavItem icon={TrendingUp} label="Annual report" active={activeNav === "Annual report"} onClick={() => nav("Annual report")} /><NavItem icon={Bot} label="AI Advisor" active={activeNav === "AI Advisor"} onClick={() => nav("AI Advisor")} /><NavItem icon={Bell} label="Reminders" active={activeNav === "Reminders"} onClick={() => nav("Reminders")} /></nav>
      <div className="sidebar-bottom"><button className="nav-item" onClick={() => setDark(!dark)}>{dark ? <Sun size={18} /> : <Moon size={18} />}<span>{dark ? "Light mode" : "Dark mode"}</span></button><button className="nav-item" onClick={() => nav("Settings")}><Settings2 size={18} /><span>Settings</span></button><div className="sidebar-profile"><div className="profile-avatar">TM</div><div><strong>Tonnel</strong><span>Private workspace</span></div><button onClick={() => setUnlocked(false)} title="Lock workspace"><LockKeyhole size={15} /></button></div></div>
    </aside>
    <div className="mobile-backdrop" onClick={() => setMenuOpen(false)} />
    <main className="main-content">
      <header className="topbar">
        <button className="mobile-menu" onClick={() => setMenuOpen(true)}><Menu size={20} /></button>
        <div className="breadcrumbs"><span>2027</span><ChevronRight size={14} /><strong>{activeNav}</strong></div>
        <div className="top-actions">
          <button className="search-button" onClick={() => setSearchOpen(true)}><Search size={17} /><span>Search</span><kbd>⌘ K</kbd></button>
          <button className="round-button" onClick={() => nav("Reminders")}><Bell size={17} />{data.reminders.some(r => !r.completed) && <span className="notification-pip" />}</button>
          <button className="new-button" onClick={() => setEditingGoal(null)}><Plus size={16} /> <span>New</span></button>
        </div>
      </header>
      <div className="content-wrap">
        {activeNav === "Personal goals" ? (
          <PersonalGoalsView
            goals={data.personalGoals}
            habits={data.habits}
            reflections={data.reflections}
            selectedMonth={activeMonth}
            onSelectMonth={setActiveMonth}
            onSaveGoal={handleSaveGoal}
            onDeleteGoal={handleDeleteGoal}
            onToggleGoalComplete={handleToggleGoalComplete}
            onAddHabit={(title, frequency) => {
              setData(prev => ({
                ...prev,
                habits: [{ id: createId(), title, frequency, completedDates: [], createdAt: new Date().toISOString() }, ...prev.habits],
              }));
              logActivity(`Added habit "${title}"`);
            }}
            onToggleHabitToday={id => {
              const today = new Date().toISOString().slice(0, 10);
              setData(prev => ({
                ...prev,
                habits: prev.habits.map(h => {
                  if (h.id !== id) return h;
                  const exists = h.completedDates.includes(today);
                  return { ...h, completedDates: exists ? h.completedDates.filter(d => d !== today) : [...h.completedDates, today] };
                }),
              }));
            }}
            onDeleteHabit={id => setData(prev => ({ ...prev, habits: prev.habits.filter(h => h.id !== id) }))}
            onSaveReflection={(monthIndex, personalNotes) => {
              setData(prev => ({
                ...prev,
                reflections: prev.reflections.map(r => (r.monthIndex === monthIndex ? { ...r, personalNotes } : r)),
              }));
            }}
            onAddGoalCostToPlan={(goal, amount) => {
              const m = goal.monthIndex ?? activeMonth;
              const mm = String(m + 1).padStart(2, "0");
              setData(prev => ({
                ...prev,
                transactions: [
                  {
                    id: createId(),
                    title: `${goal.title} (Goal Budget)`,
                    type: "Expenses",
                    amount,
                    currency: "KES",
                    date: `2027-${mm}-15`,
                    businessId: "personal",
                    category: goal.category,
                    paymentMethod: "Personal spending",
                    description: "Added from Goal Cost Research",
                    notes: goal.notes,
                  },
                  ...prev.transactions,
                ],
              }));
              logActivity(`Added ${goal.title} budget (KSh ${amount.toLocaleString()}) to ${MONTHS_FULL[m]}`);
              toast.success(`Added to ${MONTHS_FULL[m]} financial plan.`);
            }}
          />
        ) : activeNav === "Finances" ? (
          <FinancesView data={data} onUpdateData={setData} onLogActivity={logActivity} />
        ) : activeNav === "AI Advisor" ? (
          <AiAdvisorView data={data} activeMonth={activeMonth} onSelectMonth={setActiveMonth} onUpdateData={setData} />
        ) : activeNav === "Monthly plan" ? (
          <MonthlyPlanView
            data={data}
            activeMonth={activeMonth}
            onSelectMonth={setActiveMonth}
            onToggleGoal={handleToggleGoalComplete}
            onCarryForward={(goalId, toMonth) => {
              setData(prev => ({
                ...prev,
                personalGoals: prev.personalGoals.map(g => (g.id === goalId ? { ...g, monthIndex: toMonth } : g)),
              }));
              toast.success(`Carried forward to ${MONTHS_FULL[toMonth]}.`);
            }}
            onSaveReview={(monthIndex, plannedVsActual) => {
              setData(prev => ({
                ...prev,
                reflections: prev.reflections.map(r => (r.monthIndex === monthIndex ? { ...r, plannedVsActual } : r)),
              }));
            }}
          />
        ) : activeNav === "Annual report" ? (
          <AnnualReportView data={data} />
        ) : activeNav === "Reminders" ? (
          <RemindersSection
            reminders={data.reminders}
            onAdd={(title, date, category) => {
              const monthIndex = Number(date.slice(5, 7)) - 1;
              setData(prev => ({
                ...prev,
                reminders: [{ id: createId(), title, date, monthIndex: Number.isFinite(monthIndex) ? monthIndex : null, category, completed: false }, ...prev.reminders],
              }));
              logActivity(`Added reminder "${title}"`);
            }}
            onToggle={id => setData(prev => ({ ...prev, reminders: prev.reminders.map(r => (r.id === id ? { ...r, completed: !r.completed } : r)) }))}
            onDelete={id => setData(prev => ({ ...prev, reminders: prev.reminders.filter(r => r.id !== id) }))}
          />
        ) : activeNav === "Settings" ? (
          <SettingsSection
            dark={dark}
            onToggleDark={() => setDark(d => !d)}
            onLock={() => { setUnlocked(false); toast.success("Workspace locked."); }}
            onExportJson={() => {
              const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "tonnel-2027-backup.json";
              a.click();
              URL.revokeObjectURL(url);
              toast.success("Backup downloaded.");
            }}
            onResetAll={() => {
              if (confirm("Reset all custom entries back to the 2027 starting goals and 5 blank businesses?")) {
                setData(createInitialData());
                toast.success("Workspace reset to clean 2027 defaults.");
              }
            }}
          />
        ) : <>
        <div className="welcome-row">
          <div><p className="eyebrow">{dateLabel} <span className="eyebrow-divider">/</span> Chapter one</p><h1>Good morning, <em>Tonnel.</em></h1><p className="page-subtitle">A clear year is built one month at a time.</p></div>
          <button className="quiet-button" onClick={() => { setUnlocked(false); toast.success("Workspace locked for privacy"); }}><LockKeyhole size={15} /> Lock workspace</button>
        </div>
        <section className="hero-panel">
          <div className="hero-copy">
            <p className="eyebrow light">Your 2027 in focus</p>
            <h2>Make the next<br /><em>move visible.</em></h2>
            <p>Set a direction, then give it a place in your month. Your dashboard will grow with you.</p>
            <button className="hero-button" onClick={() => nav("Personal goals")}>Explore 2027 goals <ArrowUpRight size={16} /></button>
          </div>
          <div className="hero-graphic"><div className="hero-ring ring-a" /><div className="hero-ring ring-b" /><div className="hero-ring ring-c" /><div className="hero-center"><span>{overallProgress}%</span><small>yearly progress</small></div><div className="hero-spark spark-a" /><div className="hero-spark spark-b" /></div>
          <div className="hero-foot"><span><span className="pulse-dot" /> {data.businesses.length} ventures · {totalGoals} personal goals</span><span>Start with one small thing</span></div>
        </section>
        <div className="section-heading"><div><p className="eyebrow">The overview</p><h2>Start with the big picture</h2></div><button className="link-button" onClick={() => nav("Annual report")}>View annual report <ArrowUpRight size={15} /></button></div>
        <div className="metric-grid">
          <div className="metric-card featured"><div className="metric-label"><span className="metric-icon green"><Target size={15} /></span>Yearly progress</div><strong>{overallProgress}<span>%</span></strong><div className="metric-progress"><i style={{ width: `${overallProgress}%` }} /></div><small>{completedGoals} of {totalGoals} goals completed <span>·</span> 2027</small></div>
          <div className="metric-card"><div className="metric-label"><span className="metric-icon"><CircleDollarSign size={15} /></span>Businesses</div><strong>{data.businesses.length}</strong><small>Net: {formatMoney(master.totalNetProfit)}</small><button className="card-arrow" onClick={() => nav("Finances")}><ArrowUpRight size={15} /></button></div>
          <div className="metric-card"><div className="metric-label"><span className="metric-icon"><UserRound size={15} /></span>Personal goals</div><strong>{totalGoals}</strong><small>{data.personalGoals.filter(g => g.ongoing).length} ongoing · {data.personalGoals.filter(g => g.monthIndex === null && !g.ongoing).length} TBD</small><button className="card-arrow" onClick={() => nav("Personal goals")}><ArrowUpRight size={15} /></button></div>
          <div className="metric-card"><div className="metric-label"><span className="metric-icon"><Check size={15} /></span>Completed</div><strong>{completedGoals}</strong><small>Small wins count too</small><button className="card-arrow" onClick={() => nav("Annual report")}><ArrowUpRight size={15} /></button></div>
        </div>
        <div className="section-heading month-heading"><div><p className="eyebrow">Your year at a glance</p><h2>{MONTHS_FULL[activeMonth]} is yours to shape.</h2></div><div className="month-controls"><button className="round-button" onClick={() => setActiveMonth(Math.max(0, activeMonth - 1))} disabled={activeMonth === 0}>‹</button><button className="round-button" onClick={() => setActiveMonth(Math.min(11, activeMonth + 1))} disabled={activeMonth === 11}>›</button></div></div>
        <div className="month-strip">{MONTHS_SHORT.map((month, index) => <button key={month} className={`month-tab ${index === activeMonth ? "selected" : ""}`} onClick={() => setActiveMonth(index)}><span>{month}</span><i /></button>)}</div>
        <div className="modules-grid">
          <section className="module-card">
            <div className="module-head"><div className="module-icon"><WalletCards size={18} /></div><div><p className="eyebrow">Financial portfolio</p><h3>Grow with intention</h3></div><button className="icon-button" onClick={() => nav("Finances")}><ArrowUpRight size={17} /></button></div>
            <div className="module-filled">
              <div className="entry-list">
                {data.businesses.map(b => (
                  <div key={b.id} className="entry-row" onClick={() => nav("Finances")} style={{ cursor: "pointer" }}>
                    <div className="entry-meta"><strong>{b.name}</strong><small>{b.subtitle} · {b.status}</small></div>
                    <ChevronRight size={14} color="var(--muted)" />
                  </div>
                ))}
              </div>
              <div className="module-filled-foot">
                <button className="outline-button" onClick={() => nav("Finances")}><Plus size={14} /> Open Finances</button>
              </div>
            </div>
          </section>
          <section className="module-card">
            <div className="module-head"><div className="module-icon"><Sparkles size={18} /></div><div><p className="eyebrow">Personal goals · {MONTHS_SHORT[activeMonth]}</p><h3>Make it meaningful</h3></div><button className="icon-button" onClick={() => nav("Personal goals")}><ArrowUpRight size={17} /></button></div>
            <div className="module-filled">
              <div className="entry-list">
                {monthGoals.slice(0, 4).map(g => (
                  <div key={g.id} className={`entry-row ${g.status === "Completed" ? "done" : ""}`}>
                    <button className={`entry-check ${g.status === "Completed" ? "checked" : ""}`} onClick={() => handleToggleGoalComplete(g.id)}>
                      {g.status === "Completed" && <Check size={12} />}
                    </button>
                    <div className="entry-meta" onClick={() => setEditingGoal(g)} style={{ cursor: "pointer" }}>
                      <strong>{g.title}</strong>
                      <small>{g.category} · {g.status}</small>
                    </div>
                  </div>
                ))}
              </div>
              <div className="module-filled-foot">
                <button className="outline-button" onClick={() => setEditingGoal(null)}><Plus size={14} /> Add a personal goal</button>
                <button className="link-button" onClick={() => nav("Personal goals")}>View all ({totalGoals})</button>
              </div>
            </div>
          </section>
        </div>
        <div className="lower-grid">
          <section className="activity-card">
            <div className="card-heading"><div><p className="eyebrow">Momentum</p><h3>Recent activity</h3></div><button className="icon-button" onClick={() => nav("Annual report")}><ArrowUpRight size={16} /></button></div>
            {data.activity.length === 0 ? <div className="activity-empty"><Leaf size={19} /><span>Your story starts here. Every action will appear in this timeline.</span></div> : <div className="activity-list">{data.activity.slice(0, 4).map(item => <div className="activity-row" key={item.id}><span className="activity-dot" /><div><strong>{item.label}</strong><small>{formatRelativeTime(item.createdAt)}</small></div></div>)}</div>}
          </section>
          <section className="activity-card reminder-card">
            <div className="card-heading"><div><p className="eyebrow">Stay close to what matters</p><h3>Upcoming reminders</h3></div><button className="icon-button" onClick={() => nav("Reminders")}><ArrowUpRight size={16} /></button></div>
            {data.reminders.length === 0 ? (
              <div className="reminder-empty"><div className="reminder-icon"><Bell size={18} /></div><div><strong>No reminders yet</strong><span>Add deadlines and gentle nudges when you’re ready.</span></div><button onClick={() => nav("Reminders")}><Plus size={16} /></button></div>
            ) : (
              <div className="module-filled">
                <div className="entry-list">
                  {data.reminders.slice(0, 3).map(r => (
                    <div key={r.id} className={`entry-row ${r.completed ? "done" : ""}`}>
                      <div className="entry-meta"><strong>{r.title}</strong><small>{r.date}</small></div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
        <footer className="page-footer"><span>TONNEL 2027</span><span>Plan intentionally. Track everything. Achieve more.</span><span>Private by design.</span></footer>
        </>}
      </div>
    </main>
    {editingGoal !== undefined && (
      <GoalEditorModal
        goal={editingGoal}
        onClose={() => setEditingGoal(undefined)}
        onSave={g => { handleSaveGoal(g); setEditingGoal(undefined); }}
        onDelete={handleDeleteGoal}
      />
    )}
    {searchOpen && (
      <SearchModal
        data={data}
        onClose={() => setSearchOpen(false)}
        onNavigate={(targetNav, monthIdx) => nav(targetNav, monthIdx)}
      />
    )}
  </div>;
}

export default Home;
