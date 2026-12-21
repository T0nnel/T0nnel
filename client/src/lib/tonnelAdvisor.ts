import {
  type GoalCostResearch,
  MONTHS_FULL,
  MONTHS_SHORT,
  type PersonalGoal,
  type TonnelData,
  computeMasterSummary,
  computeMonthAllocationSummary,
  formatMoney,
} from "@/lib/tonnelStore";

export async function researchGoalCost(
  goal: PersonalGoal,
  opts?: { phoneModel?: string; phoneFault?: string }
): Promise<GoalCostResearch> {
  const titleLower = goal.title.toLowerCase();
  const catLower = goal.category.toLowerCase();
  const nowIso = new Date().toISOString();

  let isLiveResearch = false;
  let liveSnippet = "";
  const query = opts?.phoneModel
    ? `${opts.phoneModel} ${opts.phoneFault || "repair"} price Kenya Nairobi`
    : `${goal.title} price Kenya Nairobi Embu`;

  if (typeof navigator !== "undefined" && navigator.onLine) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(
        `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`,
        { signal: controller.signal }
      );
      clearTimeout(timer);
      if (res.ok) {
        const json = await res.json();
        if (json?.AbstractText) {
          liveSnippet = String(json.AbstractText);
          isLiveResearch = true;
        }
      }
    } catch {
      // Offline or blocked; fall back clearly to saved reference estimates
    }
  }

  let low = 1000;
  let avg = 2500;
  let high = 5000;
  let transport = 300;
  let summary = "";
  let safetyNote: string | undefined;
  let sources: { label: string; url: string }[] = [
    { label: "Google Search (Nairobi & Embu)", url: `https://www.google.com/search?q=${encodeURIComponent(query)}` },
    { label: "Jiji Kenya", url: `https://jiji.co.ke/search?query=${encodeURIComponent(goal.title)}` },
  ];

  if (titleLower.includes("hair") || titleLower.includes("burgundy")) {
    low = 1500;
    avg = 3000;
    high = 6000;
    transport = 300;
    summary = "Nairobi & Embu salon hair colouring (bleach/lift + burgundy dye + conditioning treatment).";
    sources = [
      { label: "Nairobi Salon Price Search", url: "https://www.google.com/search?q=hair+dye+burgundy+salon+price+Nairobi+Kenya" },
      { label: "Embu Salon Services", url: "https://www.google.com/search?q=hair+salon+colouring+Embu+Kenya" },
    ];
  } else if (titleLower.includes("tattoo")) {
    low = 2500;
    avg = 5000;
    high = 12000;
    transport = 400;
    summary = "Small-to-medium piece at a licensed studio in Nairobi (varies by size, detail, and studio).";
    safetyNote = "Ensure the studio uses sterile single-use needles, fresh ink caps, and meets Kenya health & age (18+) standards.";
    sources = [
      { label: "Nairobi Tattoo Studio Rates", url: "https://www.google.com/search?q=tattoo+prices+Nairobi+Kenya" },
    ];
  } else if (titleLower.includes("fitness") || titleLower.includes("health") || catLower.includes("health")) {
    low = 2000;
    avg = 4500;
    high = 8500;
    transport = 500;
    summary = "Monthly local gym / fitness pass in Nairobi or Embu plus basic nutrition & check-up allowance (home workouts can keep this near KSh 0).";
    safetyNote = "Aim for gradual, sustainable changes and consult a qualified clinician or certified trainer before intense regimens.";
  } else if (titleLower.includes("vest")) {
    low = 800;
    avg = 1500;
    high = 3000;
    transport = 200;
    summary = "2–3 quality black vests from Nairobi/Embu apparel shops or online retailers.";
  } else if (titleLower.includes("wardrobe")) {
    low = 2000;
    avg = 4500;
    high = 9000;
    transport = 300;
    summary = "Monthly flexible wardrobe refresh (1–2 versatile pieces); no mandatory spending required.";
  } else if (titleLower.includes("tiff") || catLower.includes("social")) {
    low = 1500;
    avg = 3500;
    high = 7000;
    transport = 600;
    summary = "Casual outing for two in Nairobi/Embu (transport, meal/coffee, and light activity).";
  } else if (titleLower.includes("phone") || opts?.phoneModel) {
    const fault = (opts?.phoneFault || "").toLowerCase();
    if (fault.includes("screen") || fault.includes("display")) {
      low = 3500;
      avg = 6500;
      high = 14000;
    } else if (fault.includes("battery")) {
      low = 1500;
      avg = 2800;
      high = 5000;
    } else {
      low = 2000;
      avg = 4500;
      high = 10000;
    }
    transport = 300;
    summary = `Estimated repair for ${opts?.phoneModel || "phone"} (${opts?.phoneFault || "general repair"}) at reputable Nairobi/Embu repair shops.`;
    sources = [
      { label: "Carlcare / Kenya Repair", url: `https://www.google.com/search?q=${encodeURIComponent(query)}` },
    ];
  } else if (titleLower.includes("perfume") || titleLower.includes("fragrance")) {
    low = 2000;
    avg = 4500;
    high = 11000;
    transport = 250;
    summary = "100ml designer-inspired or authentic fragrance bottle from Nairobi/Embu fragrance stores.";
  } else {
    summary = `Estimated Kenya (Nairobi/Embu) budget for "${goal.title}".`;
  }

  if (liveSnippet) {
    summary = `${summary} Live note: ${liveSnippet.slice(0, 140)}`;
  }

  return {
    lowEstimate: low,
    averageEstimate: avg,
    highEstimate: high,
    transportEstimate: transport,
    currency: "KES",
    locationFocus: "Kenya (Nairobi & Embu)",
    summary,
    sources,
    researchedAt: nowIso,
    isLiveResearch,
    isEstimated: true,
    safetyNote,
    phoneModel: opts?.phoneModel,
    phoneFault: opts?.phoneFault,
  };
}

