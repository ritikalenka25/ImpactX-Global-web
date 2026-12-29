import { useId, useState } from 'react';
import Sim from './SimExperience';
import './proof.css';
import { LaneInsight } from '../lanes/LaneInsight';

export { proofRoutes } from './routes';
const pillars = ['Speed vs. Panic', 'Trade-off Clarity', 'Customer Trust Protection', 'Owner Accountability'];
const fields = ['Problem root cause', 'Immediate trade-off', 'Customer trust protection', 'What we sacrifice', 'Success metric in 24h', 'Owner / next step'];
const titles: Record<string, string> = {
  '/sim/15-min': '15-Min Crisis Sim', '/proof/6-line-decision-log': '6-Line Decision Log',
  '/proof/black-box-rubric': 'Black Box Rubric', '/black-box': 'Black Box Global Challenge',
  '/case-studies/checkout-crisis-teardown': 'Checkout Crisis Teardown', '/sponsors': 'Sponsor a Crisis Track',
  '/chapter-1': 'Chapter 1',
};
const config = {
  registration: import.meta.env.VITE_PROOF_REGISTRATION_URL || '',
  submission: import.meta.env.VITE_PROOF_SUBMISSION_URL || '',
  whatsapp: import.meta.env.VITE_PROOF_WHATSAPP_URL || '',
  sponsor: import.meta.env.VITE_PROOF_SPONSOR_URL || '',
  challengeSubmission: import.meta.env.VITE_PROOF_CHALLENGE_SUBMISSION_URL || '',
};

function Brand() { return <a className="pf-brand" href="/"><b>X</b><span>IMPACTX <small>GLOBAL</small></span></a>; }
function Actions() { return <div className="pf-actions"><a className="pf-primary" href="/sim/15-min">Try the 15-Min Crisis Sim </a><a className="pf-secondary" href="/black-box">Register for the 48-Hr Black Box Challenge </a></div>; }
export function ProofHome() {
  return <section className="pf-home pf-shell"><div className="pf-wrap pf-home-grid"><div>
    <p className="pf-kicker">IMPACTX PROOF / BUILDER COMMUNITY</p>
    <h1>Prove how you think<br /><em>under pressure.</em></h1>
    <p className="pf-lede">A proof-of-work builder community. Start with a 15-minute crisis sim, take on the 48-hour Black Box Global Challenge, and earn a ranked scorecard through human review.</p>
    <Actions />
    <nav className="pf-links" aria-label="ImpactX Proof resources"><a href="/proof/6-line-decision-log">Decision log</a><a href="/proof/black-box-rubric">Review rubric</a><a href="/sponsors">For sponsors</a><a href="/chapter-1">Chapter 1</a></nav>
  </div><div className="pf-instrument" aria-hidden="true"><div>BLACK BOX / SIMULATION 001 <span>● READY</span></div><strong>15:00</strong><p>CRISIS DECISION WINDOW</p><div className="pf-bars"><i/><i/><i/><i/><i/><i/><i/></div><small>FIND THE SIGNAL · MAKE THE CALL</small></div></div></section>;
}


function Resource({ rubric }: { rubric: boolean }) {
  return rubric ? <><p className="pf-kicker">REVIEW GUIDE</p><h1>Black Box Rubric</h1><p className="pf-lede">Human reviewers assess how a candidate handles a time constrained crisis decision.</p><div className="pf-panel">{pillars.map((p, i) => <section className="pf-item" key={p}><b>0{i+1}</b><div><h3>{p}</h3><p>{['Distinguish deliberate action from reactive urgency.','State the competing options and the cost of the choice.','Explain how the response protects customer confidence.','Name the responsible owner and the next measurable step.'][i]}</p></div></section>)}</div><LaneInsight kind="rubric"/><Faq items={[['Who scores the log?','Human reviewers assess the evidence against the published rubric.'],['Is a score generated instantly?','No. Ranked scorecards are reviewed and issued manually.']]}/></> :
  <><p className="pf-kicker">PROOF LIBRARY</p><h1>What is a 6-Line Decision Log?</h1><p className="pf-lede">A 6-Line Decision Log is a structured record of a candidate’s response to a timed crisis. It captures the problem, trade-offs, customer impact, sacrifice, success metric and accountable next step.</p><section className="pf-panel"><h2>Compare the evidence</h2><div className="pf-table"><table><thead><tr><th>Format</th><th>Shows</th><th>Review</th></tr></thead><tbody><tr><td>Resume bullets</td><td>Past claims and outcomes</td><td>Candidate written</td></tr><tr><td>6-Line Decision Log</td><td>Reasoning under constraints</td><td>Structured human review</td></tr><tr><td>Ranked Scorecard</td><td>Comparative evidence</td><td>Human reviewed</td></tr></tbody></table></div></section><section className="pf-panel"><h2>Sample template</h2>{fields.map((f,i) => <p key={f}>{i+1}. {f} __________________</p>)}</section><LaneInsight kind="example"/><Faq items={[['How long does the log take?','The free simulation provides a 15-minute decision window.'],['Does it replace an interview?','The log provides structured evidence for a human hiring conversation.']]}/></>;
}
function Faq({items}: {items: string[][]}) {
  const [open, setOpen] = useState<number | null>(null);
  const id = useId();
  return <section className="pf-panel pf-faq"><h2>Frequently asked questions</h2>{items.map(([q,a],i) => {
    const expanded = open === i;
    return <div className={`faq-item${expanded ? ' is-open' : ''}`} key={q}>
      <h3><button type="button" aria-expanded={expanded} aria-controls={`${id}-answer-${i}`} onClick={()=>setOpen(expanded ? null : i)}>
        {q}<span className="faq-indicator" aria-hidden="true">{expanded ? '−' : '+'}</span>
      </button></h3>
      <div className="faq-answer" id={`${id}-answer-${i}`} aria-hidden={!expanded}><div><p>{a}</p></div></div>
    </div>;
  })}</section>;
}

