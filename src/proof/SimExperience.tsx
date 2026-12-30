import { useEffect, useRef, useState, type FormEvent } from 'react';
import './sim.css';
import { useLane } from '../lanes/LaneContext';
import { laneDetails, laneNames, type Lane } from '../lanes/laneData';

const duration = 15 * 60;
const prompts = [
  ['Problem root cause', 'What is the likely cause? Separate facts from assumptions.'],
  ['Immediate trade-off', 'Which action do you choose first, and why?'],
  ['Customer trust protection', 'What will affected customers hear and when?'],
  ['What we sacrifice', 'What will you delay or give up to make this work?'],
  ['Success metric in 24h', 'Name a measurable result and a target.'],
  ['Owner / next step', 'Who owns the next action, and by when?'],
];
const endpoint = import.meta.env.VITE_PROOF_SUBMISSION_URL || '';
const hub = import.meta.env.VITE_PROOF_WHATSAPP_URL || '';
const registration = import.meta.env.VITE_PROOF_REGISTRATION_URL || '';
type Participant = {name:string; email:string; whatsapp:string; track:string; updates:boolean};
type Receipt = {id:string; timestamp:string; sent:boolean};
type Draft = {version:1; lane:Lane; deadline:number; answers:string[]};
const draftKey = 'impactx-sim-draft-v1';

function readDraft(): Draft | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(draftKey) || 'null') as Draft | null;
    if (value?.version === 1 && laneNames.includes(value.lane) && Number.isFinite(value.deadline) &&
      value.deadline > Date.now() && Array.isArray(value.answers) && value.answers.length === prompts.length &&
      value.answers.every(answer => typeof answer === 'string' && answer.length <= 700)) return value;
    sessionStorage.removeItem(draftKey);
  } catch { /* Storage is optional. */ }
  return null;
}
function clearDraft() {
  try { sessionStorage.removeItem(draftKey); } catch { /* Storage is optional. */ }
}

