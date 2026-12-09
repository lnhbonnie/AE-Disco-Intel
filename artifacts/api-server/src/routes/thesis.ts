import { Router, type IRouter } from "express";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import {
  GenerateThesisBody,
  GetThesisResponse,
  UpdateThesisBody,
  UpdateThesisResponse,
} from "@workspace/api-zod";
import { accounts, db, evidenceEvents, thesisVersions } from "@workspace/db";

type State = "Evidence" | "Hypothesis" | "Customer Validated" | "Unknown";

type ThesisInput = {
  account: string;
  buyer?: string;
  handoffNotes?: string;
  researchFacts?: string[];
  currentWorkflow?: string;
  sellerNotes?: string;
  knownStakeholders?: Array<{ name?: string; role: string; whatWeKnow: string }>;
};

const buildEvidence = (input: ThesisInput) => {
  const records = [
    { source: "XDR handoff", text: input.handoffNotes },
    ...(input.researchFacts ?? []).map((text) => ({ source: "Account research", text })),
    { source: "Known workflow", text: input.currentWorkflow },
    { source: "Seller notes", text: input.sellerNotes },
  ];

  return records
    .filter((record): record is { source: string; text: string } => Boolean(record.text?.trim()))
    .map((record, index) => ({
      id: `e${index + 1}`,
      text: record.text.trim(),
      source: record.source,
      state: "Evidence" as State,
    }));
};

