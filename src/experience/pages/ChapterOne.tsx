import { Link } from 'react-router'

export default function ChapterOne() {
  return (
    <div className="archive-page page-enter">
      <section className="archive-hero page-frame">
        <p className="eyebrow archive-eyebrow"><span className="archive-seal">IX</span> IMPACTX GLOBAL <span className="eyebrow-slash">/</span> THE ARCHIVE</p>
        <div className="archive-title-row">
          <div>
            <p className="archive-overline">2026 — THE FOUNDATION</p>
            <h1>Chapter 1:<br /><em>Where It All Began</em></h1>
          </div>
          <div className="archive-edition"><span>ARCHIVE</span><strong>001</strong><span>IMPACTX / 2026</span></div>
        </div>
        <div className="archive-hero-foot">
          <p>Before BlackBox, there was a first chapter: early experiments, people who showed up, and lessons that shaped what ImpactX builds next. This archive will tell that story through confirmed milestones and first-hand accounts.</p>
          <span className="archive-stamp">FOUNDATION<br />EDITION</span>
        </div>
        <div className="archive-timeline" aria-label="Chapter 1 timeline placeholder">
          <span>THE BEGINNING</span><i /><i /><i /><i /><span>BATCHES 01—03</span>
        </div>
      </section>

      <section className="archive-stats page-frame">
        <div className="archive-section-label"><span>01</span><span>THE FIRST THREE BATCHES</span></div>
        <div className="archive-stats-content">
          <div><p className="eyebrow eyebrow-muted">FOUNDATION IN MOTION</p><h2>Every first<br />step <em>counts.</em></h2></div>
          <div className="placeholder-card stats-placeholder">
            <span className="placeholder-chip">CONTENT PLACEHOLDER</span>
            <span className="placeholder-name">[BATCH 1–3 STATS]</span>
            <p>Batch milestones and impact numbers will be added when the final figures are ready.</p>
            <div className="placeholder-lines"><i /><i /><i /></div>
          </div>
        </div>
      </section>

      <section className="archive-team page-frame">
        <div className="archive-section-label"><span>02</span><span>THE PEOPLE BEHIND THE FIRST CHAPTER</span></div>
        <div className="team-panel">
          <div className="team-panel-copy"><p className="eyebrow">THE FOUNDING TEAM</p><h2>Built by people<br />who <em>showed up.</em></h2><p>This space will recognize the team members who helped shape ImpactX’s 2026 foundation.</p></div>
          <div className="placeholder-card team-placeholder">
            <span className="placeholder-chip">CREDITS PLACEHOLDER</span>
            <span className="placeholder-name">[TEAM WALL]</span>
            <p>Names and credits for the founding team and outgoing members will appear here.</p>
            <div className="team-ghost-grid" aria-hidden="true"><span>IX</span><span>IX</span><span>IX</span><span>IX</span></div>
          </div>
        </div>
      </section>

      <section className="founder-note page-frame">
        <div className="archive-section-label"><span>03</span><span>A NOTE FROM THE FOUNDER</span></div>
        <div className="founder-note-card">
          <span className="quote-mark" aria-hidden="true">“</span>
          <div>
            <p className="eyebrow eyebrow-muted">LOOKING BACK — AND AHEAD</p>
            <p className="founder-placeholder">[FOUNDER NOTE]</p>
            <p className="placeholder-explainer">A founder’s message about the 2026 foundation and the pivot into Chapter 2 will be added here.</p>
            <div className="founder-signature"><span>IMPACTX GLOBAL</span><i /> <span>2026 – 2027</span></div>
          </div>
        </div>
      </section>

      <section className="archive-next page-frame">
        <div><p className="eyebrow"><span className="eyebrow-dot" /> THE STORY CONTINUES</p><h2>From the<br />foundation to the <span>BlackBox.</span></h2></div>
        <p>Chapter 1 built the starting point. Chapter 2 puts student builders inside the decisions.</p>
        <Link className="button button-lime" to="/">Step into Chapter 2 </Link>
      </section>
    </div>
  )
}