function clock(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2,'0')}:${String(seconds % 60).padStart(2,'0')}`;
}

export default function SimExperience() {
  const {lane, setLane} = useLane();
  const [sessionLane, setSessionLane] = useState<Lane>(lane);
  const brief = laneDetails[sessionLane];
  const [phase, setPhase] = useState<'entry'|'running'|'expired'|'receipt'>('entry');
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [deadline, setDeadline] = useState(0);
  const [remaining, setRemaining] = useState(duration);
  const [answers, setAnswers] = useState<string[]>(prompts.map(()=>''));
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [availableDraft, setAvailableDraft] = useState<Draft | null>(readDraft);
  const [resumeDraft, setResumeDraft] = useState(false);
  const [saveDraft, setSaveDraft] = useState(false);
  const [draftStored, setDraftStored] = useState(false);
  const entryForm = useRef<HTMLFormElement>(null);
  const submitting = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const complete = answers.filter(a=>a.trim()).length;

  useEffect(() => {
    if (phase !== 'running' || !saveDraft) return;
    try {
      sessionStorage.setItem(draftKey, JSON.stringify({version:1, lane:sessionLane, deadline, answers} satisfies Draft));
      setDraftStored(true);
    } catch { setDraftStored(false); }
  }, [phase, saveDraft, sessionLane, deadline, answers]);

  useEffect(() => {
    if (phase !== 'running') return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(left);
      if (!left && !submitting.current) { clearDraft(); setPhase('expired'); }
    };
    tick();
    const timer = window.setInterval(tick, 250);
    document.addEventListener('visibilitychange', tick);
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', tick); };
  }, [phase, deadline]);

  useEffect(() => {
    if (phase !== 'entry') {
      heading.current?.focus({preventScroll:true});
      window.scrollTo({top:0, behavior:'smooth'});
    }
  }, [phase]);

  function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (resumeDraft && availableDraft && availableDraft.deadline <= Date.now()) {
      clearDraft(); setAvailableDraft(null); setResumeDraft(false); setSaveDraft(false);
      setError('The draft deadline has passed. You can start a new session.'); return;
    }
    const validDraft = resumeDraft && availableDraft && availableDraft.deadline > Date.now() ? availableDraft : null;
    const selectedLane = validDraft?.lane || form.get('track') as Lane;
    setSessionLane(selectedLane); setLane(selectedLane);
    setParticipant({name:String(form.get('name')).trim(), email:String(form.get('email')).trim(),
      whatsapp:String(form.get('whatsapp')).trim(), track:String(form.get('track')), updates:form.get('updates') === 'on'});
    if (!validDraft) clearDraft();
    const end = validDraft?.deadline || Date.now() + duration * 1000;
    setAnswers(validDraft?.answers || prompts.map(()=>''));
    setDeadline(end); setRemaining(Math.ceil((end - Date.now()) / 1000));
    setAvailableDraft(null); setResumeDraft(false); setError(''); setPhase('running');
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || !participant) return;
    if (Date.now() >= deadline) { setPhase('expired'); return; }
    if (answers.some(a=>!a.trim())) { setError('Complete all six decisions before submitting.'); return; }
    const timestamp = new Date().toISOString();
    const id = `IX-SIM-${crypto.randomUUID().slice(0,8).toUpperCase()}`;
    const log = Object.fromEntries(prompts.map(([label], i)=>[label, answers[i].trim()]));
    submitting.current = true; setSending(true); setError('');
    try {
      if (endpoint) {
        const response = await fetch(endpoint, {method:'POST', headers:{'Content-Type':'application/json'},
          body:JSON.stringify({...participant, scenarioId:`lane-${sessionLane.toLowerCase()}-v1`, decisionLog:log, timestamp, receiptId:id})});
        if (!response.ok) throw new Error('Submission failed');
      }
      try { sessionStorage.setItem('impactx-sim-complete', JSON.stringify({id, timestamp, sent:Boolean(endpoint), lane:sessionLane})); } catch { /* The receipt remains available in this view. */ }
      clearDraft();
      setReceipt({id, timestamp, sent:Boolean(endpoint)});
      setPhase('receipt');
    } catch {
      setError('Your log could not be sent. Your answers are still here. Please retry while time remains.');
      if (Date.now() >= deadline) setPhase('expired');
    } finally { submitting.current = false; setSending(false); }
  }

  function reset() {
    clearDraft(); setAvailableDraft(null); setResumeDraft(false); setSaveDraft(false); setDraftStored(false);
    setPhase('entry'); setParticipant(null); setDeadline(0); setRemaining(duration);
    setAnswers(prompts.map(()=>'')); setReceipt(null); setError(''); setCopied(false);
  }
  async function copyReceipt() {
    if (!receipt) return;
    try { await navigator.clipboard.writeText(`${receipt.id}\n${receipt.timestamp}\n${receipt.sent ? 'Submitted' : 'Local practice receipt'}`); setCopied(true); }
    catch { setError('Copy is unavailable in this browser. You can select the receipt ID above.'); }
  }
  function downloadLog() {
    if (!receipt) return;
    const content = [
      'IMPACTX PROOF / DECISION LOG', receipt.sent ? 'Submitted for review' : 'Local practice copy',
      `Receipt: ${receipt.id}`, `Timestamp: ${receipt.timestamp}`,
      ...prompts.map(([label],i)=>`\n${i+1}. ${label}\n${answers[i]}`)
    ].join('\n');
    const url = URL.createObjectURL(new Blob([content], {type:'text/plain;charset=utf-8'}));
    const link = document.createElement('a'); link.href = url; link.download = `${receipt.id}.txt`; link.click();
    window.setTimeout(()=>URL.revokeObjectURL(url), 1000);
  }

  return <div className="sim-experience">
    {phase === 'entry' && <>
      <section className="sim-opening">
        <div><p className="pf-kicker">BLACK BOX / OPEN SIMULATION</p><h1>Make the call.<br/><span>Beat the clock.</span></h1>
          <p className="sim-lede">A 15-minute fictional B2B SaaS crisis. Read the brief, weigh the trade-offs and submit a six-line decision log.</p>
          <div className="sim-facts"><span>15 MINUTES</span><span>6 DECISIONS</span><span>HUMAN REVIEW</span></div>
        </div>
        <div className="sim-clock-art" aria-hidden="true"><div className="sim-clock-ring"/><span><i className="sim-status-dot"/> DECISION WINDOW</span><strong>15:00</strong><small>CASE 001 / READY</small></div>
      </section>
      {availableDraft && <aside className="sim-draft-banner">
        <div><p className="pf-kicker">LOCAL DRAFT</p><strong>{availableDraft.lane} decision log</strong>
          <p>Original deadline {new Date(availableDraft.deadline).toLocaleTimeString()}. Enter your details again to resume. Starting a new session replaces this draft.</p></div>
        <div className="pf-actions"><button type="button" className="pf-secondary" onClick={()=>{
          setResumeDraft(true); setSaveDraft(true); setLane(availableDraft.lane);
          entryForm.current?.scrollIntoView({behavior:'smooth',block:'start'});
        }}>Resume draft</button><button type="button" className="pf-secondary" onClick={()=>{
          clearDraft(); setAvailableDraft(null); setResumeDraft(false); setSaveDraft(false);
        }}>Discard draft</button></div>
      </aside>}
      <form className="sim-entry" ref={entryForm} onSubmit={start}>
        <div><p className="pf-kicker">01 / PARTICIPANT DETAILS</p><h2>Enter the simulation</h2><p>Complete your details to start the timer. Your answers are used for review when a submission endpoint is connected.</p></div>
        <div className="sim-entry-fields">
          <label>Full name<input name="name" required maxLength={100} autoComplete="name" /></label>
          <label>Email address<input name="email" type="email" required autoComplete="email" /></label>
          <label>WhatsApp number<input name="whatsapp" type="tel" required autoComplete="tel" placeholder="+91…" maxLength={25}/></label>
          <label>Skill track<select name="track" value={resumeDraft && availableDraft ? availableDraft.lane : lane} disabled={resumeDraft}
            onChange={e=>setLane(e.target.value as Lane)}>{laneNames.map(t=><option key={t}>{t}</option>)}</select></label>
          {resumeDraft && <input type="hidden" name="track" value={availableDraft?.lane || lane}/>}
          <label className="sim-check"><input type="checkbox" name="updates"/> Send me ImpactX updates and newsletters (optional)</label>
          <label className="sim-check"><input type="checkbox" checked={saveDraft} onChange={e=>setSaveDraft(e.target.checked)}/>
            Save my decision log in this tab until the timer ends (optional)</label>
          {resumeDraft && <p className="sim-notice">Resuming keeps the original deadline. Starting now will replace the previous draft.</p>}
          {!endpoint && <p className="sim-notice"><b>Sandbox Mode</b> · Practice details and answers stay in this browser.</p>}
          {error && <p role="alert">{error}</p>}
          <button className="pf-primary">Start 15:00 simulation </button>
        </div>
      </form>
    </>}
    {phase === 'running' && <>
      <div className="sim-session-head"><div><p className="pf-kicker">{sessionLane.toUpperCase()} / SESSION ACTIVE</p><h1 ref={heading} tabIndex={-1}>Decision room</h1></div>
        <div className={`sim-countdown ${remaining < 120 ? 'is-urgent' : ''}`}><span>TIME REMAINING</span><strong role="timer" aria-live="off">{clock(remaining)}</strong></div>
      </div>
      <div className="sim-workspace">
        <aside className="sim-brief"><p className="pf-kicker">FICTIONAL BRIEF / {sessionLane.toUpperCase()}</p><h2>{brief.caseTitle}</h2>
          <p>{brief.caseText}</p>
          <div className="sim-brief-facts">{brief.facts.map(([label,value])=><div key={label}><span>{label}</span><b>{value}</b></div>)}</div>
          <p className="sim-constraint">Constraint · {brief.constraint}</p>
        </aside>
        <form className="sim-log" onSubmit={submit}>
          <div className="sim-log-head"><p className="pf-kicker">02 / DECISION LOG</p><span>{complete} / 6 COMPLETE</span></div>
          <div className="sim-progress" aria-hidden="true"><i style={{width:`${complete / 6 * 100}%`}}/></div>
          <nav className="sim-log-navigation" aria-label="Jump to decision">
            {prompts.map(([label],i)=><button key={label} type="button" className={answers[i].trim() ? 'is-filled' : ''}
              aria-label={`${i+1}. ${label}${answers[i].trim() ? ', complete' : ''}`} onClick={()=>{
                const field = document.getElementById(`sim-answer-${i}`);
                field?.focus({preventScroll:true}); field?.scrollIntoView({block:'center',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
              }}>0{i+1}</button>)}
          </nav>
          {prompts.map(([label,hint],i)=><label className="sim-answer" key={label}><span><b>0{i+1}</b> {label}</span>
            <textarea id={`sim-answer-${i}`} required maxLength={700} rows={3} placeholder={hint} value={answers[i]} disabled={sending}
              onChange={e=>setAnswers(old=>old.map((a,n)=>n===i ? e.target.value : a))}/></label>)}
          <p className="sim-notice">Submitting locks this session. Your timestamp is captured at submission.
            {saveDraft && (draftStored ? ' Draft saved in this tab.' : ' Tab storage is unavailable.')}</p>
          <button className="pf-primary" disabled={sending || !remaining}>{sending ? 'Submitting…' : <>Lock and submit decision log </>}</button>
          {error && <p role="alert">{error}</p>}
        </form>
      </div>
    </>}
    {phase === 'expired' && <section className="sim-result"><p className="pf-kicker">SESSION ENDED / 00:00</p><h1 ref={heading} tabIndex={-1}>Time is up.</h1>
      <p>Your decision log was not submitted. Start a new practice session when you are ready.</p><button className="pf-primary" onClick={reset}>Start again </button></section>}
    {phase === 'receipt' && receipt && <section className="sim-result"><p className="pf-kicker">03 / SESSION COMPLETE</p><h1 ref={heading} tabIndex={-1}>Decision locked.</h1>
      <p>{receipt.sent ? 'Your decision log has been submitted for review.' : 'Your practice log is complete in this browser. It has not been sent for review.'}</p>
      <div className="sim-receipt"><span>RECEIPT ID</span><strong>{receipt.id}</strong><span>TIME (UTC)</span><time dateTime={receipt.timestamp}>{receipt.timestamp}</time></div>
      <div className="pf-actions"><button className="pf-secondary" onClick={()=>void copyReceipt()}>{copied ? 'Receipt copied' : 'Copy receipt'}</button>
        <button className="pf-secondary" onClick={downloadLog}>Download decision log</button>
        <a className="pf-primary" href={registration || '/black-box'}>Continue to 48-hour challenge </a>
        {hub && <a className="pf-secondary" href={hub}>Join WhatsApp hub </a>}</div>
      {!hub && <p className="sim-notice">The WhatsApp hub link will appear when configured.</p>}
      {error && <p role="status">{error}</p>}
      <button className="text-link" onClick={reset}>Try another practice session</button>
    </section>}
  </div>;
}