const hasExplicitCustomerStatement = (handoffNotes?: string) =>
  /customer\s+(said|confirmed|stated)|buyer\s+(said|confirmed|stated)|["“]/i.test(handoffNotes ?? "");

type PersistedEvidenceInput = {
  sourceSystem: string;
  sourceType: string;
  rawText?: string;
  speakerName?: string;
  speakerRole?: string;
  customerDirect: boolean;
  capturedAt?: Date | string;
};

type DiscoveryEvidenceRecord = {
  sourceSystem: string;
  sourceType: string;
  rawText: string;
  speakerName?: string;
  speakerRole?: string;
  customerDirect: boolean;
  capturedAt?: Date | string;
};

const buildPersistedEvidence = (input: ThesisInput) => {
  const customerDirect = hasExplicitCustomerStatement(input.handoffNotes);
  const records: PersistedEvidenceInput[] = [
    {
      sourceSystem: "XDR / Gong",
      sourceType: "handoff_notes",
      rawText: input.handoffNotes,
      customerDirect,
    },
    ...(input.researchFacts ?? []).map((rawText) => ({
      sourceSystem: "Clay / Public Research",
      sourceType: "account_research",
      rawText,
      customerDirect: false,
    })),
    {
      sourceSystem: "AE Discovery",
      sourceType: "known_workflow",
      rawText: input.currentWorkflow,
      customerDirect: false,
    },
    {
      sourceSystem: "Seller",
      sourceType: "seller_notes",
      rawText: input.sellerNotes,
      customerDirect: false,
    },
    ...(input.knownStakeholders ?? []).map((person) => ({
      sourceSystem: "AE Discovery",
      sourceType: "known_stakeholder",
      rawText: `${person.name ? `${person.name} — ` : ""}${person.role}: ${person.whatWeKnow}`,
      speakerName: person.name,
      speakerRole: person.role,
      customerDirect: false,
    })),
  ];

  return records.filter(
    (record): record is typeof record & { rawText: string } => Boolean(record.rawText?.trim()),
  ).map((record) => ({
    ...record,
    rawText: record.rawText.trim(),
  }));
};

const enforceCustomerValidationRule = (
  thesis: Record<string, unknown>,
  hasExplicitCustomerStatement: boolean,
) => {
  if (hasExplicitCustomerStatement) return thesis;
  const normalizeClaim = (claim: unknown) => {
    if (!claim || typeof claim !== "object") return claim;
    const value = claim as Record<string, unknown>;
    return value.state === "Customer Validated" ? { ...value, state: "Hypothesis" } : value;
  };
  const valueHypothesis = thesis.valueHypothesis as Record<string, unknown> | undefined;
  const livingThesis = thesis.livingThesis as Record<string, unknown> | undefined;
  return {
    ...thesis,
    valueHypothesis: valueHypothesis
      ? Object.fromEntries(Object.entries(valueHypothesis).map(([key, value]) => [key, normalizeClaim(value)]))
      : valueHypothesis,
    livingThesis: livingThesis
      ? Object.fromEntries(Object.entries(livingThesis).map(([key, value]) => [
          key,
          Array.isArray(value) ? value.map(normalizeClaim) : value,
        ]))
      : livingThesis,
  };
};

const generateWithAi = async (input: ThesisInput) => {
  const evidence = buildEvidence(input);
  const stakeholders = (input.knownStakeholders ?? [])
    .map((person) => `${person.name ? `${person.name} — ` : ""}${person.role}: ${person.whatWeKnow}`)
    .join("\n");
  const baseUrl = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL;
  const apiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY;
  if (!baseUrl || !apiKey) {
    throw new Error("Replit AI Integration is not configured");
  }

  const prompt = `You are preparing an AE for a New Business Meeting from account evidence.
The visible product is a Discovery Template, Value Hypothesis, 3 Whys, Discovery Question Funnel,
and Need Further Discovery. Legacy response keys are compatibility containers only; their old
product language and semantics must not guide the reasoning.
Return ONLY valid JSON matching this exact shape:
{
  "valueHypothesis": {
    "businessObjective": {"title": string, "body": string, "state": "Evidence"|"Hypothesis"|"Customer Validated"|"Unknown"},
    "initiative": {"title": string, "body": string, "state": "Evidence"|"Hypothesis"|"Customer Validated"|"Unknown"},
    "potentialProblem": {"title": string, "body": string, "state": "Evidence"|"Hypothesis"|"Customer Validated"|"Unknown"},
    "desiredOutcome": {"title": string, "body": string, "state": "Evidence"|"Hypothesis"|"Customer Validated"|"Unknown"},
    "possibleValue": {"title": string, "body": string, "state": "Evidence"|"Hypothesis"|"Customer Validated"|"Unknown"}
  },
  "livingThesis": {
    "whyChange": [{"title": string, "body": string, "state": "Evidence"|"Hypothesis"|"Customer Validated"|"Unknown"}],
    "whyReplit": [{"title": string, "body": string, "state": "Evidence"|"Hypothesis"|"Customer Validated"|"Unknown"}],
    "whyNow": [{"title": string, "body": string, "state": "Evidence"|"Hypothesis"|"Customer Validated"|"Unknown"}]
  },
  "discoveryGaps": [{"missing": string, "why": string, "question": string}],
  "replitLens": [{"workflow": string, "friction": string, "keep": string, "build": string, "question": string}],
  "meetingOutcomes": [{"id": string, "title": string, "rationale": string, "thesisGapAddressed": string, "bestPersonOrRoleToValidateWith": string}],
  "topMustAsk": [{"question": string, "whyItMatters": string, "outcomeId": string, "bestPersonOrRoleToAsk": string, "goDeeper": string, "crossCheckWith": string}],
  "discoveryPlan": [{"id": string, "question": string, "outcomeId": string, "whyItMatters": string, "bestPersonOrRoleToAsk": string, "crossCheckWith": string, "deeperFollowUp": string}],
  "stakeholderGuidance": {
    "problemOwner": string,
    "impactOwner": string,
    "systemsOrDataOwner": string,
    "likelyInfluencerOrApprover": string,
    "currentCoverage": string,
    "keyMissingRole": string,
    "whyThatRoleMatters": string,
    "recommendedNextPersonOrRole": string,
    "potentialChampionSignal": string
  },
  "possibleReplitFit": {"currentWorkflow": string, "friction": string, "systemsToKeep": string, "possibleReplitLayer": string, "whyItMightMatter": string, "questionToValidate": string} | null
}

Rules:
- Use only the evidence below. Do not invent metrics, deadlines, budgets, stakeholders, pain, or technical requirements.
- Customer Validated is allowed only when the XDR handoff explicitly contains a customer statement. Research and seller notes are not customer validation.
- Directly sourced facts are Evidence. Reasonable seller inference is Hypothesis. Materially missing information is Unknown.
- Interpret valueHypothesis.businessObjective as Corporate Objective; initiative as Business Strategy and Business Initiatives; potentialProblem as Risks & Challenges; desiredOutcome as Desired State and Measurable Business Outcomes; and possibleValue as the evidence-grounded value bridge for Why Replit at the account.
- Interpret livingThesis.whyChange as WHY ANYTHING: Current State → Pain → Impact → Metrics → Desired State → Measurable Business Outcomes.
- Interpret livingThesis.whyReplit as WHY REPLIT: customer problem → required capability / solution requirement → differentiated Replit capability → how it solves the problem → measurable business outcome → customer initiative, strategy, and objective. Account for technical environment, security, governance, data, integrations, reliability, scale, and decision criteria when relevant. Never return a generic feature list.
- Interpret livingThesis.whyNow as WHY NOW: compelling event or timing + measurable business outcome + cost of doing nothing.
- Generate exactly five discoveryGaps and at most two replitLens entries. If evidence is insufficient for a credible Replit use case, return an empty replitLens array. These are compatibility fields; the visible artifact is Need Further Discovery and WHY REPLIT.
- Generate exactly three meetingOutcomes and approximately 8-12 discoveryPlan questions. Make discoveryPlan the only NBM Discovery Question Funnel: go wide to narrow, macro to micro, and include business plus technical/security questions and useful second- or third-layer follow-ups.
- Keep topMustAsk as an empty compatibility array. Do not create or expose a priority-question subset.
- Skip questions already answered by evidence. Make remaining questions account-specific, conversational, and tied to the information needed to build the 3 Whys.
- Use stakeholder context to identify who is covered, missing, and worth meeting next. Never label a Champion from title alone.
- Return possibleReplitFit as null when evidence is too weak. Do not invent enterprise requirements; surface them as questions only when relevant.
- Keep systems of record in the "keep" field; never recommend replacing a system without evidence.

Account: ${input.account}
Buyer: ${input.buyer ?? "Unknown buyer"}
Evidence records:
${evidence.map((item) => `${item.id} | ${item.source} | ${item.text}`).join("\n")}
Known stakeholders:
${stakeholders || "None supplied"}`;

  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-5.6-terra",
      max_completion_tokens: 8192,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: "You are a rigorous enterprise sales reasoning assistant." },
        { role: "user", content: prompt },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`AI generation failed with status ${response.status}`);
  }
  const payload = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
  const content = payload.choices?.[0]?.message?.content;
  if (!content) throw new Error("AI generation returned no content");
  const thesis = enforceCustomerValidationRule(
    JSON.parse(content) as Record<string, unknown>,
    hasExplicitCustomerStatement(input.handoffNotes),
  );
  return {
    ...thesis,
    version: 1,
    account: input.account,
    buyer: input.buyer ?? "Unknown buyer",
    evidence,
  };
};

