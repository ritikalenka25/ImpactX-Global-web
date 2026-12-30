// Fictional, fixed sample. This does not issue or verify credentials.
export const sampleEvidence = [
  ['Speed vs. Panic', 'Prioritized a rollback after checking the incident signals.'],
  ['Trade-off Clarity', 'Explained the cost of delaying the planned release.'],
  ['Customer Trust Protection', 'Proposed a clear update for affected customers.'],
  ['Owner Accountability', 'Named the incident lead and a 24-hour follow-up metric.'],
] as const

export async function downloadSampleMemo() {
  const canvas = document.createElement('canvas')
  canvas.width = 1200; canvas.height = 1500
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  const ink = '#0b0d10', paper = '#f3f0e9', gold = '#d9ad70', lime = '#c6ff00', muted = '#b9bdc4'
  const line = (y:number) => { ctx.fillStyle='#363b43'; ctx.fillRect(76,y,1048,2) }
  const text = (value:string,x:number,y:number,font:string,color:string) => {
    ctx.font=font; ctx.fillStyle=color; ctx.fillText(value,x,y)
  }
  const wrap = (value:string,x:number,y:number,max:number) => {
    ctx.font='400 32px Arial, sans-serif'; ctx.fillStyle=muted
    let row = '', baseline = y
    for (const word of value.split(' ')) {
      const next = row ? row+' '+word : word
      if (row && ctx.measureText(next).width > max) { ctx.fillText(row,x,baseline); baseline+=43; row=word }
      else row=next
    }
    ctx.fillText(row,x,baseline)
  }
  ctx.fillStyle=ink; ctx.fillRect(0,0,1200,1500)
  ctx.strokeStyle=gold; ctx.lineWidth=3; ctx.strokeRect(36,36,1128,1428)
  text('IMPACTX PROOF',76,105,'700 25px monospace',paper)
  text('FICTIONAL SAMPLE',862,105,'700 23px monospace',gold)
  line(140)
  text('DECISION EVIDENCE MEMO',76,208,'700 24px monospace',gold)
  text('Candidate A',76,317,'700 84px Arial, sans-serif',paper)
  text('PRODUCT TRACK / EXAMPLE FORMAT',76,372,'700 24px monospace',lime)
  sampleEvidence.forEach(([label,description],i)=>{
    const y=420+i*225
    line(y); text(`0${i+1}  /  ${label.toUpperCase()}`,76,y+53,'700 27px monospace',paper)
    wrap(description,76,y+106,1000)
  })
  line(1340)
  text('HUMAN REVIEW FORMAT / FICTIONAL EXAMPLE',76,1396,'700 23px monospace',gold)
  text('No real candidate or verified result is represented.',76,1436,'400 22px Arial, sans-serif',muted)
  const blob = await new Promise<Blob>((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(new Error('PNG export failed')),'image/png'))
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a'); link.href=url; link.download='impactx-fictional-sample-memo.png'; link.click()
  window.setTimeout(()=>URL.revokeObjectURL(url),1000)
}
