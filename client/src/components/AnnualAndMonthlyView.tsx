import { useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Download,
  FileSpreadsheet,
  Printer,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import {
  MONTHS_FULL,
  MONTHS_SHORT,
  type TonnelData,
  computeMasterSummary,
  formatMoney,
} from "@/lib/tonnelStore";

export function MonthlyPlanView({
  data,
  activeMonth,
  onSelectMonth,
  onToggleGoal,
  onCarryForward,
  onSaveReview,
}: {
  data: TonnelData;
  activeMonth: number;
  onSelectMonth: (m: number) => void;
  onToggleGoal: (id: string) => void;
  onCarryForward: (goalId: string, toMonth: number) => void;
  onSaveReview: (monthIndex: number, plannedVsActual: string) => void;
}) {
  const monthGoals = useMemo(
    () =>
      data.personalGoals.filter(g => {
        if (g.ongoing) return true;
        if (g.monthIndex === null) return false;
        if (typeof g.endMonthIndex === "number") return activeMonth >= g.monthIndex && activeMonth <= g.endMonthIndex;
        return g.monthIndex === activeMonth;
      }),
    [data.personalGoals, activeMonth]
  );

  const monthTx = useMemo(
    () => data.transactions.filter(t => Number(t.date.slice(5, 7)) - 1 === activeMonth),
    [data.transactions, activeMonth]
  );
  const fin = useMemo(() => computeMasterSummary(monthTx), [monthTx]);
  const existingReview = data.reflections.find(r => r.monthIndex === activeMonth)?.plannedVsActual ?? "";
  const [reviewDraft, setReviewDraft] = useState(existingReview);

  return (
    <div className="section-view">
      <div className="section-page-intro">
        <div>
          <p className="eyebrow">12 Chapters · 2027</p>
          <h1>{MONTHS_FULL[activeMonth]} 2027</h1>
          <p className="page-subtitle section-intro-copy">
            Personal goals, habits, financial movement, and planned-vs-actual review for {MONTHS_FULL[activeMonth]}.
          </p>
        </div>
        <div className="month-controls">
          <button className="round-button" onClick={() => onSelectMonth(Math.max(0, activeMonth - 1))} disabled={activeMonth === 0}>‹</button>
          <button className="round-button" onClick={() => onSelectMonth(Math.min(11, activeMonth + 1))} disabled={activeMonth === 11}>›</button>
        </div>
      </div>

      <div className="month-strip">
        {MONTHS_SHORT.map((m, idx) => (
          <button
            key={m}
            className={`month-tab ${idx === activeMonth ? "selected" : ""}`}
            onClick={() => {
              onSelectMonth(idx);
              setReviewDraft(data.reflections.find(r => r.monthIndex === idx)?.plannedVsActual ?? "");
            }}
          >
            <span>{m}</span>
            <i />
          </button>
        ))}
      </div>

      <div className="section-page-columns" style={{ marginTop: 20 }}>
        <section className="section-list-card">
          <div className="card-heading">
            <div><p className="eyebrow">Personal</p><h3>Goals & Habits ({monthGoals.length})</h3></div>
            <CalendarDays size={18} color="var(--emerald)" />
          </div>
          <div className="entry-list" style={{ marginTop: 14 }}>
            {monthGoals.map(g => (
              <div key={g.id} className={`entry-row ${g.status === "Completed" ? "done" : ""}`}>
                <button className={`entry-check ${g.status === "Completed" ? "checked" : ""}`} onClick={() => onToggleGoal(g.id)}>
                  {g.status === "Completed" && <Check size={12} />}
                </button>
                <div className="entry-meta">
                  <strong>{g.title}</strong>
                  <small>{g.category} · {g.status}</small>
                </div>
                {!g.ongoing && g.status !== "Completed" && activeMonth < 11 && (
                  <button
                    className="outline-button"
                    onClick={() => onCarryForward(g.id, activeMonth + 1)}
                    title="Carry forward to next month"
                  >
                    Carry <ArrowRight size={12} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="section-list-card focus-card">
          <div className="card-heading">
            <div><p className="eyebrow">Financial</p><h3>{MONTHS_FULL[activeMonth]} Summary</h3></div>
            <TrendingUp size={18} color="var(--emerald)" />
          </div>
          <div className="entry-list" style={{ marginTop: 14 }}>
            <div className="entry-row"><div className="entry-meta"><strong>Income & Revenue</strong><small>Personal + Business</small></div><strong>{formatMoney(fin.totalIncome)}</strong></div>
            <div className="entry-row"><div className="entry-meta"><strong>Expenses</strong><small>Operating & Personal</small></div><strong>{formatMoney(fin.totalExpenses)}</strong></div>
            <div className="entry-row"><div className="entry-meta"><strong>Savings & Capital</strong><small>Invested + Saved</small></div><strong>{formatMoney(fin.totalSavings + fin.totalCapitalInvested)}</strong></div>
            <div className="entry-row"><div className="entry-meta"><strong>Trading P&L</strong><small>Separate trading ledger</small></div><strong>{formatMoney(fin.totalTradingProfits)}</strong></div>
            <div className="entry-row"><div className="entry-meta"><strong>Net Result</strong></div><strong>{formatMoney(fin.totalNetProfit)}</strong></div>
          </div>
        </section>
      </div>

      <div className="section-list-card" style={{ marginTop: 14 }}>
        <div className="card-heading">
          <div><p className="eyebrow">Monthly Review</p><h3>Planned vs. Actual ({MONTHS_FULL[activeMonth]})</h3></div>
        </div>
        <textarea
          className="modal-input modal-textarea"
          style={{ marginTop: 12 }}
          value={reviewDraft}
          onChange={e => setReviewDraft(e.target.value)}
          placeholder={`Compare what you planned for ${MONTHS_FULL[activeMonth]} with what actually happened...`}
        />
        <div className="modal-actions">
          <button
            className="primary-button"
            onClick={() => {
              onSaveReview(activeMonth, reviewDraft);
              toast.success("Monthly review saved.");
            }}
          >
            Save review <Check size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

export function AnnualReportView({ data }: { data: TonnelData }) {
  const master = useMemo(() => computeMasterSummary(data.transactions), [data.transactions]);
  const totalGoals = data.personalGoals.length;
  const completedGoals = data.personalGoals.filter(g => g.status === "Completed").length;
  const personalPct = totalGoals === 0 ? 0 : Math.round((completedGoals / totalGoals) * 100);

  const monthlyChartData = useMemo(
    () =>
      MONTHS_SHORT.map((m, idx) => {
        const mTx = data.transactions.filter(t => Number(t.date.slice(5, 7)) - 1 === idx);
        const s = computeMasterSummary(mTx);
        return {
          month: m,
          Income: s.totalIncome,
          Expenses: s.totalExpenses,
          Net: s.totalNetProfit,
        };
      }),
    [data.transactions]
  );

  const exportCsv = () => {
    const rows = [
      ["Month", "Income", "Expenses", "Capital Invested", "Savings", "Trading PnL", "Net Profit"],
      ...MONTHS_FULL.map((m, idx) => {
        const mTx = data.transactions.filter(t => Number(t.date.slice(5, 7)) - 1 === idx);
        const s = computeMasterSummary(mTx);
        return [m, s.totalIncome, s.totalExpenses, s.totalCapitalInvested, s.totalSavings, s.totalTradingProfits, s.totalNetProfit];
      }),
    ];
    const csv = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tonnel-2027-annual-report.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Excel-compatible CSV exported.");
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tonnel-2027-full-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Full backup downloaded.");
  };

  return (
    <div className="section-view">
      <div className="section-page-intro">
        <div>
          <p className="eyebrow">Year in Review · 2027</p>
          <h1>See what the year became.</h1>
          <p className="page-subtitle section-intro-copy">
            Combined personal goal completion, business performance, trading P&L, and savings progress for 2027.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="outline-button" onClick={exportCsv}><FileSpreadsheet size={15} /> Excel / CSV</button>
          <button className="outline-button" onClick={() => window.print()}><Printer size={15} /> Print / PDF</button>
          <button className="primary-button" onClick={exportJson}><Download size={15} /> Backup JSON</button>
        </div>
      </div>

      <div className="metric-grid">
        <div className="metric-card featured">
          <div className="metric-label">Personal goals completion</div>
          <strong>{personalPct}<span>%</span></strong>
          <div className="metric-progress"><i style={{ width: `${personalPct}%` }} /></div>
          <small>{completedGoals} of {totalGoals} completed</small>
        </div>
        <div className="metric-card">
          <div className="metric-label">Business & Personal Income</div>
          <strong style={{ fontSize: 22 }}>{formatMoney(master.totalIncome)}</strong>
          <small>Expenses: {formatMoney(master.totalExpenses)}</small>
        </div>
        <div className="metric-card">
          <div className="metric-label">Trading P&L</div>
          <strong style={{ fontSize: 22 }}>{formatMoney(master.totalTradingProfits)}</strong>
          <small>{data.trades.length} logged trades</small>
        </div>
        <div className="metric-card">
          <div className="metric-label">Savings & Net</div>
          <strong style={{ fontSize: 22 }}>{formatMoney(master.totalNetProfit)}</strong>
          <small>Saved: {formatMoney(master.totalSavings)}</small>
        </div>
      </div>

      <div className="section-list-card" style={{ marginTop: 16 }}>
        <div className="card-heading">
          <div><p className="eyebrow">2027 Cash Flow</p><h3>Income vs. Expenses by Month</h3></div>
        </div>
        <div style={{ width: "100%", height: 240, marginTop: 16 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyChartData}>
              <XAxis dataKey="month" stroke="var(--muted)" fontSize={11} />
              <YAxis stroke="var(--muted)" fontSize={11} />
              <Tooltip />
              <Bar dataKey="Income" fill="#0d8b67" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Expenses" fill="#b98e6c" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