const parseBuyer = (buyer?: string) => {
  const value = buyer?.trim();
  if (!value) return { buyerName: null, buyerTitle: null };
  const [buyerName, buyerTitle] = value.split("·", 2).map((part) => part.trim());
  return buyerTitle
    ? { buyerName: buyerName || null, buyerTitle }
    : { buyerName: null, buyerTitle: value };
};

const createOrUpdateAccount = async (input: ThesisInput) => {
  const buyer = parseBuyer(input.buyer);
  return db.transaction(async (tx) => {
    const [account] = await tx
      .insert(accounts)
      .values({
        companyName: input.account.trim(),
        buyerName: buyer.buyerName,
        buyerTitle: buyer.buyerTitle,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: accounts.companyName,
        set: {
          buyerName: buyer.buyerName,
          buyerTitle: buyer.buyerTitle,
          updatedAt: new Date(),
        },
      })
      .returning();

    return account;
  });
};

const appendInitialEvidence = async (accountId: string, input: ThesisInput) => {
  const incoming = buildPersistedEvidence(input);
  if (incoming.length === 0) return;

  await db.transaction(async (tx) => {
    const existing = await tx
      .select({
        sourceSystem: evidenceEvents.sourceSystem,
        sourceType: evidenceEvents.sourceType,
        rawText: evidenceEvents.rawText,
        speakerName: evidenceEvents.speakerName,
        speakerRole: evidenceEvents.speakerRole,
        customerDirect: evidenceEvents.customerDirect,
        evidenceStage: evidenceEvents.evidenceStage,
      })
      .from(evidenceEvents)
      .where(and(eq(evidenceEvents.accountId, accountId), eq(evidenceEvents.evidenceStage, "initial")));

    const existingKeys = new Set(existing.map((record) => JSON.stringify(record)));
    const newRows = incoming
      .map((record) => ({
        accountId,
        sourceSystem: record.sourceSystem,
        sourceType: record.sourceType,
        rawText: record.rawText,
        speakerName: record.speakerName ?? null,
        speakerRole: record.speakerRole ?? null,
        customerDirect: record.customerDirect,
        evidenceStage: "initial" as const,
      }))
      .filter((record) => !existingKeys.has(JSON.stringify({ ...record, accountId: undefined })));

    if (newRows.length > 0) {
      await tx.insert(evidenceEvents).values(newRows);
    }
  });
};

