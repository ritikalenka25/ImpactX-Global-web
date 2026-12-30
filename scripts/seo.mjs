import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const origin = new URL(process.env.VITE_SITE_ORIGIN || 'https://impactxglobal.com').origin;
const routes = {
  '/': ['ImpactX Proof — Build Under Pressure', 'A proof-of-work builder community. Try a 15-minute crisis simulation and explore the 48-hour Black Box Challenge.'],
  '/sim/15-min': ['15-Min Crisis Sim', 'Practice a timed fictional B2B SaaS crisis and record a six-line decision log.'],
  '/proof/6-line-decision-log': ['6-Line Decision Log', 'A 6-Line Decision Log records a candidate’s response to a timed crisis. It captures the problem, trade-offs, customer impact, sacrifice, success metric and accountable next step.'],
  '/proof/black-box-rubric': ['Black Box Rubric', 'The human review rubric covers Speed vs. Panic, Trade-off Clarity, Customer Trust Protection and Owner Accountability.'],
  '/black-box': ['Black Box Global Challenge', 'Register for the 48-hour challenge and prepare proof of work for human review.'],
  '/case-studies/checkout-crisis-teardown': ['Checkout Crisis Teardown', 'An anonymized case study format for reviewed checkout crisis decisions.'],
  '/sponsors': ['Sponsor a Crisis Track', 'Explore sponsored crisis tracks, anonymized UX and Ops teardowns, and builder shortlists.'],
  '/chapter-1': ['Chapter 1', 'Explore the ImpactX Global foundation story.']
  ,'/scorecards': ['Ranked Scorecards', 'Explore how ImpactX human reviewers assess decision logs and issue ranked scorecards.']
  ,'/stories': ['Impact Stories', 'Read student reflections from the ImpactX community archive.']
};
const faqs = {
  '/proof/6-line-decision-log': [['How long does the log take?','The free simulation provides a 15-minute decision window.'],['Does it replace an interview?','The log provides structured evidence for a human hiring conversation.']],
  '/proof/black-box-rubric': [['Who scores the log?','Human reviewers assess the evidence against the published rubric.'],['Is a score generated instantly?','No. Ranked scorecards are reviewed and issued manually.']],
  '/black-box': [['Who reviews the challenge?','Human reviewers assess submitted work.'],['When are scorecards issued?','Top submissions receive scorecards after the review process.']]
};
const template = await readFile('dist/index.html','utf8');
for (const [route,[title,description]] of Object.entries(routes)) {
  const graph = [
    {'@type':'Organization',name:'ImpactX Global',url:'https://impactxglobal.com',logo:origin+'/impactx-logo.jpg',sameAs:['https://www.instagram.com/impactxglobal','https://www.linkedin.com/company/135644013']},
    ...(route === '/black-box' ? [{'@type':'Event',name:'48-Hr Black Box Global Challenge',description, url:origin+route,eventAttendanceMode:'https://schema.org/OnlineEvent'}] : []),
    ...(route === '/sim/15-min' ? [{'@type':'Event',name:'Survive the Clock workshop',description:'ImpactX Proof workshop',url:origin+route,startDate:'2026-12-27'}] : []),
    ...(faqs[route] ? [{'@type':'FAQPage',mainEntity:faqs[route].map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}] : [])
  ];
  const esc = s => s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
  const html = template.replace(/<title>.*?<\/title>/s,`<title>${esc(title)} — ImpactX Global</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(description)}" />`)
    .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${origin+route}" />`)
    .replace(/(<meta (?:property="(?:og|twitter):url"|name="twitter:url") content=")[^"]*("[^>]*>)/g, `$1${origin+route}$2`)
    .replace(/(<meta (?:property="(?:og|twitter):(?:title|description)"|name="twitter:(?:title|description)") content=")[^"]*("[^>]*>)/g, (match,start,end) => start + esc(match.includes(':title') ? title : description) + end)
    .replace('</head>', `<script id="impactx-route-schema" type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph})}</script></head>`)
    .replace('<div id="root"></div>', `<div id="root"><main><h1>${esc(title)}</h1><p>${esc(description)}</p>${(faqs[route]||[]).map(([q,a])=>`<section><h2>${esc(q)}</h2><p>${esc(a)}</p></section>`).join('')}<nav aria-label="ImpactX pages">${Object.entries(routes).filter(([r])=>r!==route).map(([r,[name]])=>`<a href="${r}">${esc(name)}</a>`).join(' ')}</nav></main></div>`);
  const dir = path.join('dist',route.slice(1));
  await mkdir(dir,{recursive:true});
  await writeFile(path.join(dir,'index.html'),html);
}
await writeFile('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+Object.keys(routes).map(r=>`  <url><loc>${origin+r}</loc></url>`).join('\n')+'\n</urlset>\n');
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
