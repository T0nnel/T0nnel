export const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTHS_FULL = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export type GoalStatus = "Not started" | "In progress" | "Completed" | "Overdue";
export type GoalPriority = "Low" | "Medium" | "High";

export interface ActionStep {
  id: string;
  text: string;
  done: boolean;
}

export interface GoalCostResearch {
  lowEstimate: number;
  averageEstimate: number;
  highEstimate: number;
  transportEstimate: number;
  currency: string;
  locationFocus: string;
  summary: string;
  sources: { label: string; url: string }[];
  researchedAt: string;
  isLiveResearch: boolean;
  isEstimated: true;
  safetyNote?: string;
  phoneModel?: string;
  phoneFault?: string;
  acceptedBudget?: number;
  actualCost?: number;
}

export interface PersonalGoal {
  id: string;
  title: string;
  description: string;
  category: string;
  startDate: string;
  targetDate: string;
  monthIndex: number | null; // 0..11 or null for TBD / Ongoing
  endMonthIndex?: number | null;
  ongoing?: boolean;
  frequency?: string;
  priority: GoalPriority;
  status: GoalStatus;
  progress: number; // 0..100
  actionSteps: ActionStep[];
  notes: string;
  completionDate?: string;
  // Optional specialized fields
  repairEstimate?: string;
  repairActualCost?: string;
  repairStatus?: string;
  costResearch?: GoalCostResearch;
  createdAt: string;
}

export interface HabitItem {
  id: string;
  title: string;
  frequency: "Daily" | "Weekly";
  completedDates: string[]; // YYYY-MM-DD
  createdAt: string;
}

export interface MonthlyReflection {
  monthIndex: number;
  personalNotes: string;
  financialReview: string;
  plannedVsActual: string;
}

export type BusinessId = "aureon" | "sellvia" | "tiktok" | "bnb" | "trading" | string;

export interface BusinessProfile {
  id: BusinessId;
  name: string;
  subtitle: string;
  description: string;
  status: string;
  devProgress: number;
  milestones: string[];
  expectedMonthlyRevenue: number;
  expectedAnnualRevenue: number;
  expectedMonthlyExpenses: number;
  initialCapitalRequired: number;
  // Aureon specifics
  customers?: number;
  newCustomers?: number;
  activeSubscriptions?: number;
  churnCount?: number;
  subscriptionPrice?: number;
  outstandingInvoices?: number;
  // BNB specifics
  propertyName?: string;
  propertyLocation?: string;
  monthlyRent?: number;
  deposit?: number;
  furnishingCost?: number;
  setupCost?: number;
  expectedMonthlyBookings?: number;
  // Trading specifics
  tradingPlatform?: string;
  brokerOrPropFirm?: string;
  accountType?: string;
  startingBalance?: number;
  monthlyProfitTarget?: number;
  dailyTarget?: number;
  maxRiskLimit?: number;
  maxDailyLoss?: number;
  maxTradesPerDay?: number;
  withdrawalTarget?: number;
}

export interface SellviaProduct {
  id: string;
  name: string;
  description: string;
  supplier: string;
  cost: number;
  sellingPrice: number;
  ordersCount: number;
}

export interface TikTokProduct {
  id: string;
  name: string;
  supplier: string;
  cost: number;
  sellingPrice: number;
  stockPurchased: number;
  stockSold: number;
  shippingInfo: string;
}

export interface TikTokOrder {
  id: string;
  customer: string;
  productName: string;
  quantity: number;
  amount: number;
  paymentStatus: "Pending" | "Paid";
  shippingStatus: "Pending" | "Shipped";
  deliveryStatus: "Pending" | "Delivered";
  date: string;
}

export interface BnbBooking {
  id: string;
  guestName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  amount: number;
  platform: string;
  paymentStatus: "Pending" | "Paid";
  bookingStatus: "Confirmed" | "Checked-in" | "Completed" | "Cancelled";
}

export interface TradeEntry {
  id: string;
  date: string;
  instrument: string;
  side: "Buy" | "Sell";
  entryPrice: number;
  exitPrice: number;
  stopLoss: number;
  takeProfit: number;
  riskAmount: number;
  pnl: number;
  fees: number;
  strategy: string;
  session: string;
  entryReason: string;
  exitReason: string;
  lessons: string;
}

export type TransactionType =
  | "Revenue"
  | "Expenses"
  | "Capital invested"
  | "Additional funding"
  | "Withdrawals"
  | "Transfers"
  | "Refunds"
  | "Loans"
  | "Loan repayments"
  | "Savings contributions"
  | "Trading deposits"
  | "Trading withdrawals"
  | "Trading profits"
  | "Trading losses";