function Challenge() {
  const [card, setCard] = useState('');
  const [simReceipt] = useState<{id:string; sent:boolean} | null>(() => {
    try {
      const value = JSON.parse(sessionStorage.getItem('impactx-sim-complete') || 'null');
      return value && typeof value.id === 'string' ? {id:value.id, sent:value.sent === true} : null;
    } catch { return null; }
  });
  return <div className="challenge-page">
    <header className="challenge-hero">
      <div><p className="pf-kicker">BLACK BOX / GLOBAL CHALLENGE</p>
        <h1>48-Hour Challenge</h1>
        <p className="pf-lede">Take on a timed crisis brief. Build a decision log for human review.</p>
      </div>
      <div className="challenge-signal" aria-hidden="true"><span>CHALLENGE WINDOW</span><strong>48<span>H</span></strong><i>IMPACTX / BLACK BOX</i></div>
    </header>
    <LaneInsight kind="brief"/>
    <section className="pf-panel challenge-path"><p className="pf-kicker">YOUR ENTRY PATH</p>
    <ol className="challenge-steps">
      <li className={simReceipt ? 'is-complete' : 'is-current'} aria-current={!simReceipt ? 'step' : undefined}><b>01</b><span>15-minute sim<small>{simReceipt ? 'Complete' : 'Start here'}</small></span></li>
      <li className={simReceipt ? 'is-current' : ''} aria-current={simReceipt ? 'step' : undefined}><b>02</b><span>Join the challenge<small>{simReceipt ? 'Ready to continue' : 'After the sim'}</small></span></li>
    </ol>
    {simReceipt ? <p className="challenge-receipt">Session receipt {simReceipt.id}. {simReceipt.sent ? 'Your log was sent for review.' : 'This is a local practice receipt.'}</p>
      : <div className="challenge-next"><p>Start with the crisis simulation. Your session receipt will appear here after you submit your decision log.</p><a className="pf-primary" href="/sim/15-min">Start the 15-minute sim </a></div>}
    </section>
  {simReceipt && <>
    <form className="pf-panel pf-form" onSubmit={e => {e.preventDefault(); const d = new FormData(e.currentTarget); setCard(`${d.get('name')} · ${d.get('track')} · ${d.get('cohort')}${d.get('duo') ? ` · Duo: ${d.get('duo')}` : ''}`); }}>
      <h2>Starter / Squad Card</h2>
      <label>Participant name or handle<input name="name" required maxLength={60}/></label>
      <label>Track<select name="track">{['Product','Ops','GTM','Data'].map(t=><option key={t}>{t}</option>)}</select></label>
      <label>Cohort tag<input name="cohort" required defaultValue="Black Box Global"/></label>
      <label>Duo teammate (optional)<input name="duo" maxLength={60}/></label>
      <button className="pf-primary">Create starter card</button>
    </form>
    {card && <div className="pf-panel pf-starter"><p className="pf-kicker">STARTER CARD / SELF CREATED</p><h2>{card}</h2><button className="pf-secondary" onClick={() => { if (navigator.share) void navigator.share({title:'ImpactX Starter Card',text:card}).catch(()=>{}); else void navigator.clipboard.writeText(card); }}>Share card</button></div>}
    <section className="pf-panel"><h2>Tier 2 · Graded submission</h2><p>Submit your 48-hour brief through the cohort form. Verified finishers and Top 5–8 scorecards will appear after review.</p>
      <div className="pf-actions">{config.registration && <a className="pf-primary" href={config.registration}>Register for cohort </a>}{config.challengeSubmission && <a className="pf-secondary" href={config.challengeSubmission}>Submit graded work </a>}</div>
      {!config.registration && <p>Registration and submission links are coming soon.</p>}<p className="pf-kicker">LEADERBOARD / AWAITING VERIFIED RESULTS</p>
    </section>
    <section className="pf-panel"><p className="pf-kicker">DEC 27 WORKSHOP</p><h2>Survive the Clock</h2><p>Practice a timed decision log and receive a human review for eligible submissions.</p><a className="pf-secondary" href="/sim/15-min">Try the free simulation </a></section>
  </>}
  <Faq items={[['Who reviews the challenge?','Human reviewers assess submitted work.'],['When are scorecards issued?','Top submissions receive scorecards after the review process.']]}/>
  </div>;
}

