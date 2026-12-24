export const $ = selector => document.querySelector(selector)
export const percent = n => n.toFixed(2) + '%'
export const num = n => n.toLocaleString('en-US')
export const palette = ['#1249f6', '#8a41de', '#008b42', '#e43140', '#b16b05']

export function segments(labels, active = 0, id = 'options') {
  return '<div class="tabs" id="' + id + '">' + labels.map((s, i) =>
    '<button data-index="' + i + '" aria-pressed="' + (i === active) + '">' + s + '</button>'
  ).join('') + '</div>'
}

export function connect(callback, id = 'options') {
  const el = $('#' + id)
  el.onclick = e => {
    const selected = e.target.closest('button')
    if (!selected) return
    for (const b of el.children) b.setAttribute('aria-pressed', b === selected)
    callback(Number(selected.dataset.index))
  }
}

export function bars(items, format = percent) {
  return '<div class="bars">' + items.map(([name, score]) =>
    '<div class="bar"><span>' + name + '</span><div class="track" aria-hidden="true"><i style="width:' +
    score + '%"></i></div><span>' + format(score) + '</span></div>'
  ).join('') + '</div>'
}

export function table(headers, rows, marked = -1) {
  const head = headers.map(n => '<th scope="col">' + n + '</th>').join('')
  const body = rows.map((row, i) => '<tr class="' + (i === marked ? 'highlight' : '') + '">' +
    row.map(x => '<td>' + x + '</td>').join('') + '</tr>').join('')
  return '<div class="table-scroll"><table><thead><tr>' + head + '</tr></thead><tbody>' +
    body + '</tbody></table></div>'
}

export function matrix(cm, names) {
  const heading = names.map(n => '<th class="cm" scope="col">' + n + '</th>').join('')
  let body = ''
  cm.forEach((row,i) => {
    const total = row.reduce((a,b) => a+b)
    body += '<tr><td>' + names[i] + '</td>'
    row.forEach((n,j) => {
      const weight = n/total
      const bg = i === j ? '32,74,231' : '184,82,27'
      body += '<td class="cm" style="background:rgba(' + bg + ',' + (weight**.7) +
        ');color:' + (weight > .56 ? '#fff' : '#071023') + '" title="' + names[i] + ' → ' +
        names[j] + ' · ' + percent(weight*100) + '">' + num(n) + '</td>'
    })
    body += '</tr>'
  })
  return '<p class="muted">Rows show the true label. Columns show the predicted label. Counts on the diagonal are correct.</p>' +
    '<div class="table-scroll"><table><thead><tr><th>True ↓</th>' + heading +
    '</tr></thead><tbody>' + body + '</tbody></table></div>'
}

export function curves(target, names, series, labels, caption, unit = 'Accuracy', low = 0) {
  const parent = $(target)
  const hidden = new Set()
  const colors = palette
  parent.innerHTML = '<div class="chart-wrap"><div class="plot"></div><div class="legend">' +
    names.map((n,i) => '<button data-line="' + i + '" aria-pressed="true" title="Toggle ' + n +
      '"><i style="--color:' + colors[i] + '"></i>' + n + '</button>').join('') + '</div></div>'
  const plot = parent.querySelector('.plot')
  function draw() {
    const w = Math.max(310, plot.clientWidth), h = Math.max(245, Math.min(350, w * .385))
    const small = w < 530, left = small ? 51 : 79, top = 13, end = w - (small ? 24 : 28), bottom = h - (small ? 48 : 56)
    const x = i => left + (end - left) * i / (labels.length - 1)
    const y = v => bottom - (v-low) / (100-low) * (bottom-top)
    const font = small ? 11 : Math.min(17,w*.023)
    let svg = '<svg role="img" aria-label="' + unit + ' by ' + caption + '" viewBox="0 0 ' + w + ' ' + h +
      '" font-size="' + font + '" fill="#0b1930">'
    const line = (x1,y1,x2,y2,c='#d1d8e2') => '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'"/>'
    for(let v=low; v<=100; v+=small ? 20 : 10) {
      svg += line(left,y(v),end,y(v)) + '<text x="' + (left-9) + '" y="' + (y(v)+font*.34) +
        '" text-anchor="end">' + (v/100).toFixed(2) + '</text>'
    }
    labels.forEach((label,i) => {
      if (labels.length>8 && i!==0 && (i+1)%(small?5:2)) return
      svg += line(x(i),top,x(i),bottom) + '<text x="'+x(i)+'" y="'+(bottom+font+8)+'" text-anchor="middle">'+label+'</text>'
    })
    svg += line(left,top,left,bottom,'#26314a') + line(left,bottom,end,bottom,'#26314a')
    svg += '<text x="'+((left+end)/2)+'" y="'+(h-3)+'" text-anchor="middle">'+caption+'</text>'
    if (!small) svg += '<text transform="translate(16 '+((top+bottom)/2)+') rotate(-90)" text-anchor="middle">'+unit+'</text>'
    series.forEach((s,i) => {
      if(hidden.has(i)) return
      svg += '<polyline fill="none" stroke-linejoin="round" stroke="' + colors[i] + '" stroke-width="2.5" points="' +
        s.map((v,j)=>x(j)+','+y(v)).join(' ') + '"/>'
      s.forEach((v,j) => {
        svg += '<circle cx="'+x(j)+'" cy="'+y(v)+'" fill="'+colors[i]+'" r="'+(s.length>10?3:5)+'"><title>' +
          names[i]+' · '+labels[j]+' · '+percent(v)+'</title></circle>'
      })
    })
    plot.innerHTML=svg+'</svg>'
  }
  parent.querySelector('.legend').onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    const i=Number(b.dataset.line)
    if(hidden.has(i))hidden.delete(i)
    else if(hidden.size<names.length-1)hidden.add(i)
    b.setAttribute('aria-pressed',!hidden.has(i))
    draw()
  }
  draw()
  const obs=new ResizeObserver(draw)
  obs.observe(plot)
  return ()=>obs.disconnect()
}
