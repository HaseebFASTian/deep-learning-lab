import { $, bars, matrix } from './charts.js'

function modelScore(n) {
  if (n < 0.005) return '&lt;0.01%'
  if (n > 99.995) return '&gt;99.99%'
  return n.toFixed(2)+'%'
}

export function inference(weights, pixels) {
  const hidden = new Float32Array(512)
  const logits = new Float32Array(10)
  const bias1 = 784*512, w2 = bias1 + 512, bias2 = w2 + 5120
  for (let i = 0; i < 512; i++) {
    let sum = weights[bias1+i]
    for(let p = 0; p < 784; p++) sum += weights[i*784+p]*pixels[p]
    hidden[i] = Math.max(0, sum)
  }
  for(let i = 0; i < 10; i++) {
    let sum = weights[bias2+i]
    for(let p = 0; p < 512; p++) sum += weights[w2+i*512+p]*hidden[p]
    logits[i] = sum
  }
  const top = Math.max(...logits)
  const exp = Array.from(logits,v => Math.exp(v-top))
  const denom = exp.reduce((s,v)=>s+v)
  return exp.map((v,i)=>[i,100*v/denom]).sort((a,b)=>b[1]-a[1])
}

function normalize(canvas) {
  const ctx=canvas.getContext('2d')
  const buf=ctx.getImageData(0,0,canvas.width,canvas.height).data
  let x0=canvas.width,y0=canvas.height,x1=0,y1=0
  for(let i=3;i<buf.length;i+=4) {
    if(!buf[i]) continue
    const id=(i-3)/4, x=id%canvas.width, y=Math.floor(id/canvas.width)
    x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)
  }
  if(x1<x0) return null
  const small=document.createElement('canvas')
  small.width=small.height=28
  const dc=small.getContext('2d'), w=x1-x0+1,h=y1-y0+1, scale=20/Math.max(w,h)
  dc.imageSmoothingQuality='high'
  dc.drawImage(canvas,x0,y0,w,h,14-w*scale/2,14-h*scale/2,w*scale,h*scale)
  const pix=dc.getImageData(0,0,28,28).data
  const gray=Float32Array.from({length:784},(_,i)=>pix[i*4+3]/255)
  return centerMass(gray)
}

// MNIST positions the center of mass of the ink near the center of the frame.
// A 7 has a heavy top stroke, so a centered bounding box alone shifts it up.
export function centerMass(gray) {
  let mass=0,x=0,y=0
  for(let i=0;i<784;i++){
    mass+=gray[i]
    x+=gray[i]*(i%28)
    y+=gray[i]*Math.floor(i/28)
  }
  if(!mass)return null
  const dx=Math.max(-4,Math.min(4,Math.round(13.5-x/mass)))
  const dy=Math.max(-4,Math.min(4,Math.round(13.5-y/mass)))
  const aligned=new Float32Array(784)
  for(let i=0;i<784;i++){
    const u=i%28+dx,v=Math.floor(i/28)+dy
    if(u>=0 && u<28 && v>=0 && v<28)aligned[v*28+u]=gray[i]
  }
  return aligned
}

let cache
export function digitPanel(data) {
  $('#body').innerHTML='<section class="panel"><div class="panel-head"><h2>Draw a digit</h2><span class="muted">Local inference · 407,050 parameters</span></div>'+
    '<div class="split"><div><canvas id="sketch" width="280" height="280" aria-label="Draw a digit from zero to nine"></canvas>'+
    '<div class="controls"><button id="clear">Clear</button><button id="example">Example 7</button></div></div>'+
    '<div id="scores" aria-live="polite">Loading weights…</div></div>'+
    '<p class="note">Draw one large digit at a time. The sketch is centered and scaled to 28 × 28 pixels in this browser. Scores describe this input only.</p></section>'+
    '<section class="panel"><div class="panel-head"><h2>MNIST test results</h2><strong>9,788 / 10,000 · 97.88%</strong></div>'+
    matrix(data.digits,Array.from({length:10},(_,i)=>i))+'</section>'
  const canvas=$('#sketch'), ctx=canvas.getContext('2d',{willReadFrequently:true}), out=$('#scores')
  ctx.lineWidth=23
  ctx.lineCap=ctx.lineJoin='round'
  ctx.strokeStyle='#fff'
  let weights, active=false
  const refresh=()=>{
    if(!weights)return
    const x=normalize(canvas)
    if(!x){out.textContent='Draw a digit in the black square or load the example.';return}
    const scores=inference(weights,x)
    out.innerHTML='<h3>Prediction · '+scores[0][0]+'</h3>'+bars(scores.slice(0,5).map(([i,v])=>['Digit '+i,v]),modelScore)
  }
  function point(e) {
    const rect=canvas.getBoundingClientRect()
    return [(e.clientX-rect.left)*280/rect.width,(e.clientY-rect.top)*280/rect.height]
  }
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId)
    active=true;ctx.beginPath();ctx.moveTo(...point(e))
  }
  canvas.onpointermove=e=>{
    if(!active)return
    ctx.lineTo(...point(e));ctx.stroke();ctx.beginPath();ctx.moveTo(...point(e))
  }
  canvas.onpointerup=e=>{
    if(!active)return
    active=false;ctx.lineTo(...point(e));ctx.stroke();refresh()
  }
  canvas.onpointercancel=()=>{active=false;refresh()}
  $('#clear').onclick=()=>{ctx.clearRect(0,0,280,280);refresh()}
  const example=()=>{
    ctx.clearRect(0,0,280,280)
    ctx.beginPath();ctx.moveTo(61,54);ctx.lineTo(211,60);ctx.lineTo(112,235);ctx.stroke()
    refresh()
  }
  $('#example').onclick=example
  example()
  cache ??= fetch('./weights.bin').then(async r=>{
    if(!r.ok) throw new Error('Weights unavailable')
    const result=new Float32Array(await r.arrayBuffer())
    if(result.length!==407050) throw new Error('Unexpected weight count')
    return result
  })
  cache.then(w=>{weights=w;refresh()}).catch(()=>{cache=null;out.textContent='Weights could not be loaded. Refresh this page to try again.'})
}