const persistThesisVersion = async (accountId: string, versionNumber: number, thesis: unknown) => {
  const [version] = await db
    .insert(thesisVersions)
    .values({
      accountId,
      versionNumber,
      thesisJson: thesis,
    })
    .onConflictDoUpdate({
      target: [thesisVersions.accountId, thesisVersions.versionNumber],
      set: { thesisJson: thesis },
    })
    .returning();
  return version.thesisJson;
};

const normalizeWorkspace = (workspace: Record<string, unknown>) => ({
  ...workspace,
  topMustAsk: Array.isArray(workspace.topMustAsk)
    ? workspace.topMustAsk.map((question) => ({
        ...(question as Record<string, unknown>),
        crossCheckWith: (question as Record<string, unknown>).crossCheckWith ?? "",
      }))
    : workspace.topMustAsk,
  discoveryPlan: Array.isArray(workspace.discoveryPlan)
    ? workspace.discoveryPlan.map((question) => ({
        ...(question as Record<string, unknown>),
        crossCheckWith: (question as Record<string, unknown>).crossCheckWith ?? "",
        deeperFollowUp: (question as Record<string, unknown>).deeperFollowUp ?? "",
      }))
    : workspace.discoveryPlan,
  stakeholderGuidance:
    workspace.stakeholderGuidance && typeof workspace.stakeholderGuidance === "object"
      ? {
          ...(workspace.stakeholderGuidance as Record<string, unknown>),
          potentialChampionSignal:
            (workspace.stakeholderGuidance as Record<string, unknown>).potentialChampionSignal ?? "",
        }
      : workspace.stakeholderGuidance,
});

const loadThesisVersion = async (accountId: string, versionNumber: number) => {
  const [version] = await db
    .select()
    .from(thesisVersions)
    .where(and(eq(thesisVersions.accountId, accountId), eq(thesisVersions.versionNumber, versionNumber)))
    .limit(1);
  return version;
};

const loadLatestThesisVersion = async (accountId: string) => {
  const [version] = await db
    .select()
    .from(thesisVersions)
    .where(eq(thesisVersions.accountId, accountId))
    .orderBy(desc(thesisVersions.versionNumber))
    .limit(1);
  return version;
};

const loadEvidenceEvents = async (accountId: string) =>
  db
    .select()
    .from(evidenceEvents)
    .where(eq(evidenceEvents.accountId, accountId))
    .orderBy(asc(evidenceEvents.capturedAt), asc(evidenceEvents.createdAt));

const evidenceMatches = (
  existing: {
    sourceSystem: string;
    sourceType: string;
    rawText: string;
    speakerName: string | null;
    speakerRole: string | null;
    customerDirect: boolean;
  },
  incoming: DiscoveryEvidenceRecord,
) =>
  existing.sourceSystem === incoming.sourceSystem &&
  existing.sourceType === incoming.sourceType &&
  existing.rawText === incoming.rawText &&
  (existing.speakerName ?? "") === (incoming.speakerName ?? "") &&
  (existing.speakerRole ?? "") === (incoming.speakerRole ?? "") &&
  existing.customerDirect === incoming.customerDirect;

