import {editorial} from './guides.mjs'
import {bindReaderSearch} from './bridge.mjs'
import {esc as h,add,canonical,section,ref,draft,suggest,candidate,examples,validate,safe,manualFields,revisitHint} from './model.mjs'
import {available,publication,project} from './output.mjs'
import {icon} from './icons.mjs'

export const subjects={robotics:'Industrial robotics',video:'Video editing',data:'Data engineering'}
// The demonstrations have a full outline. Keep their extra projects separate
// from the names a personal brief can supply.
const combined='Simulation and deployment'
const outlines={
  robotics:[
    ['Middleware','ROS 2',['YARP','https://www.yarp.it/','Pass camera frames and sensor readings between processes on different machines.']],
    [combined,'Gazebo',['Webots','https://www.cyberbotics.com/overview','Run a controller against a simulated robot and inspect its sensors.'],
      ['MuJoCo','https://mujoco.org/','Test contact forces and joint motion in a physics model.'],
      ['Universal Robots ROS 2 Driver','https://github.com/UniversalRobots/Universal_Robots_ROS2_Driver','Connect a physical UR robot to ROS 2. Start with the network and controller setup guide.'],
      ['Franka ROS 2','https://github.com/frankarobotics/franka_ros2','Bring up a Franka arm in ROS 2 and inspect its joint states in RViz.']],
    ['Perception and planning','OpenCV','MoveIt']
  ],
  video:[
    ['Editing and compositing','Kdenlive','Shotcut','Blender'],
    ['Processing','FFmpeg',['GStreamer','https://gstreamer.freedesktop.org/','Connect capture, decoding and playback in a media pipeline.'],
      ['ffmpeg-concat','https://github.com/transitive-bullshit/ffmpeg-concat','Join video clips with transitions from a Node.js script.']]
  ],
  data:[
    ['Storage and analytics','DuckDB','PostgreSQL',['ClickHouse','https://github.com/ClickHouse/ClickHouse','Aggregate large event tables for interactive reports.']],
    ['Pipelines','Apache Airflow','Apache Spark',['Prefect','https://github.com/PrefectHQ/prefect','Schedule Python workflows and retry individual tasks when a run fails.']]
  ]
}
export function specimen(key,index){
  const d=draft(examples[key],index)
  d.example=key
  d.sections=[]
  const pending={video:'Blender',data:'PostgreSQL'}[key]
  for(const [group,...entries] of outlines[key]){
    const groupId=section(d,group)
    for(const entry of entries){
      let item
      if(typeof entry==='string')item=d.items.find(x=>x.name===entry)
      else{
        const [name,url,description]=entry
        const identity=canonical(url)
        const refs=index.sources.flatMap(s=>s.entries.filter(e=>canonical(e.url)===identity).map(e=>ref(s,e)))
        item=add(d,{name,url,description,evidence:editorial(identity).evidence,seed:true,refs},group,'Example')
      }
      item.section=groupId
      item.manual=[]
      if(item.name===pending)item.status='review'
    }
  }
  if(key==='robotics')d.deploymentPolicy='ask'
  return d
}

