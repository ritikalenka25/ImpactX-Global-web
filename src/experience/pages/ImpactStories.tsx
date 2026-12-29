import { Link, useParams } from 'react-router';
import { TESTIMONIAL_BATCHES } from '../../data/testimonialsData';

const featuredIds = ['b01-swetlina-panda', 'b01-rajashree-sahoo', 'b01-subhasmita-jena'];
const stories = TESTIMONIAL_BATCHES.flatMap(batch => batch.testimonials.map(t => ({...t, batch:batch.name})))
  .filter(t => featuredIds.includes(t.id));

export default function ImpactStories() {
  const {id} = useParams();
  const story = stories.find(s => s.id === id);
  if (id) return <div className="stories-page page-enter"><section className="story-detail page-frame">
    <Link className="text-link" to="/stories">All stories</Link>
    {story ? <><p className="eyebrow">{story.batch} / STUDENT VOICE</p><h1>{story.name}</h1>
      <div className="story-prose">{story.review.split(/\r?\n\r?\n/).map((p,i)=><p key={i}>{p}</p>)}</div></> : <h1>Story unavailable.</h1>}
  </section></div>;
  return <div className="stories-page page-enter">
    <section className="stories-hero page-frame"><div className="stories-orbit" aria-hidden="true"><i/><i/><i/><span>X</span></div>
      <p className="eyebrow"><span className="eyebrow-dot"/> IMPACTX GLOBAL / STUDENT VOICES</p>
      <p className="stories-overline">THE WORK. THE PEOPLE. THE NEXT STEP.</p>
      <h1>Impact,<br/><span>in their words.</span></h1>
      <p className="stories-intro">Read the experiences shared by ImpactX students from the original community archive.</p>
      <div className="stories-hero-footer"><span>IMPACTX ARCHIVE</span><span>STUDENT VOICES</span></div>
    </section>
    <section className="stories-collection page-frame"><div className="stories-section-head"><div><p className="eyebrow">FROM THE ARCHIVE</p><h2>Student <em>voices.</em></h2></div><p>First-hand reflections from the Genesis batch.</p></div>
      <div className="stories-grid">{stories.map((s,i)=><Link className="story-card" key={s.id} to={`/stories/${s.id}`}>
        <div className="story-card-visual"><span className="story-card-index">0{i+1} / ARCHIVE</span><span className="story-card-glyph" aria-hidden="true">“</span><span className="story-card-type">STUDENT VOICE</span></div>
        <div className="story-card-copy"><p className="story-card-credit">{s.batch}</p><h3>{s.name}</h3><p>{s.review.split(/(?<=[.!?])\s/)[0]}</p><span className="story-read">Read reflection </span></div>
      </Link>)}</div>
    </section>
  </div>;
}