const appendDiscoveryEvidence = async (accountId: string, incoming: DiscoveryEvidenceRecord) => {
  return db.transaction(async (tx) => {
    // Serialize retries for one account even though evidence intentionally has no
    // database uniqueness constraint: the semantic duplicate check is multi-field.
    await tx.execute(sql`SELECT id FROM accounts WHERE id = ${accountId} FOR UPDATE`);

    const existing = await tx
      .select()
      .from(evidenceEvents)
      .where(and(eq(evidenceEvents.accountId, accountId), eq(evidenceEvents.evidenceStage, "discovery_update")));
    const duplicate = existing.find((record) => evidenceMatches(record, incoming));
    const [existingV2] = await tx
      .select()
      .from(thesisVersions)
      .where(and(eq(thesisVersions.accountId, accountId), eq(thesisVersions.versionNumber, 2)))
      .limit(1);

    if (duplicate && existingV2) {
      return { duplicate: true, existingV2 };
    }
    if (existingV2) {
      return { duplicate: false, existingV2, conflict: true };
    }

    await tx.insert(evidenceEvents).values({
      accountId,
      sourceSystem: incoming.sourceSystem,
      sourceType: incoming.sourceType,
      rawText: incoming.rawText,
      speakerName: incoming.speakerName ?? null,
      speakerRole: incoming.speakerRole ?? null,
      customerDirect: incoming.customerDirect,
      capturedAt: incoming.capturedAt ? new Date(incoming.capturedAt) : new Date(),
      evidenceStage: "discovery_update",
    });
    return { duplicate: false, existingV2: undefined, conflict: false };
  });
};

const persistV2WithoutConflict = async (accountId: string, thesis: unknown) => {
  const [inserted] = await db
    .insert(thesisVersions)
    .values({
      accountId,
      versionNumber: 2,
      thesisJson: thesis,
    })
    .onConflictDoNothing({
      target: [thesisVersions.accountId, thesisVersions.versionNumber],
    })
    .returning();

  if (inserted) return { thesis: inserted.thesisJson, created: true };
  const existing = await loadThesisVersion(accountId, 2);
  if (!existing) throw new Error("V2 could not be loaded after a version conflict");
  return { thesis: existing.thesisJson, created: false };
};

const evidenceItemsFromRows = (rows: Awaited<ReturnType<typeof loadEvidenceEvents>>) =>
  rows.map((record) => ({
    id: record.id,
    text: record.rawText,
    source: `${record.sourceSystem} · ${record.sourceType}`,
    state: (record.customerDirect ? "Customer Validated" : "Evidence") as State,
  }));

const emptyChanges = {
  validated: [],
  disproven: [],
  strengthened: [],
  newEvidence: [],
  stillUnknown: [],
};

