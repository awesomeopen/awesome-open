import {bindReaderSearch} from './bridge.mjs'
import {esc as h,draft,examples,validate,safe,manualFields,revisitHint} from './model.mjs'
import {publication,project} from './output.mjs'
import {icon} from './icons.mjs'

export const subjects={robotics:'Industrial robotics',video:'Video editing',data:'Data engineering'}
export function specimen(key,index){
  const d=draft(examples[key],index)
  d.example=key
  for(const item of d.items)item.manual=[]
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
// The sheet and its active form share field order, numbering and labels.
const columns=[
  ['name','Project',160],['section','Section'],['url','Project URL',1400],
  ['description','Recommendation',1500],['evidence','Evidence URL',1400]
]
const urlText=url=>safe(url)?url.slice(8).replace(/\/$/,''):''
function grid(x,n,sections,empty){
  const own=manualFields(x)
  return columns.map(([key,label,max],i)=>{
    const value=empty&&key!=='name'?'':x[key]||''
    const title=`<small><span>2.${n}${'abcde'[i]}</span> ${label}</small>`
    const attrs=`class="cell ${key}" data-field="${key}"${value&&!own.includes(key)?' data-auto':''}`
    const url=key==='url'||key==='evidence'
    if(!sections){
      return `<span ${attrs}>${title}<span class="value">${h(url?urlText(value):value)}</span></span>`
    }
    const props=`name="${key}" aria-label="${label}"${max?' maxlength="'+max+'"':''}`
    let control
    if(key==='section')control=`<select ${props}>${sections.map(s=>`<option value="${s.id}" ${s.id===value?'selected':''}>${h(s.title)}</option>`).join('')}</select>`
    else if(key==='description')control=`<textarea ${props} rows="2">${h(value)}</textarea>`
    else control=`<input ${props} ${url?'type="url" placeholder="https://"':'required'} value="${h(value)}">`
    return `<label ${attrs}>${title}${control}</label>`
  }).join('')
}
export function sheetRow(x,s,n,empty){
  return `<button type="button" class="ruled editable" data-act="entry" data-v="${x.id}" aria-label="Edit ${h(x.name)}">
    ${grid({...x,section:s.title},n,null,empty)}
  </button>`
}
export function entryFields(d,x,n,options){
  const statuses=Object.entries(options).map(([k,t])=>`<option value="${k}" ${k===x.status?'selected':''}>${t}</option>`).join('')
  return `<div class="ruled">${grid(x,n,d.sections,false)}</div>
    <div class="judgment">
      <label>Why include this <small>· private</small><textarea rows="1" name="reason" maxlength="1500" placeholder="What would you tell a colleague?">${h(x.reason)}</textarea></label>
      <label>Decision<select name="status">${statuses}</select></label>
    </div>
    <dialog id="entryInfo" aria-labelledby="infoTitle">
      <div class="row"><h2 id="infoTitle">${h(x.name||'Project details')}</h2><button type="button" data-act="dismiss-info" aria-label="Close details">${icon('close')}</button></div>
      <div class="stack">
        <label>Revisit when <small>· private</small><input name="revisit" maxlength="5000" value="${h(revisitHint(d,x))}" toolparamdescription="Prefill a concrete review trigger based on the project evidence or the list cadence. Keep any Expert correction." ${manualFields(x).includes('revisit')?'':'data-auto'}></label>
        <div id="support"></div>
      </div>
    </dialog>`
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
     <div id="run"></div>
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
  bindReaderSearch(root,p.doc)
  for(const a of root.querySelectorAll('a')){
    if(a.getAttribute('href').startsWith('#'))a.onclick=e=>{
      e.preventDefault()
      root.getElementById(a.hash.slice(1))?.scrollIntoView({block:'start'})
    }
    else {a.target='_blank';a.rel='noopener noreferrer'}
  }
}
