import { $, percent, num, bars, segments, connect, matrix, table, curves } from './charts.js'
import { digitPanel } from './digits.js'

const owner='https://github.com/HaseebFASTian/'
const homework='https://aaraiz-assignment-work-ece-466.pages.dev/#results'
const original='https://aaraiz-final-project.pages.dev/#results'
const sites={
  fashion: ['Fashion-MNIST','How well do clothing classifiers handle a blocked view?','aaraiz-final-project/tree/main/toolkit','Fashion-MNIST · 10,000 test images',fashionPanel,original],
  digits: ['Digit recognition','Can a network trained on MNIST recognize your handwriting?','mnist-mlp-evaluation','MNIST · Five training epochs',digitPanel],
  mlp: ['MLP search','Which hidden widths and learning rate worked best on CIFAR-10?','cifar10-mlp-search','CIFAR-10 · 42,500 training and 7,500 validation images',mlpPanel],
  cnn: ['CNN width','How does channel count change the mistakes a network makes?','cifar10-cnn-width','CIFAR-10 · 10,000 test images',cnnPanel],
  sentiment: ['Sentiment analysis','Compare five recurrent classifiers on the same movie reviews.','imdb-sentiment-rnn','IMDB · 45,000 training and 5,000 held-out reviews',sentimentPanel,homework],
  captions: ['Image captioning','What changes when the encoder or decoder is replaced?','coco-image-captioning','COCO test2017 · Four images and twelve captions',captionsPanel,homework],
  cart: ['Smart cart','How should a controller respond when a signal goes missing?','smart-cart-tracking','Desktop simulation · No physical actuator or camera connected',cartPanel]
}
const symbols=[
  '<path d="M9 3 4 5 1 9l4 3 1-2v11h12V10l1 2 4-3-3-4-5-2a3 3 0 0 1-6 0Z"/>',
  '<text x="0" y="17" font-size="13.6" font-weight="650" fill="currentColor" stroke="none">123</text>',
  '<circle cx="12" cy="5" r="3"/><circle cx="4" cy="18" r="3"/><circle cx="20" cy="18" r="3"/><path d="M6 15 10 8m4 0 4 7M7 18h10"/>',
  '<path d="m1 8 11-5 11 5-11 5L1 8Zm0 4 11 5 11-5M1 16l11 5 11-5"/>',
  '<path d="M22 11c0 4-4 7-10 7H9l-6 3 2-5a7 7 0 0 1-3-5c0-4 4-8 10-8s10 4 10 8Z"/>',
  '<rect x="2" y="3" width="20" height="18" rx="2"/><circle cx="8" cy="9" r="2"/><path d="m4 20 5-5 3 3 5-6 5 5"/>',
  '<path d="M1 3h3l4 14h12l3-10H6"/><circle cx="9" cy="21" r="1"/><circle cx="19" cy="21" r="1"/>'
]
const route=()=>location.hash.slice(1)
const root=$('#experiment')
let data,cleanup
$('nav').innerHTML=Object.keys(sites).map((id,i)=>
  '<a href="#'+id+'"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+symbols[i]+'</svg>'+sites[id][0]+'</a>'
).join('')
$('.skip').onclick=e=>{e.preventDefault();root.focus()}

function render(){
  const key=Object.hasOwn(sites,route())?route():'fashion'
  const [title,subtitle,path,footer,show,source]=sites[key]
  if(cleanup)cleanup()
  document.title=title+' · Deep Learning Lab'
  for(const link of document.querySelectorAll('nav a')){
    if(link.hash==='#'+key){
      link.setAttribute('aria-current','page')
      if(window.innerWidth<=870)link.scrollIntoView({inline:'center',block:'nearest'})
    }else link.removeAttribute('aria-current')
  }
  root.innerHTML='<div class="intro"><div><h1>'+title+'</h1><p>'+subtitle+'</p></div>'+
    '<a class="primary" href="'+owner+path+'">View code <span aria-hidden="true">↗</span></a></div><div id="body"></div>'+
    '<footer><span>'+footer+'</span><div class="footer-nav">'+
    (key==='captions'?'<a href="'+owner+path+'/blob/main/reference/IMAGE_SOURCES.md">Image credits</a>':'')+
    '<a href="'+(source||owner+path+'#readme')+'">Full experiment ↗</a></div></footer>'
  cleanup=show(data)
  window.scrollTo(0,0)
}