const generateV2WithAi = async ({
  baseline,
  evidenceRows,
  newEvidence,
}: {
  baseline: Record<string, unknown>;
  evidenceRows: Awaited<ReturnType<typeof loadEvidenceEvents>>;
  newEvidence: DiscoveryEvidenceRecord;
}) => {
  const baseUrl = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL;
  const apiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY;
  if (!baseUrl || !apiKey) {
    throw new Error("Replit AI Integration is not configured");
  }

  const prompt = `You are turning simulated Gong NBM notes into updated sales artifacts.
The visible product is an updated Discovery Template, Value Hypothesis, 3 Whys,
Discovery Question Funnel, and Need Further Discovery. Legacy response keys are
compatibility containers only; their old product language and semantics must not guide
the reasoning.
Return ONLY valid JSON matching this exact shape:
{
  "updated": {
    "version": 2,
    "account": string,
    "buyer": string,
    "evidence": [{"id": string, "text": string, "source": string, "state": "Evidence"|"Hypothesis"|"Customer Validated"|"Unknown"}],
    "valueHypothesis": {
      "businessObjective": {"title": string, "body": string, "state": "Evidence"|"Hypothesis"|"Customer Validated"|"Unknown"},
      "initiative": {"title": string, "body": string, "state": "Evidence"|"Hypothesis"|"Customer Validated"|"Unknown"},
      "potentialProblem": {"title": string, "body": string, "state": "Evidence"|"Hypothesis"|"Customer Validated"|"Unknown"},
      "desiredOutcome": {"title": string, "body": string, "state": "Evidence"|"Hypothesis"|"Customer Validated"|"Unknown"},
      "possibleValue": {"title": string, "body": string, "state": "Evidence"|"Hypothesis"|"Customer Validated"|"Unknown"}
    },
    "livingThesis": {
      "whyChange": [{"title": string, "body": string, "state": "Evidence"|"Hypothesis"|"Customer Validated"|"Unknown"}],
      "whyReplit": [{"title": string, "body": string, "state": "Evidence"|"Hypothesis"|"Customer Validated"|"Unknown"}],
      "whyNow": [{"title": string, "body": string, "state": "Evidence"|"Hypothesis"|"Customer Validated"|"Unknown"}]
    },
    "discoveryGaps": [{"missing": string, "why": string, "question": string}],
    "replitLens": [{"workflow": string, "friction": string, "keep": string, "build": string, "question": string}],
    "meetingOutcomes": [{"id": string, "title": string, "rationale": string, "thesisGapAddressed": string, "bestPersonOrRoleToValidateWith": string}],
    "topMustAsk": [{"question": string, "whyItMatters": string, "outcomeId": string, "bestPersonOrRoleToAsk": string, "goDeeper": string, "crossCheckWith": string}],
    "discoveryPlan": [{"id": string, "question": string, "outcomeId": string, "whyItMatters": string, "bestPersonOrRoleToAsk": string, "crossCheckWith": string, "deeperFollowUp": string}],
    "stakeholderGuidance": {
      "problemOwner": string,
      "impactOwner": string,
      "systemsOrDataOwner": string,
      "likelyInfluencerOrApprover": string,
      "currentCoverage": string,
      "keyMissingRole": string,
      "whyThatRoleMatters": string,
      "recommendedNextPersonOrRole": string,
      "potentialChampionSignal": string
    },
    "possibleReplitFit": {"currentWorkflow": string, "friction": string, "systemsToKeep": string, "possibleReplitLayer": string, "whyItMightMatter": string, "questionToValidate": string} | null
  },
  "changes": {
    "validated": [ChangeItem],
    "disproven": [ChangeItem],
    "strengthened": [ChangeItem],
    "newEvidence": [ChangeItem],
    "stillUnknown": [ChangeItem]
  }
}
Each ChangeItem must contain:
{"category": "validated"|"disproven"|"strengthened"|"newEvidence"|"stillUnknown", "area": string, "v1Belief": string, "newEvidence": string, "v2Interpretation": string, "whyItMatters": string}

Rules:
- Version 1 below is the comparison baseline. Do not treat the submitted client thesis as authoritative.
- Compare every material V1 belief against the new evidence and classify only meaningful movement.
- Use only the cumulative evidence and V1 below. Do not invent metrics, deadlines, budgets, stakeholders, pain, or technical requirements.
- Customer Validated is allowed only when an evidence record has customerDirect=true. Research, seller notes, and AE inference are not customer validation.
- Directly sourced facts are Evidence. Reasonable seller inference is Hypothesis. Materially missing information is Unknown.
- Preserve evidence discipline: an unknown remains unknown unless the new evidence earns a stronger state.
- Interpret valueHypothesis.businessObjective as Corporate Objective; initiative as Business Strategy and Business Initiatives; potentialProblem as Risks & Challenges; desiredOutcome as Desired State and Measurable Business Outcomes; and possibleValue as the evidence-grounded value bridge for Why Replit at the account.
- Interpret livingThesis.whyChange as WHY ANYTHING: Current State → Pain → Impact → Metrics → Desired State → Measurable Business Outcomes.
- Interpret livingThesis.whyReplit as WHY REPLIT: customer problem → required capability / solution requirement → differentiated Replit capability → how it solves the problem → measurable business outcome → customer initiative, strategy, and objective. Account for technical environment, security, governance, data, integrations, reliability, scale, and decision criteria when relevant. Never return a generic feature list.
- Interpret livingThesis.whyNow as WHY NOW: compelling event or timing + measurable business outcome + cost of doing nothing.
- Generate exactly five discoveryGaps and at most two replitLens entries. Return an empty replitLens array if evidence is insufficient for a credible Replit use case. These are compatibility fields; the visible artifact is Need Further Discovery and WHY REPLIT.
- Generate exactly three meetingOutcomes and approximately 8-12 discoveryPlan questions. Make discoveryPlan the only NBM Discovery Question Funnel: go wide to narrow, macro to micro, and include business plus technical/security questions and useful second- or third-layer follow-ups.
- Keep topMustAsk as an empty compatibility array. Do not create or expose a priority-question subset.
- Skip questions already answered by cumulative evidence. Make remaining questions account-specific, conversational, and tied to the information needed to build or refine the 3 Whys.
- Regenerate stakeholder guidance using all stakeholder context in the evidence. Never label a Champion from title alone.
- Re-evaluate possibleReplitFit and return null when evidence is too weak. Keep systems of record in systemsToKeep.
- The new evidence record is included separately so the change ledger can explain what moved.

Persisted V1:
${JSON.stringify(baseline)}

Cumulative evidence:
${JSON.stringify(evidenceRows.map((record) => ({
  sourceSystem: record.sourceSystem,
  sourceType: record.sourceType,
  rawText: record.rawText,
  speakerName: record.speakerName,
  speakerRole: record.speakerRole,
  customerDirect: record.customerDirect,
  capturedAt: record.capturedAt.toISOString(),
  evidenceStage: record.evidenceStage,
})))}

New discovery evidence:
${JSON.stringify(newEvidence)}`;

  const response = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-5.6-terra",
      max_completion_tokens: 8192,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: "You are a rigorous enterprise sales reasoning assistant." },
        { role: "user", content: prompt },
      ],
    }),
  });
  if (!response.ok) {
    throw new Error(`AI V2 generation failed with status ${response.status}`);
  }
  const payload = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
  const content = payload.choices?.[0]?.message?.content;
  if (!content) throw new Error("AI V2 generation returned no content");
  const parsed = JSON.parse(content) as {
    updated?: Record<string, unknown>;
    changes?: Record<string, unknown>;
  };
  if (!parsed.updated || !parsed.changes) throw new Error("AI V2 generation returned an incomplete result");

  const hasCustomerEvidence = evidenceRows.some((record) => record.customerDirect);
  const updated = enforceCustomerValidationRule(parsed.updated, hasCustomerEvidence);
  return {
    updated: {
      ...normalizeWorkspace(updated),
      version: 2,
      account: baseline.account,
      buyer: baseline.buyer ?? "Unknown buyer",
      evidence: evidenceItemsFromRows(evidenceRows),
    },
    changes: parsed.changes,
  };
};

