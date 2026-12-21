import { useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  Flame,
  Plus,
  Sparkles,
  Target,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  type GoalCostResearch,
  type GoalPriority,
  type GoalStatus,
  type HabitItem,
  MONTHS_FULL,
  MONTHS_SHORT,
  type MonthlyReflection,
  type PersonalGoal,
  createId,
} from "@/lib/tonnelStore";
import { researchGoalCost } from "@/lib/tonnelAdvisor";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function getLast7Days(): string[] {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

function computeStreak(dates: string[]): number {
  const set = new Set(dates);
  let streak = 0;
  const cursor = new Date();
  while (set.has(cursor.toISOString().slice(0, 10))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function GoalEditorModal({
  goal,
  onClose,
  onSave,
  onDelete,
}: {
  goal: PersonalGoal | null;
  onClose: () => void;
  onSave: (goal: PersonalGoal) => void;
  onDelete?: (id: string) => void;
}) {
  const isNew = !goal;
  const [title, setTitle] = useState(goal?.title ?? "");
  const [description, setDescription] = useState(goal?.description ?? "");
  const [category, setCategory] = useState(goal?.category ?? "Personal Development");
  const [startDate, setStartDate] = useState(goal?.startDate ?? "2027-01-01");
  const [targetDate, setTargetDate] = useState(goal?.targetDate ?? "");
  const [monthIndex, setMonthIndex] = useState<string>(
    goal?.ongoing ? "ongoing" : goal?.monthIndex === null || goal?.monthIndex === undefined ? "tbd" : String(goal.monthIndex)
  );
  const [priority, setPriority] = useState<GoalPriority>(goal?.priority ?? "Medium");
  const [status, setStatus] = useState<GoalStatus>(goal?.status ?? "Not started");
  const [progress, setProgress] = useState<number>(goal?.progress ?? 0);
  const [notes, setNotes] = useState(goal?.notes ?? "");
  const [completionDate, setCompletionDate] = useState(goal?.completionDate ?? "");
  const [actionSteps, setActionSteps] = useState(goal?.actionSteps ?? []);
  const [newStep, setNewStep] = useState("");
  const [repairEstimate, setRepairEstimate] = useState(goal?.repairEstimate ?? "");
  const [repairActualCost, setRepairActualCost] = useState(goal?.repairActualCost ?? "");
  const [repairStatus, setRepairStatus] = useState(goal?.repairStatus ?? "");

  const addStep = () => {
    if (!newStep.trim()) return;
    setActionSteps(prev => [...prev, { id: createId(), text: newStep.trim(), done: false }]);
    setNewStep("");
  };

  const toggleStep = (id: string) => {
    const next = actionSteps.map(s => (s.id === id ? { ...s, done: !s.done } : s));
    setActionSteps(next);
    if (next.length > 0) {
      const pct = Math.round((next.filter(s => s.done).length / next.length) * 100);
      setProgress(pct);
      if (pct === 100) {
        setStatus("Completed");
        if (!completionDate) setCompletionDate(todayIso());
      } else if (pct > 0 && status === "Not started") {
        setStatus("In progress");
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Goal title is required.");
      return;
    }
    const ongoing = monthIndex === "ongoing";
    const resolvedMonth = ongoing || monthIndex === "tbd" ? null : Number(monthIndex);
    onSave({
      id: goal?.id ?? createId(),
      title: title.trim(),
      description: description.trim(),
      category: category.trim() || "Personal",
      startDate,
      targetDate,
      monthIndex: resolvedMonth,
      endMonthIndex: goal?.endMonthIndex,
      ongoing,
      frequency: ongoing ? goal?.frequency || "Continuous" : undefined,
      priority,
      status,
      progress: status === "Completed" ? 100 : progress,
      actionSteps,
      notes,
      completionDate: status === "Completed" ? completionDate || todayIso() : completionDate,
      repairEstimate: repairEstimate || undefined,
      repairActualCost: repairActualCost || undefined,
      repairStatus: repairStatus || undefined,
      createdAt: goal?.createdAt ?? new Date().toISOString(),
    });
  };

  const showRepairFields =
    Boolean(goal?.repairEstimate !== undefined || goal?.repairStatus !== undefined) ||
    title.toLowerCase().includes("phone") ||
    category.toLowerCase().includes("asset");

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-wide" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-head">
          <div>
            <p className="eyebrow">{isNew ? "New personal goal" : "Edit personal goal"}</p>
            <h3>{isNew ? "Give an ambition a place" : goal?.title}</h3>
          </div>
          <button className="icon-button" onClick={onClose}><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <label className="field-label">Title</label>
          <input className="modal-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="Goal title" />

          <label className="field-label">Description</label>
          <textarea className="modal-input modal-textarea" value={description} onChange={e => setDescription(e.target.value)} placeholder="What does success look like?" />

          <div className="modal-row">
            <div>
              <label className="field-label">Category</label>
              <input className="modal-input" value={category} onChange={e => setCategory(e.target.value)} />
            </div>
            <div>
              <label className="field-label">Schedule / Month</label>
              <select className="modal-input" value={monthIndex} onChange={e => setMonthIndex(e.target.value)}>
                <option value="ongoing">Ongoing throughout 2027</option>
                <option value="tbd">Month to be decided</option>
                {MONTHS_FULL.map((m, idx) => (
                  <option key={m} value={String(idx)}>{m} 2027</option>
                ))}
              </select>
            </div>
          </div>

          <div className="modal-row">
            <div>
              <label className="field-label">Status</label>
              <select
                className="modal-input"
                value={status}
                onChange={e => {
                  const nextStatus = e.target.value as GoalStatus;
                  setStatus(nextStatus);
                  if (nextStatus === "Completed") {
                    setProgress(100);
                    if (!completionDate) setCompletionDate(todayIso());
                  }
                }}
              >
                <option value="Not started">Not started</option>
                <option value="In progress">In progress</option>
                <option value="Completed">Completed</option>
                <option value="Overdue">Overdue</option>
              </select>
            </div>
            <div>
              <label className="field-label">Priority</label>
              <select className="modal-input" value={priority} onChange={e => setPriority(e.target.value as GoalPriority)}>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <div className="modal-row">
            <div>
              <label className="field-label">Start date</label>
              <input type="date" className="modal-input" value={startDate} onChange={e => setStartDate(e.target.value)} />
            </div>
            <div>
              <label className="field-label">Target date</label>
              <input type="date" className="modal-input" value={targetDate} onChange={e => setTargetDate(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="field-label">Progress ({progress}%)</label>
            <input
              type="range"
              min={0}
              max={100}
              value={progress}
              onChange={e => setProgress(Number(e.target.value))}
              className="range-slider"
            />
          </div>

          {showRepairFields && (
            <div className="modal-row">
              <div>
                <label className="field-label">Repair estimate</label>
                <input className="modal-input" value={repairEstimate} onChange={e => setRepairEstimate(e.target.value)} placeholder="e.g., KES 5,000" />
              </div>
              <div>
                <label className="field-label">Actual repair cost</label>
                <input className="modal-input" value={repairActualCost} onChange={e => setRepairActualCost(e.target.value)} placeholder="Actual cost" />
              </div>
            </div>
          )}
          {showRepairFields && (
            <div>
              <label className="field-label">Repair status</label>
              <input className="modal-input" value={repairStatus} onChange={e => setRepairStatus(e.target.value)} placeholder="Pending quote / In repair / Fixed" />
            </div>
          )}

          <div>
            <label className="field-label">Action steps</label>
            <div className="step-input-row">
              <input
                className="modal-input"
                value={newStep}
                onChange={e => setNewStep(e.target.value)}
                onKeyDown={e => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addStep();
                  }
                }}
                placeholder="Add an action step..."
              />
              <button type="button" className="outline-button" onClick={addStep}><Plus size={14} /> Add</button>
            </div>
            <div className="entry-list" style={{ marginTop: 8 }}>
              {actionSteps.map(step => (
                <div key={step.id} className={`entry-row ${step.done ? "done" : ""}`}>
                  <button type="button" className={`entry-check ${step.done ? "checked" : ""}`} onClick={() => toggleStep(step.id)}>
                    {step.done && <Check size={12} />}
                  </button>
                  <div className="entry-meta"><strong>{step.text}</strong></div>
                  <button type="button" className="entry-delete" onClick={() => setActionSteps(prev => prev.filter(s => s.id !== step.id))}>
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <label className="field-label">Notes</label>
          <textarea className="modal-input modal-textarea" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Add notes, wardrobe items, outings, or health guidance..." />

          {status === "Completed" && (
            <div>
              <label className="field-label">Completion date</label>
              <input type="date" className="modal-input" value={completionDate} onChange={e => setCompletionDate(e.target.value)} />
            </div>
          )}

          <div className="modal-actions">
            {!isNew && onDelete && goal && (
              <button type="button" className="outline-button danger-btn" onClick={() => { onDelete(goal.id); onClose(); }}>
                <Trash2 size={14} /> Delete
              </button>
            )}
            <button type="button" className="outline-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary-button">Save goal <Check size={15} /></button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function GoalCostResearchModal({
  goal,
  onClose,
  onSaveResearch,
  onAddToFinancialPlan,
}: {
  goal: PersonalGoal;
  onClose: () => void;
  onSaveResearch: (goalId: string, research: GoalCostResearch) => void;
  onAddToFinancialPlan: (goal: PersonalGoal, amount: number) => void;
}) {
  const isPhone = goal.title.toLowerCase().includes("phone");
  const [phoneModel, setPhoneModel] = useState(goal.costResearch?.phoneModel ?? "");
  const [phoneFault, setPhoneFault] = useState(goal.costResearch?.phoneFault ?? "");
  const [loading, setLoading] = useState(false);
  const [research, setResearch] = useState<GoalCostResearch | undefined>(goal.costResearch);
  const [budgetDraft, setBudgetDraft] = useState<string>(
    String(goal.costResearch?.acceptedBudget ?? goal.costResearch?.averageEstimate ?? "")
  );
  const [actualDraft, setActualDraft] = useState<string>(
    goal.costResearch?.actualCost !== undefined ? String(goal.costResearch.actualCost) : ""
  );

  const runResearch = async () => {
    if (isPhone && (!phoneModel.trim() || !phoneFault.trim())) {
      toast.error("Please enter the phone model and fault first.");
      return;
    }
    setLoading(true);
    const res = await researchGoalCost(goal, { phoneModel: phoneModel.trim(), phoneFault: phoneFault.trim() });
    setResearch(res);
    setBudgetDraft(String(res.averageEstimate));
    onSaveResearch(goal.id, res);
    setLoading(false);
  };

  const accepted = Number(budgetDraft) || 0;
  const actual = Number(actualDraft);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-wide" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-head">
          <div>
            <p className="eyebrow">Goal Cost Research · Kenya</p>
            <h3>{goal.title}</h3>
          </div>
          <button className="icon-button" onClick={onClose}><X size={16} /></button>
        </div>

        {isPhone && (
          <div className="modal-row" style={{ marginBottom: 12 }}>
            <div>
              <label className="field-label">Phone model</label>
              <input className="modal-input" value={phoneModel} onChange={e => setPhoneModel(e.target.value)} placeholder="e.g., Samsung A54 / iPhone 12" />
            </div>
            <div>
              <label className="field-label">Fault / Issue</label>
              <input className="modal-input" value={phoneFault} onChange={e => setPhoneFault(e.target.value)} placeholder="e.g., Cracked screen / Battery" />
            </div>
          </div>
        )}

        <button className="primary-button full" onClick={runResearch} disabled={loading}>
          <Sparkles size={15} /> {loading ? "Researching Kenya prices..." : research ? "Re-run Cost Research" : "Run Cost Research"}
        </button>

        {research && (
          <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 10 }}>
            <div className="calc-result">
              <span>Low: <strong>KSh {research.lowEstimate.toLocaleString()}</strong></span>
              <span>Average: <strong>KSh {research.averageEstimate.toLocaleString()}</strong></span>
              <span>High: <strong>KSh {research.highEstimate.toLocaleString()}</strong></span>
              <span>Transport: <strong>~KSh {research.transportEstimate.toLocaleString()}</strong></span>
            </div>
            <p className="goal-desc">{research.summary}</p>
            <p className="goal-desc">
              <strong>Status:</strong>{" "}
              {research.isLiveResearch
                ? "Live web research included (estimates only, not confirmed quotations)."
                : "Offline / cached Kenya (Nairobi & Embu) reference estimate — verify current local prices before committing."}
              {" · "}Researched {new Date(research.researchedAt).toLocaleDateString()}
            </p>
            {research.safetyNote && (
              <p className="goal-desc" style={{ color: "var(--clay)" }}>
                <strong>Safety & Eligibility:</strong> {research.safetyNote}
              </p>
            )}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {research.sources.map(s => (
                <a key={s.label} href={s.url} target="_blank" rel="noreferrer" className="outline-button" style={{ textDecoration: "none" }}>
                  {s.label}
                </a>
              ))}
            </div>

            <div className="modal-row" style={{ marginTop: 6 }}>
              <div>
                <label className="field-label">Accepted / Edited Budget (KES)</label>
                <input type="number" className="modal-input" value={budgetDraft} onChange={e => setBudgetDraft(e.target.value)} />
              </div>
              <div>
                <label className="field-label">Actual Cost Spent (KES)</label>
                <input type="number" className="modal-input" value={actualDraft} onChange={e => setActualDraft(e.target.value)} placeholder="Optional" />
              </div>
            </div>

            {Number.isFinite(actual) && actualDraft !== "" && accepted > 0 && (
              <p className="goal-desc">
                <strong>Estimated vs. Actual:</strong> Estimated KSh {accepted.toLocaleString()} vs Actual KSh {actual.toLocaleString()} (
                {actual <= accepted ? `Saved KSh ${(accepted - actual).toLocaleString()}` : `Over by KSh ${(actual - accepted).toLocaleString()}`})
              </p>
            )}

            <div className="modal-actions">
              <button
                className="outline-button"
                onClick={() => {
                  onSaveResearch(goal.id, {
                    ...research,
                    acceptedBudget: accepted || research.averageEstimate,
                    actualCost: actualDraft !== "" ? actual : undefined,
                  });
                  toast.success("Estimated budget saved to goal.");
                }}
              >
                <Check size={14} /> Accept Budget
              </button>
              <button
                className="primary-button"
                onClick={() => {
                  const amt = actualDraft !== "" && actual > 0 ? actual : accepted || research.averageEstimate;
                  onAddToFinancialPlan(goal, amt);
                }}
              >
                Add to Monthly Plan
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function PersonalGoalsView({
  goals,
  habits,
  reflections,
  selectedMonth,
  onSelectMonth,
  onSaveGoal,
  onDeleteGoal,
  onToggleGoalComplete,
  onAddHabit,
  onToggleHabitToday,
  onDeleteHabit,
  onSaveReflection,
  onAddGoalCostToPlan,
}: {
  goals: PersonalGoal[];
  habits: HabitItem[];
  reflections: MonthlyReflection[];
  selectedMonth: number;
  onSelectMonth: (m: number) => void;
  onSaveGoal: (goal: PersonalGoal) => void;
  onDeleteGoal: (id: string) => void;
  onToggleGoalComplete: (id: string) => void;
  onAddHabit: (title: string, frequency: "Daily" | "Weekly") => void;
  onToggleHabitToday: (id: string) => void;
  onDeleteHabit: (id: string) => void;
  onSaveReflection: (monthIndex: number, personalNotes: string) => void;
  onAddGoalCostToPlan: (goal: PersonalGoal, amount: number) => void;
}) {
  const [tab, setTab] = useState<"goals" | "habits" | "reflection">("goals");
  const [monthFilter, setMonthFilter] = useState<string>("all");
  const [editingGoal, setEditingGoal] = useState<PersonalGoal | null | undefined>(undefined);
  const [researchGoal, setResearchGoal] = useState<PersonalGoal | null>(null);
  const [habitTitle, setHabitTitle] = useState("");
  const [habitFreq, setHabitFreq] = useState<"Daily" | "Weekly">("Daily");

  const stats = useMemo(() => {
    const total = goals.length;
    const completed = goals.filter(g => g.status === "Completed").length;
    const inProgress = goals.filter(g => g.status === "In progress").length;
    const notStarted = goals.filter(g => g.status === "Not started").length;
    const overdue = goals.filter(g => g.status === "Overdue").length;
    const upcoming = goals.filter(g => g.status !== "Completed" && (g.monthIndex !== null && g.monthIndex >= selectedMonth)).length;
    const overallPct = total === 0 ? 0 : Math.round(goals.reduce((acc, g) => acc + (g.status === "Completed" ? 100 : g.progress), 0) / total);
    return { total, completed, inProgress, notStarted, overdue, upcoming, overallPct };
  }, [goals, selectedMonth]);

  const filteredGoals = useMemo(() => {
    if (monthFilter === "all") return goals;
    if (monthFilter === "ongoing") return goals.filter(g => g.ongoing);
    if (monthFilter === "tbd") return goals.filter(g => !g.ongoing && g.monthIndex === null);
    const m = Number(monthFilter);
    return goals.filter(g => {
      if (g.ongoing) return true;
      if (g.monthIndex === null) return false;
      if (typeof g.endMonthIndex === "number") return m >= g.monthIndex && m <= g.endMonthIndex;
      return g.monthIndex === m;
    });
  }, [goals, monthFilter]);

  const last7 = useMemo(() => getLast7Days(), []);
  const today = todayIso();
  const currentReflection = reflections.find(r => r.monthIndex === selectedMonth)?.personalNotes ?? "";
  const [reflectionDraft, setReflectionDraft] = useState(currentReflection);

  return (
    <div className="section-view">
      <div className="section-page-intro">
        <div>
          <p className="eyebrow">Personal Goals · 2027</p>
          <h1>Give your ambitions a place to land.</h1>
          <p className="page-subtitle section-intro-copy">
            Your 2027 personal goals, lifestyle improvements, habits, and monthly reflections in one calm command centre.
          </p>
        </div>
        <button className="primary-button" onClick={() => setEditingGoal(null)}>
          <Plus size={16} /> Add personal goal
        </button>
      </div>

      <div className="subtab-bar">
        <button className={`subtab ${tab === "goals" ? "active" : ""}`} onClick={() => setTab("goals")}>
          <Target size={14} /> Goals ({goals.length})
        </button>
        <button className={`subtab ${tab === "habits" ? "active" : ""}`} onClick={() => setTab("habits")}>
          <Flame size={14} /> Habits & Routines ({habits.length})
        </button>
        <button className={`subtab ${tab === "reflection" ? "active" : ""}`} onClick={() => { setReflectionDraft(currentReflection); setTab("reflection"); }}>
          <CalendarDays size={14} /> Monthly Reflection
        </button>
      </div>

      {tab === "goals" && (
        <>
          <div className="metric-grid" style={{ marginTop: 18 }}>
            <div className="metric-card featured">
              <div className="metric-label"><span className="metric-icon green"><Target size={15} /></span>Overall progress</div>
              <strong>{stats.overallPct}<span>%</span></strong>
              <div className="metric-progress"><i style={{ width: `${stats.overallPct}%` }} /></div>
              <small>{stats.completed} of {stats.total} completed</small>
            </div>
            <div className="metric-card">
              <div className="metric-label">In progress</div>
              <strong>{stats.inProgress}</strong>
              <small>{stats.notStarted} not started</small>
            </div>
            <div className="metric-card">
              <div className="metric-label">Upcoming</div>
              <strong>{stats.upcoming}</strong>
              <small>{stats.overdue} overdue</small>
            </div>
            <div className="metric-card">
              <div className="metric-label">Completed</div>
              <strong>{stats.completed}</strong>
              <small>Total tracked: {stats.total}</small>
            </div>
          </div>

          <div className="filter-pills">
            <button className={`filter-pill ${monthFilter === "all" ? "active" : ""}`} onClick={() => setMonthFilter("all")}>All ({goals.length})</button>
            <button className={`filter-pill ${monthFilter === "ongoing" ? "active" : ""}`} onClick={() => setMonthFilter("ongoing")}>Ongoing</button>
            <button className={`filter-pill ${monthFilter === "tbd" ? "active" : ""}`} onClick={() => setMonthFilter("tbd")}>To be decided</button>
            {MONTHS_SHORT.map((m, idx) => (
              <button key={m} className={`filter-pill ${monthFilter === String(idx) ? "active" : ""}`} onClick={() => setMonthFilter(String(idx))}>
                {m}
              </button>
            ))}
          </div>

          <div className="goal-cards-grid">
            {filteredGoals.map(goal => {
              const scheduleLabel = goal.ongoing
                ? `Ongoing (${goal.frequency || "Continuous"})`
                : goal.monthIndex === null
                  ? "Month TBD"
                  : typeof goal.endMonthIndex === "number"
                    ? `${MONTHS_SHORT[goal.monthIndex]}–${MONTHS_SHORT[goal.endMonthIndex]}`
                    : MONTHS_FULL[goal.monthIndex];

              return (
                <article key={goal.id} className={`goal-card ${goal.status === "Completed" ? "done" : ""}`}>
                  <div className="goal-card-top">
                    <button
                      className={`entry-check ${goal.status === "Completed" ? "checked" : ""}`}
                      onClick={() => onToggleGoalComplete(goal.id)}
                      aria-label="Toggle goal completion"
                    >
                      {goal.status === "Completed" && <Check size={12} />}
                    </button>
                    <div className="goal-card-head" onClick={() => setEditingGoal(goal)}>
                      <p className="eyebrow">{goal.category} · {scheduleLabel}</p>
                      <h3>{goal.title}</h3>
                    </div>
                    <span className={`status-badge ${goal.status.toLowerCase().replace(/\s+/g, "-")}`}>{goal.status}</span>
                  </div>
                  {goal.description && <p className="goal-desc">{goal.description}</p>}
                  <div className="metric-progress" style={{ marginTop: 10 }}>
                    <i style={{ width: `${goal.status === "Completed" ? 100 : goal.progress}%` }} />
                  </div>
                  <div className="goal-card-foot">
                    <small>{goal.status === "Completed" ? 100 : goal.progress}% · {goal.priority} priority</small>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <button className="outline-button" onClick={() => setResearchGoal(goal)}>RESEARCH GOAL COST</button>
                      <button className="link-button" onClick={() => setEditingGoal(goal)}>Edit</button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {tab === "habits" && (
        <div className="section-list-card" style={{ marginTop: 18 }}>
          <div className="card-heading">
            <div><p className="eyebrow">Daily & weekly consistency</p><h3>Habits & Routines</h3></div>
            <Sparkles size={18} color="var(--emerald)" />
          </div>
          <form
            className="habit-add-form"
            onSubmit={e => {
              e.preventDefault();
              if (!habitTitle.trim()) return;
              onAddHabit(habitTitle.trim(), habitFreq);
              setHabitTitle("");
            }}
          >
            <input className="modal-input" value={habitTitle} onChange={e => setHabitTitle(e.target.value)} placeholder="Add a daily or weekly habit..." />
            <select className="modal-input" style={{ maxWidth: 130 }} value={habitFreq} onChange={e => setHabitFreq(e.target.value as "Daily" | "Weekly")}>
              <option value="Daily">Daily</option>
              <option value="Weekly">Weekly</option>
            </select>
            <button type="submit" className="primary-button"><Plus size={15} /> Add</button>
          </form>

          {habits.length === 0 ? (
            <div className="activity-empty" style={{ marginTop: 20 }}>
              <Flame size={18} />
              <span>Add your first habit above to track streaks, consistency, and daily wins.</span>
            </div>
          ) : (
            <div className="entry-list" style={{ marginTop: 16 }}>
              {habits.map(habit => {
                const doneToday = habit.completedDates.includes(today);
                const streak = computeStreak(habit.completedDates);
                const weekHits = last7.filter(d => habit.completedDates.includes(d)).length;
                return (
                  <div key={habit.id} className="entry-row">
                    <button className={`entry-check ${doneToday ? "checked" : ""}`} onClick={() => onToggleHabitToday(habit.id)}>
                      {doneToday && <Check size={12} />}
                    </button>
                    <div className="entry-meta">
                      <strong>{habit.title}</strong>
                      <small>{habit.frequency} · Streak: {streak}d · Last 7 days: {weekHits}/7</small>
                    </div>
                    <button className="entry-delete" onClick={() => onDeleteHabit(habit.id)}><Trash2 size={14} /></button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === "reflection" && (
        <div className="section-list-card" style={{ marginTop: 18 }}>
          <div className="card-heading">
            <div><p className="eyebrow">Personal review</p><h3>{MONTHS_FULL[selectedMonth]} 2027 Reflection</h3></div>
            <select
              className="modal-input"
              style={{ maxWidth: 160 }}
              value={selectedMonth}
              onChange={e => {
                const idx = Number(e.target.value);
                onSelectMonth(idx);
                setReflectionDraft(reflections.find(r => r.monthIndex === idx)?.personalNotes ?? "");
              }}
            >
              {MONTHS_FULL.map((m, i) => <option key={m} value={i}>{m}</option>)}
            </select>
          </div>
          <textarea
            className="modal-input modal-textarea"
            style={{ minHeight: 160, marginTop: 14 }}
            value={reflectionDraft}
            onChange={e => setReflectionDraft(e.target.value)}
            placeholder={`Write your ${MONTHS_FULL[selectedMonth]} wins, lessons, health notes, and adjustments...`}
          />
          <div className="modal-actions">
            <button
              className="primary-button"
              onClick={() => {
                onSaveReflection(selectedMonth, reflectionDraft);
                toast.success(`${MONTHS_FULL[selectedMonth]} reflection saved.`);
              }}
            >
              Save reflection <Check size={15} />
            </button>
          </div>
        </div>
      )}

      {editingGoal !== undefined && (
        <GoalEditorModal
          goal={editingGoal}
          onClose={() => setEditingGoal(undefined)}
          onSave={g => {
            onSaveGoal(g);
            setEditingGoal(undefined);
          }}
          onDelete={onDeleteGoal}
        />
      )}

      {researchGoal && (
        <GoalCostResearchModal
          goal={researchGoal}
          onClose={() => setResearchGoal(null)}
          onSaveResearch={(goalId, costResearch) => {
            const target = goals.find(g => g.id === goalId);
            if (target) onSaveGoal({ ...target, costResearch });
          }}
          onAddToFinancialPlan={(goal, amount) => {
            onAddGoalCostToPlan(goal, amount);
            setResearchGoal(null);
          }}
        />
      )}
    </div>
  );
}