export interface FinancialTransaction {
  id: string;
  title: string;
  type: TransactionType;
  amount: number;
  currency: string;
  date: string; // YYYY-MM-DD
  businessId: string; // "personal" | "aureon" | "sellvia" | "tiktok" | "bnb" | "trading" | custom
  category: string;
  paymentMethod: string;
  description: string;
  receiptRef?: string;
  notes: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentSaved: number;
  monthlyTarget: number;
  targetDate: string;
  currency: string;
}

export interface ReminderItem {
  id: string;
  title: string;
  date: string;
  monthIndex: number | null;
  category: string;
  completed: boolean;
}

export interface ActivityItem {
  id: string;
  label: string;
  createdAt: string;
}

export interface MonthlyAllocationItem {
  id: string;
  category: string;
  amount: number;
  kind: "essential" | "reserved" | "spending";
}

export interface EmploymentIncome {
  id: string;
  employer: string;
  netSalary: number;
  frequency: "Monthly";
  currency: string;
  startMonth: number; // 0 = Jan 2027
}

export interface AiSettings {
  authorized: boolean;
  apiKey?: string;
  apiBaseUrl?: string;
  model?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface TonnelData {
  personalGoals: PersonalGoal[];
  habits: HabitItem[];
  reflections: MonthlyReflection[];
  businesses: BusinessProfile[];
  sellviaProducts: SellviaProduct[];
  tiktokProducts: TikTokProduct[];
  tiktokOrders: TikTokOrder[];
  bnbBookings: BnbBooking[];
  trades: TradeEntry[];
  transactions: FinancialTransaction[];
  savingsGoals: SavingsGoal[];
  reminders: ReminderItem[];
  activity: ActivityItem[];
  employment: EmploymentIncome;
  monthlyAllocations: Record<number, MonthlyAllocationItem[]>;
  aiSettings: AiSettings;
  aiChat: ChatMessage[];
}

const STORAGE_KEY = "tonnel-2027-command-centre-v1";

export function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const INITIAL_PERSONAL_GOALS: PersonalGoal[] = [
  {
    id: "goal-burgundy-hair",
    title: "Dye my hair burgundy",
    description: "Refresh my look with a burgundy hair colour.",
    category: "Appearance and Lifestyle",
    startDate: "2027-01-01",
    targetDate: "2027-01-31",
    monthIndex: 0,
    priority: "Medium",
    status: "Not started",
    progress: 0,
    actionSteps: [
      { id: "s1", text: "Choose salon / shade reference", done: false },
      { id: "s2", text: "Book appointment & aftercare products", done: false },
    ],
    notes: "",
    createdAt: "2027-01-01T00:00:00.000Z",
  },
  {
    id: "goal-tattoo",
    title: "Get another tattoo",
    description: "Flexible target between January and March 2027.",
    category: "Personal Style",
    startDate: "2027-01-01",
    targetDate: "2027-03-31",
    monthIndex: 0,
    endMonthIndex: 2,
    priority: "Low",
    status: "Not started",
    progress: 0,
    actionSteps: [
      { id: "s1", text: "Finalise design & placement", done: false },
      { id: "s2", text: "Book trusted artist (Jan or Mar)", done: false },
    ],
    notes: "Date kept flexible — decide between January and March.",
    createdAt: "2027-01-01T00:00:00.000Z",
  },
  {
    id: "goal-fitness-health",
    title: "Improve my fitness and health",
    description: "Work towards a 10–15 kg weight change through sustainable routines, fitness consistency, general wellbeing, and professional health guidance.",
    category: "Health and Fitness",
    startDate: "2027-01-01",
    targetDate: "2027-04-30",
    monthIndex: 0,
    endMonthIndex: 3,
    priority: "High",
    status: "Not started",
    progress: 0,
    actionSteps: [
      { id: "s1", text: "Consult a health/fitness professional for sustainable guidance", done: false },
      { id: "s2", text: "Set weekly movement & nutrition routine", done: false },
      { id: "s3", text: "Log weekly consistency & wellbeing check-ins", done: false },
    ],
    notes: "Focus on healthy routines, consistency, and wellbeing rather than making scale weight the sole measure of success.",
    createdAt: "2027-01-01T00:00:00.000Z",
  },
  {
    id: "goal-cleaner-organised",
    title: "Become cleaner and more organised",
    description: "Build daily and weekly organisation routines and track consistency throughout 2027.",
    category: "Personal Development",
    startDate: "2027-01-01",
    targetDate: "2027-12-31",
    monthIndex: null,
    ongoing: true,
    frequency: "Continuous",
    priority: "High",
    status: "In progress",
    progress: 0,
    actionSteps: [
      { id: "s1", text: "15-minute daily reset (desk, room, essentials)", done: false },
      { id: "s2", text: "Weekly Sunday deep tidy & planning reset", done: false },
    ],
    notes: "Continuous 2027 routine.",
    createdAt: "2027-01-01T00:00:00.000Z",
  },
  {
    id: "goal-wardrobe",
    title: "Diversify my wardrobe",
    description: "Monthly wardrobe improvement tracker: record items wanted, items acquired, and outfit plans without spending pressure.",
    category: "Appearance and Lifestyle",
    startDate: "2027-01-01",
    targetDate: "2027-12-31",
    monthIndex: null,
    ongoing: true,
    frequency: "Monthly",
    priority: "Medium",
    status: "In progress",
    progress: 0,
    actionSteps: [
      { id: "s1", text: "Audit current wardrobe pieces", done: false },
      { id: "s2", text: "List versatile pieces wanted each month", done: false },
    ],
    notes: "No mandatory spending requirements — track thoughtfully.",
    createdAt: "2027-01-01T00:00:00.000Z",
  },
  {
    id: "goal-tiff-outings",
    title: "Go out more often with Tiff",
    description: "Plan and record outings, dates, and activities with Tiff every month or two throughout 2027.",
    category: "Social Life",
    startDate: "2027-01-01",
    targetDate: "2027-12-31",
    monthIndex: null,
    ongoing: true,
    frequency: "Every 1–2 months",
    priority: "High",
    status: "In progress",
    progress: 0,
    actionSteps: [
      { id: "s1", text: "Schedule next outing date & activity", done: false },
    ],
    notes: "Record planned outings, actual outings, dates, and notes.",
    createdAt: "2027-01-01T00:00:00.000Z",
  },
  {
    id: "goal-black-vests",
    title: "Get more black vests",
    description: "Add quality black vests to wardrobe in March.",
    category: "Wardrobe",
    startDate: "2027-03-01",
    targetDate: "2027-03-31",
    monthIndex: 2,
    priority: "Low",
    status: "Not started",
    progress: 0,
    actionSteps: [
      { id: "s1", text: "Pick preferred fit/fabric and purchase", done: false },
    ],
    notes: "",
    createdAt: "2027-01-01T00:00:00.000Z",
  },
  {
    id: "goal-fix-phone",
    title: "Fix my other phone",
    description: "Track repair estimate, actual cost, repair status, and completion date.",
    category: "Personal Assets and Lifestyle",
    startDate: "",
    targetDate: "",
    monthIndex: null,
    priority: "Medium",
    status: "Not started",
    progress: 0,
    actionSteps: [
      { id: "s1", text: "Get diagnostic & repair quote", done: false },
      { id: "s2", text: "Approve repair and test device", done: false },
    ],
    notes: "",
    repairEstimate: "",
    repairActualCost: "",
    repairStatus: "Pending quote",
    createdAt: "2027-01-01T00:00:00.000Z",
  },
  {
    id: "goal-buy-perfumes",
    title: "Buy perfumes",
    description: "Curate and acquire signature fragrances for 2027.",
    category: "Appearance and Lifestyle",
    startDate: "",
    targetDate: "",
    monthIndex: null,
    priority: "Low",
    status: "Not started",
    progress: 0,
    actionSteps: [
      { id: "s1", text: "Sample & shortlist scents", done: false },
      { id: "s2", text: "Acquire chosen bottle(s)", done: false },
    ],
    notes: "",
    createdAt: "2027-01-01T00:00:00.000Z",
  },
];

// Blank financial figures — zero invented amounts or projections
const INITIAL_BUSINESSES: BusinessProfile[] = [
  {
    id: "aureon",
    name: "Aureon",
    subtitle: "SaaS Business",
    description: "Invoice-management and cash-flow assistant startup.",
    status: "Active setup",
    devProgress: 0,
    milestones: [],
    expectedMonthlyRevenue: 0,
    expectedAnnualRevenue: 0,
    expectedMonthlyExpenses: 0,
    initialCapitalRequired: 0,
    customers: 0,
    newCustomers: 0,
    activeSubscriptions: 0,
    churnCount: 0,
    subscriptionPrice: 0,
    outstandingInvoices: 0,
  },
  {
    id: "sellvia",
    name: "Sellvia",
    subtitle: "E-Commerce Business",
    description: "Online store operations, suppliers, and capital management.",
    status: "Active setup",
    devProgress: 0,
    milestones: [],
    expectedMonthlyRevenue: 0,
    expectedAnnualRevenue: 0,
    expectedMonthlyExpenses: 0,
    initialCapitalRequired: 0,
  },
  {
    id: "tiktok",
    name: "TikTok Product Sales",
    subtitle: "Social Commerce",
    description: "Direct product sales through TikTok with stock and order fulfilment.",
    status: "Active setup",
    devProgress: 0,
    milestones: [],
    expectedMonthlyRevenue: 0,
    expectedAnnualRevenue: 0,
    expectedMonthlyExpenses: 0,
    initialCapitalRequired: 0,
  },
  {
    id: "bnb",
    name: "BNB Business",
    subtitle: "Short-Stay Accommodation",
    description: "One-bedroom short-stay rental accommodation business.",
    status: "Planning",
    devProgress: 0,
    milestones: [],
    expectedMonthlyRevenue: 0,
    expectedAnnualRevenue: 0,
    expectedMonthlyExpenses: 0,
    initialCapitalRequired: 0,
    propertyName: "",
    propertyLocation: "",
    monthlyRent: 0,
    deposit: 0,
    furnishingCost: 0,
    setupCost: 0,
    expectedMonthlyBookings: 0,
  },
  {
    id: "trading",
    name: "Trading",
    subtitle: "Trading & Investments",
    description: "Independent trading accounts, journal, and risk management.",
    status: "Active",
    devProgress: 0,
    milestones: [],
    expectedMonthlyRevenue: 0,
    expectedAnnualRevenue: 0,
    expectedMonthlyExpenses: 0,
    initialCapitalRequired: 0,
    tradingPlatform: "",
    brokerOrPropFirm: "",
    accountType: "",
    startingBalance: 0,
    monthlyProfitTarget: 0,
    dailyTarget: 0,
    maxRiskLimit: 0,
    maxDailyLoss: 0,
    maxTradesPerDay: 0,
    withdrawalTarget: 0,
  },
];

export const DEFAULT_MONTHLY_ALLOCATIONS: MonthlyAllocationItem[] = [
  { id: "alloc-rent", category: "Rent", amount: 10700, kind: "essential" },
  { id: "alloc-elec", category: "Electricity", amount: 2000, kind: "essential" },
  { id: "alloc-wifi", category: "Wi-Fi", amount: 3000, kind: "essential" },
  { id: "alloc-save", category: "Savings", amount: 5000, kind: "reserved" },
  { id: "alloc-spend", category: "Personal spending", amount: 2500, kind: "spending" },
  { id: "alloc-emerg", category: "Emergency reserve", amount: 1800, kind: "reserved" },
];

export function createDefaultAllocationsMap(): Record<number, MonthlyAllocationItem[]> {
  const map: Record<number, MonthlyAllocationItem[]> = {};
  for (let i = 0; i < 12; i++) {
    map[i] = DEFAULT_MONTHLY_ALLOCATIONS.map(item => ({ ...item }));
  }
  return map;
}

export function createInitialData(): TonnelData {
  return {
    personalGoals: INITIAL_PERSONAL_GOALS,
    habits: [],
    reflections: MONTHS_FULL.map((_, monthIndex) => ({
      monthIndex,
      personalNotes: "",
      financialReview: "",
      plannedVsActual: "",
    })),
    businesses: INITIAL_BUSINESSES,
    sellviaProducts: [],
    tiktokProducts: [],
    tiktokOrders: [],
    bnbBookings: [],
    trades: [],
    transactions: [],
    savingsGoals: [],
    reminders: [],
    activity: [],
    employment: {
      id: "directed-salary",
      employer: "DirectEd",
      netSalary: 25000,
      frequency: "Monthly",
      currency: "KES",
      startMonth: 0,
    },
    monthlyAllocations: createDefaultAllocationsMap(),
    aiSettings: {
      authorized: true,
    },
    aiChat: [],
  };
}

export function loadTonnelData(): TonnelData {
  const base = createInitialData();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<TonnelData>;
    return {
      ...base,
      ...parsed,
      personalGoals: Array.isArray(parsed.personalGoals) && parsed.personalGoals.length > 0 ? parsed.personalGoals : base.personalGoals,
      businesses: Array.isArray(parsed.businesses) && parsed.businesses.length > 0 ? parsed.businesses : base.businesses,
      reflections: Array.isArray(parsed.reflections) && parsed.reflections.length === 12 ? parsed.reflections : base.reflections,
      employment: parsed.employment ?? base.employment,
      monthlyAllocations: parsed.monthlyAllocations ?? base.monthlyAllocations,
      aiSettings: parsed.aiSettings ?? base.aiSettings,
      aiChat: Array.isArray(parsed.aiChat) ? parsed.aiChat : [],
    };
  } catch {
    return base;
  }
}

