import { useMemo, useState } from "react";
import {
  Bot,
  CalendarDays,
  Check,
  KeyRound,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  MONTHS_FULL,
  type TonnelData,
  createId,
} from "@/lib/tonnelStore";
import {
  answerAdvisorQuestion,
  generateMonthlyAiReport,
} from "@/lib/tonnelAdvisor";

const SUGGESTED_QUESTIONS = [
  "Can I afford to dye my hair this month?",
  "How much money can I safely spend?",
  "Which of my businesses is performing best?",
  "How much have I saved this year?",
  "What should I prioritise in March?",
  "How much capital do I still need for my TikTok business?",
  "Am I on track with my annual financial target?",
  "What personal goals have I not completed?",
];

export function AiAdvisorView({
  data,
  activeMonth,
  onSelectMonth,
  onUpdateData,
}: {
  data: TonnelData;
  activeMonth: number;
  onSelectMonth: (m: number) => void;
  onUpdateData: (updater: (prev: TonnelData) => TonnelData) => void;
}) {
  const [tab, setTab] = useState<"chat" | "monthly" | "goals">("chat");
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [apiKeyDraft, setApiKeyDraft] = useState(data.aiSettings.apiKey ?? "");

  const report = useMemo(() => generateMonthlyAiReport(data, activeMonth), [data, activeMonth]);

  const sendQuestion = async (text: string) => {
    const q = text.trim();
    if (!q || busy) return;
    setBusy(true);
    setInput("");
    const userMsg = { id: createId(), role: "user" as const, content: q, createdAt: new Date().toISOString() };
    onUpdateData(prev => ({ ...prev, aiChat: [...prev.aiChat, userMsg] }));

    const answer = await answerAdvisorQuestion(q, data, activeMonth);
    const botMsg = { id: createId(), role: "assistant" as const, content: answer, createdAt: new Date().toISOString() };
    onUpdateData(prev => ({ ...prev, aiChat: [...prev.aiChat, botMsg] }));
    setBusy(false);
  };

  return (
    <div className="section-view">
      <div className="section-page-intro">
        <div>
          <p className="eyebrow">Intelligence · 2027</p>
          <h1>MY 2027 ASSISTANT</h1>
          <p className="page-subtitle section-intro-copy">
            Personal financial planner and life-planning advisor grounded in your DirectEd salary, businesses, and goals.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button
            className={`outline-button ${data.aiSettings.authorized ? "selected-auth" : ""}`}
            onClick={() => {
              onUpdateData(prev => ({
                ...prev,
                aiSettings: { ...prev.aiSettings, authorized: !prev.aiSettings.authorized },
              }));
              toast.success(!data.aiSettings.authorized ? "AI access authorised." : "AI access paused.");
            }}
          >
            <ShieldCheck size={15} /> {data.aiSettings.authorized ? "AI Access: Authorised" : "AI Access: Paused"}
          </button>
          <button className="outline-button" onClick={() => setShowKeyBox(v => !v)}>
            <KeyRound size={15} /> {data.aiSettings.apiKey ? "Live AI Key Set" : "Optional Live AI Key"}
          </button>
        </div>
      </div>

      {showKeyBox && (
        <div className="section-list-card" style={{ marginBottom: 16, minHeight: "auto" }}>
          <p className="eyebrow">Optional External AI Provider</p>
          <p className="page-subtitle" style={{ marginBottom: 10 }}>
            TONNEL 2027 includes a built-in on-device advisor that works offline. You may optionally add an OpenAI-compatible API key for live cloud reasoning.
          </p>
          <div className="habit-add-form">
            <input
              type="password"
              className="modal-input"
              placeholder="sk-... (optional)"
              value={apiKeyDraft}
              onChange={e => setApiKeyDraft(e.target.value)}
            />
            <button
              className="primary-button"
              onClick={() => {
                onUpdateData(prev => ({
                  ...prev,
                  aiSettings: { ...prev.aiSettings, apiKey: apiKeyDraft.trim() || undefined },
                }));
                setShowKeyBox(false);
                toast.success("AI key preference saved.");
              }}
            >
              <Check size={14} /> Save
            </button>
          </div>
        </div>
      )}

      <div className="subtab-bar">
        <button className={`subtab ${tab === "chat" ? "active" : ""}`} onClick={() => setTab("chat")}><Bot size={14} /> Chat Assistant</button>
        <button className={`subtab ${tab === "monthly" ? "active" : ""}`} onClick={() => setTab("monthly")}><CalendarDays size={14} /> Monthly AI Report</button>
        <button className={`subtab ${tab === "goals" ? "active" : ""}`} onClick={() => setTab("goals")}><Target size={14} /> Goal Strategy</button>
      </div>

      {tab === "chat" && (
        <div className="section-list-card" style={{ marginTop: 16 }}>
          <div className="card-heading">
            <div><p className="eyebrow">Ask anything about 2027</p><h3>MY 2027 ASSISTANT</h3></div>
            {data.aiChat.length > 0 && (
              <button className="outline-button" onClick={() => onUpdateData(prev => ({ ...prev, aiChat: [] }))}>
                <Trash2 size={13} /> Clear
              </button>
            )}
          </div>

          <div className="filter-pills" style={{ marginTop: 10 }}>
            {SUGGESTED_QUESTIONS.map(q => (
              <button key={q} className="filter-pill" onClick={() => sendQuestion(q)}>
                {q}
              </button>
            ))}
          </div>

          <div className="ai-chat-feed">
            {data.aiChat.length === 0 ? (
              <div className="activity-empty">
                <Sparkles size={18} />
                <span>Tap any question above or ask your own. All calculations use your real DirectEd, business, and goal records.</span>
              </div>
            ) : (
              data.aiChat.map(msg => (
                <div key={msg.id} className={`ai-bubble ${msg.role}`}>
                  <p className="eyebrow">{msg.role === "user" ? "You" : "MY 2027 ASSISTANT"}</p>
                  <div className="ai-bubble-body">{msg.content}</div>
                </div>
              ))
            )}
          </div>

          <form
            className="habit-add-form"
            style={{ marginTop: 12 }}
            onSubmit={e => {
              e.preventDefault();
              sendQuestion(input);
            }}
          >
            <input
              className="modal-input"
              placeholder="Ask about affordability, savings, DirectEd budget, businesses, or goals..."
              value={input}
              onChange={e => setInput(e.target.value)}
            />
            <button type="submit" className="primary-button" disabled={busy}>
              <Send size={14} /> {busy ? "Thinking..." : "Ask"}
            </button>
          </form>
        </div>
      )}

      {tab === "monthly" && (
        <div className="section-list-card" style={{ marginTop: 16 }}>
          <div className="card-heading">
            <div><p className="eyebrow">Monthly AI Briefing</p><h3>{report.monthName} 2027 Recommendations</h3></div>
            <select className="modal-input" style={{ maxWidth: 160 }} value={activeMonth} onChange={e => onSelectMonth(Number(e.target.value))}>
              {MONTHS_FULL.map((m, i) => <option key={m} value={i}>{m}</option>)}
            </select>
          </div>

          <div className="ai-report-grid">
            <div className="ai-report-block"><h4>1. What to prioritise</h4><ul>{report.priorities.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
            <div className="ai-report-block"><h4>2. Available money</h4><p>{report.availableMoneyText}</p></div>
            <div className="ai-report-block"><h4>3. How much to save</h4><p>{report.savingsRecommendation}</p></div>
            <div className="ai-report-block"><h4>4. Personal goals this month</h4><ul>{report.personalGoalsForMonth.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
            <div className="ai-report-block"><h4>5. Businesses needing attention</h4><ul>{report.businessesNeedingAttention.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
            <div className="ai-report-block"><h4>6. Upcoming financial commitments</h4><ul>{report.upcomingCommitments.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
            <div className="ai-report-block"><h4>7. Potential problems</h4><ul>{report.potentialProblems.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
            <div className="ai-report-block"><h4>8. Suggested actions & End-of-month review</h4><ul>{report.suggestedActions.map((x, i) => <li key={i}>{x}</li>)}</ul><p style={{ marginTop: 8 }}><strong>Review:</strong> {report.endOfMonthReview}</p></div>
          </div>
        </div>
      )}

      {tab === "goals" && (
        <div className="goal-cards-grid" style={{ marginTop: 16 }}>
          {data.personalGoals.map(g => (
            <div key={g.id} className="goal-card">
              <p className="eyebrow">{g.category} · {g.status}</p>
              <h3 style={{ margin: 0, fontSize: 15 }}>{g.title}</h3>
              <p className="goal-desc">
                <strong>Next step:</strong> {g.actionSteps.find(s => !s.done)?.text ?? "Mark goal complete or add final reflection."}
              </p>
              <p className="goal-desc">
                <strong>Estimated budget:</strong>{" "}
                {g.costResearch
                  ? `KSh ${(g.costResearch.acceptedBudget ?? g.costResearch.averageEstimate).toLocaleString()} (${g.costResearch.isLiveResearch ? "Live" : "Reference"})`
                  : "Not researched yet — click RESEARCH GOAL COST on this goal."}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
