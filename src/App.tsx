import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router';
import { proofRoutes } from './proof/routes';
import { LaneProvider, useLane } from './lanes/LaneContext';
import { LaneSwitcher } from './lanes/LaneSwitcher';
import { LaneCursor } from './lanes/LaneCursor';
import CinematicMotion from './cinema/CinematicMotion';
import ScrollDirector from './cinema/ScrollDirector';
import PointerLight, { RollLabel } from './cinema/PointerLight';
import CommandMenu from './cinema/CommandMenu';
import FilmNavigation from './cinema/FilmNavigation';
import ImpactMark from './rebirth/ImpactMark';
import { routeTitles, routeFaqs } from './proof/metadata';
import './experience/index.css';
import './experience/experience.css';
import './experience/design-system.css';
import './experience/refinements.css';
import './experience/home-composure.css';
import './lanes/lanes.css';
import './lanes/cursor-picker.css';
import './rebirth/rebirth.css';

const Home = lazy(() => import('./rebirth/RebirthHome'));
const Chapter = lazy(() => import('./experience/pages/ChapterOne'));
const Stories = lazy(() => import('./experience/pages/ImpactStories'));
const Scorecards = lazy(() => import('./experience/pages/Scorecards'));
const Proof = lazy(() => import('./proof/ProofPages').then(m => ({default:m.ProofPage})));
const OriginalStory = lazy(() => import('./components/OurStoryPage').then(m => ({default:m.OurStoryPage})));
const Testimonials = lazy(() => import('./components/TestimonialsPage').then(m => ({default:m.TestimonialsPage})));
const siteOrigin = (import.meta.env.VITE_SITE_ORIGIN || 'https://impactxglobal.com').replace(/\/$/, '');