export function saveTonnelData(data: TonnelData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore quota error
  }
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function formatMoney(amount: number, currency = "KES"): string {
  const sign = amount < 0 ? "-" : "";
  const abs = Math.abs(amount);
  return `${sign}${currency} ${abs.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export interface MonthAllocationSummary {
  salary: number;
  essentialBills: number;
  reservedFunds: number; // Savings + Emergency (not ordinary expenses)
  personalSpendingBudget: number;
  totalAllocated: number;
  unallocatedSalary: number;
}

export function computeMonthAllocationSummary(data: TonnelData, monthIndex: number): MonthAllocationSummary {
  const salary = monthIndex >= (data.employment?.startMonth ?? 0) ? (data.employment?.netSalary ?? 0) : 0;
  const items = data.monthlyAllocations?.[monthIndex] ?? DEFAULT_MONTHLY_ALLOCATIONS;
  const essentialBills = items.filter(i => i.kind === "essential").reduce((s, i) => s + (Number(i.amount) || 0), 0);
  const reservedFunds = items.filter(i => i.kind === "reserved").reduce((s, i) => s + (Number(i.amount) || 0), 0);
  const personalSpendingBudget = items.filter(i => i.kind === "spending").reduce((s, i) => s + (Number(i.amount) || 0), 0);
  const totalAllocated = essentialBills + reservedFunds + personalSpendingBudget;
  return {
    salary,
    essentialBills,
    reservedFunds,
    personalSpendingBudget,
    totalAllocated,
    unallocatedSalary: salary - totalAllocated,
  };
}

export interface MasterFinancialSummary {
  totalIncome: number;
  totalBusinessRevenue: number;
  totalTradingProfits: number;
  totalExpenses: number;
  totalSavings: number;
  totalCapitalInvested: number;
  totalWithdrawals: number;
  totalRefunds: number;
  totalNetProfit: number;
  availableCashBalance: number;
}

/**
 * Computes master totals without double-counting:
 * - Transfers between own accounts are excluded from income/expenses.
 * - Capital invested is tracked separately from operating expenses.
 * - Loans are not treated as revenue.
 * - Trading profits/losses are tracked separately from business revenue.
 */
export function computeMasterSummary(transactions: FinancialTransaction[]): MasterFinancialSummary {
  let personalIncome = 0;
  let totalBusinessRevenue = 0;
  let totalTradingProfits = 0;
  let totalExpenses = 0;
  let totalSavings = 0;
  let totalCapitalInvested = 0;
  let totalWithdrawals = 0;
  let totalRefunds = 0;
  let loansIn = 0;
  let loanRepayments = 0;
  let additionalFunding = 0;

  for (const tx of transactions) {
    const amt = Number(tx.amount) || 0;
    switch (tx.type) {
      case "Revenue":
        if (tx.businessId === "personal") personalIncome += amt;
        else totalBusinessRevenue += amt;
        break;
      case "Expenses":
        totalExpenses += amt;
        break;
      case "Capital invested":
        totalCapitalInvested += amt;
        break;
      case "Additional funding":
        additionalFunding += amt;
        break;
      case "Withdrawals":
      case "Trading withdrawals":
        totalWithdrawals += amt;
        break;
      case "Refunds":
        totalRefunds += amt;
        break;
      case "Savings contributions":
        totalSavings += amt;
        break;
      case "Trading profits":
        totalTradingProfits += amt;
        break;
      case "Trading losses":
        totalTradingProfits -= amt;
        break;
      case "Loans":
        loansIn += amt;
        break;
      case "Loan repayments":
        loanRepayments += amt;
        break;
      case "Transfers":
      case "Trading deposits":
        // Internal transfers / deposits do not count as income or expense
        break;
    }
  }

  const totalIncome = personalIncome + totalBusinessRevenue;
  const totalNetProfit = totalIncome + totalTradingProfits - totalExpenses - totalRefunds;
  const availableCashBalance =
    totalIncome +
    totalTradingProfits +
    additionalFunding +
    loansIn -
    totalExpenses -
    totalRefunds -
    totalCapitalInvested -
    totalSavings -
    loanRepayments -
    totalWithdrawals;

  return {
    totalIncome,
    totalBusinessRevenue,
    totalTradingProfits,
    totalExpenses,
    totalSavings,
    totalCapitalInvested,
    totalWithdrawals,
    totalRefunds,
    totalNetProfit,
    availableCashBalance,
  };
}