// Evidence types describe the specific guides, not the limits of a product.
// Recompute on every render so that a changed URL, move or exclusion wins.
// Personal drafts keep their seed selection until the Expert accepts the additions.
// Resolve candidates from ranked, enabled sources and exact, reviewed guide URLs.
function researchedSplit(d,index){
  if(!index||d.deploymentPolicy||d.eligibility||d.exclusions)return
  const group=d.sections.find(s=>s.title==='Simulation'&&!s.rule)
  if(!group||d.sections.some(s=>s.title.toLowerCase()==='deployment'))return
  const simulation=d.items.filter(x=>x.section===group.id&&available(x)&&!manualFields(x).includes('section')&&
    editorial(canonical(x.url)).kind==='simulation'&&x.evidence===editorial(canonical(x.url)).evidence)
  if(!simulation.length)return
  const hardware=[],additions=[]
  const known=new Set(d.items.map(x=>x.name.toLowerCase()))
  for(const row of suggest(d,index,'','',2500)){
    const guide=editorial(canonical(row.url))
    if(!guide.kind||!guide.description||known.has(row.name.toLowerCase()))continue
    const item={...row,...guide}
    additions.push(item)
    ;(guide.kind==='hardware'?hardware:simulation).push(item)
  }
  if(hardware.length&&simulation.length+hardware.length>=3)return {group,simulation,hardware,additions}
}
export function deploymentChoice(d,index){
  if(!d)return
  if(!d.example)return researchedSplit(d,index)
  if(d.example!=='robotics'||d.deploymentPolicy!=='ask')return
  const group=d.sections.find(s=>s.title===combined&&!s.rule)
  if(!group||d.sections.some(s=>/^(simulation|deployment)$/i.test(s.title)))return
  const hardware=[],simulation=[]
  for(const x of d.items){
    if(x.section!==group.id||!available(x)||manualFields(x).includes('section'))continue
    const guide=editorial(canonical(x.url))
    if(!guide.kind||x.evidence!==guide.evidence)continue
    ;(guide.kind==='hardware'?hardware:simulation).push(x)
  }
  if(hardware.length&&simulation.length)return {group,hardware,simulation}
}
export function decideDeployment(d,split,index){
  const choice=deploymentChoice(d,index)
  if(!choice)throw Error('Review the current evidence before applying this rule.')
  if(choice.additions){
    d.deploymentPolicy=split?'hardware':'declined'
    if(!split)return
    for(const row of choice.additions)candidate(d,{...row,group:row.kind==='hardware'?'Deployment':'Simulation'})
    d.sections.find(s=>s.title==='Deployment').rule='Require setup instructions for real hardware.'
    return
  }
  d.deploymentPolicy=split?'hardware':'combined'
  if(!split)return
  const {group,hardware,simulation}=choice
  const sim=section(d,'Simulation'),deploy=section(d,'Deployment')
  d.sections.find(s=>s.id===deploy).rule='Require setup instructions for real hardware.'
  const added=d.sections.splice(-2)
  for(const x of simulation)x.section=sim
  for(const x of hardware)x.section=deploy
  const keep=d.items.some(x=>x.section===group.id)
  d.sections.splice(d.sections.indexOf(group),keep?0:1,...added)
}
// Bound a single editorial decision to the exact rows and revision under review.
export function applyGroup(d,revision,title,rule,ids){
  if(d.rev!==revision)throw Error('This draft changed. Reopen Group projects to see the current rows.')
  if(!title.trim()||title.length>110||!rule.trim()||rule.length>500)throw Error('Give this section a name and an inclusion rule.')
  if(d.sections.some(s=>s.title.toLowerCase()===title.trim().toLowerCase()))throw Error('Choose a new section name.')
  const chosen=new Set(ids)
  const rows=d.items.filter(x=>chosen.has(x.id)&&available(x))
  if(rows.length<2||rows.length!==chosen.size)throw Error('Choose at least two included projects from this edition.')
  const target=section(d,title.trim())
  d.sections.find(s=>s.id===target).rule=rule.trim()
  for(const x of rows){
    x.manual=[...new Set([...manualFields(x),'section'])]
    x.section=target
  }
  return rows.length
}
export function personal({title='',brief='',links=''},index){
  if(!brief&&!title&&!links)throw Error('Add a title, brief or seed project.')
  const doc=draft(brief||title||'Awesome Projects',index,links,title)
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
export const entryDescription='Prepare one project, recommendation and evidence. Suggest when to check it again. Preserve the Expert’s corrections.'
export function entryFields(d,x,n,options){
  const statuses=Object.entries(options).map(([k,t])=>`<option value="${k}" ${k===x.status?'selected':''}>${t}</option>`).join('')
  return `<div class="ruled">${grid(x,n,d.sections,false)}</div>
    <div class="judgment">
      <label>Expert insight <small>· public, optional</small><textarea rows="1" data-insight maxlength="1500" placeholder="What's awesome about this tool?">${h(x.insight)}</textarea></label>
      <label>Decision<select name="status">${statuses}</select></label>
    </div>
    <dialog id="entryInfo" aria-labelledby="infoTitle">
      <div class="row"><h2 id="infoTitle">${h(x.name||'Project details')}</h2><button type="button" data-act="dismiss-info" aria-label="Close details">${icon('close')}</button></div>
      <div class="stack">
        <label>Why include this <small>· private</small><textarea rows="2" name="reason" maxlength="1500">${h(x.reason)}</textarea></label>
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
  const included=d?.items.filter(available).length||0
  const summary=!starter&&d?.items.length?[
    included+' included',
    ...['review','excluded','deferred','unavailable'].flatMap(key=>{
      const n=d.items.filter(x=>(x.status==='included'&&!available(x)?'unavailable':x.status)===key).length
      return n?[n+' '+(key==='review'?'pending':key)]:[]
    })
  ].join(' · '):''
  const last=d?.audit.at(-1)?.label
  const read=block('Research','Imperative WebMCP','search')+
    tool('sources','Find lists','book',disabled)+tool('discover','Find projects','search',disabled)+
    tool('read','Read draft','read',!d?first:'')+tool('checks','Check links','link',disabled||(!d.items.some(x=>x.url)?'Add a URL to check a link.':''))+
    `<div class="index"><span>Source index</span><p>${index.sources.length} Awesome Lists · ${index.sources.reduce((n,s)=>n+s.entries.length,0).toLocaleString('en-US')} links</p>
    <p>Snapshot · ${h(index.date)}</p>
    <div id="inspectRows"></div>
    ${ranks.length?`<p>${ranks.length} related list${ranks.length===1?'':'s'}</p>`:''}
    <div id="progress"></div><div id="results"></div></div>`
  const forms=block('Forms','Declarative WebMCP','rows')+
    tool('brief','Publication','type',locked?edit:'')+tool('outline','Sections','tree',disabled)+
    tool('entries','Entries','list',disabled)+tool('sources','Sources','book',disabled)+
    tool('publish','Settings','note',disabled)+
    `<div class="expert">
     ${block('The Expert','(you)','edit')}
     <div id="run"></div><div id="fillProgress"></div>
     ${!starter&&d?`<div class="issues">
       ${deploymentChoice(d,index)?tool('scope','Deployment rule','help',disabled):''}
       ${changes?tool('refresh',changes+' source changes','repeat',disabled):''}
       ${needs.count?tool('resolve',jump?'Review '+h(jump.name):'Review '+needs.review.length+' entries','help',disabled,jump?.id||''):''}
     </div>`:''}
     ${summary?`<div class="decisions" aria-live="polite">
       ${last?`<strong>${h(last)}</strong>`:''}
       <span>${summary}</span>
       ${included<d.items.length?tool('decisions','Edit selection','list',disabled):''}
     </div>`:''}
    </div>`
  return {read,forms}
}

// Reuse the public renderer and data projection. Shadow styles stay inside the reader.
// Only the public markup is inserted. The exported scripts never run in the editor.
export function readerView(root,doc){
  const p=project(doc)
  if(!p.doc.items.length){
    const {missing,ready}=decisions(doc)
    const hint=ready.length?'Open Entries to include projects marked as pending.':
      missing.length?'Add the missing project URL in the workbench.':
      doc.items.some(x=>x.misses===2)?'Check the unavailable links in the workbench.':
      doc.items.length?'Use Edit selection to bring a project back.':'Add a project in the workbench to start this list.'
    root.innerHTML=`<article style="max-width:40rem;margin:10vh auto;padding:24px"><h1>${h(doc.title)}</h1><p>${hint}</p></article>`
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
