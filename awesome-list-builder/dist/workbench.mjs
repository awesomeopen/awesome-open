import {esc as h,draft,examples,validate,safe} from './model.mjs'
import {publication,project} from './output.mjs'
import {icon} from './icons.mjs'

export const subjects={robotics:'Industrial robotics',video:'Video editing',data:'Data engineering'}
export function specimen(key,index){
  const d=draft(examples[key],index)
  d.example=key
  // One genuine scope decision, confined to the example. A personal brief keeps its own seeds.
  const x=d.items.find(x=>x.name===({robotics:'Gazebo',video:'Blender',data:'PostgreSQL'})[key])
  if(x)x.status='review'
  return d
}
export function personal({title='',brief='',links=''},index){
  if(!brief&&!title&&!links)throw Error('Add a title, brief or seed project.')
  const doc=draft(brief||title||'Awesome Projects',index,links)
  if(title){
    doc.title=title
    if(!doc.audience)doc.intro='A curated collection of '+title.replace(/^awesome\s+/i,'')+'.'
  }
  return validate(doc)
}
export function decisions(d){
  const review=d.items.filter(x=>x.status==='review')
  const missing=review.filter(x=>!x.url)
  const ready=review.filter(x=>x.url)
  return {review,missing,ready,count:missing.length+Number(ready.length>0)}
}
const field=(label,value,kind='')=>`<span class="cell ${kind}"><small>${h(label)}</small><span>${h(value)}</span></span>`
const urlText=url=>safe(url)?url.slice(8).replace(/\/$/,''):''
export function sheetRow(x,s,n,empty){
  const show=value=>empty?'':value
  const key='2.'+n
  return `<div class="record" id="p-${x.id}">
   <button type="button" class="ruled editable" data-act="entry" data-v="${x.id}" aria-label="Edit ${h(x.name)}">
    ${field(key+'a  Project',x.name,'project')}
    ${field(key+'b  Section',show(s.title))}
    ${field(key+'c  Project URL',show(urlText(x.url)))}
    ${field(key+'d  Recommendation',show(x.description),'summary')}
    ${field(key+'e  Evidence URL',show(urlText(x.evidence)))}
   </button>
   ${empty?'':`<div class="footnote"><span>${x.refs.length} source rows · ${h(x.date)}</span><span>${x.misses===2?'Unavailable':x.status==='review'?'Pending':'Included'}</span></div>`}
   <div id="slot-${x.id}"></div></div>`
}

export function instruments({d,index,locked,starter,changes,ranks,needs}){
  const tool=(a,label,i,reason='',key='')=>`<button data-act="${a}" data-v="${h(key)}" ${reason?`aria-disabled="true" title="${h(reason)}" data-reason="${h(reason)}"`:''}>${icon(i)}<span>${label}</span></button>`
  const first='Build a draft to use this tool.'
  const edit='Apply or cancel your edit first.'
  const disabled=locked?edit:!d?first:''
  const block=(name,label,i)=>`<div class="railhead">${icon(i)}<h2>${name}</h2></div><p>${label}</p>`
  const jump=needs?.count===1&&needs.review.length===1?needs.review[0]:undefined
  const read=block('Research','Imperative WebMCP','search')+
    tool('sources','Find lists','book',disabled)+tool('discover','Find projects','search',disabled)+
    tool('read','Read draft','read',!d?first:'')+tool('checks','Check links','link',disabled||(!d.items.some(x=>x.url)?'Add a URL to check a link.':''))+
    `<div class="index"><span>Source index</span><p>${index.sources.length} Awesome Lists</p>
    ${ranks.length?`<p>${ranks.length} related lists</p>`:''}
    <div id="results"></div></div>`
  const forms=block('Forms','Declarative WebMCP','rows')+
    tool('brief','Publication','type',locked?edit:'')+tool('outline','Sections','tree',disabled)+
    tool('entries','Entries','list',disabled)+tool('sources','Sources','book',disabled)+
    tool('publish','Settings','note',disabled)+
    `<div class="expert">
     ${block('The Expert','(you)','edit')}
     ${!starter&&d?`<div class="issues">
       ${changes?tool('refresh',changes+' source changes','repeat',disabled):''}
       ${needs.count?tool('resolve',jump?'Review '+h(jump.name):'Review '+needs.review.length+' entries','help',disabled,jump?.id||''):''}
       ${!changes&&!needs.count?'<small>All decisions made</small>':''}
     </div>`:''}
    </div>`
  return {read,forms}
}

// Reuse the public renderer and data projection. Shadow styles stay inside the reader.
// Only the public markup is inserted. The exported scripts never run in the editor.
export function readerView(root,doc){
  const p=project(doc)
  if(!p.doc.items.length){
    root.innerHTML='<article style="max-width:40rem;margin:10vh auto;padding:24px"><h2>Nothing included yet</h2><p>Include a project with a public URL to see the reader edition here.</p></article>'
    return
  }
  const {css,body}=publication(p)
  root.innerHTML=`<style>${css.replace('body{','article{')}[hidden]{display:none}section{scroll-margin-top:85px}</style><article>${body}</article>`
  const engine=WebMCPlet.create(p.doc,{prefix:'list'})
  const search=root.querySelector('input')
  const rows=Array.from(root.querySelectorAll('li'))
  search.oninput=()=>{
    const query=search.value.trim().slice(0,155)
    const matches=new Set()
    if(query){
      let offset=0
      for(;;){
        const result=engine.find({query,offset})
        for(const item of result.items)matches.add(item.id)
        offset+=result.items.length
        if(!result.items.length||offset>=result.total||offset>=rows.length)break
      }
    }
    for(const row of rows)row.hidden=!!query&&!matches.has(row.id)
    for(const s of root.querySelectorAll('section')){
      s.hidden=!s.querySelector('li:not([hidden])')
      root.querySelector('nav a[href="#'+s.id+'"]').hidden=s.hidden
    }
    root.querySelector('output').textContent=rows.filter(x=>!x.hidden).length+' of '+rows.length+' projects'
  }
  for(const a of root.querySelectorAll('a')){
    if(a.getAttribute('href').startsWith('#'))a.onclick=e=>{
      e.preventDefault()
      root.getElementById(a.hash.slice(1))?.scrollIntoView({block:'start'})
    }
    else {a.target='_blank';a.rel='noopener noreferrer'}
  }
}