function Brand() { return <Link className="brand" to="/" aria-label="ImpactX Global home"><span className="brand-symbol"><ImpactMark/></span><span className="brand-wordmark">IMPACTX<span>GLOBAL</span></span></Link>; }
function Header() {
  const [open,setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => {setOpen(false);}, [location.pathname]);
  return <header className="site-header"><div className="header-inner"><Brand/>
    <button className={`menu-toggle${open ? ' is-open' : ''}`} aria-label="Toggle navigation" aria-expanded={open} onClick={()=>setOpen(!open)}><span/><span/></button>
    <nav className={`main-nav${open ? ' is-open' : ''}`} aria-label="Main navigation">
      <NavLink to="/" end><RollLabel>Home</RollLabel></NavLink><NavLink to="/black-box"><RollLabel>Black Box</RollLabel></NavLink><NavLink to="/scorecards"><RollLabel>Scorecard</RollLabel></NavLink><NavLink to="/chapter-1"><RollLabel>Chapter 1</RollLabel></NavLink><CommandMenu/><LaneSwitcher/><Link className="nav-cta" to="/sim/15-min">Enter the sim </Link>
    </nav></div></header>;
}
function ProofRoute() { const path = useLocation().pathname.replace(/\/$/,''); return <Proof path={path}/>; }
const sceneNames: Record<string, string> = {
  '/black-box': 'Black Box Challenge', '/sim/15-min': 'Crisis Simulator',
  '/scorecards': 'Scorecards', '/chapter-1': 'Chapter 1 Archive', '/stories': 'Impact Stories',
  '/proof/6-line-decision-log': 'Decision Log', '/proof/black-box-rubric': 'Review Rubric',
  '/case-studies/checkout-crisis-teardown': 'Crisis Teardown', '/sponsors': 'Sponsors',
}
function RouteSlate() {
  const {pathname} = useLocation()
  if (pathname === '/') return null
  const name = sceneNames[pathname] || (pathname.startsWith('/stories/') ? 'Student Story' : 'ImpactX')
  return <div className="route-slate">
    <Link to="/">ImpactX Global</Link><span aria-hidden="true">/</span><strong>{name}</strong>
    <i aria-hidden="true"/><span className="route-slate-edition">CHAPTER 02</span>
  </div>
}
function Layout() {
  const {lane} = useLane();
  const location = useLocation();
  useEffect(() => {
    const path = location.pathname.replace(/\/$/, '') || '/';
    document.title = routeTitles[path] || 'ImpactX Global';
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = siteOrigin + path;
    document.querySelectorAll<HTMLMetaElement>('meta[property="og:url"], meta[property="twitter:url"]').forEach(el=>{el.content=siteOrigin+path});
    document.querySelectorAll('#impactx-route-schema, script[data-impactx-route-schema]').forEach(el => el.remove());
    const graph: object[] = [{'@type':'Organization',name:'ImpactX Global',url:'https://impactxglobal.com',logo:'https://impactxglobal.com/impactx-logo.jpg',sameAs:['https://www.instagram.com/impactxglobal','https://www.linkedin.com/company/135644013']}];
    if (routeFaqs[path]) graph.push({'@type':'FAQPage',mainEntity:routeFaqs[path].map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))});
    if (path === '/black-box') graph.push({'@type':'Event',name:'48-Hr Black Box Global Challenge',url:siteOrigin+'/black-box'});
    if (path === '/sim/15-min') graph.push({'@type':'Event',name:'Survive the Clock workshop',startDate:'2026-12-27',url:siteOrigin+'/sim/15-min'});
    const script = document.createElement('script');
    script.type = 'application/ld+json'; script.dataset.impactxRouteSchema = 'true';
    script.textContent = JSON.stringify({'@context':'https://schema.org','@graph':graph});
    document.head.append(script);
    return () => script.remove();
  }, [location.pathname]);
  return <div className="app-shell" data-lane={lane.toLowerCase()}><LaneCursor/><PointerLight/><FilmNavigation/>{!/^\/(chapter-1|stories|our-story|testimonials)(\/|$)/.test(location.pathname) && <div key={lane} className="lane-atmosphere" aria-hidden="true"/>}<a className="skip-link" href="#main-content">Skip to content</a><Header/>
    <ScrollDirector/><CinematicMotion/><main id="main-content" data-route={location.pathname}><RouteSlate/><Suspense fallback={<div className="route-loading"/>}><Routes>
      <Route path="/" element={<Home/>}/><Route path="/chapter-1" element={<Chapter/>}/><Route path="/stories" element={<Stories/>}/><Route path="/stories/:id" element={<Stories/>}/>
      {proofRoutes.filter(p=>p !== '/chapter-1').map(p=><Route key={p} path={p} element={<ProofRoute/>}/>)}
      <Route path="/blackbox" element={<Navigate to="/black-box" replace/>}/>
      <Route path="/scorecards" element={<Scorecards/>}/>
      <Route path="/scorecard/:id" element={<Navigate to="/scorecards" replace/>}/>
      <Route path="/our-story" element={<div className="legacy-archive"><OriginalStory onBack={()=>window.location.assign('/')}/></div>}/>
      <Route path="/testimonials" element={<div className="legacy-archive"><Testimonials onBack={()=>window.location.assign('/')}/></div>}/>
      <Route path="*" element={<section className="not-found page-frame"><h1>Page not found.</h1><Link className="button button-lime" to="/">Return home </Link></section>}/>
    </Routes></Suspense></main>
    <footer className="site-footer"><div className="footer-main"><Brand/><p>ImpactX Proof<br/><span>The infrastructure for proving human capability.</span></p><Link className="footer-top" to="/">Back to home</Link></div><div className="footer-bottom"><span>© {new Date().getFullYear()} ImpactX Global</span><span><Link to="/sponsors">Sponsors</Link> <a href="mailto:impactxglobal26@gmail.com">Contact</a> <a href="https://www.linkedin.com/company/135644013">LinkedIn</a> · <a href="https://www.instagram.com/impactxglobal">Instagram</a></span><span className="motion-credit">Motion adapted from <a href="https://skiper-ui.com/">Skiper UI</a> and <a href="https://ui.aceternity.com/">Aceternity UI</a></span></div></footer>
  </div>;
}
export default function App() { return <BrowserRouter><LaneProvider><Layout/></LaneProvider></BrowserRouter>; }