function pager(count,fn){
  let i=0
  const row=$('.pager')
  row.innerHTML='<button aria-label="Previous sample">‹</button><span aria-live="polite"></span><button aria-label="Next sample">›</button>'
  function move(step){
    i=(i+step+count)%count
    row.children[1].textContent='Sample '+(i+1)+' / '+count
    fn(i)
  }
  row.firstElementChild.onclick=()=>move(-1)
  row.lastElementChild.onclick=()=>move(1)
  move(0)
}

function fashionPanel({fashion}){
  const names=['Masked CNN','Linear','MLP','Clean CNN'], levels=['0%','10%','20%','30%','40%']
  $('#body').innerHTML='<section class="panel"><div class="panel-head"><h2>Occlusion test</h2>'+segments(levels,4)+'</div>'+
    '<div class="split"><div><div class="compare">'+['Original','Masked'].map((label,i)=>
    '<figure><canvas class="pixel" width="28" height="28" id="photo'+i+'"></canvas><figcaption>'+label+'</figcaption></figure>').join('')+
    '</div><div class="pager"></div></div><div id="scores" aria-live="polite" aria-label="Accuracy on all 10,000 test images"></div></div></section>'+
    '<section class="panel"><h2>Accuracy by mask size</h2><div id="chart"></div></section>'
  let level=4,sample
  function draw(){
    const raw=atob(sample.pixels)
    const [top,left,h,w]=sample.masks[level]
    for(const i of [0,1]){
      const canvas=$('#photo'+i), ctx=canvas.getContext('2d')
      const pixels=ctx.createImageData(28,28)
      for(let p=0;p<784;p++){
        const v=raw.charCodeAt(p)
        pixels.data.set([v,v,v,255],4*p)
      }
      ctx.putImageData(pixels,0,0)
      if(i)ctx.fillRect(left,top,w,h)
      const desc= sample.name+' · Test image '+sample.id+(i?' · '+levels[level]+' mask':' · Original')
      canvas.setAttribute('aria-label',desc)
      canvas.title=desc+'\n'+names.map((n,k)=>n+' → '+sample.pred[k][i?level:0]).join('\n')
    }
    $('#scores').innerHTML=bars(names.map((n,i)=>[n,fashion.series[i][level]]).sort((a,b)=>b[1]-a[1]))
  }
  connect(i=>{level=i;draw()})
  pager(fashion.samples.length,i=>{sample=fashion.samples[i];draw()})
  return curves('#chart',names,fashion.series,levels,'Mask size (occluded area)')
}

function mlpPanel({mlp,mlptest}){
  $('#body').innerHTML='<section class="panel"><div class="panel-head"><h2>Test accuracy</h2><span class="muted">10,000 images</span></div>'+
    bars([['Dropout 0.2',mlptest[1]],['No dropout',mlptest[0]]])+
    '<p class="note">The selected MLP gained 3.20 percentage points with dropout. Trial 5 had the lowest validation loss before dropout was added.</p></section>'+
    '<section class="panel"><div class="panel-head"><h2>50 search trials</h2><label>Sort by <select id="order"><option value="loss">Lowest validation loss</option><option value="acc">Highest validation accuracy</option><option value="id">Trial number</option></select></label></div>'+
    '<div id="trials"></div><p class="note">Each trial ran for 20 epochs. Results show the epoch with minimum validation cross-entropy for each set of hyperparameters.</p></section>'
  function sort(){
    const k=$('#order').value
    const rows=[...mlp].sort((a,b)=>(k==='acc'?-1:1)*(a[k]-b[k])||a.id-b.id)
    $('#trials').innerHTML=table(['Trial','Widths','Learning rate','Epoch','Val. loss','Val. accuracy'],rows.map(x=>[x.id,x.width,x.lr,x.epoch,x.loss.toFixed(5),percent(x.acc)]),rows.findIndex(x=>x.id===5))
  }
  $('#order').onchange=sort
  sort()
}

function cnnPanel({cnn}){
  $('#body').innerHTML='<section class="panel"><h2>Channel comparison</h2><div id="models"></div></section>'+
    '<section class="panel"><div class="panel-head"><h2>Confusion matrix</h2>'+segments(cnn.map(m=>m.width),2)+'</div><div id="matrix"></div></section>'
  const names=['Plane','Car','Bird','Cat','Deer','Dog','Frog','Horse','Ship','Truck']
  function select(i){
    $('#models').innerHTML=table(['Channels','Parameters','Best epoch','Test accuracy'],cnn.map(m=>[m.width,num(m.params),m.epoch,percent(m.accuracy)]),i)
    $('#matrix').innerHTML=matrix(cnn[i].cm,names)
  }
  select(2);connect(select)
}

