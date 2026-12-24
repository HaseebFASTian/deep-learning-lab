import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { strict as assert } from 'node:assert'
import { inference } from '../docs/digits.js'

const root = process.argv[2]
assert.ok(root, 'Pass the MNIST/raw directory containing uncompressed IDX files.')
const images = readFileSync(join(root, 't10k-images-idx3-ubyte'))
const targets = readFileSync(join(root, 't10k-labels-idx1-ubyte'))
assert.equal(images.readUInt32BE(0), 2051)
assert.equal(targets.readUInt32BE(0), 2049)
assert.equal(images.readUInt32BE(4), 10000)
assert.equal(targets.readUInt32BE(4), 10000)
const reference = JSON.parse(readFileSync(new URL('../docs/experiments.json', import.meta.url))).digits
const raw = readFileSync(new URL('../docs/weights.bin', import.meta.url))
const weights = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4)
const counts = Array.from({length:10}, () => Array(10).fill(0))
const pixels = new Float32Array(784)
for (let i=0; i<10000; i++) {
  for(let k=0; k<784; k++) pixels[k]=images[16+i*784+k]/255
  const [digit]=inference(weights,pixels)[0]
  counts[targets[i+8]][digit]++
}
assert.deepEqual(counts, reference)
console.log('All 100 confusion matrix entries equal the PyTorch results on 10,000 test images.')
