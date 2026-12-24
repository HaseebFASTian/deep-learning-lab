import { readFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import test from 'node:test'
import { inference, centerMass } from '../docs/digits.js'

const data = JSON.parse(readFileSync(new URL('../docs/experiments.json', import.meta.url)))
const raw = readFileSync(new URL('../docs/weights.bin', import.meta.url))
const weights = new Float32Array(raw.buffer,raw.byteOffset,raw.byteLength/4)

test('The MLP returns ten normalized scores and ignores blank sketches', ()=>{
  assert.equal(weights.length,407050)
  assert.equal(centerMass(new Float32Array(784)),null)
  const ranked=inference(weights,new Float32Array(784))
  assert.equal(ranked.length,10)
  assert.ok(Math.abs(ranked.reduce((s,p)=>s+p[1],0)-100)<1e-7)
})
test('Centering translates ink on both axes without edge wrapping', ()=>{
  const sketch = new Float32Array(784)
  sketch[28*10+16]=1
  const placed=centerMass(sketch)
  assert.equal(placed[28*14+14],1)
  assert.equal(placed.reduce((a,b)=>a+b),1)
})
test('Every clothing example has five valid mask rectangles and four models',()=>{
  assert.equal(data.fashion.samples.length,10)
  for(const s of data.fashion.samples) {
    assert.equal(Buffer.from(s.pixels,'base64').length,784)
    assert.equal(s.masks.length,5)
    assert.equal(s.pred.length,4)
    for(const [y,x,h,w] of s.masks) assert.ok(y>=0 && x>=0 && h>=0 && w>=0 && y+h<=28 && x+w<=28)
    for(const predictions of s.pred) assert.equal(predictions.length,5)
  }
})
test('All classification totals and scores match the recorded counts',()=>{
  const check=(matrix,right)=>{
    assert.equal(matrix.flat().reduce((a,b)=>a+b),10000)
    assert.equal(matrix.reduce((s,row,i)=>s+row[i],0),right)
  }
  check(data.digits,9788)
  for (const net of data.cnn) check(net.cm,Math.round(net.accuracy*100))
  for (const model of data.sentiment) {
    assert.equal(model.history.length,20)
    assert.equal(model.correct, Math.round(model.acc*50))
  }
  assert.equal(data.mlp.length,50)
  assert.equal([...data.mlp].sort((a,b)=>a.loss-b.loss)[0].id,5)
})
test('All twelve captions and three stop traces are present',()=>{
  assert.equal(data.captions.length,4)
  data.captions.forEach(x=>assert.equal(Object.keys(x.captions).length,3))
  assert.equal(Object.keys(data.cart).length,3)
  for(const trace of Object.values(data.cart)) {
    assert.equal(trace.at(-2).state,'RUN')
    const last=trace.at(-1)
    assert.deepEqual([last.state,last.left,last.right],['HOLD',0,0])
  }
})