export interface MonthlyAiReport {
  monthName: string;
  priorities: string[];
  availableMoneyText: string;
  savingsRecommendation: string;
  personalGoalsForMonth: string[];
  businessesNeedingAttention: string[];
  upcomingCommitments: string[];
  potentialProblems: string[];
  suggestedActions: string[];
  endOfMonthReview: string;
}

export function generateMonthlyAiReport(data: TonnelData, monthIndex: number): MonthlyAiReport {
  const monthName = MONTHS_FULL[monthIndex];
  const alloc = computeMonthAllocationSummary(data, monthIndex);
  const monthTx = data.transactions.filter(t => Number(t.date.slice(5, 7)) - 1 === monthIndex);
  const monthFin = computeMasterSummary(monthTx);

  const monthGoals = data.personalGoals.filter(g => {
    if (g.status === "Completed") return false;
    if (g.ongoing) return true;
    if (g.monthIndex === null) return false;
    if (typeof g.endMonthIndex === "number") return monthIndex >= g.monthIndex && monthIndex <= g.endMonthIndex;
    return g.monthIndex === monthIndex;
  });

  const safeDiscretionary = alloc.personalSpendingBudget + alloc.unallocatedSalary + Math.max(0, monthFin.totalNetProfit);
  const tikTokPendingCapital = data.tiktokProducts.reduce((s, p) => s + p.cost * Math.max(0, p.stockPurchased - p.stockSold), 0);

  const businessesNeedingAttention = data.businesses
    .filter(b => {
      const bTx = monthTx.filter(t => t.businessId === b.id);
      return bTx.length === 0;
    })
    .map(b => `${b.name} (${b.subtitle}) — no ${monthName} transactions logged yet.`);

  const upcomingCommitments = (data.monthlyAllocations[monthIndex] ?? []).map(
    a => `${a.category}: ${formatMoney(a.amount)} (${a.kind === "reserved" ? "Reserved fund" : a.kind === "essential" ? "Fixed bill" : "Discretionary"})`
  );

  const potentialProblems: string[] = [];
  if (alloc.totalAllocated > alloc.salary) {
    potentialProblems.push(`Allocations (${formatMoney(alloc.totalAllocated)}) exceed DirectEd salary (${formatMoney(alloc.salary)}) by ${formatMoney(alloc.totalAllocated - alloc.salary)}.`);
  }
  if (monthGoals.length > 4) {
    potentialProblems.push(`${monthGoals.length} active personal goals in ${monthName} — pace them weekly to avoid burnout.`);
  }
  if (tikTokPendingCapital > safeDiscretionary && tikTokPendingCapital > 0) {
    potentialProblems.push(`TikTok stock value (${formatMoney(tikTokPendingCapital)}) exceeds safe discretionary budget.`);
  }
  if (potentialProblems.length === 0) {
    potentialProblems.push("No budget overruns detected. Keep essential bills and reserved savings untouched.");
  }

  return {
    monthName,
    priorities: [
      `Protect essential bills (${formatMoney(alloc.essentialBills)}) and reserved savings/emergency (${formatMoney(alloc.reservedFunds)}) from your ${formatMoney(alloc.salary)} DirectEd salary.`,
      monthGoals[0] ? `Focus on "${monthGoals[0].title}" (${monthGoals[0].category}).` : "Review any TBD personal goals.",
      "Log actual business revenues & expenses as they happen (do not spend projected revenue).",
    ],
    availableMoneyText:
      `DirectEd Salary: ${formatMoney(alloc.salary)} − Essential Bills: ${formatMoney(alloc.essentialBills)} − Reserved (Savings + Emergency): ${formatMoney(alloc.reservedFunds)} = ${formatMoney(alloc.personalSpendingBudget)} Personal Spending Budget` +
      (monthFin.totalNetProfit !== 0 ? ` + ${formatMoney(monthFin.totalNetProfit)} logged net cash.` : "."),
    savingsRecommendation: `Keep your scheduled ${formatMoney(alloc.reservedFunds)}/mo reserved (Savings + Emergency). Only add extra business profits after covering operating costs.`,
    personalGoalsForMonth: monthGoals.length > 0 ? monthGoals.map(g => `${g.title} (${g.status}, ${g.progress}%)`) : ["All scheduled goals for this month are completed."],
    businessesNeedingAttention: businessesNeedingAttention.length > 0 ? businessesNeedingAttention : ["All businesses have logged activity this month."],
    upcomingCommitments,
    potentialProblems,
    suggestedActions: [
      "Run RESEARCH GOAL COST before committing cash to any personal goal.",
      "Update your weekly habit streaks and log any DirectEd extra income or business sales.",
      "Review planned vs. actual figures at the end of the month.",
    ],
    endOfMonthReview:
      `In ${monthName}, logged income/revenue was ${formatMoney(monthFin.totalIncome)}, actual logged expenses were ${formatMoney(monthFin.totalExpenses)}, and ${data.personalGoals.filter(g => g.status === "Completed").length} of ${data.personalGoals.length} annual personal goals are completed.`,
  };
}

