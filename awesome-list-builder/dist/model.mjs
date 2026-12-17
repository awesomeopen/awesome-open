import {editorial} from './guides.mjs'

export const examples = {
  robotics: 'Create Awesome Robotics Integration for engineers integrating robots on factory floors. Include ROS 2, MoveIt, Gazebo and OpenCV. Look for tools for deployment on real hardware.',
  video: 'Create Awesome Video Editing for independent filmmakers. Include Kdenlive, Shotcut, FFmpeg and Blender. Focus on an open video workflow.',
  data: 'Create Awesome Data Engineering for teams building data pipelines. Include DuckDB, Apache Airflow, Apache Spark and PostgreSQL.'
}

// Original editorial introductions. Seed identities stay independent of the discovery sample.
const seeds = [
  ['ROS 2','docs.ros.org/en/rolling/','Middleware','Connect robot components with nodes, topics and services.'],
  ['MoveIt','moveit.ai/','Motion planning','Plan collision-aware movements for a robotic arm and test its reach.'],
  ['Gazebo','gazebosim.org/','Simulation','Try a robot model, its sensors and the surrounding scene in simulation.'],
  ['OpenCV','opencv.org/','Computer vision','Calibrate cameras and process images for a vision pipeline.'],
  ['Kdenlive','kdenlive.org/','Editing','Cut and arrange footage across multiple audio and video tracks.'],
  ['Shotcut','www.shotcut.org/','Editing','Trim clips, combine tracks and apply filters in a desktop editor.'],
  ['FFmpeg','ffmpeg.org/','Processing','Convert, inspect and process media from the command line.'],
  ['Blender','www.blender.org/','Animation','Create 3D scenes and composite rendered shots with footage.'],
  ['DuckDB','duckdb.org/','Analytics','Query local data files with SQL in an embedded analytical database.'],
  ['Apache Airflow','airflow.apache.org/','Orchestration','Define workflows in Python and monitor scheduled runs.'],
  ['Apache Spark','spark.apache.org/','Processing','Distribute batch and streaming data processing across a cluster.'],
  ['PostgreSQL','www.postgresql.org/','Storage','Store relational data and query it with SQL.']
]
export const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,74) || 'awesome-list'
export const key = s => s.toLowerCase().replace(/[^a-z0-9]+/g,'')
export const today = () => new Date().toISOString().slice(0,10)
export const id = () => 'a'+crypto.randomUUID().replaceAll('-','').slice(0,16)
export function safe(s){
  if(typeof s!=='string'||s.length>1400||/[\s<>"\\\x00-\x1f\u202a-\u202e\u2066-\u2069]/.test(s))return ''
  try{
    const u = new URL(s)
    if(u.protocol!=='https:' || u.username || u.password || u.port ||
      !/^[a-z\d.-]+\.[a-z]{2,}$/i.test(u.hostname) || /\.(local|internal|localhost|invalid|test)$/i.test(u.hostname))return ''
    return u.href
  }catch{return ''}
}
export function canonical(s){
  if(!safe(s))return ''
  const u = new URL(s)
  let path=u.pathname.replace(/\/+$/,'').replace(/\.git$/,'')
  if(u.hostname==='github.com')path=path.toLowerCase()
  return u.hostname.replace(/^www\./,'')+path+u.search
}
export const rowUrl=(s,e)=>s.url+'/blob/'+s.revision+'/'+s.path+'#L'+e.line
export const ref=(s,e)=>({repo:s.repo,link:rowUrl(s,e),date:s.date,section:e.section,revision:s.revision,license:s.license})
export const matches=(x,e)=>canonical(x.url)===canonical(e.url)||key(e.name)===key(x.name)
// Resolve only references present in this snapshot. A Markdown line may contain several links.
export function sourceEvidence(items,index,ignored=[]){
  const byLine=new Map(),rows=[],skip=new Set(ignored)
  for(const source of index.sources){
    if(skip.has(source.repo))continue
    for(const entry of source.entries){
      const line=rowUrl(source,entry)
      if(!byLine.has(line))byLine.set(line,[])
      byLine.get(line).push({source,entry})
    }
  }
  for(const item of items){
    const url=canonical(item.url)
    for(const ref of item.refs){
      const entries=byLine.get(ref.link)?.filter(x=>x.source.repo===ref.repo)
      if(!entries?.length)continue
      const exact=url&&entries.find(x=>canonical(x.entry.url)===url)
      const named=entries.find(x=>key(x.entry.name)===key(item.name))
      const match=exact||named||entries[0]
      rows.push({item,...match,kind:exact?'URL':named?'Name':'Changed',link:ref.link})
    }
  }
  return rows
}
export function tokens(s){
  return [...new Set(s.toLowerCase().match(/[\p{L}\d#+]+/gu)||[])].filter(w=>w.length>1&&!/^(an|in|on|at|my|us|to|of|it|by|is|as|the|awesome|from|list|with|open|and|for|include|want|use|that|are|make|create|build|tools|source|projects|this|software|developer|development)$/.test(w))
}
// Automatic discovery needs evidence for the subject. Extra words in the brief
// can rank matching sources, but a single shared word cannot qualify a list.
export function rankSources(data,query,items=[],subject=query){
  const terms=tokens(query)
  const required=tokens(subject.split(/\s+(?:for|with|including)\s+|[.!?]\s/i,1)[0])
  return data.sources.map(s=>{
    const topic=tokens([s.name,s.repo.split('/')[1],...s.tags].join(' '))
    const hit=[...new Set([...required,...terms])].filter(t=>topic.includes(t))
    const overlap=items.filter(x=>x.refs?.length?x.refs.some(r=>r.repo===s.repo):s.entries.some(e=>matches(x,e)))
    const relevant=overlap.length||(required.length&&required.every(t=>topic.includes(t)))
    const score=relevant?hit.length*4+Math.min(6,overlap.length)*3:0
    return {s,score,overlap,hit}
  }).filter(r=>r.score).sort((a,b)=>b.score-a.score)
}
function titleFor(s){
  if(/robot|ros ?2/i.test(s)&&/integrat|industr|factory|manufactur/i.test(s))return 'Awesome Robotics Integration'
  const phrase=s.replace(/https?:\/\/\S+/g,'').split(/[.!?\n]/)[0].replace(/^.*?\bawesome\s+/i,'').replace(/^(?:(?:please|help|me|compile|make|publish|create|build|a|an|curated|collection|list|of|on|about|for|the|best|i|want|to)\s+)+/i,'').split(/\s+(?:for|that|including|with|featuring|using|aimed)\b/i)[0]
  return 'Awesome '+(phrase.trim().split(/\s+/).slice(0,7).join(' ').replace(/\b[a-z]/g,c=>c.toUpperCase())||'Projects')
}
export function section(d,title){
  const found=d.sections.find(s=>s.title.toLowerCase()===title.toLowerCase())
  if(found)return found.id
  const item={id:id(),title:title.slice(0,110),rule:''}
  d.sections.push(item)
  return item.id
}
export function add(d,x,group,origin='The Expert',status='included'){
  const normalized=canonical(x.url)
  const existing=d.items.find(a=>normalized&&canonical(a.url)===normalized)
  if(existing)return existing
  const item={id:id(),name:x.name.slice(0,160),url:safe(x.url),description:x.description||'',section:section(d,group||'Projects'),origin,status,refs:[],evidence:'',insight:'',reason:'',revisit:'',date:today(),...x}
  item.url=safe(item.url)
  item.manual=origin==='The Expert'?['name','url','section','description','evidence']:[]
  if(!item.url)item.status='review'
  d.items.push(item)
  return item
}
export function suggest(d,data,query='',scope='',limit=30){
  const term=tokens(query)
  const known=new Set(d.items.map(x=>canonical(x.url)))
  const hits=new Map()
  const seedNames=new Set(d.items.filter(x=>x.seed).map(x=>key(x.name)))
  const sources=rankSources(data,d.brief,d.items.filter(x=>x.seed),d.title)
  const topic=tokens(d.title||d.brief)
  for(const s of data.sources){
    const score=sources.find(r=>r.s.repo===s.repo)?.score||0
    if((scope&&scope!==s.repo)||d.ignored.includes(s.repo)||(!scope&&!score&&!term.length))continue
    for(const e of s.entries){
      const k=canonical(e.url)
      if(!k||known.has(k)||seedNames.has(key(e.name)))continue
      const words=[e.name,e.section,s.name,...s.tags].join(' ').toLowerCase()
      if(!term.every(t=>words.includes(t)))continue
      if(hits.has(k)){const h=hits.get(k); h.refs.push(ref(s,e));h.score+=3;continue}
      const label=tokens(e.name+' '+e.section)
      const bonus=topic.filter(t=>label.includes(t)).length
      hits.set(k,{name:e.name.slice(0,155),url:e.url,group:e.section.slice(0,100)||'Projects',refs:[ref(s,e)],score:score+bonus*3+(e.url.startsWith('https://github.com/')?1:0)})
    }
  }
  return [...hits.values()].sort((a,b)=>b.score-a.score).slice(0,limit)
}
// Build list and Add to list are the inclusion actions. A missing or
// ambiguous URL still needs attention. Publishing remains a separate action.
export function candidate(d,x){
  const {name,url,group,refs}=x
  return add(d,{name,url,refs,...editorial(canonical(url))},group,'Source index')
}
// Start with three pairs when there is enough material to show an outline.
// Preserve the ranked results for narrower topics and manual discovery.
function startingRows(rows){
  // Prefer entries with a concrete guide within the topic matches.
  const reviewed=rows.filter(row=>editorial(canonical(row.url)).description)
  if(reviewed.length)rows=[...reviewed,...rows.filter(x=>!reviewed.includes(x))]
  const groups=new Map()
  for(const row of rows){
    const key=row.group.toLowerCase()
    if(!groups.has(key))groups.set(key,[])
    const pair=groups.get(key)
    if(pair.length<2)pair.push(row)
  }
  const pairs=[...groups.values()].filter(pair=>pair.length===2)
  return pairs.length>=3?pairs.slice(0,3).flat():rows.slice(0,6)
}
export function draft(brief,data,attachments='',explicitTitle=''){
  const title=explicitTitle||titleFor(brief)
  const audience=brief.match(/\bfor\s+([^.!?\n]{3,160})/i)?.[1]||''
  const intro=audience?'A curated collection for '+audience+'.':'A curated collection of '+title.slice(8)+'.'
  const d={version:1,id:id(),rev:1,brief,title,intro,audience,eligibility:'',cadence:'Monthly',exclusions:'',publisher:'',homepage:'',contact:'',license:'All rights reserved',contribution:'Suggest a change with a project link and a short reason.',address:'',sections:[],items:[],ignored:[],citations:[],audit:[],indexDate:data.date,history:[],checks:{}}
  const all=brief+'\n'+attachments
  const subject=title.replace(/^awesome\s+/i,'').trim()
  const typical=/^(?:industrial )?(?:robotics(?: integration)?|robot integration)$/i.test(subject)?[0,4]:
    /^video editing$/i.test(subject)?[4,8]:/^data engineering$/i.test(subject)?[8,12]:null
  for(const [name,host,group,description] of seeds){
    const match=new RegExp('(?:^|[^a-z0-9])'+name.replaceAll(' ','\\s*')+'(?:$|[^a-z0-9])','i').test(all)
    if(match){
      const url='https://'+host
      add(d,{name,url,description,seed:true},group,'Brief').manual=['name']
    }
  }
  const links=[...all.matchAll(/(?:\[([^\]\n]+)\]\()?(https:\/\/[^\s<>)"']+)/g)]
  for(const [,label,raw] of links.slice(0,200)){
    const url=safe(raw.replace(/[.,;]+$/,''))
    if(!url)continue
    const u=new URL(url)
    const source=data.sources.find(s=>canonical(s.url)===canonical(url))
    if(source){if(!d.citations.includes(source.repo))d.citations.push(source.repo);continue}
    const name=label||u.pathname.split('/').filter(Boolean).at(-1)||u.hostname
    const linked=add(d,{name:name.slice(0,155),url,seed:true},'Projects','Brief')
    linked.manual=[...new Set([...linked.manual,'url',...(label?['name']:[])])]
  }
  const list=brief.match(/\b(?:include|including|start with|seeds?|already know|such as)\s*:?\s+(.+?)(?:[.!?](?:\s|$)|\n|$)/i)?.[1]||''
  const attached=attachments.split('\n').filter(s=>s&&!s.includes('https://')).slice(0,50)
  const names=[...list.replace(/ should be included.*/i,'').split(/\s*,\s*|\s+and\s+|;/),...attached]
  for(let name of names){
    name=name.trim().replace(/^[-*]\s*/,'')
    if(!name||name.length>85||name.includes('://')||d.items.some(e=>key(e.name)===key(name)))continue
    const rows=data.sources.flatMap(s=>s.entries.filter(e=>key(e.name)===key(name)))
    const e=rows[0],unique=new Set(rows.map(e=>canonical(e.url))).size===1
    add(d,{name,url:unique?e.url:'',seed:true},e?.section||'Projects','Brief').manual=['name']
  }
  if(!d.items.length&&typical){
    for(const [name,host,group,description] of seeds.slice(...typical)){
      add(d,{name,url:'https://'+host,description},group,'Suggested')
    }
  }
  for(const x of d.items){
    x.refs=data.sources.flatMap(s=>s.entries.filter(e=>matches(x,e)).map(e=>ref(s,e))).slice(0,12)
    const guide=editorial(canonical(x.url))
    if(!x.description)x.description=guide.description
    x.evidence=guide.evidence
  }
  if(!d.items.length){
    const scope=d.citations[0]||''
    for(const x of startingRows(suggest(d,data,'',scope,100)))candidate(d,x)
  }
  if(!d.sections.length)section(d,'Projects')
  return d
}
export function merge(d,from,to){
  if(from===to||![from,to].every(v=>d.sections.some(s=>s.id===v)))throw Error('Choose two different sections.')
  d.items.filter(x=>x.section===from).forEach(x=>x.section=to)
  d.sections=d.sections.filter(s=>s.id!==from)
}
export const entryKeys=['name','section','url','description','evidence','reason','revisit']
export function manualFields(x){
  // Older drafts recorded authorship per entry.
  return x.manual??(['Founder','The Expert'].includes(x.origin)?entryKeys.filter(k=>x[k]):[])
}
export function revisitHint(d,x){
  if(x.revisit)return x.revisit
  if(x.misses)return 'When the project link is checked again'
  if(!x.url&&x.id)return 'When a project URL is available'
  return d.cadence?d.cadence+' review or when the source changes':'When the source changes'
}
export function validate(d){
  const list=Array.isArray,validId=s=>/^a[a-f0-9]{16}$/.test(s)
  if(!d||d.version!==1||!validId(d.id)||!Number.isSafeInteger(d.rev)||!list(d.items)||!list(d.sections)||!list(d.audit)||!list(d.history)||!list(d.ignored)||!list(d.citations)||!d.sections.length||d.sections.length>500||d.items.length>2500||!d.checks||typeof d.checks!=='object')throw Error('Choose a valid Builder draft.')
  function strings(row,keys,max=5000){
    for(const k of keys.split(' '))if(typeof row[k]!=='string'||row[k].length>max)throw Error('Check the '+k+' field.')
  }
  strings(d,'brief title intro audience eligibility exclusions cadence publisher contact homepage license contribution address indexDate')
  if(!d.title.trim()||d.title.length>180||[d.homepage,d.address].some(s=>s&&!safe(s)))throw Error('Check the title and public HTTPS addresses.')
  if(![...d.citations,...d.ignored].every(x=>typeof x==='string'&&/^[\w.-]+\/[\w.-]+$/.test(x)))throw Error('Check the source repository names.')
  if(!d.history.every(h=>Array.isArray(h?.items)&&h.items.every(x=>validId(x?.id)))||!d.audit.every(a=>typeof a?.label==='string'))throw Error('Invalid draft history.')
  const ids=new Set(),urls=new Set()
  for(const s of [...d.sections,...d.items]){
    if(!validId(s.id)||ids.has(s.id))throw Error('Invalid or duplicate record ID.')
    ids.add(s.id)
  }
  for(const s of d.sections){
    strings(s,'title rule',500)
    if(!s.title.trim()||s.title.length>110)throw Error('Enter a short section title.')
  }
  for(const x of d.items){
    if(x.insight!==undefined&&(typeof x.insight!=='string'||x.insight.length>1500))throw Error('Check the Expert insight.')
    if(x.manual!==undefined&&(!list(x.manual)||!x.manual.every(k=>entryKeys.includes(k))))throw Error('Check field ownership.')
    strings(x,'name url description section origin status evidence reason revisit date')
    if(!x.name.trim()||x.name.length>160||x.refs?.length>100||x.description.length>1500||![x.url,x.evidence].every(u=>!u||safe(u))||!list(x.refs)||!d.sections.some(s=>s.id===x.section)||!['included','review','deferred','excluded'].includes(x.status))throw Error('Check the project name, section and HTTPS links.')
    if(x.status==='included'&&!safe(x.url))throw Error('Add a public HTTPS project URL before including '+x.name+'.')
    if(x.url&&urls.has(canonical(x.url)))throw Error('This project URL is already in your draft.')
    if(x.url)urls.add(canonical(x.url))
    for(const r of x.refs){
      strings(r,'repo link date section revision license')
      if(!safe(r.link))throw Error('Check the source row link.')
    }
  }
  return d
}
export function freshness(d,data){
  const byRepo=new Map(data.sources.map(s=>[s.repo,s]))
  const changes=[]
  for(const item of d.items)for(const r of item.refs){
    const s=byRepo.get(r.repo)
    if(!s||s.revision===r.revision||s.revision===r.reviewed)continue
    const row=s.entries.find(e=>matches(item,e))
    if(!row||row.section!==r.section||canonical(item.url)!==canonical(row.url)){
      changes.push({id:item.id,source:s.repo,prior:r,newRef:row&&ref(s,row),url:row?.url||''})
    }
  }
  return changes
}
