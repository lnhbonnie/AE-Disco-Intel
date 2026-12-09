import { useState, type ReactNode } from "react";
import { BarChart3, BookOpen, ClipboardList, Cloud, FileText, Layers, PanelLeft, PhoneCall, Target, Users } from "lucide-react";
import "./_group.css";

const outcomes = [
  ["PRIMARY OUTCOME", "Quantify the priority workflow/application problem, its business impact, and the measurable outcome that would justify investment."],
  ["SECONDARY OUTCOME", "Validate the required capabilities, systems/data dependencies, and Enterprise Technology/Security criteria needed to advance."],
  ["TERTIARY OUTCOME", "Test Jordan as a Potential Champion and validate Economic Buyer, budget path, timing, and Compelling Event."]
];
const questions = [
  ["From your company reporting, I understand Deloitte is investing heavily in AI to transform delivery and operations and launch new offerings. Where does this internal workflow initiative fit within that broader agenda?", "Which priority workflow or application need is most important to prove first?"],
  ["Where does that workflow wait, get re-entered, or depend on central engineering today?", "Which step creates the most delay, manual effort, or capacity constraint?"],
  ["What is the business impact of that today?", "Is the impact primarily time-to-value, engineering capacity, manual effort, client/service delivery, risk, or something else?"],
  ["How do you measure that impact today?", "What are the current delivery cycle, engineering hours, workflow volume, or manual hours?"],
  ["What would have to be measurably different for this pilot to be worth expanding?", "Which outcome would justify executive investment?"],
  ["Which applications should business teams be able to build themselves, and where must central engineering stay involved?", "What determines that boundary?"],
  ["Which systems of record and governed data must these applications use?", "Which APIs, SaaS platforms, data sources, or enterprise platforms must remain authoritative?"],
  ["What identity, access, security, audit, and publishing controls are mandatory before production use?", "Which requirements are non-negotiable?"],
  ["Once an application becomes business-critical, who owns changes, approvals, support, and lifecycle?", "Where should ownership transfer from the builder to Enterprise Technology or another team?"],
  ["What will Enterprise Technology and Security use as the go/no-go criteria for a pilot?", "Which requirements would stop the pilot from advancing?"],
  ["Who needs to sponsor this, and where would funding come from?", "Who is the Economic Buyer, and what would Jordan need to prove to secure support?"],
  ["What changed to make this worth evaluating now?", "Is there a planning cycle, deadline, transformation initiative, client commitment, or other Compelling Event?"],
  ["If nothing changes over the next six months, what is the measurable consequence?", "What is the Cost of Doing Nothing in delay, capacity, manual effort, risk, or lost value?"]
];

function Meta({ status, ai = false, source }: { status?: string; ai?: boolean; source?: string }) {
  return <div className="ed-meta">{source && <span className="ed-badge">{source}</span>}{ai && <span className="ed-badge ai">AI</span>}{status && <span className={`ed-badge ${status === "Validated" ? "valid" : "hypo"}`}>{status}</span>}</div>;
}
function Section({ title, children, meta = true }: { title: string; children: ReactNode; meta?: boolean }) {
  return <section className="ed-section"><div className="ed-section-head"><h2>{title}</h2>{meta && <Meta ai />}</div>{children}</section>;
}
function KeyRow({ area, item, know, provenance, status, ai }: { area:string; item:string; know:string; provenance?:string; status:string; ai?:boolean }) {
  return <tr><td className="area">{area}</td><td className="item">{item}</td><td className="know">{know}</td><td className="prov">{provenance || (ai ? "AI" : "—")}</td><td className="status"><span className={`ed-badge ${status === "Hypothesis" ? "hypo" : ""}`}>{status}</span></td></tr>;
}

