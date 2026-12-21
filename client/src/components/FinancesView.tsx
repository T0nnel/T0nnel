import { useMemo, useState } from "react";
import {
  BriefcaseBusiness,
  Calculator,
  Check,
  PiggyBank,
  Plus,
  ReceiptText,
  Trash2,
  TrendingUp,
  WalletCards,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  type BnbBooking,
  type BusinessProfile,
  type FinancialTransaction,
  MONTHS_FULL,
  MONTHS_SHORT,
  type SavingsGoal,
  type SellviaProduct,
  type TikTokOrder,
  type TikTokProduct,
  type TonnelData,
  type TradeEntry,
  type TransactionType,
  computeMasterSummary,
  computeMonthAllocationSummary,
  createId,
  formatMoney,
} from "@/lib/tonnelStore";

const TRANSACTION_TYPES: TransactionType[] = [
  "Revenue",
  "Expenses",
  "Capital invested",
  "Additional funding",
  "Withdrawals",
  "Transfers",
  "Refunds",
  "Loans",
  "Loan repayments",
  "Savings contributions",
  "Trading deposits",
  "Trading withdrawals",
  "Trading profits",
  "Trading losses",
];

function TransactionModal({
  businesses,
  defaultBusinessId,
  onClose,
  onSave,
}: {
  businesses: BusinessProfile[];
  defaultBusinessId?: string;
  onClose: () => void;
  onSave: (tx: FinancialTransaction) => void;
}) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState<TransactionType>("Revenue");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("KES");
  const [date, setDate] = useState("2027-01-15");
  const [businessId, setBusinessId] = useState(defaultBusinessId || "personal");
  const [category, setCategory] = useState("Operations");
  const [paymentMethod, setPaymentMethod] = useState("M-Pesa / Bank");
  const [description, setDescription] = useState("");
  const [notes, setNotes] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!title.trim() || !Number.isFinite(num) || num <= 0) {
      toast.error("Enter a valid title and positive amount.");
      return;
    }
    onSave({
      id: createId(),
      title: title.trim(),
      type,
      amount: num,
      currency: currency.trim() || "KES",
      date,
      businessId,
      category: category.trim() || "General",
      paymentMethod: paymentMethod.trim() || "Bank",
      description: description.trim(),
      notes: notes.trim(),
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-wide" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-head">
          <div><p className="eyebrow">Central ledger</p><h3>Record transaction</h3></div>
          <button className="icon-button" onClick={onClose}><X size={16} /></button>
        </div>
        <form onSubmit={submit} className="modal-form">
          <label className="field-label">Transaction title</label>
          <input className="modal-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., Client invoice or Stock purchase" />
          <div className="modal-row">
            <div>
              <label className="field-label">Type</label>
              <select className="modal-input" value={type} onChange={e => setType(e.target.value as TransactionType)}>
                {TRANSACTION_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">Business / Account</label>
              <select className="modal-input" value={businessId} onChange={e => setBusinessId(e.target.value)}>
                <option value="personal">Personal</option>
                {businesses.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
          </div>
          <div className="modal-row">
            <div>
              <label className="field-label">Amount</label>
              <input type="number" step="0.01" className="modal-input" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" />
            </div>
            <div>
              <label className="field-label">Currency</label>
              <select className="modal-input" value={currency} onChange={e => setCurrency(e.target.value)}>
                <option value="KES">KES</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
            </div>
          </div>
          <div className="modal-row">
            <div>
              <label className="field-label">Date</label>
              <input type="date" className="modal-input" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div>
              <label className="field-label">Category</label>
              <input className="modal-input" value={category} onChange={e => setCategory(e.target.value)} />
            </div>
          </div>
          <div className="modal-row">
            <div>
              <label className="field-label">Payment method</label>
              <input className="modal-input" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} />
            </div>
            <div>
              <label className="field-label">Description</label>
              <input className="modal-input" value={description} onChange={e => setDescription(e.target.value)} placeholder="Optional" />
            </div>
          </div>
          <label className="field-label">Notes</label>
          <input className="modal-input" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional notes" />
          <div className="modal-actions">
            <button type="button" className="outline-button" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary-button">Save transaction <Check size={15} /></button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CalculatorsPanel() {
  const [calcTab, setCalcTab] = useState("savings");
  // Savings
  const [savTarget, setSavTarget] = useState(0);
  const [savCurrent, setSavCurrent] = useState(0);
  const [savMonthly, setSavMonthly] = useState(0);
  // Budget
  const [budIncome, setBudIncome] = useState(0);
  const [budExpenses, setBudExpenses] = useState(0);
  // Business profit & break-even & ROI
  const [bizRev, setBizRev] = useState(0);
  const [bizCost, setBizCost] = useState(0);
  const [fixedCost, setFixedCost] = useState(0);
  const [unitPrice, setUnitPrice] = useState(0);
  const [unitCost, setUnitCost] = useState(0);
  // Stock & shipping
  const [stockUnits, setStockUnits] = useState(0);
  const [stockUnitCost, setStockUnitCost] = useState(0);
  const [shipTotal, setShipTotal] = useState(0);
  const [availCap, setAvailCap] = useState(0);
  // Trading PnL
  const [tradeEntry, setTradeEntry] = useState(0);
  const [tradeExit, setTradeExit] = useState(0);
  const [tradeSize, setTradeSize] = useState(1);
  // Currency
  const [fxAmount, setFxAmount] = useState(0);
  const [fxRate, setFxRate] = useState(129);
  const [fxDate, setFxDate] = useState("2027-01-01");

  const calcTabs = [
    { id: "savings", label: "Savings" },
    { id: "budget", label: "Budget" },
    { id: "profit", label: "Business Profit & ROI" },
    { id: "breakeven", label: "Break-Even" },
    { id: "pricing", label: "Product Pricing" },
    { id: "stock", label: "Stock & Shipping" },
    { id: "trading", label: "Trading P&L" },
    { id: "currency", label: "Currency" },
  ];

  const remainingSav = Math.max(0, savTarget - savCurrent);
  const monthsToGoal = savMonthly > 0 ? Math.ceil(remainingSav / savMonthly) : 0;
  const breakEvenUnits = unitPrice > unitCost ? Math.ceil(fixedCost / (unitPrice - unitCost)) : 0;
  const stockNeeded = stockUnits * stockUnitCost + shipTotal;

  return (
    <div className="section-list-card" style={{ marginTop: 18 }}>
      <div className="card-heading">
        <div><p className="eyebrow">Decision tools</p><h3>Financial Calculators</h3></div>
        <Calculator size={18} color="var(--emerald)" />
      </div>
      <div className="filter-pills" style={{ marginTop: 14 }}>
        {calcTabs.map(c => (
          <button key={c.id} className={`filter-pill ${calcTab === c.id ? "active" : ""}`} onClick={() => setCalcTab(c.id)}>
            {c.label}
          </button>
        ))}
      </div>

      {calcTab === "savings" && (
        <div className="calc-grid">
          <div><label className="field-label">Target amount</label><input type="number" className="modal-input" value={savTarget} onChange={e => setSavTarget(Number(e.target.value))} /></div>
          <div><label className="field-label">Current saved</label><input type="number" className="modal-input" value={savCurrent} onChange={e => setSavCurrent(Number(e.target.value))} /></div>
          <div><label className="field-label">Monthly contribution</label><input type="number" className="modal-input" value={savMonthly} onChange={e => setSavMonthly(Number(e.target.value))} /></div>
          <div className="calc-result"><span>Remaining: <strong>{remainingSav.toLocaleString()}</strong></span><span>Months needed: <strong>{monthsToGoal}</strong></span></div>
        </div>
      )}

      {calcTab === "budget" && (
        <div className="calc-grid">
          <div><label className="field-label">Monthly income</label><input type="number" className="modal-input" value={budIncome} onChange={e => setBudIncome(Number(e.target.value))} /></div>
          <div><label className="field-label">Monthly expenses</label><input type="number" className="modal-input" value={budExpenses} onChange={e => setBudExpenses(Number(e.target.value))} /></div>
          <div className="calc-result"><span>Net surplus / deficit: <strong>{(budIncome - budExpenses).toLocaleString()}</strong></span><span>Savings rate: <strong>{budIncome > 0 ? Math.round(((budIncome - budExpenses) / budIncome) * 100) : 0}%</strong></span></div>
        </div>
      )}

      {calcTab === "profit" && (
        <div className="calc-grid">
          <div><label className="field-label">Revenue</label><input type="number" className="modal-input" value={bizRev} onChange={e => setBizRev(Number(e.target.value))} /></div>
          <div><label className="field-label">Total cost / investment</label><input type="number" className="modal-input" value={bizCost} onChange={e => setBizCost(Number(e.target.value))} /></div>
          <div className="calc-result"><span>Net profit: <strong>{(bizRev - bizCost).toLocaleString()}</strong></span><span>ROI: <strong>{bizCost > 0 ? (((bizRev - bizCost) / bizCost) * 100).toFixed(1) : "0"}%</strong></span></div>
        </div>
      )}

      {(calcTab === "breakeven" || calcTab === "pricing") && (
        <div className="calc-grid">
          <div><label className="field-label">Monthly fixed costs</label><input type="number" className="modal-input" value={fixedCost} onChange={e => setFixedCost(Number(e.target.value))} /></div>
          <div><label className="field-label">Selling price per unit / night</label><input type="number" className="modal-input" value={unitPrice} onChange={e => setUnitPrice(Number(e.target.value))} /></div>
          <div><label className="field-label">Variable cost per unit</label><input type="number" className="modal-input" value={unitCost} onChange={e => setUnitCost(Number(e.target.value))} /></div>
          <div className="calc-result">
            <span>Margin per unit: <strong>{(unitPrice - unitCost).toLocaleString()}</strong></span>
            <span>Break-even units: <strong>{breakEvenUnits}</strong></span>
          </div>
        </div>
      )}

      {calcTab === "stock" && (
        <div className="calc-grid">
          <div><label className="field-label">Units to order</label><input type="number" className="modal-input" value={stockUnits} onChange={e => setStockUnits(Number(e.target.value))} /></div>
          <div><label className="field-label">Unit cost</label><input type="number" className="modal-input" value={stockUnitCost} onChange={e => setStockUnitCost(Number(e.target.value))} /></div>
          <div><label className="field-label">Shipping cost</label><input type="number" className="modal-input" value={shipTotal} onChange={e => setShipTotal(Number(e.target.value))} /></div>
          <div><label className="field-label">Available capital</label><input type="number" className="modal-input" value={availCap} onChange={e => setAvailCap(Number(e.target.value))} /></div>
          <div className="calc-result"><span>Total needed: <strong>{stockNeeded.toLocaleString()}</strong></span><span>Gap / Surplus: <strong>{(availCap - stockNeeded).toLocaleString()}</strong></span></div>
        </div>
      )}

      {calcTab === "trading" && (
        <div className="calc-grid">
          <div><label className="field-label">Entry price</label><input type="number" step="0.0001" className="modal-input" value={tradeEntry} onChange={e => setTradeEntry(Number(e.target.value))} /></div>
          <div><label className="field-label">Exit price</label><input type="number" step="0.0001" className="modal-input" value={tradeExit} onChange={e => setTradeExit(Number(e.target.value))} /></div>
          <div><label className="field-label">Position size / multiplier</label><input type="number" step="0.01" className="modal-input" value={tradeSize} onChange={e => setTradeSize(Number(e.target.value))} /></div>
          <div className="calc-result"><span>Estimated P&L: <strong>{((tradeExit - tradeEntry) * tradeSize).toFixed(2)}</strong></span></div>
        </div>
      )}

      {calcTab === "currency" && (
        <div className="calc-grid">
          <div><label className="field-label">Amount (USD)</label><input type="number" className="modal-input" value={fxAmount} onChange={e => setFxAmount(Number(e.target.value))} /></div>
          <div><label className="field-label">Exchange rate (1 USD = KES)</label><input type="number" step="0.01" className="modal-input" value={fxRate} onChange={e => setFxRate(Number(e.target.value))} /></div>
          <div><label className="field-label">Rate date</label><input type="date" className="modal-input" value={fxDate} onChange={e => setFxDate(e.target.value)} /></div>
          <div className="calc-result"><span>Converted: <strong>KES {(fxAmount * fxRate).toLocaleString()}</strong></span><span>Dated: <strong>{fxDate}</strong></span></div>
        </div>
      )}
    </div>
  );
}

export function FinancesView({
  data,
  onUpdateData,
  onLogActivity,
}: {
  data: TonnelData;
  onUpdateData: (updater: (prev: TonnelData) => TonnelData) => void;
  onLogActivity: (label: string) => void;
}) {
  const [subTab, setSubTab] = useState<"master" | "businesses" | "transactions" | "reports" | "savings" | "calculators">("master");
  const [activeBizId, setActiveBizId] = useState<string>("aureon");
  const [showTxModal, setShowTxModal] = useState(false);
  const [filterMonth, setFilterMonth] = useState<string>("all");
  const [allocMonth, setAllocMonth] = useState<number>(0);
  const [filterBiz, setFilterBiz] = useState<string>("all");
  const [filterCurrency, setFilterCurrency] = useState<string>("all");

  // Quick-add forms for sub-entities
  const [newBizName, setNewBizName] = useState("");
  const [savName, setSavName] = useState("");
  const [savTarget, setSavTarget] = useState("");
  const [savMonthly, setSavMonthly] = useState("");
  const [savDate, setSavDate] = useState("2027-12-31");

  // Sellvia product form
  const [svName, setSvName] = useState("");
  const [svSupplier, setSvSupplier] = useState("");
  const [svCost, setSvCost] = useState("");
  const [svPrice, setSvPrice] = useState("");

  // TikTok product & order forms
  const [ttName, setTtName] = useState("");
  const [ttCost, setTtCost] = useState("");
  const [ttPrice, setTtPrice] = useState("");
  const [ttStock, setTtStock] = useState("");
  const [ttCust, setTtCust] = useState("");
  const [ttOrderProd, setTtOrderProd] = useState("");
  const [ttOrderQty, setTtOrderQty] = useState("1");
  const [ttOrderAmt, setTtOrderAmt] = useState("");

  // BNB booking form
  const [bnbGuest, setBnbGuest] = useState("");
  const [bnbIn, setBnbIn] = useState("2027-01-10");
  const [bnbOut, setBnbOut] = useState("2027-01-13");
  const [bnbNights, setBnbNights] = useState("3");
  const [bnbAmt, setBnbAmt] = useState("");
  const [bnbPlat, setBnbPlat] = useState("Airbnb");

  // Trade journal form
  const [trInstrument, setTrInstrument] = useState("");
  const [trSide, setTrSide] = useState<"Buy" | "Sell">("Buy");
  const [trEntry, setTrEntry] = useState("");
  const [trExit, setTrExit] = useState("");
  const [trRisk, setTrRisk] = useState("");
  const [trPnl, setTrPnl] = useState("");
  const [trStrategy, setTrStrategy] = useState("");
  const [trLessons, setTrLessons] = useState("");

  const filteredTx = useMemo(() => {
    return data.transactions.filter(tx => {
      if (filterMonth !== "all" && Number(tx.date.slice(5, 7)) - 1 !== Number(filterMonth)) return false;
      if (filterBiz !== "all" && tx.businessId !== filterBiz) return false;
      if (filterCurrency !== "all" && tx.currency !== filterCurrency) return false;
      return true;
    });
  }, [data.transactions, filterMonth, filterBiz, filterCurrency]);

  const master = useMemo(() => computeMasterSummary(filteredTx), [filteredTx]);
  const activeBiz = data.businesses.find(b => b.id === activeBizId) ?? data.businesses[0];

  const bizMetrics = useMemo(() => {
    const txs = data.transactions.filter(t => t.businessId === activeBiz?.id);
    const revenue = txs.filter(t => t.type === "Revenue").reduce((s, t) => s + t.amount, 0);
    const expenses = txs.filter(t => t.type === "Expenses").reduce((s, t) => s + t.amount, 0);
    const capital = txs.filter(t => t.type === "Capital invested" || t.type === "Additional funding").reduce((s, t) => s + t.amount, 0);
    const refunds = txs.filter(t => t.type === "Refunds").reduce((s, t) => s + t.amount, 0);
    const netProfit = revenue - expenses - refunds;
    const roi = capital > 0 ? Math.round((netProfit / capital) * 100) : 0;
    return { revenue, expenses, capital, refunds, netProfit, roi, count: txs.length };
  }, [data.transactions, activeBiz]);

  const tradingStats = useMemo(() => {
    const total = data.trades.length;
    const wins = data.trades.filter(t => t.pnl > 0);
    const losses = data.trades.filter(t => t.pnl < 0);
    const netPnl = data.trades.reduce((s, t) => s + t.pnl - t.fees, 0);
    const winRate = total > 0 ? Math.round((wins.length / total) * 100) : 0;
    return { total, wins: wins.length, losses: losses.length, netPnl, winRate };
  }, [data.trades]);

  const updateBizField = (id: string, patch: Partial<BusinessProfile>) => {
    onUpdateData(prev => ({
      ...prev,
      businesses: prev.businesses.map(b => (b.id === id ? { ...b, ...patch } : b)),
    }));
  };

  return (
    <div className="section-view">
      <div className="section-page-intro">
        <div>
          <p className="eyebrow">Money & Business · 2027</p>
          <h1>Financial clarity, one month at a time.</h1>
          <p className="page-subtitle section-intro-copy">
            Five independent business dashboards feeding into one master ledger without double-counting.
          </p>
        </div>
        <button className="primary-button" onClick={() => setShowTxModal(true)}>
          <Plus size={16} /> Record transaction
        </button>
      </div>

      <div className="subtab-bar">
        <button className={`subtab ${subTab === "master" ? "active" : ""}`} onClick={() => setSubTab("master")}><WalletCards size={14} /> Master</button>
        <button className={`subtab ${subTab === "businesses" ? "active" : ""}`} onClick={() => setSubTab("businesses")}><BriefcaseBusiness size={14} /> Businesses ({data.businesses.length})</button>
        <button className={`subtab ${subTab === "transactions" ? "active" : ""}`} onClick={() => setSubTab("transactions")}><ReceiptText size={14} /> Transactions ({data.transactions.length})</button>
        <button className={`subtab ${subTab === "reports" ? "active" : ""}`} onClick={() => setSubTab("reports")}><TrendingUp size={14} /> Monthly Reports</button>
        <button className={`subtab ${subTab === "savings" ? "active" : ""}`} onClick={() => setSubTab("savings")}><PiggyBank size={14} /> Savings ({data.savingsGoals.length})</button>
        <button className={`subtab ${subTab === "calculators" ? "active" : ""}`} onClick={() => setSubTab("calculators")}><Calculator size={14} /> Calculators</button>
      </div>

      {subTab === "master" && (
        <>
          <div className="filter-pills" style={{ marginTop: 16 }}>
            <select className="modal-input" style={{ maxWidth: 150 }} value={filterMonth} onChange={e => setFilterMonth(e.target.value)}>
              <option value="all">All months</option>
              {MONTHS_FULL.map((m, i) => <option key={m} value={String(i)}>{m}</option>)}
            </select>
            <select className="modal-input" style={{ maxWidth: 180 }} value={filterBiz} onChange={e => setFilterBiz(e.target.value)}>
              <option value="all">All accounts & businesses</option>
              <option value="personal">Personal</option>
              {data.businesses.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
            <select className="modal-input" style={{ maxWidth: 120 }} value={filterCurrency} onChange={e => setFilterCurrency(e.target.value)}>
              <option value="all">All currencies</option>
              <option value="KES">KES</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>
          </div>

          <div className="metric-grid" style={{ marginTop: 16 }}>
            <div className="metric-card featured">
              <div className="metric-label">Available cash balance</div>
              <strong style={{ fontSize: 26 }}>{formatMoney(master.availableCashBalance)}</strong>
              <small>Net profit: {formatMoney(master.totalNetProfit)}</small>
            </div>
            <div className="metric-card">
              <div className="metric-label">Total income</div>
              <strong style={{ fontSize: 24 }}>{formatMoney(master.totalIncome)}</strong>
              <small>Business rev: {formatMoney(master.totalBusinessRevenue)}</small>
            </div>
            <div className="metric-card">
              <div className="metric-label">Total expenses</div>
              <strong style={{ fontSize: 24 }}>{formatMoney(master.totalExpenses)}</strong>
              <small>Refunds: {formatMoney(master.totalRefunds)}</small>
            </div>
            <div className="metric-card">
              <div className="metric-label">Trading P&L</div>
              <strong style={{ fontSize: 24 }}>{formatMoney(master.totalTradingProfits)}</strong>
              <small>Capital invested: {formatMoney(master.totalCapitalInvested)}</small>
            </div>
          </div>

          <div className="metric-grid" style={{ marginTop: 12 }}>
            <div className="metric-card"><div className="metric-label">Total savings</div><strong style={{ fontSize: 22 }}>{formatMoney(master.totalSavings)}</strong></div>
            <div className="metric-card"><div className="metric-label">Capital invested</div><strong style={{ fontSize: 22 }}>{formatMoney(master.totalCapitalInvested)}</strong></div>
            <div className="metric-card"><div className="metric-label">Withdrawals</div><strong style={{ fontSize: 22 }}>{formatMoney(master.totalWithdrawals)}</strong></div>
            <div className="metric-card"><div className="metric-label">Transactions</div><strong style={{ fontSize: 22 }}>{filteredTx.length}</strong></div>
          </div>

          <div className="section-list-card" style={{ marginTop: 16 }}>
            <div className="card-heading">
              <div>
                <p className="eyebrow">Recurring Employment Income · {data.employment.employer}</p>
                <h3>DirectEd Monthly Salary & Allocations ({MONTHS_FULL[allocMonth]} 2027)</h3>
              </div>
              <select className="modal-input" style={{ maxWidth: 150 }} value={allocMonth} onChange={e => setAllocMonth(Number(e.target.value))}>
                {MONTHS_FULL.map((m, i) => <option key={m} value={i}>{m}</option>)}
              </select>
            </div>
            <p className="page-subtitle" style={{ marginTop: 6 }}>
              Net salary: <strong>{formatMoney(data.employment.netSalary, data.employment.currency)}/mo</strong> (after deductions). Savings & Emergency Reserve are tracked as <strong>reserved funds</strong>, not ordinary expenses.
            </p>
            {(() => {
              const items = data.monthlyAllocations[allocMonth] ?? [];
              const summary = computeMonthAllocationSummary(data, allocMonth);
              return (
                <>
                  <div className="calc-grid" style={{ marginTop: 12 }}>
                    {items.map(item => (
                      <div key={item.id}>
                        <label className="field-label">
                          {item.category} ({item.kind === "reserved" ? "Reserved" : item.kind === "essential" ? "Bill" : "Spending"})
                        </label>
                        <input
                          type="number"
                          className="modal-input"
                          value={item.amount}
                          onChange={e => {
                            const val = Number(e.target.value) || 0;
                            onUpdateData(prev => ({
                              ...prev,
                              monthlyAllocations: {
                                ...prev.monthlyAllocations,
                                [allocMonth]: (prev.monthlyAllocations[allocMonth] ?? []).map(a =>
                                  a.id === item.id ? { ...a, amount: val } : a
                                ),
                              },
                            }));
                          }}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="calc-result" style={{ marginTop: 12 }}>
                    <span>Essential bills: <strong>{formatMoney(summary.essentialBills)}</strong></span>
                    <span>Reserved (Savings + Emergency): <strong>{formatMoney(summary.reservedFunds)}</strong></span>
                    <span>Personal spending: <strong>{formatMoney(summary.personalSpendingBudget)}</strong></span>
                    <span>Total allocated: <strong>{formatMoney(summary.totalAllocated)} / {formatMoney(summary.salary)}</strong></span>
                  </div>
                </>
              );
            })()}
          </div>
        </>
      )}

      {subTab === "businesses" && (
        <div style={{ marginTop: 16 }}>
          <div className="filter-pills">
            {data.businesses.map(b => (
              <button key={b.id} className={`filter-pill ${activeBizId === b.id ? "active" : ""}`} onClick={() => setActiveBizId(b.id)}>
                {b.name}
              </button>
            ))}
          </div>

          <form
            className="habit-add-form"
            style={{ marginTop: 12 }}
            onSubmit={e => {
              e.preventDefault();
              if (!newBizName.trim()) return;
              const id = createId();
              onUpdateData(prev => ({
                ...prev,
                businesses: [
                  ...prev.businesses,
                  {
                    id,
                    name: newBizName.trim(),
                    subtitle: "Custom Business",
                    description: "",
                    status: "Active",
                    devProgress: 0,
                    milestones: [],
                    expectedMonthlyRevenue: 0,
                    expectedAnnualRevenue: 0,
                    expectedMonthlyExpenses: 0,
                    initialCapitalRequired: 0,
                  },
                ],
              }));
              setActiveBizId(id);
              setNewBizName("");
              onLogActivity(`Added business "${newBizName.trim()}"`);
              toast.success("Business added.");
            }}
          >
            <input className="modal-input" value={newBizName} onChange={e => setNewBizName(e.target.value)} placeholder="Add another business or venture..." />
            <button type="submit" className="outline-button"><Plus size={14} /> Add business</button>
          </form>

          {activeBiz && (
            <div className="section-list-card" style={{ marginTop: 14 }}>
              <div className="card-heading">
                <div><p className="eyebrow">{activeBiz.subtitle}</p><h3>{activeBiz.name}</h3></div>
                <button className="outline-button" onClick={() => setShowTxModal(true)}><Plus size={14} /> Add transaction</button>
              </div>
              <p className="page-subtitle" style={{ marginTop: 6 }}>{activeBiz.description}</p>

              <div className="metric-grid" style={{ marginTop: 14 }}>
                <div className="metric-card featured"><div className="metric-label">Actual revenue</div><strong style={{ fontSize: 22 }}>{formatMoney(bizMetrics.revenue)}</strong><small>Projected/mo: {formatMoney(activeBiz.expectedMonthlyRevenue)}</small></div>
                <div className="metric-card"><div className="metric-label">Expenses</div><strong style={{ fontSize: 22 }}>{formatMoney(bizMetrics.expenses)}</strong><small>Projected/mo: {formatMoney(activeBiz.expectedMonthlyExpenses)}</small></div>
                <div className="metric-card"><div className="metric-label">Capital invested</div><strong style={{ fontSize: 22 }}>{formatMoney(bizMetrics.capital)}</strong><small>Required: {formatMoney(activeBiz.initialCapitalRequired)}</small></div>
                <div className="metric-card"><div className="metric-label">Net profit</div><strong style={{ fontSize: 22 }}>{formatMoney(bizMetrics.netProfit)}</strong><small>ROI: {bizMetrics.roi}%</small></div>
              </div>

              <div className="modal-row" style={{ marginTop: 14 }}>
                <div>
                  <label className="field-label">Expected monthly revenue</label>
                  <input type="number" className="modal-input" value={activeBiz.expectedMonthlyRevenue} onChange={e => updateBizField(activeBiz.id, { expectedMonthlyRevenue: Number(e.target.value) })} />
                </div>
                <div>
                  <label className="field-label">Expected monthly expenses</label>
                  <input type="number" className="modal-input" value={activeBiz.expectedMonthlyExpenses} onChange={e => updateBizField(activeBiz.id, { expectedMonthlyExpenses: Number(e.target.value) })} />
                </div>
              </div>

              {activeBiz.id === "aureon" && (
                <div className="modal-row" style={{ marginTop: 10 }}>
                  <div><label className="field-label">Customers / Active subs</label><input type="number" className="modal-input" value={activeBiz.activeSubscriptions ?? 0} onChange={e => updateBizField("aureon", { activeSubscriptions: Number(e.target.value) })} /></div>
                  <div><label className="field-label">Subscription price</label><input type="number" className="modal-input" value={activeBiz.subscriptionPrice ?? 0} onChange={e => updateBizField("aureon", { subscriptionPrice: Number(e.target.value) })} /></div>
                  <div><label className="field-label">MRR (Calculated)</label><div className="modal-input">{formatMoney((activeBiz.activeSubscriptions ?? 0) * (activeBiz.subscriptionPrice ?? 0))}</div></div>
                  <div><label className="field-label">Dev progress (%)</label><input type="number" min={0} max={100} className="modal-input" value={activeBiz.devProgress} onChange={e => updateBizField("aureon", { devProgress: Number(e.target.value) })} /></div>
                </div>
              )}

              {activeBiz.id === "sellvia" && (
                <div style={{ marginTop: 16 }}>
                  <p className="eyebrow">Sellvia Products ({data.sellviaProducts.length})</p>
                  <form className="habit-add-form" onSubmit={e => {
                    e.preventDefault();
                    if (!svName.trim()) return;
                    const item: SellviaProduct = { id: createId(), name: svName.trim(), description: "", supplier: svSupplier.trim(), cost: Number(svCost) || 0, sellingPrice: Number(svPrice) || 0, ordersCount: 0 };
                    onUpdateData(prev => ({ ...prev, sellviaProducts: [item, ...prev.sellviaProducts] }));
                    setSvName(""); setSvSupplier(""); setSvCost(""); setSvPrice("");
                  }}>
                    <input className="modal-input" placeholder="Product name" value={svName} onChange={e => setSvName(e.target.value)} />
                    <input className="modal-input" placeholder="Supplier" value={svSupplier} onChange={e => setSvSupplier(e.target.value)} />
                    <input type="number" className="modal-input" placeholder="Cost" value={svCost} onChange={e => setSvCost(e.target.value)} />
                    <input type="number" className="modal-input" placeholder="Price" value={svPrice} onChange={e => setSvPrice(e.target.value)} />
                    <button type="submit" className="primary-button"><Plus size={14} /> Add</button>
                  </form>
                  <div className="entry-list" style={{ marginTop: 10 }}>
                    {data.sellviaProducts.map(p => (
                      <div key={p.id} className="entry-row">
                        <div className="entry-meta"><strong>{p.name}</strong><small>Supplier: {p.supplier || "—"} · Cost: {p.cost} · Price: {p.sellingPrice}</small></div>
                        <button className="entry-delete" onClick={() => onUpdateData(prev => ({ ...prev, sellviaProducts: prev.sellviaProducts.filter(x => x.id !== p.id) }))}><Trash2 size={14} /></button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeBiz.id === "tiktok" && (
                <div style={{ marginTop: 16 }}>
                  <p className="eyebrow">TikTok Stock ({data.tiktokProducts.length}) & Orders ({data.tiktokOrders.length})</p>
                  <form className="habit-add-form" onSubmit={e => {
                    e.preventDefault();
                    if (!ttName.trim()) return;
                    const item: TikTokProduct = { id: createId(), name: ttName.trim(), supplier: "", cost: Number(ttCost) || 0, sellingPrice: Number(ttPrice) || 0, stockPurchased: Number(ttStock) || 0, stockSold: 0, shippingInfo: "" };
                    onUpdateData(prev => ({ ...prev, tiktokProducts: [item, ...prev.tiktokProducts] }));
                    setTtName(""); setTtCost(""); setTtPrice(""); setTtStock("");
                  }}>
                    <input className="modal-input" placeholder="Product name" value={ttName} onChange={e => setTtName(e.target.value)} />
                    <input type="number" className="modal-input" placeholder="Cost" value={ttCost} onChange={e => setTtCost(e.target.value)} />
                    <input type="number" className="modal-input" placeholder="Sell price" value={ttPrice} onChange={e => setTtPrice(e.target.value)} />
                    <input type="number" className="modal-input" placeholder="Stock qty" value={ttStock} onChange={e => setTtStock(e.target.value)} />
                    <button type="submit" className="primary-button"><Plus size={14} /> Stock</button>
                  </form>
                  <form className="habit-add-form" style={{ marginTop: 8 }} onSubmit={e => {
                    e.preventDefault();
                    if (!ttCust.trim()) return;
                    const order: TikTokOrder = { id: createId(), customer: ttCust.trim(), productName: ttOrderProd.trim() || "Product", quantity: Number(ttOrderQty) || 1, amount: Number(ttOrderAmt) || 0, paymentStatus: "Pending", shippingStatus: "Pending", deliveryStatus: "Pending", date: new Date().toISOString().slice(0, 10) };
                    onUpdateData(prev => ({ ...prev, tiktokOrders: [order, ...prev.tiktokOrders] }));
                    setTtCust(""); setTtOrderProd(""); setTtOrderAmt("");
                  }}>
                    <input className="modal-input" placeholder="Customer name" value={ttCust} onChange={e => setTtCust(e.target.value)} />
                    <input className="modal-input" placeholder="Product" value={ttOrderProd} onChange={e => setTtOrderProd(e.target.value)} />
                    <input type="number" className="modal-input" placeholder="Qty" value={ttOrderQty} onChange={e => setTtOrderQty(e.target.value)} />
                    <input type="number" className="modal-input" placeholder="Order amount" value={ttOrderAmt} onChange={e => setTtOrderAmt(e.target.value)} />
                    <button type="submit" className="outline-button"><Plus size={14} /> Order</button>
                  </form>
                  <div className="entry-list" style={{ marginTop: 10 }}>
                    {data.tiktokProducts.map(p => (
                      <div key={p.id} className="entry-row">
                        <div className="entry-meta"><strong>{p.name}</strong><small>Remaining: {p.stockPurchased - p.stockSold} · Cost: {p.cost} · Price: {p.sellingPrice}</small></div>
                        <button className="entry-delete" onClick={() => onUpdateData(prev => ({ ...prev, tiktokProducts: prev.tiktokProducts.filter(x => x.id !== p.id) }))}><Trash2 size={14} /></button>
                      </div>
                    ))}
                    {data.tiktokOrders.map(o => (
                      <div key={o.id} className="entry-row">
                        <div className="entry-meta"><strong>Order: {o.customer} — {o.productName} (x{o.quantity})</strong><small>{formatMoney(o.amount)} · {o.paymentStatus} · {o.deliveryStatus}</small></div>
                        <button className="entry-delete" onClick={() => onUpdateData(prev => ({ ...prev, tiktokOrders: prev.tiktokOrders.filter(x => x.id !== o.id) }))}><Trash2 size={14} /></button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeBiz.id === "bnb" && (
                <div style={{ marginTop: 16 }}>
                  <div className="modal-row">
                    <div><label className="field-label">Property name</label><input className="modal-input" value={activeBiz.propertyName ?? ""} onChange={e => updateBizField("bnb", { propertyName: e.target.value })} placeholder="1-Bedroom Short Stay" /></div>
                    <div><label className="field-label">Location</label><input className="modal-input" value={activeBiz.propertyLocation ?? ""} onChange={e => updateBizField("bnb", { propertyLocation: e.target.value })} placeholder="City / Area" /></div>
                    <div><label className="field-label">Monthly rent</label><input type="number" className="modal-input" value={activeBiz.monthlyRent ?? 0} onChange={e => updateBizField("bnb", { monthlyRent: Number(e.target.value) })} /></div>
                    <div><label className="field-label">Furnishing & setup cost</label><input type="number" className="modal-input" value={activeBiz.furnishingCost ?? 0} onChange={e => updateBizField("bnb", { furnishingCost: Number(e.target.value) })} /></div>
                  </div>
                  <p className="eyebrow" style={{ marginTop: 14 }}>BNB Bookings ({data.bnbBookings.length})</p>
                  <form className="habit-add-form" onSubmit={e => {
                    e.preventDefault();
                    if (!bnbGuest.trim()) return;
                    const booking: BnbBooking = { id: createId(), guestName: bnbGuest.trim(), checkIn: bnbIn, checkOut: bnbOut, nights: Number(bnbNights) || 1, amount: Number(bnbAmt) || 0, platform: bnbPlat, paymentStatus: "Paid", bookingStatus: "Confirmed" };
                    onUpdateData(prev => ({ ...prev, bnbBookings: [booking, ...prev.bnbBookings] }));
                    setBnbGuest(""); setBnbAmt("");
                  }}>
                    <input className="modal-input" placeholder="Guest name" value={bnbGuest} onChange={e => setBnbGuest(e.target.value)} />
                    <input type="date" className="modal-input" value={bnbIn} onChange={e => setBnbIn(e.target.value)} />
                    <input type="number" className="modal-input" placeholder="Nights" value={bnbNights} onChange={e => setBnbNights(e.target.value)} />
                    <input type="number" className="modal-input" placeholder="Amount" value={bnbAmt} onChange={e => setBnbAmt(e.target.value)} />
                    <button type="submit" className="primary-button"><Plus size={14} /> Booking</button>
                  </form>
                  <div className="entry-list" style={{ marginTop: 10 }}>
                    {data.bnbBookings.map(bk => (
                      <div key={bk.id} className="entry-row">
                        <div className="entry-meta"><strong>{bk.guestName} ({bk.nights} nights)</strong><small>{bk.checkIn} · {bk.platform} · {formatMoney(bk.amount)}</small></div>
                        <button className="entry-delete" onClick={() => onUpdateData(prev => ({ ...prev, bnbBookings: prev.bnbBookings.filter(x => x.id !== bk.id) }))}><Trash2 size={14} /></button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeBiz.id === "trading" && (
                <div style={{ marginTop: 16 }}>
                  <div className="metric-grid">
                    <div className="metric-card"><div className="metric-label">Total trades</div><strong style={{ fontSize: 22 }}>{tradingStats.total}</strong><small>{tradingStats.wins}W / {tradingStats.losses}L</small></div>
                    <div className="metric-card"><div className="metric-label">Win rate</div><strong style={{ fontSize: 22 }}>{tradingStats.winRate}%</strong></div>
                    <div className="metric-card featured"><div className="metric-label">Net trading P&L</div><strong style={{ fontSize: 22 }}>{formatMoney(tradingStats.netPnl)}</strong></div>
                    <div className="metric-card"><div className="metric-label">Max risk limit</div><strong style={{ fontSize: 22 }}>{formatMoney(activeBiz.maxRiskLimit ?? 0)}</strong></div>
                  </div>
                  <div className="modal-row" style={{ marginTop: 12 }}>
                    <div><label className="field-label">Platform / Broker</label><input className="modal-input" value={activeBiz.brokerOrPropFirm ?? ""} onChange={e => updateBizField("trading", { brokerOrPropFirm: e.target.value })} placeholder="Broker or Prop Firm" /></div>
                    <div><label className="field-label">Starting balance</label><input type="number" className="modal-input" value={activeBiz.startingBalance ?? 0} onChange={e => updateBizField("trading", { startingBalance: Number(e.target.value) })} /></div>
                    <div><label className="field-label">Monthly profit target</label><input type="number" className="modal-input" value={activeBiz.monthlyProfitTarget ?? 0} onChange={e => updateBizField("trading", { monthlyProfitTarget: Number(e.target.value) })} /></div>
                    <div><label className="field-label">Max daily loss</label><input type="number" className="modal-input" value={activeBiz.maxDailyLoss ?? 0} onChange={e => updateBizField("trading", { maxDailyLoss: Number(e.target.value) })} /></div>
                  </div>
                  <p className="eyebrow" style={{ marginTop: 14 }}>Trade Journal ({data.trades.length})</p>
                  <form className="habit-add-form" onSubmit={e => {
                    e.preventDefault();
                    if (!trInstrument.trim()) return;
                    const tr: TradeEntry = {
                      id: createId(),
                      date: new Date().toISOString().slice(0, 10),
                      instrument: trInstrument.trim(),
                      side: trSide,
                      entryPrice: Number(trEntry) || 0,
                      exitPrice: Number(trExit) || 0,
                      stopLoss: 0,
                      takeProfit: 0,
                      riskAmount: Number(trRisk) || 0,
                      pnl: Number(trPnl) || 0,
                      fees: 0,
                      strategy: trStrategy.trim(),
                      session: "NY / London",
                      entryReason: "",
                      exitReason: "",
                      lessons: trLessons.trim(),
                    };
                    onUpdateData(prev => ({ ...prev, trades: [tr, ...prev.trades] }));
                    setTrInstrument(""); setTrEntry(""); setTrExit(""); setTrRisk(""); setTrPnl(""); setTrStrategy(""); setTrLessons("");
                    onLogActivity(`Logged trade ${tr.instrument}`);
                  }}>
                    <input className="modal-input" placeholder="Instrument (e.g. XAUUSD)" value={trInstrument} onChange={e => setTrInstrument(e.target.value)} />
                    <select className="modal-input" value={trSide} onChange={e => setTrSide(e.target.value as "Buy" | "Sell")}><option value="Buy">Buy</option><option value="Sell">Sell</option></select>
                    <input type="number" step="0.0001" className="modal-input" placeholder="Entry" value={trEntry} onChange={e => setTrEntry(e.target.value)} />
                    <input type="number" step="0.0001" className="modal-input" placeholder="Exit" value={trExit} onChange={e => setTrExit(e.target.value)} />
                    <input type="number" step="0.01" className="modal-input" placeholder="P&L" value={trPnl} onChange={e => setTrPnl(e.target.value)} />
                    <input className="modal-input" placeholder="Strategy / Lessons" value={trLessons} onChange={e => setTrLessons(e.target.value)} />
                    <button type="submit" className="primary-button"><Plus size={14} /> Log trade</button>
                  </form>
                  <div className="entry-list" style={{ marginTop: 10 }}>
                    {data.trades.map(t => (
                      <div key={t.id} className="entry-row">
                        <div className="entry-meta"><strong>{t.instrument} ({t.side}) · {formatMoney(t.pnl)}</strong><small>{t.date} · Entry {t.entryPrice} → Exit {t.exitPrice} {t.lessons ? `· ${t.lessons}` : ""}</small></div>
                        <button className="entry-delete" onClick={() => onUpdateData(prev => ({ ...prev, trades: prev.trades.filter(x => x.id !== t.id) }))}><Trash2 size={14} /></button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {subTab === "transactions" && (
        <div className="section-list-card" style={{ marginTop: 18 }}>
          <div className="card-heading">
            <div><p className="eyebrow">Central ledger</p><h3>All Transactions ({filteredTx.length})</h3></div>
            <button className="primary-button" onClick={() => setShowTxModal(true)}><Plus size={14} /> Add</button>
          </div>
          {filteredTx.length === 0 ? (
            <div className="activity-empty" style={{ marginTop: 18 }}><span>No transactions recorded yet. Add your first real transaction above.</span></div>
          ) : (
            <div className="entry-list" style={{ marginTop: 14 }}>
              {filteredTx.map(tx => (
                <div key={tx.id} className="entry-row">
                  <div className="entry-meta">
                    <strong>{tx.title} — {formatMoney(tx.amount, tx.currency)}</strong>
                    <small>{tx.type} · {tx.businessId} · {tx.date} · {tx.category}</small>
                  </div>
                  <button className="entry-delete" onClick={() => onUpdateData(prev => ({ ...prev, transactions: prev.transactions.filter(x => x.id !== tx.id) }))}><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === "reports" && (
        <div className="section-list-card" style={{ marginTop: 18, overflowX: "auto" }}>
          <div className="card-heading"><div><p className="eyebrow">Jan – Dec 2027</p><h3>Monthly Financial Reports</h3></div></div>
          <table className="tonnel-table" style={{ marginTop: 14 }}>
            <thead>
              <tr><th>Month</th><th>Income</th><th>Expenses</th><th>Capital</th><th>Savings</th><th>Trading P&L</th><th>Net</th></tr>
            </thead>
            <tbody>
              {MONTHS_SHORT.map((m, idx) => {
                const mTx = data.transactions.filter(t => Number(t.date.slice(5, 7)) - 1 === idx);
                const s = computeMasterSummary(mTx);
                return (
                  <tr key={m}>
                    <td><strong>{m}</strong></td>
                    <td>{formatMoney(s.totalIncome)}</td>
                    <td>{formatMoney(s.totalExpenses)}</td>
                    <td>{formatMoney(s.totalCapitalInvested)}</td>
                    <td>{formatMoney(s.totalSavings)}</td>
                    <td>{formatMoney(s.totalTradingProfits)}</td>
                    <td><strong>{formatMoney(s.totalNetProfit)}</strong></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {subTab === "savings" && (
        <div className="section-list-card" style={{ marginTop: 18 }}>
          <div className="card-heading"><div><p className="eyebrow">Reserves & targets</p><h3>Savings Goals</h3></div><PiggyBank size={18} color="var(--emerald)" /></div>
          <form className="habit-add-form" style={{ marginTop: 12 }} onSubmit={e => {
            e.preventDefault();
            if (!savName.trim()) return;
            const sg: SavingsGoal = { id: createId(), name: savName.trim(), targetAmount: Number(savTarget) || 0, currentSaved: 0, monthlyTarget: Number(savMonthly) || 0, targetDate: savDate, currency: "KES" };
            onUpdateData(prev => ({ ...prev, savingsGoals: [sg, ...prev.savingsGoals] }));
            setSavName(""); setSavTarget(""); setSavMonthly("");
            onLogActivity(`Created savings goal "${sg.name}"`);
          }}>
            <input className="modal-input" placeholder="Savings goal name" value={savName} onChange={e => setSavName(e.target.value)} />
            <input type="number" className="modal-input" placeholder="Target amount" value={savTarget} onChange={e => setSavTarget(e.target.value)} />
            <input type="number" className="modal-input" placeholder="Monthly target" value={savMonthly} onChange={e => setSavMonthly(e.target.value)} />
            <input type="date" className="modal-input" value={savDate} onChange={e => setSavDate(e.target.value)} />
            <button type="submit" className="primary-button"><Plus size={14} /> Add</button>
          </form>
          <div className="entry-list" style={{ marginTop: 14 }}>
            {data.savingsGoals.map(sg => {
              const pct = sg.targetAmount > 0 ? Math.min(100, Math.round((sg.currentSaved / sg.targetAmount) * 100)) : 0;
              return (
                <div key={sg.id} className="entry-row" style={{ flexDirection: "column", alignItems: "stretch" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <div className="entry-meta"><strong>{sg.name} ({pct}%)</strong><small>{formatMoney(sg.currentSaved, sg.currency)} / {formatMoney(sg.targetAmount, sg.currency)} · Target {sg.targetDate}</small></div>
                    <button className="outline-button" onClick={() => {
                      const amt = Number(prompt("Add contribution amount:") || 0);
                      if (amt > 0) {
                        onUpdateData(prev => ({
                          ...prev,
                          savingsGoals: prev.savingsGoals.map(x => x.id === sg.id ? { ...x, currentSaved: x.currentSaved + amt } : x),
                        }));
                      }
                    }}>+ Contribute</button>
                    <button className="entry-delete" onClick={() => onUpdateData(prev => ({ ...prev, savingsGoals: prev.savingsGoals.filter(x => x.id !== sg.id) }))}><Trash2 size={14} /></button>
                  </div>
                  <div className="metric-progress" style={{ marginTop: 6, marginBottom: 0 }}><i style={{ width: `${pct}%` }} /></div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === "calculators" && <CalculatorsPanel />}

      {showTxModal && (
        <TransactionModal
          businesses={data.businesses}
          defaultBusinessId={subTab === "businesses" ? activeBizId : "personal"}
          onClose={() => setShowTxModal(false)}
          onSave={tx => {
            onUpdateData(prev => ({ ...prev, transactions: [tx, ...prev.transactions] }));
            onLogActivity(`Recorded ${tx.type}: "${tx.title}"`);
            setShowTxModal(false);
            toast.success("Transaction recorded.");
          }}
        />
      )}
    </div>
  );
}