const router: IRouter = Router();

router.get("/thesis", async (_req, res) => {
  const [account] = await db
    .select()
    .from(accounts)
    .orderBy(desc(accounts.updatedAt))
    .limit(1);
  if (!account) {
    res.status(404).json({ error: "No persisted thesis workspace exists yet." });
    return;
  }

  const version = await loadLatestThesisVersion(account.id);
  if (!version) {
    res.status(404).json({ error: "No persisted current intelligence exists for the latest account." });
    return;
  }

  res.json(GetThesisResponse.parse(version.thesisJson));
});

router.post("/thesis/generate", (req, res) => {
  const input = GenerateThesisBody.parse(req.body);
  void createOrUpdateAccount(input)
    .then((account) => appendInitialEvidence(account.id, input).then(() => account))
    .then((account) => generateWithAi(input).then((generated) => ({ account, generated })))
    .then(({ account, generated }) => {
      const parsed = GetThesisResponse.parse(generated);
      const normalized = {
        ...parsed,
        topMustAsk: parsed.topMustAsk.map((question) => ({
          ...question,
          crossCheckWith: question.crossCheckWith ?? "",
        })),
        discoveryPlan: parsed.discoveryPlan.map((question) => ({
          ...question,
          crossCheckWith: question.crossCheckWith ?? "",
          deeperFollowUp: question.deeperFollowUp ?? "",
        })),
        stakeholderGuidance: {
          ...parsed.stakeholderGuidance,
          potentialChampionSignal: parsed.stakeholderGuidance.potentialChampionSignal ?? "",
        },
      };
      return persistThesisVersion(account.id, 1, normalized).then((persisted) => {
        res.json(GetThesisResponse.parse(persisted));
      });
    })
    .catch((error: unknown) => {
      req.log.error({ err: error }, "Thesis generation failed");
      res.status(502).json({ error: "Unable to generate a thesis from the supplied evidence." });
    });
});

