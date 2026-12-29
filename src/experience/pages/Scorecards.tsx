import { Link } from 'react-router';
import { useLane } from '../../lanes/LaneContext';
import { laneDetails } from '../../lanes/laneData';

export default function Scorecards() {
  const {lane} = useLane();
  return <div className="credential-page page-enter">
    <section className="credential-hero page-frame">
      <div className="credential-copy"><p className="eyebrow"><span className="eyebrow-dot"/> IMPACTX PROOF / CREDENTIALS</p>
        <h1>Evidence<br/><span>with context.</span></h1>
        <p>Ranked scorecards bring a candidate’s decision log and human review together in a concise record of their work.</p>
        <div className="hero-actions"><Link className="button button-lime" to="/proof/black-box-rubric">Read the review rubric </Link><Link className="text-link" to="/black-box">Explore the challenge </Link></div>
      </div>
      <div className="credential-visual"
        onPointerMove={event => {
          if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          const x = (event.clientX - bounds.left) / bounds.width - .5;
          const y = (event.clientY - bounds.top) / bounds.height - .5;
          event.currentTarget.style.setProperty('--tilt-x', `${-y * 8}deg`);
          event.currentTarget.style.setProperty('--tilt-y', `${x * 8}deg`);
          event.currentTarget.classList.add('is-tilting');
        }}
        onPointerLeave={event => {
          event.currentTarget.classList.remove('is-tilting');
          event.currentTarget.style.removeProperty('--tilt-x');
          event.currentTarget.style.removeProperty('--tilt-y');
        }}>
        <div className="credential-card">
          <div className="credential-card-top"><span>IMPACTX PROOF</span><b>EXAMPLE</b></div>
          <p className="credential-label">DECISION EVIDENCE MEMO</p><h2>Candidate A</h2>
          <p className="credential-meta">FICTIONAL SAMPLE / {lane.toUpperCase()}</p>
          {['Speed vs. Panic','Trade-off Clarity','Customer Trust Protection','Owner Accountability'].map((item,i)=><div className="credential-line" key={item}><span>{item}</span><b>0{i+1}</b></div>)}
          <p className="credential-foot">HUMAN REVIEW / SAMPLE FORMAT</p>
          <p className="credential-context">{laneDetails[lane].rubricExample}</p>
        </div>
      </div>
    </section>
    <section className="intro-section page-frame"><div className="section-index">01 <span>—</span> REVIEW</div>
      <div className="intro-content"><p className="eyebrow eyebrow-muted">RANKED SCORECARDS</p><h2>Reviewed by<br/><span>people.</span></h2>
        <div className="intro-copy"><p>Reviewers assess submitted work against the published rubric. The {lane} view provides track context for this fictional sample. Top submissions may receive a one-page scorecard after review.</p><Link className="text-link" to="/proof/6-line-decision-log">See the decision log </Link></div></div>
    </section>
  </div>;
}
