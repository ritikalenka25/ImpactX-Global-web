import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdtemp, readFile, writeFile, rm, mkdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'

// Run against a running local Vite server. Set CHROME_PATH and TEST_URL as needed.
const chrome = [process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && existsSync(p))
if (!chrome) throw new Error('Set CHROME_PATH to a Chrome or Chromium executable.')
const base = process.env.TEST_URL || 'http://localhost:5180'
const profile = await mkdtemp(join(tmpdir(), 'impactx-browser-'))
const browser = spawn(chrome, ['--headless=new', '--disable-gpu', '--no-first-run',
  '--no-default-browser-check', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'],
  { stdio: 'ignore', windowsHide: true })
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
async function until(fn, label, timeout = 12000) {
  const start = Date.now()
  while (Date.now() - start < timeout) {
    try { const result = await fn(); if (result) return result } catch { /* wait for startup */ }
    await sleep(100)
  }
  throw new Error(`Timed out: ${label}`)
}
let socket
try {
  const port = await until(async () => (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0], 'browser startup')
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
  socket = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl)
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject })
  let id = 0
  const pending = new Map(), errors = []
  socket.onmessage = event => {
    const message = JSON.parse(event.data)
    if (message.id && pending.has(message.id)) {
      const {resolve, reject} = pending.get(message.id); pending.delete(message.id)
      if (message.error) reject(new Error(message.error.message)); else resolve(message.result)
    }
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text)
  }
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const key = ++id; pending.set(key, {resolve, reject}); socket.send(JSON.stringify({id:key, method, params}))
  })
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', {expression, returnByValue:true, awaitPromise:true})
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text)
    return result.result.value
  }
  await send('Runtime.enable'); await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', {width:1440,height:900,deviceScaleFactor:1,mobile:false})
  const navigationResult = await send('Page.navigate', {url:base})
  try { await until(() => evaluate("!!document.querySelector('.native-reel')"), 'home carousel') }
  catch (error) { console.error('Page diagnostic', navigationResult, await evaluate("({url:location.href, state:document.readyState, html:document.documentElement.outerHTML.slice(0,1800)})"), errors); throw error }
  await evaluate("document.querySelector('.engine-modes button:nth-of-type(2)').click()")
  await until(()=>evaluate("document.querySelector('.engine-stage')?.dataset.mode === 'wireframe'"),'model view')
  await evaluate("document.querySelector('.engine-modes button:first-of-type').click()")
  await evaluate("document.querySelector('.command-trigger').click()")
  await until(()=>evaluate("!!document.querySelector('.command-dialog[open]')"),'page search')
  await evaluate(`(() => {const el=document.querySelector('.command-search input');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'rubric');
    el.dispatchEvent(new Event('input',{bubbles:true}));})()`)
  await until(()=>evaluate("document.querySelectorAll('.command-option').length === 1"),'filtered page search')
  await evaluate("document.querySelector('.command-option').click()")
  await until(()=>evaluate("location.pathname === '/proof/black-box-rubric'"),'search navigation')
  await send('Page.navigate',{url:base})
  await until(()=>evaluate("!!document.querySelector('.native-reel')"),'return to home')
  console.log('PASS model views and searchable navigation')
  if (process.env.CAPTURE_PREFIX) {
    await sleep(1200)
    const shot = await send('Page.captureScreenshot', {format:'png'})
    await writeFile(`${process.env.CAPTURE_PREFIX}-home.png`, Buffer.from(shot.data,'base64'))
  }
  await evaluate("document.querySelector('.film-launch').click()")
  await until(()=>evaluate("!!document.querySelector('.director-dialog[open]')"),'opening film')
  await evaluate("document.querySelector('.director-timeline button:nth-child(3)').click()")
  await until(()=>evaluate("!!document.querySelector('.director-shot-2')"),'film scene navigation')
  await sleep(750)
  if (process.env.CAPTURE_PREFIX) {
    const shot=await send('Page.captureScreenshot',{format:'png'})
    await writeFile(`${process.env.CAPTURE_PREFIX}-film.png`,Buffer.from(shot.data,'base64'))
  }
  await evaluate("document.querySelector('.director-dialog [aria-label=\"Close intro\"]').click()")
  await until(()=>evaluate("!document.querySelector('.director-dialog')?.open"),'close film')
  console.log('PASS opening film, scene navigation and close')
  const locate = async selector => {
    await evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center',behavior:'instant'})`)
    await sleep(350)
    return evaluate(`(() => {const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`)
  }
  const mouse = (type, p, extra={}) => send('Input.dispatchMouseEvent', {type,x:p.x,y:p.y,...extra})
  const card = '.native-slide[data-index="0"] a'
  let p = await locate(card)
  await mouse('mouseMoved',p)
  await until(()=>evaluate("document.querySelector('.lane-cursor')?.dataset.mode === 'open' && document.body.classList.contains('has-lane-cursor')"),'link reticle')
  console.log('PASS custom link reticle')
  await mouse('mousePressed',p,{button:'left',clickCount:1})
  await mouse('mouseReleased',p,{button:'left',clickCount:1})
  await until(() => evaluate("location.pathname === '/black-box'"), 'click opens Black Box')
  console.log('PASS card click opens destination')
  await send('Page.navigate', {url:base})
  await until(() => evaluate("!!document.querySelector('.native-reel')"), 'return home')
  p = await locate(card)
  await mouse('mousePressed',p,{button:'left',clickCount:1})
  for (let i=1;i<=12;i++) await mouse('mouseMoved',{x:p.x-i*24,y:p.y},{button:'left',buttons:1})
  assert.equal(await evaluate("document.querySelector('.lane-cursor')?.dataset.mode"),'drag')
  await mouse('mouseReleased',{x:p.x-288,y:p.y},{button:'left',clickCount:1})
  await sleep(800)
  assert.equal(await evaluate('location.pathname'), '/')
  assert.ok(await evaluate("document.querySelector('.native-reel').scrollLeft > 100"))
  console.log('PASS mouse drag scrolls without opening a card')
  const next = await locate('.reel-controls button[aria-label="Next destination"]')
  await mouse('mousePressed',next,{button:'left',clickCount:1})
  await mouse('mouseReleased',next,{button:'left',clickCount:1})
  await sleep(750)
  console.log('PASS next control', await evaluate("document.querySelector('.native-slide.is-current')?.dataset.index"))
  await evaluate("document.querySelector('.native-slide.is-current a').focus({preventScroll:true})")
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight'})
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowRight',code:'ArrowRight'})
  await sleep(850)
  assert.equal(await evaluate("document.querySelector('.native-slide.is-current')?.dataset.index"),'3')
  console.log('PASS keyboard navigation centers the next card')
  await send('Page.navigate',{url:base+'/scorecards'})
  await until(()=>evaluate("!!document.querySelector('.credential-export button')"),'scorecard sample')
  const downloads = join(profile,'downloads'); await mkdir(downloads,{recursive:true})
  await send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:downloads})
  await evaluate("document.querySelector('.credential-export button').click()")
  const png = await until(async()=>{
    const bytes=await readFile(join(downloads,'impactx-fictional-sample-memo.png'))
    return bytes.length>1000 ? bytes : null
  },'sample PNG download')
  assert.equal(png.subarray(1,4).toString(),'PNG')
  console.log('PASS fictional sample PNG export')
  await send('Page.navigate',{url:base+'/sim/15-min'})
  await until(()=>evaluate("!!document.querySelector('.sim-entry')"),'simulation entry')
  if (await evaluate("!!document.querySelector('.sim-notice') && document.body.innerText.includes('Sandbox Mode')")) {
    const fill = async (selector, value) => evaluate(`(() => {
      const el=document.querySelector(${JSON.stringify(selector)});
      const proto=el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto,'value').set.call(el,${JSON.stringify(value)});
      el.dispatchEvent(new Event('input',{bubbles:true}));
    })()`)
    await fill('[name=name]','Preview Tester'); await fill('[name=email]','preview@example.com'); await fill('[name=whatsapp]','+910000000000')
    await evaluate("document.querySelector('.sim-entry-fields input[type=checkbox]:not([name])').click();document.querySelector('.sim-entry').requestSubmit()")
    await until(()=>evaluate("!!document.querySelector('.sim-log')"),'start simulation')
    await fill('#sim-answer-0','The checkout queue is blocked.')
    await until(()=>evaluate("!!sessionStorage.getItem('impactx-sim-draft-v1')"),'local draft saved')
    const draft = await evaluate("JSON.parse(sessionStorage.getItem('impactx-sim-draft-v1'))")
    assert.equal(draft.answers[0],'The checkout queue is blocked.')
    assert.ok(!JSON.stringify(draft).includes('preview@example.com'))
    await send('Page.navigate',{url:base+'/sim/15-min'})
    await until(()=>evaluate("!!document.querySelector('.sim-draft-banner')"),'draft recovery')
    await evaluate("document.querySelector('.sim-draft-banner button').click()")
    await fill('[name=name]','Preview Tester'); await fill('[name=email]','preview@example.com'); await fill('[name=whatsapp]','+910000000000')
    await evaluate("document.querySelector('.sim-entry').requestSubmit()")
    await until(()=>evaluate("document.querySelector('#sim-answer-0')?.value === 'The checkout queue is blocked.'"),'restored answer')
    assert.equal((await evaluate("JSON.parse(sessionStorage.getItem('impactx-sim-draft-v1'))")).deadline,draft.deadline)
    for(let i=1;i<6;i++) await fill(`#sim-answer-${i}`,'A documented decision and owner.')
    await evaluate("document.querySelector('.sim-log').requestSubmit()")
    await until(()=>evaluate("!!document.querySelector('.sim-receipt')"),'local receipt')
    assert.equal(await evaluate("sessionStorage.getItem('impactx-sim-draft-v1')"),null)
    console.log('PASS sandbox simulation, draft recovery, deadline and receipt')
  } else console.log('SKIP simulation submission because a live endpoint is configured')
  await send('Page.navigate',{url:base+'/black-box'})
  await until(()=>evaluate("!!document.querySelector('.faq-item button')"),'challenge FAQ')
  await evaluate("document.querySelector('.faq-item button').click()")
  assert.equal(await evaluate("document.querySelector('.faq-item button').getAttribute('aria-expanded')"),'true')
  console.log('PASS challenge FAQ opens')
  if (process.env.CAPTURE_PREFIX) {
    for (const [path, name] of [['/black-box','black-box'],['/sim/15-min','sim'],['/chapter-1','archive']]) {
      await send('Page.navigate',{url:base+path})
      await until(()=>evaluate(`location.pathname === ${JSON.stringify(path)} && !!document.querySelector('main h1')`),name)
      await sleep(700)
      const shot = await send('Page.captureScreenshot',{format:'png'})
      await writeFile(`${process.env.CAPTURE_PREFIX}-${name}.png`,Buffer.from(shot.data,'base64'))
    }
  }
  await send('Emulation.setDeviceMetricsOverride', {width:390,height:844,deviceScaleFactor:1,mobile:true})
  await send('Emulation.setTouchEmulationEnabled', {enabled:true,maxTouchPoints:1})
  await send('Page.navigate', {url:base})
  await until(() => evaluate("!!document.querySelector('.native-reel')"), 'mobile carousel')
  p = await locate(card)
  const startX = Math.min(340, p.x+110), endX = Math.max(35,p.x-140)
  const touch = (type, points) => send('Input.dispatchTouchEvent',{type,touchPoints:points})
  await touch('touchStart',[{x:startX,y:p.y}])
  for(let i=1;i<=12;i++) {await touch('touchMove',[{x:startX+(endX-startX)*i/12,y:p.y}]);await sleep(20)}
  await touch('touchEnd',[]); await sleep(900)
  assert.ok(await evaluate("document.querySelector('.native-reel').scrollLeft > 70"))
  assert.equal(await evaluate('location.pathname'), '/')
  console.log('PASS mobile swipe scrolls without navigation')
  const widths = await evaluate("({viewport:innerWidth,document:document.documentElement.scrollWidth})")
  assert.ok(widths.document <= widths.viewport + 1, `Horizontal page overflow: ${JSON.stringify(widths)}`)
  console.log('PASS mobile page has no horizontal overflow')
  if (process.env.CHECK_LAYOUTS === '1') {
    const paths=['/','/black-box','/sim/15-min','/scorecards','/chapter-1','/stories',
      '/proof/6-line-decision-log','/proof/black-box-rubric','/case-studies/checkout-crisis-teardown','/sponsors']
    for (const width of [320,768,1024,1440]) {
      await send('Emulation.setDeviceMetricsOverride',{width,height:850,deviceScaleFactor:1,mobile:false})
      for (const path of paths) {
        await send('Page.navigate',{url:base+path})
        await until(()=>evaluate(`location.pathname === ${JSON.stringify(path)} && !!document.querySelector('main h1')`),path)
        const size=await evaluate("({viewport:innerWidth,document:document.documentElement.scrollWidth})")
        assert.ok(size.document <= size.viewport + 1,`${path} at ${width}: ${JSON.stringify(size)}`)
      }
      console.log(`PASS all route widths at ${width}px`)
    }
  }
  if (process.env.SCREENSHOT_PATH) {
    const shot = await send('Page.captureScreenshot', {format:'png'})
    await writeFile(process.env.SCREENSHOT_PATH, Buffer.from(shot.data,'base64'))
  }
  assert.deepEqual(errors, [])
  console.log('PASS no uncaught browser exceptions')
} finally {
  socket?.close(); browser.kill()
  await sleep(500)
  await rm(profile, {recursive:true,force:true}).catch(() => {})
}