router.post("/thesis/update", (req, res) => {
  let input: ReturnType<typeof UpdateThesisBody.parse>;
  try {
    input = UpdateThesisBody.parse(req.body);
  } catch (error) {
    res.status(400).json({ error: "Discovery evidence is incomplete or invalid." });
    return;
  }

  void (async () => {
    const accountName = input.current.account.trim();
    let [account] = await db
      .select()
      .from(accounts)
      .where(eq(accounts.companyName, accountName))
      .limit(1);
    if (!account && accountName.toUpperCase() === "DELOITTE") {
      [account] = await db
        .select()
        .from(accounts)
        .orderBy(desc(accounts.updatedAt))
        .limit(1);
    }
    if (!account) {
      res.status(404).json({ error: "The account for this thesis could not be found." });
      return;
    }

    const baselineVersion = await loadThesisVersion(account.id, 1);
    if (!baselineVersion) {
      res.status(404).json({ error: "The persisted V1 thesis could not be found." });
      return;
    }
    const baseline = GetThesisResponse.parse(baselineVersion.thesisJson) as Record<string, unknown>;
    const approvedV2 = await loadThesisVersion(account.id, 2);
    if (approvedV2) {
      const updated = GetThesisResponse.parse(approvedV2.thesisJson);
      res.json(UpdateThesisResponse.parse({ updated, changes: emptyChanges }));
      return;
    }
    const newEvidence: DiscoveryEvidenceRecord = {
      sourceSystem: input.discoveryEvidence.sourceSystem.trim(),
      sourceType: input.discoveryEvidence.sourceType.trim(),
      rawText: input.discoveryEvidence.rawText.trim(),
      speakerName: input.discoveryEvidence.speakerName?.trim() || undefined,
      speakerRole: input.discoveryEvidence.speakerRole?.trim() || undefined,
      customerDirect: input.discoveryEvidence.customerDirect,
      capturedAt: input.discoveryEvidence.capturedAt,
    };

    const appended = await appendDiscoveryEvidence(account.id, newEvidence);
    if (appended.existingV2 && appended.duplicate) {
      const existing = GetThesisResponse.parse(appended.existingV2.thesisJson);
      res.json(UpdateThesisResponse.parse({ updated: existing, changes: emptyChanges }));
      return;
    }
    if (appended.conflict) {
      res.status(409).json({ error: "A different V2 thesis already exists for this account." });
      return;
    }

    const evidenceRows = await loadEvidenceEvents(account.id);
    const generated = await generateV2WithAi({ baseline, evidenceRows, newEvidence });
    const normalized = GetThesisResponse.parse(generated.updated);
    const stored = await persistV2WithoutConflict(account.id, normalized);
    const updated = GetThesisResponse.parse(stored.thesis);
    res.json(UpdateThesisResponse.parse({
      updated,
      changes: stored.created ? generated.changes : emptyChanges,
    }));
  })().catch((error: unknown) => {
    req.log.error({ err: error }, "Thesis V2 update failed");
    if (!res.headersSent) {
      res.status(502).json({ error: "Unable to update the thesis from the supplied discovery evidence." });
    }
  });
});

export default router;