function SponsorInquiry() {
  const [emailLink, setEmailLink] = useState('');
  return <form className="pf-panel pf-form" onSubmit={event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const body = [...data.entries()].map(([key,value]) => `${key}: ${value}`).join('\n');
    setEmailLink('mailto:impactxglobal26@gmail.com?subject=ImpactX%20sponsor%20inquiry&body=' + encodeURIComponent(body));
  }}><h2>Discuss a pilot</h2><label>Contact name<input name="Name" required/></label><label>Work email<input name="Email" type="email" required/></label><label>Company<input name="Company" required/></label><label>What are you interested in?<textarea name="Interest" rows={3} required/></label>
  {config.sponsor ? <a className="pf-primary" href={config.sponsor}>Open sponsor inquiry form </a> : <><button className="pf-primary">Prepare email inquiry</button>{emailLink && <a className="pf-secondary" href={emailLink}>Open email draft </a>}</>}</form>;
}

export function ProofPage({path}: {path: string}) {
  const faq = path === '/proof/black-box-rubric' ? [['Who scores the log?','Human reviewers assess the evidence against the published rubric.'],['Is a score generated instantly?','No. Ranked scorecards are reviewed and issued manually.']] : path === '/proof/6-line-decision-log' ? [['How long does the log take?','The free simulation provides a 15-minute decision window.'],['Does it replace an interview?','The log provides structured evidence for a human hiring conversation.']] : path === '/black-box' ? [['Who reviews the challenge?','Human reviewers assess submitted work.'],['When are scorecards issued?','Top submissions receive scorecards after the review process.']] : [];
  return <div className="pf-shell"><div className="pf-wrap pf-main">
    {path === '/sim/15-min' ? <Sim/> : path.startsWith('/proof/') ? <Resource rubric={path.includes('rubric')}/> : path === '/black-box' ? <Challenge/> : path === '/sponsors' ? <><p className="pf-kicker">FOR FOUNDERS</p><h1>Sponsor a Crisis Track</h1><p className="pf-lede">Explore a sponsored crisis, an anonymized UX and Ops teardown, and a Top 5–8 builder shortlist.</p><SponsorInquiry/></> : path.startsWith('/case-studies/') ? <><p className="pf-kicker">CASE STUDY / ANONYMIZED</p><h1>Checkout Crisis Teardown</h1><p className="pf-lede">A space for reviewed workshop outputs. All example material is fictional until approved.</p><div className="pf-panel"><h2>Before</h2><p>[Anonymized checkout signals and customer impact]</p><h2>After</h2><p>[Reviewed intervention, trade-offs and measured outcome]</p></div></> : <><p className="pf-kicker">IMPACTX GLOBAL / ARCHIVE</p><h1>Chapter 1</h1><p>Explore the original story and community pages from the main site.</p><a className="pf-secondary" href="/">Return to ImpactX Global</a></>}
    <nav className="pf-resource-nav resource-grid" aria-label="Related resources">
      {[
        ['/sim/15-min','Crisis simulation','Practice a timed decision'],
        ['/black-box','Black Box Challenge','Explore the 48-hour challenge'],
        ['/proof/6-line-decision-log','Decision log','Inspect the six-line template'],
        ['/proof/black-box-rubric','Review rubric','See the review criteria'],
        ['/sponsors','Sponsors','Discuss a sponsored track'],
      ].filter(([url])=>url !== path).map(([url,label,description])=>
        <a className="resource-link" key={url} href={url}><strong>{label}</strong><span>{description}</span></a>
      )}
    </nav>
  </div></div>;
}
