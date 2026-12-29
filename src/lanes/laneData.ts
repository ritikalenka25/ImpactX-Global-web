export const laneNames = ['Product', 'Ops', 'GTM', 'Data'] as const
export type Lane = typeof laneNames[number]

export const laneDetails: Record<Lane, {
  prompt: string
  briefing: string
  caseTitle: string
  caseText: string
  constraint: string
  facts: [string, string][]
  example: string[]
  rubricExample: string
}> = {
  Product: {
    prompt: 'Find the trade-off users can live with.',
    briefing: 'Prioritize a product decision around customer needs, delivery capacity and measurable impact.',
    caseTitle: 'New users are getting stuck in onboarding.',
    caseText: 'A fictional B2B SaaS team sees 38% of new accounts stop at setup. Sales wants a new feature for a pending deal, while support reports repeated confusion in the first session.',
    constraint: 'One product team can make a small change this week. Choose the first intervention and name what will wait.',
    facts: [['SETUP DROP-OFF','38%'],['TEAMS AVAILABLE','1'],['HORIZON','24h']],
    example: ['Setup instructions are unclear for new accounts.', 'Clarify the first step before adding the requested feature.', 'Tell new users what to expect and offer setup help.', 'Defer the feature request for one week.', 'Reduce setup abandonment from 38% to 32%.', 'Product lead owns the change and checks the funnel tomorrow.'],
    rubricExample: 'A strong product response names the user problem, explains the deferred feature and assigns a measurable follow-up.',
  },
  Ops: {
    prompt: 'Protect the customer. Coordinate the response.',
    briefing: 'Coordinate the response around capacity, service continuity and clear ownership.',
    caseTitle: 'The support queue is growing faster than the team can clear it.',
    caseText: 'A fictional B2B SaaS support team has a two-day backlog after a billing cycle. Several customers are waiting for updates and only two agents are available today.',
    constraint: 'Reassigning an agent will delay routine requests. Choose how to triage the queue and communicate the trade-off.',
    facts: [['BACKLOG','2 days'],['AGENTS','2'],['HORIZON','24h']],
    example: ['Billing-cycle volume exceeded the planned support capacity.', 'Triage urgent cases before routine requests.', 'Send an honest update with the next response window.', 'Delay routine tickets while the backlog is reduced.', 'Cut the oldest urgent wait from 24 hours to 8.', 'The support lead owns triage and reviews the queue tomorrow.'],
    rubricExample: 'A strong operations response sets a clear triage order, names the service trade-off and gives each action an owner.',
  },
  GTM: {
    prompt: 'Choose the move that earns attention.',
    briefing: 'Choose a go-to-market response under budget limits while protecting customer trust.',
    caseTitle: 'A launch campaign is attracting the wrong audience.',
    caseText: 'A fictional B2B SaaS launch has strong clicks but few qualified demos. The team has one day to revise the campaign before its next paid placement.',
    constraint: 'The budget is fixed. Choose one audience or message change and explain the reach you might sacrifice.',
    facts: [['DEMO RATE','1%'],['BUDGET','Fixed'],['HORIZON','24h']],
    example: ['The campaign message attracts visitors outside the target segment.', 'Test a narrower message for operations leaders.', 'Make the offer and qualification criteria clear.', 'Accept fewer clicks while testing qualified demand.', 'Raise qualified demo conversion from 1% to 2%.', 'The growth lead owns the test and checks results tomorrow.'],
    rubricExample: 'A strong GTM response distinguishes attention from qualified demand and explains the budget trade-off.',
  },
  Data: {
    prompt: 'Read the evidence. Test the assumption.',
    briefing: 'Separate reliable signals from assumptions and choose a measurable next check.',
    caseTitle: 'A dashboard reports a sudden jump in activation.',
    caseText: 'A fictional B2B SaaS dashboard shows activation rising from 22% to 41% after a reporting change. Customer interviews suggest the experience has not improved.',
    constraint: 'One analyst can validate a single source today. Choose the first check before recommending a rollout.',
    facts: [['OLD RATE','22%'],['NEW RATE','41%'],['ANALYSTS','1']],
    example: ['The reporting change may have altered the activation definition.', 'Validate the event counts before expanding the rollout.', 'Keep customer messaging neutral until the evidence is checked.', 'Delay the rollout decision for one day.', 'Reconcile activation counts against a fixed definition.', 'The analyst owns the check and reports findings tomorrow.'],
    rubricExample: 'A strong data response identifies the assumption, checks a consistent definition and names a decision threshold.',
  },
}
