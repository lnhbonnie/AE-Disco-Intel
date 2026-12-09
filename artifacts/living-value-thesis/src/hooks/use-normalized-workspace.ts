import { ThesisWorkspace, Claim, EvidenceItem } from '@workspace/api-client-react';

function replaceText(text: string | undefined): string {
  if (!text) return '';
  return text
    .replace(/Aurora Logistics/gi, 'Deloitte')
    .replace(/Aurora/gi, 'Deloitte')
    .replace(/Maya Chen/gi, 'Primary Contact')
    .replace(/Maya/gi, 'Primary Contact')
    .replace(/private deployments/gi, 'Private Publishing');
}

function normalizeClaim(claim: Claim | undefined): Claim {
  if (!claim) return { title: '', body: '', state: 'Unknown' };
  return {
    ...claim,
    title: replaceText(claim.title),
    body: replaceText(claim.body),
  };
}

export function normalizeWorkspace(workspace: ThesisWorkspace): ThesisWorkspace {
  const isDeloitteWorkspace = /deloitte/i.test(workspace.account);

  if (!isDeloitteWorkspace) {
    return {
      ...workspace,
      account: 'DELOITTE',
      buyer: 'Need Further Discovery',
      evidence: [
        {
          id: 'simulated-xdr-workflow',
          text: 'Multiple business units may use different internal workflows and application delivery paths.',
          source: 'Gong · XDR Call',
          state: 'Hypothesis',
        },
        {
          id: 'simulated-xdr-governance',
          text: 'Enterprise security and governance requirements must be understood before a solution path is defined.',
          source: 'Gong · XDR Call',
          state: 'Unknown',
        },
        {
          id: 'simulated-research-priority',
          text: 'Professional-services teams may benefit from governed workflow applications that extend existing systems.',
          source: 'Clay',
          state: 'Hypothesis',
        },
        {
          id: 'simulated-research-stakeholders',
          text: 'The relevant business unit, technical owner, security approver, and economic buyer are not yet confirmed.',
          source: 'LinkedIn Sales Navigator · Account Research',
          state: 'Unknown',
        },
      ],
      valueHypothesis: {
        businessObjective: {
          title: 'Enterprise application delivery',
          body: 'Improve delivery speed and operating leverage across business units while maintaining enterprise governance.',
          state: 'Hypothesis',
        },
        initiative: {
          title: 'Governed internal workflow applications',
          body: 'Establish a governed path for business and technical teams to create workflow applications on top of existing systems.',
          state: 'Hypothesis',
        },
        potentialProblem: {
          title: 'Fragmented delivery paths',
          body: 'Distributed teams may rely on fragmented tools, manual handoffs, and limited paths from workflow idea to production.',
          state: 'Hypothesis',
        },
        desiredOutcome: {
          title: 'Governed delivery at enterprise scale',
          body: 'Business and technical teams can move priority workflows into production with security, administration, and publishing controls.',
          state: 'Hypothesis',
        },
        possibleValue: {
          title: 'Replit at Deloitte',
          body: 'Replit could provide an integrated, governed path from idea to production while extending Deloitte’s existing systems and operating controls.',
          state: 'Hypothesis',
        },
      },
      livingThesis: {
        whyChange: [
          {
            title: 'Current State',
            body: 'Application and workflow delivery may vary across business units, tools, and approval paths.',
            state: 'Hypothesis',
          },
          {
            title: 'Pain and Impact',
            body: 'The operational impact, delivery delays, and current cost baseline require further discovery.',
            state: 'Unknown',
          },
        ],
        whyReplit: [
          {
            title: 'Required Capability',
            body: 'A governed platform is needed to connect idea, application development, deployment, and enterprise administration.',
            state: 'Hypothesis',
          },
          {
            title: 'Replit Differentiation',
            body: 'Agent, integrated deployment, connectors, security controls, and centralized administration could reduce handoffs without replacing systems of record.',
            state: 'Hypothesis',
          },
        ],
        whyNow: [
          {
            title: 'Compelling Event / Timing',
            body: 'Need Further Discovery',
            state: 'Unknown',
          },
        ],
      },
      discoveryGaps: [
        {
          missing: 'Baseline, target, and measurable business impact',
          why: 'Required to quantify Why Anything and measurable business outcomes.',
          question: 'Which workflow should be quantified first, and what are its current cycle time, cost, and service-level baseline?',
        },
        {
          missing: 'Technical environment and security / governance requirements',
          why: 'Required to establish solution fit and the enterprise approval path.',
          question: 'Which identity, access, audit, data, deployment, and environment-separation controls are mandatory?',
        },
        {
          missing: 'Potential champion, economic buyer, and decision criteria',
          why: 'Required to align the business case and buying process.',
          question: 'Who owns the problem, who owns the budget, and what criteria will determine whether the initiative proceeds?',
        },
      ],
      meetingOutcomes: [
        {
          id: 'simulated-outcome-anything',
          title: 'Why Anything',
          rationale: 'Confirm the current state, pain, impact, metrics, desired state, and measurable business outcomes.',
          thesisGapAddressed: 'Business case',
          bestPersonOrRoleToValidateWith: 'Business process owner',
        },
        {
          id: 'simulated-outcome-replit',
          title: 'Why Replit',
          rationale: 'Confirm required capabilities, technical environment, security / governance, integrations, reliability, scale, and decision criteria.',
          thesisGapAddressed: 'Solution fit',
          bestPersonOrRoleToValidateWith: 'Platform engineering and security',
        },
        {
          id: 'simulated-outcome-now',
          title: 'Why Now',
          rationale: 'Confirm the compelling event, target outcome, and cost of doing nothing.',
          thesisGapAddressed: 'Timing and priority',
          bestPersonOrRoleToValidateWith: 'Initiative owner',
        },
      ],
      discoveryPlan: [
        {
          id: 'simulated-question-1',
          outcomeId: 'simulated-outcome-anything',
          question: 'Which business workflows are the highest priority to improve?',
          whyItMatters: 'Establishes the business scope and current-state focus.',
          bestPersonOrRoleToAsk: 'Business process owner',
          crossCheckWith: 'Primary Contact',
          deeperFollowUp: 'How does the workflow operate today, and where do delays, cost, or risk enter the process?',
        },
        {
          id: 'simulated-question-2',
          outcomeId: 'simulated-outcome-anything',
          question: 'How is the impact measured today?',
          whyItMatters: 'Creates a baseline for measurable business outcomes.',
          bestPersonOrRoleToAsk: 'Business process owner',
          crossCheckWith: 'Finance or operations',
          deeperFollowUp: 'What are the current cycle time, volume, cost, error rate, and service-level measures?',
        },
        {
          id: 'simulated-question-3',
          outcomeId: 'simulated-outcome-replit',
          question: 'What must remain in the existing technology and data stack?',
          whyItMatters: 'Defines the integration boundary and required solution capabilities.',
          bestPersonOrRoleToAsk: 'Platform engineering',
          crossCheckWith: 'Systems and data owners',
          deeperFollowUp: 'Which systems of record, APIs, connectors, environments, and source-control workflows are required?',
        },
        {
          id: 'simulated-question-4',
          outcomeId: 'simulated-outcome-replit',
          question: 'Which security and governance controls are mandatory?',
          whyItMatters: 'Defines the enterprise approval and operating model.',
          bestPersonOrRoleToAsk: 'Security and identity owner',
          crossCheckWith: 'Platform engineering',
          deeperFollowUp: 'What are the requirements for SSO, SCIM, RBAC, audit logs, SIEM, private deployments, environment separation, and security scanning?',
        },
        {
          id: 'simulated-question-5',
          outcomeId: 'simulated-outcome-now',
          question: 'What event or deadline makes this initiative a priority now?',
          whyItMatters: 'Establishes timing and the consequence of delay.',
          bestPersonOrRoleToAsk: 'Initiative owner',
          crossCheckWith: 'Economic buyer',
          deeperFollowUp: 'What measurable outcome is expected by that date, and what happens if the current path continues?',
        },
      ],
      topMustAsk: [],
      stakeholderGuidance: {
        ...workspace.stakeholderGuidance,
        problemOwner: 'Need Further Discovery',
        impactOwner: 'Need Further Discovery',
        systemsOrDataOwner: 'Need Further Discovery',
        likelyInfluencerOrApprover: 'Security / Governance',
        currentCoverage: 'Primary Contact not yet confirmed',
        keyMissingRole: 'Economic Buyer',
        whyThatRoleMatters: 'Required to confirm business priority, measurable outcomes, and funding.',
        recommendedNextPersonOrRole: 'Business process owner and platform engineering',
        potentialChampionSignal: 'Need Further Discovery',
      },
      possibleReplitFit: {
        currentWorkflow: 'Multiple business units may use different workflow and application delivery paths.',
        friction: 'Delivery handoffs, governance requirements, and measurable operational impact require further discovery.',
        systemsToKeep: 'Existing systems of record and required enterprise controls.',
        possibleReplitLayer: 'A governed workflow-application layer that extends existing systems.',
        whyItMightMatter: 'Could shorten the path from workflow idea to production while preserving centralized administration and security controls.',
        questionToValidate: 'Can Replit meet the required integration, security, governance, reliability, and scale criteria for the priority workflow?',
      },
    };
  }

  return {
    ...workspace,
    account: 'DELOITTE',
    buyer: replaceText(workspace.buyer) || 'Primary Contact',
    evidence: workspace.evidence.map(e => ({
      ...e,
      title: replaceText((e as any).title),
      text: replaceText(e.text)
    }) as EvidenceItem),
    valueHypothesis: {
      businessObjective: normalizeClaim(workspace.valueHypothesis.businessObjective),
      initiative: normalizeClaim(workspace.valueHypothesis.initiative),
      potentialProblem: normalizeClaim(workspace.valueHypothesis.potentialProblem),
      desiredOutcome: normalizeClaim(workspace.valueHypothesis.desiredOutcome),
      possibleValue: normalizeClaim(workspace.valueHypothesis.possibleValue),
    },
    livingThesis: {
      whyChange: workspace.livingThesis.whyChange.map(normalizeClaim),
      whyReplit: workspace.livingThesis.whyReplit.map(normalizeClaim),
      whyNow: workspace.livingThesis.whyNow.map(normalizeClaim),
    },
    discoveryGaps: workspace.discoveryGaps.map(g => ({
      ...g,
      missing: replaceText(g.missing),
      why: replaceText(g.why),
      question: replaceText(g.question),
    })),
    replitLens: workspace.replitLens.map(l => ({
      ...l,
      workflow: replaceText(l.workflow),
      friction: replaceText(l.friction),
      keep: replaceText(l.keep),
      build: replaceText(l.build),
      question: replaceText(l.question),
    })),
    meetingOutcomes: workspace.meetingOutcomes.map(o => ({
      ...o,
      title: replaceText(o.title),
      rationale: replaceText(o.rationale),
      thesisGapAddressed: replaceText(o.thesisGapAddressed),
      bestPersonOrRoleToValidateWith: replaceText(o.bestPersonOrRoleToValidateWith),
    })),
    topMustAsk: workspace.topMustAsk.map(m => ({
      ...m,
      question: replaceText(m.question),
      whyItMatters: replaceText(m.whyItMatters),
      bestPersonOrRoleToAsk: replaceText(m.bestPersonOrRoleToAsk),
      goDeeper: replaceText(m.goDeeper),
      crossCheckWith: replaceText(m.crossCheckWith),
    })),
    discoveryPlan: workspace.discoveryPlan.map(p => ({
      ...p,
      question: replaceText(p.question),
      whyItMatters: replaceText(p.whyItMatters),
      bestPersonOrRoleToAsk: replaceText(p.bestPersonOrRoleToAsk),
      crossCheckWith: replaceText(p.crossCheckWith),
      deeperFollowUp: replaceText(p.deeperFollowUp),
    })),
    stakeholderGuidance: {
      ...workspace.stakeholderGuidance,
      problemOwner: replaceText(workspace.stakeholderGuidance.problemOwner),
      impactOwner: replaceText(workspace.stakeholderGuidance.impactOwner),
      systemsOrDataOwner: replaceText(workspace.stakeholderGuidance.systemsOrDataOwner),
      likelyInfluencerOrApprover: replaceText(workspace.stakeholderGuidance.likelyInfluencerOrApprover),
      currentCoverage: replaceText(workspace.stakeholderGuidance.currentCoverage),
      keyMissingRole: replaceText(workspace.stakeholderGuidance.keyMissingRole),
      whyThatRoleMatters: replaceText(workspace.stakeholderGuidance.whyThatRoleMatters),
      recommendedNextPersonOrRole: replaceText(workspace.stakeholderGuidance.recommendedNextPersonOrRole),
      potentialChampionSignal: replaceText(workspace.stakeholderGuidance.potentialChampionSignal),
    },
    possibleReplitFit: workspace.possibleReplitFit ? {
      ...workspace.possibleReplitFit,
      currentWorkflow: replaceText(workspace.possibleReplitFit.currentWorkflow),
      friction: replaceText(workspace.possibleReplitFit.friction),
      systemsToKeep: replaceText(workspace.possibleReplitFit.systemsToKeep),
      possibleReplitLayer: replaceText(workspace.possibleReplitFit.possibleReplitLayer),
      whyItMightMatter: replaceText(workspace.possibleReplitFit.whyItMightMatter),
      questionToValidate: replaceText(workspace.possibleReplitFit.questionToValidate),
    } : null,
  };
}
