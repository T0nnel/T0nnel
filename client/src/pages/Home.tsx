import { useEffect, useMemo, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { App as CapApp } from "@capacitor/app";
import { StatusBar, Style } from "@capacitor/status-bar";
import {
  ArrowUpRight,
  Bell,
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
  type ActivityItem,
  type EntryKind,
  type TonnelEntry,
  createEntryId,
  formatRelativeTime,
  loadActivity,
  loadEntries,
  saveActivity,
  saveEntries,
} from "@/lib/tonnelStore";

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

function EntryList({
  items,
  onToggle,
  onDelete,
}: {
  items: TonnelEntry[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="entry-list">
      {items.map(item => (
        <div className={`entry-row ${item.completed ? "done" : ""}`} key={item.id}>
          <button
            className={`entry-check ${item.completed ? "checked" : ""}`}
            onClick={() => onToggle(item.id)}
            aria-label={item.completed ? "Mark incomplete" : "Mark complete"}
          >
            {item.completed && <Check size={12} />}
          </button>
          <div className="entry-meta">
            <strong>{item.title}</strong>
            <small>
              {item.category} · {months[item.monthIndex]}
              {item.amount ? ` · ${item.amount}` : ""}
            </small>
          </div>
          <button className="entry-delete" onClick={() => onDelete(item.id)} aria-label="Delete entry">
            <Trash2 size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

function ModuleCard({
  type,
  icon: Icon,
  title,
  text,
  action,
  items,
  onAdd,
  onOpenSection,
  onToggle,
  onDelete,
}: {
  type: string;
  icon: IconType;
  title: string;
  text: string;
  action: string;
  items: TonnelEntry[];
  onAdd: () => void;
  onOpenSection: () => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  return <section className={`module-card ${type}`}>
    <div className="module-head">
      <div className="module-icon"><Icon size={18} /></div>
      <div><p className="eyebrow">{type}</p><h3>{title}</h3></div>
      <button className="icon-button" onClick={onOpenSection} aria-label={`Open ${type}`}><ArrowUpRight size={17} /></button>
    </div>
    {items.length === 0 ? (
      <div className="empty-module">
        <div className="empty-orbit"><Icon size={23} /></div>
        <p>{text}</p>
        <button className="outline-button" onClick={onAdd}><Plus size={15} /> {action}</button>
      </div>
    ) : (
      <div className="module-filled">
        <EntryList items={items.slice(0, 4)} onToggle={onToggle} onDelete={onDelete} />
        <div className="module-filled-foot">
          <button className="outline-button" onClick={onAdd}><Plus size={14} /> {action}</button>
          {items.length > 4 && <button className="link-button" onClick={onOpenSection}>View all ({items.length})</button>}
        </div>
      </div>
    )}
  </section>;
}

const sectionMeta: Record<string, { icon: IconType; eyebrow: string; title: string; intro: string; empty: string; cta: string; defaultKind: EntryKind }> = {
  Finances: { icon: WalletCards, eyebrow: "Money & business", title: "Financial clarity, one month at a time.", intro: "Separate projected plans from actual movement, then see the difference clearly.", empty: "Your financial workspace is ready for its first record.", cta: "Add financial record", defaultKind: "financial" },
  "Personal goals": { icon: Target, eyebrow: "Ambition & growth", title: "Give your ambitions a place to land.", intro: "Collect the goals, action steps, habits, and milestones that make 2027 yours.", empty: "Your personal goals will appear here as you define them.", cta: "Add personal goal", defaultKind: "personal" },
  "Monthly plan": { icon: CalendarDays, eyebrow: "12 chapters", title: "A clear year is built one month at a time.", intro: "Plan money, goals, habits, and reflections together without losing the thread.", empty: "January is ready for your first monthly intention.", cta: "Plan this month", defaultKind: "personal" },
  "Annual report": { icon: TrendingUp, eyebrow: "Year in review", title: "See what the year became.", intro: "Your annual view will connect the plans you made with the progress you actually achieved.", empty: "Your annual report will grow as you track the year.", cta: "Start tracking", defaultKind: "personal" },
  Reminders: { icon: Bell, eyebrow: "Gentle nudges", title: "Keep what matters close.", intro: "Deadlines, contributions, milestones, and personal commitments in one calm place.", empty: "No reminders have been added yet.", cta: "Add reminder", defaultKind: "reminder" },
  Settings: { icon: Settings2, eyebrow: "Workspace", title: "Make TONNEL feel like yours.", intro: "Privacy, appearance, and the small details that keep your system working for you.", empty: "Your workspace is private and protected.", cta: "Review settings", defaultKind: "personal" },
};

function SectionPage({
  activeNav,
  entries,
  activeMonth,
  onSelectMonth,
  onOpenModal,
  onToggleEntry,
  onDeleteEntry,
  onSettingsAction,
}: {
  activeNav: string;
  entries: TonnelEntry[];
  activeMonth: number;
  onSelectMonth: (index: number) => void;
  onOpenModal: (kind: EntryKind, category?: string) => void;
  onToggleEntry: (id: string) => void;
  onDeleteEntry: (id: string) => void;
  onSettingsAction: (action: string) => void;
}) {
  const meta = sectionMeta[activeNav] ?? sectionMeta["Personal goals"];
  const Icon = meta.icon;
  const actions =
    activeNav === "Finances"
      ? ["Income", "Expenses", "Savings", "Investments", "Business portfolio", "Financial calculators"]
      : activeNav === "Personal goals"
        ? ["All goals", "Habits", "Tasks", "Categories"]
        : activeNav === "Monthly plan"
          ? monthNames
          : activeNav === "Settings"
            ? ["PIN & privacy", "Appearance", "Workspace profile", "Data export"]
            : [meta.cta, "View overview", "Archive completed"];

  const filteredEntries = useMemo(() => {
    if (activeNav === "Finances") return entries.filter(e => e.kind === "financial");
    if (activeNav === "Personal goals") return entries.filter(e => e.kind === "personal");
    if (activeNav === "Reminders") return entries.filter(e => e.kind === "reminder");
    if (activeNav === "Monthly plan") return entries.filter(e => e.monthIndex === activeMonth);
    return entries;
  }, [activeNav, entries, activeMonth]);

  const handleTileClick = (action: string) => {
    if (activeNav === "Finances") {
      onOpenModal("financial", action);
    } else if (activeNav === "Personal goals") {
      onOpenModal("personal", action === "All goals" ? "Goal" : action);
    } else if (activeNav === "Monthly plan") {
      const idx = monthNames.indexOf(action);
      if (idx >= 0) onSelectMonth(idx);
    } else if (activeNav === "Settings") {
      onSettingsAction(action);
    } else {
      onOpenModal(meta.defaultKind);
    }
  };

  return <div className="section-view">
    <div className="section-page-intro">
      <div><p className="eyebrow">{meta.eyebrow}</p><h1>{meta.title}</h1><p className="page-subtitle section-intro-copy">{meta.intro}</p></div>
      <button
        className="primary-button"
        onClick={() => activeNav === "Settings" ? onSettingsAction("PIN & privacy") : onOpenModal(meta.defaultKind)}
      >
        <Plus size={16} /> {meta.cta}
      </button>
    </div>
    <section className="section-page-banner">
      <div className="section-banner-mark"><Icon size={23} /></div>
      <div>
        <p className="eyebrow light">{filteredEntries.length === 0 ? "A fresh workspace" : "Active workspace"}</p>
        <h2>{filteredEntries.length === 0 ? meta.empty : `${filteredEntries.length} ${filteredEntries.length === 1 ? "entry" : "entries"} tracked${activeNav === "Monthly plan" ? ` in ${monthNames[activeMonth]}` : ""}.`}</h2>
        <p>{filteredEntries.length === 0 ? "Nothing is prefilled. Start with one real thing and let the system grow around you." : "Tap any item below to update progress or refine your plan."}</p>
      </div>
      <div className="section-banner-stat"><strong>{filteredEntries.length}</strong><span>tracked</span></div>
    </section>
    <div className="section-page-columns">
      <section className="section-list-card">
        <div className="card-heading"><div><p className="eyebrow">Explore this space</p><h3>What would you like to work on?</h3></div><Sparkles size={18} color="var(--emerald)" /></div>
        <div className="action-grid">
          {actions.map(action => (
            <button
              key={action}
              className={`action-tile ${activeNav === "Monthly plan" && monthNames[activeMonth] === action ? "selected" : ""}`}
              onClick={() => handleTileClick(action)}
            >
              <span>{action}</span>
              <ArrowUpRight size={15} />
            </button>
          ))}
        </div>
      </section>
      <section className="section-list-card focus-card">
        <div className="card-heading"><div><p className="eyebrow">Your next move</p><h3>{filteredEntries.length === 0 ? "Start small, stay consistent." : "Tracked items"}</h3></div><Leaf size={18} color="var(--emerald)" /></div>
        {filteredEntries.length === 0 ? (
          <div className="focus-empty">
            <div className="focus-ring"><Icon size={22} /></div>
            <p>{activeNav === "Settings" ? "Choose an appearance or privacy preference to make the workspace feel right." : "Your first entry will appear here with a clear next step and a place in your year."}</p>
            <button
              className="outline-button"
              onClick={() => activeNav === "Settings" ? onSettingsAction("Appearance") : onOpenModal(meta.defaultKind)}
            >
              <Plus size={15} /> {meta.cta}
            </button>
          </div>
        ) : (
          <div className="section-entries-wrap">
            <EntryList items={filteredEntries} onToggle={onToggleEntry} onDelete={onDeleteEntry} />
          </div>
        )}
      </section>
    </div>
  </div>;
}

function EntryModal({
  kind,
  initialCategory,
  initialMonth,
  onClose,
  onSave,
}: {
  kind: EntryKind;
  initialCategory?: string;
  initialMonth: number;
  onClose: () => void;
  onSave: (entry: Omit<TonnelEntry, "id" | "completed" | "createdAt">) => void;
}) {
  const defaultCategories: Record<EntryKind, string[]> = {
    financial: ["Savings", "Income", "Expenses", "Investments", "Business"],
    personal: ["Goal", "Habit", "Milestone", "Health", "Learning"],
    reminder: ["Deadline", "Contribution", "Check-in", "Personal"],
  };
  const [entryKind, setEntryKind] = useState<EntryKind>(kind);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(initialCategory || defaultCategories[kind][0]);
  const [amount, setAmount] = useState("");
  const [monthIndex, setMonthIndex] = useState(initialMonth);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Please enter a short title.");
      return;
    }
    onSave({
      kind: entryKind,
      title: title.trim(),
      category: category.trim() || defaultCategories[entryKind][0],
      amount: amount.trim() || undefined,
      monthIndex,
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-head">
          <div>
            <p className="eyebrow">New entry</p>
            <h3>Make the next move visible</h3>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close modal"><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="kind-tabs">
            {(["financial", "personal", "reminder"] as EntryKind[]).map(k => (
              <button
                type="button"
                key={k}
                className={`kind-tab ${entryKind === k ? "active" : ""}`}
                onClick={() => {
                  setEntryKind(k);
                  setCategory(defaultCategories[k][0]);
                }}
              >
                {k === "financial" ? "Financial" : k === "personal" ? "Personal goal" : "Reminder"}
              </button>
            ))}
          </div>
          <label className="field-label" htmlFor="entry-title">Title</label>
          <input
            autoFocus
            id="entry-title"
            className="modal-input"
            placeholder={entryKind === "financial" ? "e.g., Emergency reserve target" : entryKind === "reminder" ? "e.g., Monthly savings transfer" : "e.g., Run 3x every week"}
            value={title}
            onChange={e => setTitle(e.target.value)}
          />
          <div className="modal-row">
            <div>
              <label className="field-label" htmlFor="entry-category">Category</label>
              <select
                id="entry-category"
                className="modal-input"
                value={category}
                onChange={e => setCategory(e.target.value)}
              >
                {defaultCategories[entryKind].map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="entry-month">Month</label>
              <select
                id="entry-month"
                className="modal-input"
                value={monthIndex}
                onChange={e => setMonthIndex(Number(e.target.value))}
              >
                {monthNames.map((m, i) => <option key={m} value={i}>{m}</option>)}
              </select>
            </div>
          </div>
          {entryKind === "financial" && (
            <>
              <label className="field-label" htmlFor="entry-amount">Amount / target (optional)</label>
              <input
                id="entry-amount"
                className="modal-input"
                placeholder="e.g., $1,200 or KES 50,000"
                value={amount}
                onChange={e => setAmount(e.target.value)}
              />
            </>
          )}
          <div className="modal-actions">
            <button type="button" className="outline-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary-button">Save entry <Check size={15} /></button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SearchModal({
  entries,
  onClose,
  onNavigate,
}: {
  entries: TonnelEntry[];
  onClose: () => void;
  onNavigate: (nav: string, monthIndex?: number) => void;
}) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const sections = ["Home", "Finances", "Personal goals", "Monthly plan", "Annual report", "Reminders", "Settings"];
  const matchingEntries = q
    ? entries.filter(e => e.title.toLowerCase().includes(q) || e.category.toLowerCase().includes(q))
    : entries.slice(0, 5);
  const matchingSections = sections.filter(s => !q || s.toLowerCase().includes(q));

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-head">
          <div><p className="eyebrow">Quick jump</p><h3>Search workspace</h3></div>
          <button className="icon-button" onClick={onClose} aria-label="Close search"><X size={16} /></button>
        </div>
        <input
          autoFocus
          className="modal-input"
          placeholder="Search goals, finances, reminders, or sections..."
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        <div className="search-results">
          {matchingSections.length > 0 && (
            <div className="search-group">
              <p className="eyebrow">Sections</p>
              {matchingSections.map(s => (
                <button key={s} className="search-row" onClick={() => { onNavigate(s); onClose(); }}>
                  <span>{s}</span>
                  <ArrowUpRight size={14} />
                </button>
              ))}
            </div>
          )}
          {matchingEntries.length > 0 && (
            <div className="search-group">
              <p className="eyebrow">Entries</p>
              {matchingEntries.map(item => (
                <button
                  key={item.id}
                  className="search-row"
                  onClick={() => {
                    onNavigate(item.kind === "financial" ? "Finances" : item.kind === "reminder" ? "Reminders" : "Personal goals", item.monthIndex);
                    onClose();
                  }}
                >
                  <span>{item.title} <small>({months[item.monthIndex]})</small></span>
                  <ArrowUpRight size={14} />
                </button>
              ))}
            </div>
          )}
        </div>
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
  const [entries, setEntries] = useState<TonnelEntry[]>(() => loadEntries());
  const [activity, setActivity] = useState<ActivityItem[]>(() => loadActivity());
  const [reminderOpen, setReminderOpen] = useState(false);
  const [modalState, setModalState] = useState<{ kind: EntryKind; category?: string } | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const dateLabel = useMemo(() => new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date()), []);

  useEffect(() => {
    saveEntries(entries);
  }, [entries]);

  useEffect(() => {
    saveActivity(activity);
  }, [activity]);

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
      if (modalState) {
        setModalState(null);
      } else if (searchOpen) {
        setSearchOpen(false);
      } else if (menuOpen) {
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
  }, [modalState, searchOpen, menuOpen, reminderOpen, unlocked, activeNav]);

  if (!unlocked) return <LockScreen onUnlock={() => setUnlocked(true)} />;

  const pushActivity = (label: string) => {
    setActivity(prev => [{ id: createEntryId(), label, createdAt: new Date().toISOString() }, ...prev].slice(0, 6));
  };

  const handleAddEntry = (draft: Omit<TonnelEntry, "id" | "completed" | "createdAt">) => {
    const next: TonnelEntry = {
      ...draft,
      id: createEntryId(),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setEntries(prev => [next, ...prev]);
    setModalState(null);
    pushActivity(`Added "${next.title}"`);
    toast.success(`${next.title} saved.`);
  };

  const handleToggleEntry = (id: string) => {
    setEntries(prev =>
      prev.map(item => {
        if (item.id !== id) return item;
        const completed = !item.completed;
        pushActivity(`${completed ? "Completed" : "Reopened"} "${item.title}"`);
        return { ...item, completed };
      })
    );
  };

  const handleDeleteEntry = (id: string) => {
    const target = entries.find(e => e.id === id);
    setEntries(prev => prev.filter(e => e.id !== id));
    if (target) {
      pushActivity(`Removed "${target.title}"`);
      toast.success("Entry removed.");
    }
  };

  const handleSettingsAction = (action: string) => {
    if (action === "Appearance") {
      setDark(prev => !prev);
      toast.success(`Switched to ${!dark ? "dark" : "light"} mode.`);
    } else if (action === "PIN & privacy") {
      setUnlocked(false);
      toast.info("Use Reset PIN on the lock screen to update your PIN.");
    } else if (action === "Data export") {
      const payload = JSON.stringify({ exportedAt: new Date().toISOString(), entries, activity }, null, 2);
      const blob = new Blob([payload], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "tonnel-2027-backup.json";
      a.click();
      URL.revokeObjectURL(url);
      pushActivity("Exported workspace backup");
      toast.success("Backup downloaded.");
    } else {
      toast.success(`${action} ready.`);
    }
  };

  const nav = (label: string, monthIdx?: number) => {
    setActiveNav(label);
    if (typeof monthIdx === "number") setActiveMonth(monthIdx);
    setMenuOpen(false);
  };

  const financialEntries = entries.filter(e => e.kind === "financial");
  const personalEntries = entries.filter(e => e.kind === "personal");
  const reminderEntries = entries.filter(e => e.kind === "reminder");
  const completedCount = entries.filter(e => e.completed).length;
  const progressPct = entries.length === 0 ? 0 : Math.round((completedCount / entries.length) * 100);

  const monthFinancial = financialEntries.filter(e => e.monthIndex === activeMonth);
  const monthPersonal = personalEntries.filter(e => e.monthIndex === activeMonth);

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
      <header className="topbar">
        <button className="mobile-menu" onClick={() => setMenuOpen(true)}><Menu size={20} /></button>
        <div className="breadcrumbs"><span>2027</span><ChevronRight size={14} /><strong>{activeNav}</strong></div>
        <div className="top-actions">
          <button className="search-button" onClick={() => setSearchOpen(true)}><Search size={17} /><span>Search</span><kbd>⌘ K</kbd></button>
          <button className="round-button" onClick={() => { setReminderOpen(!reminderOpen); nav("Reminders"); }}><Bell size={17} />{(reminderOpen || reminderEntries.some(r => !r.completed)) && <span className="notification-pip" />}</button>
          <button className="new-button" onClick={() => setModalState({ kind: "personal" })}><Plus size={16} /> <span>New</span></button>
        </div>
      </header>
      <div className="content-wrap">
        {activeNav !== "Home" ? (
          <SectionPage
            activeNav={activeNav}
            entries={entries}
            activeMonth={activeMonth}
            onSelectMonth={setActiveMonth}
            onOpenModal={(kind, category) => setModalState({ kind, category })}
            onToggleEntry={handleToggleEntry}
            onDeleteEntry={handleDeleteEntry}
            onSettingsAction={handleSettingsAction}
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
            <button className="hero-button" onClick={() => setModalState({ kind: "personal" })}>Set an intention <ArrowUpRight size={16} /></button>
          </div>
          <div className="hero-graphic"><div className="hero-ring ring-a" /><div className="hero-ring ring-b" /><div className="hero-ring ring-c" /><div className="hero-center"><span>{progressPct}%</span><small>yearly progress</small></div><div className="hero-spark spark-a" /><div className="hero-spark spark-b" /></div>
          <div className="hero-foot"><span><span className="pulse-dot" /> {entries.length === 0 ? "Workspace is fresh" : `${entries.length} ${entries.length === 1 ? "item" : "items"} tracked`}</span><span>Start with one small thing</span></div>
        </section>
        <div className="section-heading"><div><p className="eyebrow">The overview</p><h2>Start with the big picture</h2></div><button className="link-button" onClick={() => nav("Annual report")}>View annual report <ArrowUpRight size={15} /></button></div>
        <div className="metric-grid">
          <div className="metric-card featured">
            <div className="metric-label"><span className="metric-icon green"><Target size={15} /></span>Yearly progress</div>
            <strong>{progressPct}<span>%</span></strong>
            <div className="metric-progress"><i style={{ width: `${progressPct}%` }} /></div>
            <small>{entries.length === 0 ? "Nothing tracked yet" : `${completedCount} of ${entries.length} completed`} <span>·</span> 2027</small>
          </div>
          <div className="metric-card">
            <div className="metric-label"><span className="metric-icon"><CircleDollarSign size={15} /></span>Financial goals</div>
            <strong>{financialEntries.length}</strong>
            <small>{financialEntries.length === 0 ? "Ready when you are" : `${financialEntries.filter(e => e.completed).length} completed`}</small>
            <button className="card-arrow" onClick={() => nav("Finances")}><ArrowUpRight size={15} /></button>
          </div>
          <div className="metric-card">
            <div className="metric-label"><span className="metric-icon"><UserRound size={15} /></span>Personal goals</div>
            <strong>{personalEntries.length}</strong>
            <small>{personalEntries.length === 0 ? "Your ambitions, collected" : `${personalEntries.filter(e => e.completed).length} completed`}</small>
            <button className="card-arrow" onClick={() => nav("Personal goals")}><ArrowUpRight size={15} /></button>
          </div>
          <div className="metric-card">
            <div className="metric-label"><span className="metric-icon"><Check size={15} /></span>Completed</div>
            <strong>{completedCount}</strong>
            <small>Small wins count too</small>
            <button className="card-arrow" onClick={() => nav("Annual report")}><ArrowUpRight size={15} /></button>
          </div>
        </div>
        <div className="section-heading month-heading"><div><p className="eyebrow">Your year at a glance</p><h2>{monthNames[activeMonth]} is yours to shape.</h2></div><div className="month-controls"><button className="round-button" onClick={() => setActiveMonth(Math.max(0, activeMonth - 1))} disabled={activeMonth === 0}>‹</button><button className="round-button" onClick={() => setActiveMonth(Math.min(11, activeMonth + 1))} disabled={activeMonth === 11}>›</button></div></div>
        <div className="month-strip">{months.map((month, index) => <button key={month} className={`month-tab ${index === activeMonth ? "selected" : ""}`} onClick={() => setActiveMonth(index)}><span>{month}</span><i /></button>)}</div>
        <div className="modules-grid">
          <ModuleCard
            type="Financial goals"
            icon={WalletCards}
            title="Grow with intention"
            text="Your financial plans, savings targets, and business ideas will live here."
            action="Add a financial goal"
            items={monthFinancial}
            onAdd={() => setModalState({ kind: "financial" })}
            onOpenSection={() => nav("Finances")}
            onToggle={handleToggleEntry}
            onDelete={handleDeleteEntry}
          />
          <ModuleCard
            type="Personal goals"
            icon={Sparkles}
            title="Make it meaningful"
            text="Capture the ambitions and milestones that will make 2027 yours."
            action="Add a personal goal"
            items={monthPersonal}
            onAdd={() => setModalState({ kind: "personal" })}
            onOpenSection={() => nav("Personal goals")}
            onToggle={handleToggleEntry}
            onDelete={handleDeleteEntry}
          />
        </div>
        <div className="lower-grid">
          <section className="activity-card">
            <div className="card-heading"><div><p className="eyebrow">Momentum</p><h3>Recent activity</h3></div><button className="icon-button" onClick={() => nav("Annual report")}><ArrowUpRight size={16} /></button></div>
            {activity.length === 0 ? (
              <div className="activity-empty"><Leaf size={19} /><span>Your story starts here. Every action will appear in this timeline.</span></div>
            ) : (
              <div className="activity-list">
                {activity.slice(0, 4).map(item => (
                  <div className="activity-row" key={item.id}>
                    <span className="activity-dot" />
                    <div><strong>{item.label}</strong><small>{formatRelativeTime(item.createdAt)}</small></div>
                  </div>
                ))}
              </div>
            )}
          </section>
          <section className="activity-card reminder-card">
            <div className="card-heading"><div><p className="eyebrow">Stay close to what matters</p><h3>Upcoming reminders</h3></div><button className="icon-button" onClick={() => nav("Reminders")}><ArrowUpRight size={16} /></button></div>
            {reminderEntries.length === 0 ? (
              <div className="reminder-empty">
                <div className="reminder-icon"><Bell size={18} /></div>
                <div><strong>No reminders yet</strong><span>Add deadlines and gentle nudges when you’re ready.</span></div>
                <button onClick={() => setModalState({ kind: "reminder" })} aria-label="Add reminder"><Plus size={16} /></button>
              </div>
            ) : (
              <div className="module-filled">
                <EntryList items={reminderEntries.slice(0, 3)} onToggle={handleToggleEntry} onDelete={handleDeleteEntry} />
                <div className="module-filled-foot">
                  <button className="outline-button" onClick={() => setModalState({ kind: "reminder" })}><Plus size={14} /> Add reminder</button>
                </div>
              </div>
            )}
          </section>
        </div>
        <footer className="page-footer"><span>TONNEL 2027</span><span>Plan intentionally. Track everything. Achieve more.</span><span>Private by design.</span></footer>
        </>}
      </div>
    </main>
    {modalState && (
      <EntryModal
        kind={modalState.kind}
        initialCategory={modalState.category}
        initialMonth={activeMonth}
        onClose={() => setModalState(null)}
        onSave={handleAddEntry}
      />
    )}
    {searchOpen && (
      <SearchModal
        entries={entries}
        onClose={() => setSearchOpen(false)}
        onNavigate={(targetNav, monthIdx) => nav(targetNav, monthIdx)}
      />
    )}
  </div>;
}

export default Home;