export async function answerAdvisorQuestion(
  question: string,
  data: TonnelData,
  activeMonth: number
): Promise<string> {
  if (!data.aiSettings?.authorized) {
    return "AI access to your financial and personal records is currently paused. Enable **Authorise AI Access** above so I can analyse your saved data.";
  }

  const q = question.toLowerCase();
  const alloc = computeMonthAllocationSummary(data, activeMonth);
  const master = computeMasterSummary(data.transactions);
  const annualReserved = Object.values(data.monthlyAllocations).reduce(
    (sum, list) => sum + list.filter(i => i.kind === "reserved").reduce((s, i) => s + i.amount, 0),
    0
  );
  const totalSavedGoals = data.savingsGoals.reduce((s, g) => s + g.currentSaved, 0);
  const totalSavedCombined = master.totalSavings + totalSavedGoals;

  // Optional live LLM if user supplied an API key
  if (data.aiSettings.apiKey && typeof navigator !== "undefined" && navigator.onLine) {
    try {
      const endpoint = data.aiSettings.apiBaseUrl || "https://api.openai.com/v1/chat/completions";
      const context = {
        month: MONTHS_FULL[activeMonth],
        directEdSalary: data.employment.netSalary,
        allocations: alloc,
        masterSummary: master,
        personalGoals: data.personalGoals.map(g => ({ title: g.title, status: g.status, month: g.monthIndex, budget: g.costResearch?.acceptedBudget })),
        businesses: data.businesses.map(b => b.name),
      };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.aiSettings.apiKey}`,
        },
        body: JSON.stringify({
          model: data.aiSettings.model || "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "You are MY 2027 ASSISTANT for Tonnel. Use ONLY the provided JSON data. Never invent numbers, never treat projected revenue as received, and show your calculations clearly.",
            },
            { role: "user", content: `Data: ${JSON.stringify(context)}\n\nQuestion: ${question}` },
          ],
        }),
      });
      if (res.ok) {
        const json = await res.json();
        const text = json?.choices?.[0]?.message?.content;
        if (text) return text;
      }
    } catch {
      // Fall back to deterministic on-device engine
    }
  }

  // Deterministic, calculation-backed on-device assistant
  if (q.includes("hair") || q.includes("burgundy") || q.includes("afford")) {
    const hairGoal = data.personalGoals.find(g => g.title.toLowerCase().includes("hair"));
    const estCost = hairGoal?.costResearch?.acceptedBudget ?? hairGoal?.costResearch?.averageEstimate ?? 3000;
    const safeSpend = alloc.personalSpendingBudget + alloc.unallocatedSalary + Math.max(0, master.totalNetProfit);
    const canAfford = safeSpend >= estCost;
    return [
      `**Affordability Check (${MONTHS_FULL[activeMonth]} 2027):**`,
      `• DirectEd net salary: ${formatMoney(alloc.salary)}`,
      `• Minus essential bills (Rent, Electricity, Wi-Fi): −${formatMoney(alloc.essentialBills)}`,
      `• Minus reserved funds (Savings + Emergency): −${formatMoney(alloc.reservedFunds)}`,
      `• Personal spending budget: **${formatMoney(alloc.personalSpendingBudget)}** (plus ${formatMoney(Math.max(0, master.totalNetProfit))} logged net profit)`,
      `• Estimated cost (${hairGoal?.costResearch ? "from your goal research" : "typical Nairobi/Embu average"}): **${formatMoney(estCost)}**`,
      "",
      canAfford
        ? `**Yes**, you can afford it within your safe spending capacity (${formatMoney(safeSpend)} available without touching bills or savings).`
        : `**Not quite from this month's ${formatMoney(alloc.personalSpendingBudget)} personal spending budget alone** (short by ${formatMoney(estCost - safeSpend)}). Consider using a lower-cost option (~KSh 1,500), splitting across two months, or funding it from logged business profits—never from Rent/Savings.`,
    ].join("\n");
  }

  if (q.includes("safely spend") || q.includes("safe") || q.includes("available")) {
    const safeSpend = alloc.personalSpendingBudget + alloc.unallocatedSalary + Math.max(0, master.totalNetProfit);
    return [
      `**Safe-to-Spend Calculation (${MONTHS_FULL[activeMonth]}):**`,
      `• DirectEd salary: ${formatMoney(alloc.salary)}`,
      `• Essential bills (committed): ${formatMoney(alloc.essentialBills)}`,
      `• Reserved Savings + Emergency (protected): ${formatMoney(alloc.reservedFunds)}`,
      `• Monthly Personal Spending allocation: **${formatMoney(alloc.personalSpendingBudget)}**`,
      `• Logged net extra cash from transactions: ${formatMoney(Math.max(0, master.totalNetProfit))}`,
      `→ **Total safe discretionary cash: ${formatMoney(safeSpend)}**`,
    ].join("\n");
  }

  if (q.includes("business") || q.includes("performing best")) {
    const breakdown = data.businesses.map(b => {
      const txs = data.transactions.filter(t => t.businessId === b.id);
      const rev = txs.filter(t => t.type === "Revenue" || t.type === "Trading profits").reduce((s, t) => s + t.amount, 0);
      const exp = txs.filter(t => t.type === "Expenses" || t.type === "Trading losses").reduce((s, t) => s + t.amount, 0);
      return { name: b.name, net: rev - exp, count: txs.length };
    });
    const sorted = [...breakdown].sort((a, b) => b.net - a.net);
    const anyLogged = breakdown.some(b => b.count > 0);
    if (!anyLogged) {
      return `None of your ${data.businesses.length} businesses (${data.businesses.map(b => b.name).join(", ")}) have logged financial transactions yet. Record your actual revenues and expenses in **Finances** to compare real performance.`;
    }
    return [
      "**Business Performance (Actual Logged Figures):**",
      ...sorted.map(b => `• **${b.name}**: Net ${formatMoney(b.net)} (${b.count} transactions)`),
      `→ Top performer so far: **${sorted[0].name}**.`,
    ].join("\n");
  }

  if (q.includes("saved") || q.includes("savings")) {
    return [
      "**2027 Savings Summary:**",
      `• Monthly DirectEd reserved allocation (Savings KSh 5,000 + Emergency KSh 1,800): **${formatMoney(alloc.reservedFunds)}/mo** (${formatMoney(annualReserved)} planned for all 12 months).`,
      `• Actual logged savings contributions & savings goal balances: **${formatMoney(totalSavedCombined)}**.`,
    ].join("\n");
  }

  if (q.includes("march") || q.includes("prioritise") || q.includes("prioritize")) {
    const targetMonth = q.includes("march") ? 2 : activeMonth;
    const report = generateMonthlyAiReport(data, targetMonth);
    return [
      `**${report.monthName} 2027 Priorities:**`,
      ...report.priorities.map((p, i) => `${i + 1}. ${p}`),
      "",
      `**Personal Goals in ${report.monthName}:**`,
      ...report.personalGoalsForMonth.map(g => `• ${g}`),
    ].join("\n");
  }

  if (q.includes("tiktok") || q.includes("capital")) {
    const ttTx = data.transactions.filter(t => t.businessId === "tiktok");
    const invested = ttTx.filter(t => t.type === "Capital invested" || t.type === "Additional funding").reduce((s, t) => s + t.amount, 0);
    const needed = data.tiktokProducts.reduce((s, p) => s + p.cost * p.stockPurchased, 0);
    const gap = Math.max(0, needed - invested);
    return [
      "**TikTok Product Sales Capital Check:**",
      `• Stock cost entered in TikTok products: ${formatMoney(needed)}`,
      `• Capital invested logged in ledger: ${formatMoney(invested)}`,
      `• Additional capital still needed: **${formatMoney(gap)}**`,
    ].join("\n");
  }

  if (q.includes("not completed") || q.includes("incomplete") || q.includes("personal goals")) {
    const incomplete = data.personalGoals.filter(g => g.status !== "Completed");
    return [
      `**Incomplete Personal Goals (${incomplete.length} of ${data.personalGoals.length}):**`,
      ...incomplete.map(g => {
        const when = g.ongoing ? "Ongoing" : g.monthIndex === null ? "TBD" : MONTHS_SHORT[g.monthIndex];
        return `• ${g.title} — ${g.status} (${when})`;
      }),
    ].join("\n");
  }

  // General summary response
  const report = generateMonthlyAiReport(data, activeMonth);
  return [
    `**${report.monthName} 2027 Snapshot:**`,
    `• ${report.availableMoneyText}`,
    `• Personal goals completed: ${data.personalGoals.filter(g => g.status === "Completed").length} / ${data.personalGoals.length}`,
    `• Businesses tracked: ${data.businesses.map(b => b.name).join(", ")}`,
    `• Logged net profit: ${formatMoney(master.totalNetProfit)}`,
  ].join("\n");
}
