import { useLane } from './LaneContext'
import { laneDetails } from './laneData'

export function LaneInsight({kind}: {kind: 'brief' | 'rubric' | 'example'}) {
  const {lane} = useLane()
  const detail = laneDetails[lane]
  if (kind === 'example') return <section className="lane-insight">
    <p className="pf-kicker">{lane.toUpperCase()} / ILLUSTRATIVE EXAMPLE</p>
    <h2>A {lane} decision log</h2>
    <ol>{detail.example.map((line, index)=><li key={line}><b>0{index+1}</b><span>{line}</span></li>)}</ol>
    <p className="lane-insight-note">Fictional practice example. Human reviewers use the same published criteria for every lane.</p>
  </section>
  return <section className="lane-insight">
    <p className="pf-kicker">{lane.toUpperCase()} / {kind === 'brief' ? 'LANE BRIEF' : 'REVIEW EXAMPLE'}</p>
    <h2>{kind === 'brief' ? 'Your challenge focus' : 'What strong evidence looks like'}</h2>
    <p>{kind === 'brief' ? detail.briefing : detail.rubricExample}</p>
    {kind === 'rubric' && <p className="lane-insight-note">Illustrative guidance. The published scoring pillars remain the same across lanes.</p>}
  </section>
}