export function EnterpriseDense() {
  const [active, setActive] = useState("Discovery Template");
  const [open, setOpen] = useState(true);
  const [saved, setSaved] = useState(false);
  const nav = [["Account Overview", PanelLeft], ["Discovery Template", ClipboardList], ["Value Hypothesis", BookOpen], ["3 Whys", Target], ["Metrics", BarChart3], ["Call Summary & Action Items", FileText]] as const;
  const current = [
    ["PAIN 1", "Smaller workflow-specific application requests compete with higher-priority central engineering work, slowing delivery for business teams.", "Validated", "Salesforce · Gong"],
    ["PAIN 2", "Spreadsheet and point-tool workflows may create manual handoffs and fragmented ownership.", "Hypothesis", "AI"],
    ["PAIN 3", "Adding a separate SaaS tool for each workflow may create poor fit, more handoffs, and another silo.", "Hypothesis", "AI"],
    ["PAIN 4", "Decentralized application creation without enterprise controls may create identity, access, security, auditability, and ownership risk.", "Hypothesis", "AI"],
    ["BUSINESS IMPACT", "Not yet quantified.", "Need Further Discovery", ""]
  ];
  return <div className="enterprise-dense">
    <div className="ed-grid">
      <aside className="ed-side"><div className="ed-rail">
        <div className="ed-brand"><span className="ed-mark">R</span><div>Replit<small>AE Disco Intelligence</small></div></div>
        <nav className="ed-nav">{nav.map(([label, Icon]) => <button key={label} className={active === label ? "active" : ""} onClick={() => setActive(label)}><Icon />{label}</button>)}</nav>
        <div className="ed-stack"><div className="ed-stack-label">Connected Stack</div><div className="ed-stack-row"><span><Cloud size={14}/></span><span><PhoneCall size={14}/></span><span><Users size={14}/></span><span><Layers size={14}/></span></div><div className="ed-stack-label" style={{marginTop:18}}>Company Sources</div><div style={{fontSize:11,color:"var(--ed-muted)",marginTop:8}}>10-K / Annual Report</div></div>
      </div></aside>
      <main className="ed-main">
        <header className="ed-top"><div className="ed-breadcrumb">Enterprise Opportunity / <strong>Deloitte</strong> <span style={{marginLeft:6}}>(Simulated)</span></div><div className="ed-user"><span className="ed-avatar">B</span>Bonnie⌄</div></header>
        <div className="ed-content">
          <div className="ed-titlebar"><div><h1>Discovery Template</h1><p>Account preparation · internal workflow applications</p></div><div className="ed-actions"><button className="ed-button" onClick={() => setSaved(false)}>Edit</button><button className="ed-button primary" onClick={() => setSaved(true)}>{saved ? "Saved" : "Save"}</button></div></div>
          <div className="ed-context"><strong>Jordan Lee — Managing Director, Enterprise Technology</strong><span>Internal Workflow Applications</span><span>Oct 10, 2026 · 10:00 AM PT</span><span>Land</span></div>
          <div className="ed-panel">
            <Section title="Discovery Meeting Outcomes" meta={false}><div className="ed-outcomes">{outcomes.map(([label, text]) => <article className="ed-outcome" key={label}><label>{label}</label><p>{text}</p></article>)}</div></Section>
            <Section title="Current State"><div>{current.map(([label, claim, status, source]) => <div className="ed-row" key={label}><div className="ed-label">{label}</div><div className="ed-claim">{claim}</div><Meta status={status} source={source || undefined} ai={source === "AI"} /></div>)}</div></Section>
            <Section title="Desired State"><div className="ed-subsections"><div className="ed-subsection"><div className="ed-kicker">Desired State</div><ul className="ed-list"><li>Business teams can deliver selected internal workflow applications faster.</li><li>Enterprise Technology retains control over identity, data access, security, publishing, and lifecycle.</li><li>Central engineering can focus more capacity on higher-priority and more complex work.</li></ul></div><div className="ed-subsection"><div className="ed-kicker">Measurable Business Outcomes</div><ul className="ed-list"><li>Improve time-to-value for priority business initiatives.</li><li>Recover central engineering capacity for higher-priority enterprise work.</li></ul><div className="ed-kicker" style={{marginTop:17}}>Metrics to Quantify</div><ul className="ed-list"><li>Application Delivery Cycle Time</li><li>Central Engineering Hours per Application</li><li>Manual Workflow Hours</li><li>Applications / Workflows Delivered per Quarter</li><li>Active Governed Builders / Business Units</li><li>Security Review-to-Publish Cycle Time</li></ul></div></div></Section>
            <Section title="Required Capabilities"><div className="ed-table-wrap"><table className="ed-table"><thead><tr><th className="category">CATEGORY</th><th className="known">KNOWN</th><th className="validate">TO VALIDATE</th></tr></thead><tbody><tr><td className="category">Business User / Workflow Creation</td><td className="known">Validate existing process</td><td><div className="ed-atomic"><span>Business-user software creation</span><span>Idea-to-production workflow</span><span>Application ownership / handoff</span><span>Controlled publishing</span></div></td></tr><tr><td className="category">Enterprise Integration / Existing Stack</td><td className="known"><div className="ed-atomic"><span>Existing systems of record remain authoritative</span></div><div style={{marginTop:7}}><Meta source="Salesforce · Gong"/></div></td><td><div className="ed-atomic"><span>Integration with systems of record</span><span>Enterprise data access patterns</span><span>APIs / connectors / MCP requirements</span></div></td></tr><tr><td className="category">Security / Governance / Operating Controls</td><td className="known">Validate mandatory criteria</td><td><div className="ed-atomic"><span>Enterprise identity / SSO</span><span>Provisioning</span><span>Role-based permissions</span><span>Private application access</span><span>Auditability</span><span>Security scanning / protection</span><span>Controlled publishing / access</span></div></td></tr></tbody></table></div></Section>
            <Section title="Key Information" meta={false}><div className="ed-key-wrap"><table className="ed-table ed-key"><thead><tr><th className="area">AREA</th><th className="item">ITEM</th><th className="know">WHAT WE KNOW</th><th className="prov">PROVENANCE</th><th className="status">STATUS</th></tr></thead><tbody><KeyRow area="PEOPLE" item="Potential Champion" know="Jordan Lee appears positioned to coordinate Enterprise Technology stakeholders; full Champion criteria and Economic Buyer access remain unvalidated." provenance="Salesforce · Gong · LinkedIn" status="Hypothesis" ai/><KeyRow area="PEOPLE" item="Economic Buyer" know="Not yet identified." status="Need Further Discovery"/><KeyRow area="PROCESS" item="Decision Criteria / Buying Process" know="Not yet validated." status="Need Further Discovery"/><KeyRow area="BUDGET" item="New Path to Revenue / Budget" know="No funded initiative or approved budget path has been confirmed." status="Need Further Discovery"/><KeyRow area="TIMING" item="Compelling Event" know="No customer-confirmed deadline or business event has been identified." status="Need Further Discovery"/><KeyRow area="TIMING" item="Cost of Doing Nothing" know="Continued engineering queues, manual workflow burden, point-tool sprawl, and slower realization of AI/software investment." status="Hypothesis" ai/></tbody></table></div></Section>
          </div>
          <section className="ed-panel ed-funnel"><div className="ed-funnel-head"><h2>Discovery Question Funnel</h2><Meta ai /><button className="ed-button" onClick={() => setOpen(!open)}>{open ? "Collapse" : "Expand"}</button></div>{open && <div className="ed-funnel-body">{["PRIMARY OUTCOME","SECONDARY OUTCOME","TERTIARY OUTCOME"].map((group, gi) => <div className="ed-funnel-group" key={group}><div className="ed-kicker">{group}</div><div className="ed-questions">{questions.slice(gi === 0 ? 0 : gi === 1 ? 5 : 10, gi === 0 ? 5 : gi === 1 ? 10 : 13).map(([q, deeper], i) => { const n = (gi === 0 ? 0 : gi === 1 ? 5 : 10) + i + 1; return <div className="ed-question" key={n}><div className="num">{String(n).padStart(2,"0")}</div><p>{q}<small><strong>Go deeper:</strong> {deeper}</small></p></div>})}</div></div>)}</div>}</section>
        </div>
      </main>
    </div>
  </div>;
}