function sentimentPanel({sentiment:rows}) {
  $('#body').innerHTML='<section class="panel"><div class="panel-head"><h2>Held-out results</h2><span class="muted">5,000 reviews</span></div>'+
    table(['Architecture','Correct','Loss','Accuracy'],rows.map(m=>[m.name,num(m.correct),m.loss.toFixed(4),percent(m.acc)]),4)+
    '<p class="note">These runs pooled the original IMDB splits, then reserved 10% for evaluation. The first four models used 10-dimensional embeddings. The last used 100.</p></section>'+
    '<section class="panel"><h2>Training accuracy</h2><div id="chart"></div></section>'
  return curves('#chart',rows.map(x=>x.name),rows.map(x=>x.history),Array.from({length:20},(_,i)=>i+1),'Epoch','Training accuracy',40)
}

function captionsPanel({captions,loss}){
  const names=['ResNet-50 + LSTM','GoogLeNet + LSTM','ResNet-50 + RNN']
  $('#body').innerHTML='<section class="panel"><div class="panel-head"><h2>Caption comparison</h2><span class="muted" id="coco-id"></span></div>'+
    '<div class="split"><div><div id="image"></div><div class="pager"></div></div><div id="quotes" aria-live="polite"></div></div><p id="note" class="note"></p></section>'+
    '<section class="panel"><h2>One training epoch</h2>'+table(['Model','Training loss','Perplexity'],names.map((n,i)=>[n,loss[i].toFixed(4),Math.exp(loss[i]).toFixed(2)]))+
    '<p class="note">Each model processed 591,753 captions. Training loss measures token prediction. The four examples above illustrate errors without estimating overall caption quality.</p></section>'
  pager(captions.length,i=>{
    const s=captions[i],img=new Image()
    img.className='photo'
    img.alt=['Kitchen scene','Parked motorcycle and surfboard','Surfer on a wave','Outdoor bench'][i]
    img.onerror=()=>{
      if(!img.isConnected)return
      $('#image').innerHTML='<a href="https://s3.amazonaws.com/images.cocodataset.org/test2017/'+s.file_name+'">Open original COCO image ↗</a>'
    }
    img.src=s.photo
    $('#image').replaceChildren(img)
    $('#coco-id').textContent='COCO test2017 · #'+s.image_id
    $('#quotes').replaceChildren()
    const caps=['resnet50_lstm','googlenet_lstm','resnet50_rnn']
    names.forEach((n,k)=>{
      const block=document.createElement('div'),title=document.createElement('h3'),quote=document.createElement('p')
      block.className='quote';title.textContent=n;quote.textContent=s.captions[caps[k]].replace(' .','.')
      block.append(title,quote);$('#quotes').append(block)
    })
    $('#note').textContent=s.note
  })
}

function cartPanel({cart}) {
  const options=Object.keys(cart)
  $('#body').innerHTML='<section class="panel"><div class="panel-head"><h2>Controller replay</h2>'+segments(options)+'</div>'+
    '<div id="trace"></div><p class="note" id="result"></p></section>'+
    '<section class="panel"><div class="panel-head"><h2>89 / 89 software tests passed</h2><a href="'+owner+'smart-cart-tracking/blob/main/test_report.json">Test report ↗</a></div>'+
    '<p>The camera prototype uses YOLO11n to detect people and BoT-SORT to maintain track IDs. The controller runs separately with a simulated clock. These tests cover controller logic only.</p>'+
    '<p class="note">The tracker has no motor interface. Wheel values are requests in mm/s. No physical stop distance, camera accuracy or hardware safety was tested.</p></section>'
  const descriptions=['An obstacle 250 mm away triggers a hold.','The last range measurement expires after 100 ms.','The range is fresh, but the last run command is 100 ms old.']
  function show(i){
    const trace=cart[options[i]]
    $('#trace').innerHTML=table(['Time','Event','Range','State','Left','Right'],trace.map(x=>[x.ms+' ms',x.event,x.range===null?'—':x.range+' mm',x.state,x.left,x.right]),trace.length-1)
    $('#result').textContent=descriptions[i]+' Both wheel requests return to zero.'
  }
  show(0);connect(show)
}

try{
  const response=await fetch('./experiments.json')
  if(!response.ok)throw new Error('Measurements missing')
  data=await response.json()
  render()
  window.addEventListener('hashchange',render)
}catch(err){
  console.error(err)
  root.innerHTML='<h1>Results unavailable</h1><p>Reload this page or <a href="'+owner+'deep-learning-lab">open the project index on GitHub</a>.</p>'
}
