import {esc as h,examples,id,safe,slug,today,draft,validate,add,section,merge,suggest,candidate,rankSources,freshness,rowUrl} from './model.mjs'
import {icon,paint} from './icons.mjs'
import {project,available,assets,output} from './output.mjs'
import {register,readTool} from './bridge.mjs'
import {createHandoff} from './handoff.mjs'
import {zip,digest} from './archive.mjs'

const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const workspace=$('#workspace'),panel=$('#panel'),nav=$('#nav'),start=$('#start')
paint()
const firstNav=nav.innerHTML
let d=null,index={sources:[],date:''},past=[],attachments='',saved='',timer,editing,prepared,toolState
const handoff=createHandoff(()=>d?.rev)
const dataReady=fetch('./sources.json').then(r=>r.json()).then(data=>{index=data}).catch(()=>{$('#startError').textContent='Source index unavailable. Add your own project links or reload.'})
const notify=s=>{clearTimeout(timer);$('#notice').textContent=s;timer=setTimeout(()=>$('#notice').textContent='',3900)}
const button=(a,t,i='',c='',v='')=>`<button type="button" data-act="${a}" class="${c}" data-v="${h(v)}">${i?icon(i):''}${h(t)}</button>`
const anchor=(u,t)=>safe(u)?`<a href="${h(safe(u))}" target="_blank" rel="noreferrer">${h(t)}</a>`:h(t)
const field=(n,l,v='',attributes='')=>`<label>${l}<input name="${n}" value="${h(v)}" ${attributes}></label>`
const area=(n,l,v='',rows=3,limit=1500)=>`<label>${l}<textarea name="${n}" rows="${rows}" maxlength="${limit}">${h(v)}</textarea></label>`
const select=(n,l,v,pairs)=>`<label>${l}<select name="${n}">${pairs.map(([k,t])=>`<option value="${h(k)}" ${k===v?'selected':''}>${h(t)}</option>`).join('')}</select></label>`
const yn=(n,t,checked=false)=>`<label><input type="checkbox" name="${n}" ${checked?'checked':''}>${h(t)}</label>`
const sections=()=>d.sections.map(s=>[s.id,s.title])
const findItem=k=>d.items.find(x=>x.id===k)
const findSection=k=>d.sections.find(x=>x.id===k)
const visible=()=>d.items.filter(x=>!['excluded','deferred'].includes(x.status))
const refs=x=>x.refs.map(r=>`<p>${anchor(r.link,r.repo)} · ${h(r.section)} <small>${h(r.date)}</small></p>`).join('')
const options={included:'Included',review:'Needs review',excluded:'Excluded',deferred:'Deferred'}
const header=(title,body)=>`<div class="row"><h2 id="dialogTitle">${h(title)}</h2><button type="button" data-act="close" aria-label="Close">${icon('close')}</button></div><div class="stack">${body}<p role="alert"></p></div>`
function show(title,body){
  handoff.revoke()
  panel.innerHTML=header(title,body)
  if(!panel.open)panel.showModal()
  panel.scrollTop=0
}
function close(){handoff.revoke();panel.close();panel.replaceChildren();prepared=null}
panel.addEventListener('cancel',e=>{e.preventDefault();close()})
function problem(e){
  const msg=e.message||String(e)
  const slot=panel.open?$('#panel [role=alert]'):$('.editor [role=alert]')||(!d&&$('#startError'))
  if(slot){slot.textContent=msg;slot.scrollIntoView({block:'nearest'})}
  else notify(msg)
}
function download(filename,blob){
  const a=document.createElement('a')
  a.download=filename;a.href=URL.createObjectURL(blob);document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function load(doc){
  validate(doc);close();d=doc;past=[];editing=null;$('#startError').textContent=""
  saved=JSON.stringify(d)===localStorage.getItem('builder:'+d.id)?JSON.stringify(d):''
  render();window.scrollTo(0,0)
}
function save(){
  if(editing)throw Error('Apply or cancel the current edit first.')
  const json=JSON.stringify(d)
  localStorage.setItem('builder:'+d.id,json)
  saved=json;notify('Draft saved in this browser.')
  const b=$('[data-act=save] span');if(b)b.textContent='Saved'
}
function change(label,fn,actor='Founder'){
  handoff.revoke()
  const before=structuredClone(d)
  try{
    fn()
    d.rev++
    d.audit.push({date:today(),rev:d.rev,label,actor})
    validate(d)
  }catch(e){d=before;throw e}
  past.push(before)
  if(past.length>35)past.shift()
  prepared=null
  render()
}
function recent(){
  const drafts=[]
  for(let i=0;i<localStorage.length;i++){
    const k=localStorage.key(i)
    if(k?.startsWith('builder:'))try{drafts.push(validate(JSON.parse(localStorage.getItem(k))))}catch{}
  }
  return drafts
}
function menu(){
  show('Your drafts',`${d?`<div class="line">${button('save','Save draft','save','outline')}${button('private','Download private draft','lock','outline')}${button('new','New list','add')}</div>`:''}
    <p class="muted">Saved in this browser</p>
    ${recent().map(x=>`<div class="row divide">${button('load',x.title,'folder','link',x.id)}<small>Revision ${x.rev}</small></div>`).join('')||'<p>No saved drafts yet.</p>'}
    ${button('import','Open a draft file','folder','outline')}
    ${d?`<details><summary>Changes and exports</summary>${[...d.audit,...d.history].sort((a,b)=>b.rev-a.rev).slice(0,40).map(a=>`<p>r${h(a.rev)} · ${h(a.label)} · ${h(a.actor||a.date)}</p>`).join('')||'<p>First draft</p>'}</details>`:''}
    ${button('help','How it works','help','link')}`)
}
function guard(action){
  if(d&&(editing||saved!==JSON.stringify(d))&&!confirm('Leave this draft and discard unsaved changes?'))return
  action()
}
window.addEventListener('beforeunload',e=>{if(d&&(editing||saved!==JSON.stringify(d))){e.preventDefault();e.returnValue=true}})
function help(){
  show('How it works',`<p>Describe your topic, audience and projects. Try “Awesome Robotics Integration for engineers. Include ROS 2, MoveIt, Gazebo and OpenCV.”</p>
    <p>Builder uses local rules and a snapshot of ${index.sources.length} Awesome Lists. It matches projects and topics, then proposes an outline. Use Add sources for names, Markdown links or URLs. Each new project needs a public HTTPS address before inclusion.</p>
    <p>Select text to edit it. Inspect source rows, add suggestions, or defer a project. Save explicitly, or download a private draft to move between browsers. Publish creates a public file set for review.</p>
    <p><b>Browser agent</b> · ${toolState?.registered.length?toolState.registered.length+' read tools registered via '+toolState.provider+'.':'Manual editing available. WebMCP registration '+(toolState?.provider||'pending')+'.'} Ask a compatible browser agent to research the draft and fill an open form. Only share what you want the agent to see.</p>
    <small>Source sample · ${h(index.date)}. Entries may include hosted products. Check eligibility and upstream licenses before publication.</small>`)
}
function top(a,label,i){
  return `<button data-act="${a}" aria-label="${label}" title="${label}" ${a==='undo'&&!past.length?'disabled':''}>${icon(i)}<span>${label}</span></button>`
}
function titleEdit(tag,text,act,key='',cls=''){
  return `<${tag} class="${cls}"><span tabindex="0" class="editable" role="button" data-act="${act}" data-v="${key}" aria-label="Edit ${h(text)}">${h(text)}${icon('edit')}</span></${tag}>`
}
function entry(x){
  const evidence=x.refs.length
  return `<div class="entry" id="p-${x.id}">
    <div class="row"><div class="line">${titleEdit('h3',x.name,'entry',x.id,'name')}
    ${x.status==='review'?'<span class="tag warn">Needs review</span>':''}
    ${x.misses?'<span class="tag warn">Check link</span>':''}</div>
    <button class="compact" data-act="entry" data-v="${x.id}" aria-label="Edit details for ${h(x.name)}">${icon('edit')}</button></div>
    <p>${h(x.description||'Add a short recommendation.')}</p>
    <div class="line muted">${x.url?anchor(x.url,new URL(x.url).hostname):'URL needed'} · ${h(x.origin)}
    ${evidence?button('refs',evidence+' source'+(evidence===1?'':'s'),'book','compact',x.id):''}
    ${x.status==='review'&&x.url?button('include','Include','check','compact',x.id):''}
    ${button('exclude','Exclude','','compact',x.id)}</div>
    <div id="slot-${x.id}"></div></div>`
}
function block(s){
  const rows=visible().filter(x=>x.section===s.id)
  return `<section class="block" id="p-${s.id}">
    <div class="row">${titleEdit('h2',s.title,'section',s.id)}${button('add','Project','add','compact',s.id)}</div>
    ${s.rule?`<p class="muted">${h(s.rule)}</p>`:''}
    <div id="slot-${s.id}"></div>
    ${rows.map(entry).join('')||'<p class="muted">Add a project or select the heading to merge this section.</p>'}
  </section>`
}
function sidebar(){
  const ranks=rankSources(index,d.brief,d.items.filter(x=>x.seed)).filter(r=>!d.ignored.includes(r.s.repo))
  for(const repo of d.citations){
    const s=index.sources.find(s=>s.repo===repo)
    if(s&&!ranks.some(r=>r.s===s))ranks.unshift({s,overlap:[]})
  }
  const picks=suggest(d,index,'',d.citations.find(repo=>!d.ignored.includes(repo))||'',3)
  const overlap=d.items.find(x=>x.seed&&new Set(x.refs.filter(r=>!d.ignored.includes(r.repo)).map(r=>r.repo)).size>1)
  const needs=visible().filter(x=>x.status==='review')
  const changes=freshness(d,index)
  return `<aside id="research">
    ${needs.length||changes.length?`<div class="box stack"><h3>Review changes</h3>
      ${changes.length?button('refresh',changes.length+' source changes','','link'):''}
      ${needs.length?button('review',needs.length+' proposals','','link'):''}</div>`:''}
    <div class="box stack">
      <div class="line">${icon('book')}<h2>Research</h2></div>
      <p class="muted">${ranks.length} related lists from a sample of ${index.sources.length} · ${h(index.date)}</p>
      ${overlap?`<p>${button('refs',overlap.name,'','link',overlap.id)} appears in ${new Set(overlap.refs.filter(r=>!d.ignored.includes(r.repo)).map(r=>r.repo)).size} lists. Compare their sections before placing it.</p>`:''}
      ${ranks.slice(0,3).map(({s,overlap})=>`<div class="divide">${button('source',s.name,'','link',s.repo)}<p class="muted">${overlap.length} seed matches · ${s.entries.length} sampled</p></div>`).join('')}
      ${button('sources','Explore all sources','search','outline')}
    </div>
    <div class="box stack"><h2>Consider adding</h2>
    ${picks.map(x=>`<div class="divide"><h3>${anchor(x.url,x.name)}</h3><small>${h(x.group)}</small><br>${button('pick','Review project','add','compact',x.url)}</div>`).join('')||'<p>Try another source or add your own links.</p>'}
    ${button('discover','Find more projects','search','outline')}</div>
  </aside>`
}
function render(){
  editing=null
  start.hidden=!!d;workspace.hidden=!d;document.body.classList.toggle('editing',!!d)
  if(d)$('#create').removeAttribute('toolname')
  else $('#create').setAttribute('toolname','builder_start')
  if(!d){
    workspace.innerHTML='';nav.innerHTML=firstNav;document.title='Awesome List Builder'
    return
  }
  document.title=d.title+' · Awesome List Builder'
  nav.innerHTML=top('undo','Undo','undo')+top('open','Drafts','folder')+top('save',saved===JSON.stringify(d)?'Saved':'Save','save')+button('publish','Publish','','primary')
  const hidden=d.items.length-visible().length
  workspace.innerHTML=`<article>
    <div class="meta"><span class="tag">Draft · r${d.rev}</span> ${d.items.filter(available).length} included · ${d.sections.length} sections
    ${button('brief','Edit brief','edit','compact')}${button('sources','Sources','book','compact')}</div>
    ${titleEdit('h1',d.title,'brief')}
    ${titleEdit('p',d.intro||'Add an introduction','brief','','intro')}
    <div id="slot-brief"></div>
    <div class="findline">${icon('search')}<input type="search" id="filter" placeholder="Find in this list" aria-label="Find in this list">
    <select id="jump" aria-label="Jump to section"><option value="">Jump to section</option>${sections().map(([k,v])=>`<option value="${k}">${h(v)}</option>`).join('')}</select></div>
    <div class="line" style="margin-top:14px">${button('add','Project','add','outline')}${button('section','Section','add','outline')}${button('review','Review entries','check','compact')}${button('rehearse','Try search','search','compact')}</div>
    <div id="slot-new"></div><p id="empty" hidden>No matching projects.</p>
    ${d.sections.map(block).join('')}
    <div class="divide line">${button('section','Add section','add','compact')}
    ${hidden?button('hidden',hidden+' excluded or deferred','','compact'):''}
    ${button('checks','Link checks','link','compact')}</div>
  </article>${sidebar()}`
}


const urlAttrs='type="url" maxlength="1400" placeholder="https://"'
function edit(kind,k='',targetSection=''){
  if(editing)throw Error('Apply or cancel the open edit first.')
  const item=findItem(k),s=findSection(k)
  const host=$('#slot-'+(kind==='brief'?'brief':k||'new'))||$('#slot-new')
  const rev=d.rev
  let body,title,description
  if(kind==='brief'){
    title='Publication brief';description='Propose changes to the brief and public heading. Preserve founder instructions.'
    body=field('title','List title',d.title,'required maxlength="180"')+area('intro','Public introduction',d.intro)+
      area('brief','Research brief · private',d.brief,3,5000)+field('audience','Audience',d.audience)+
      field('eligibility','Eligibility rule',d.eligibility)+field('exclusions','Exclusions',d.exclusions)+field('cadence','Review cadence',d.cadence)+
      '<small>Changing a rule flags existing entries for review. Your decisions and text stay intact.</small>'
  }else if(kind==='section'){
    title=s?'Edit section':'Add section';description='Prepare the title, order and inclusion rule for this section. The founder applies changes.'
    body=field('title','Section title',s?.title,'required maxlength="110"')+area('rule','Inclusion rule',s?.rule,2,500)
    if(s)body+=select('position','Position',k,sections().map(([v,t],i)=>[v,(i+1)+' · '+t]))+
      select('merge','Merge all '+d.items.filter(x=>x.section===k).length+' entries into','',[['','Keep separate'],...sections().filter(([v])=>v!==k)])
  }else{
    title=item?'Edit project':'Add project'
    description='Prepare one project with a direct HTTPS link, an original summary and evidence. The founder reviews before applying.'
    const x=item||{}
    body=field('name','Project',x.name,'required maxlength="160"')+field('url','Project URL',x.url,urlAttrs)+
      area('description','Public description',x.description)+
      '<div class="two">'+select('section','Section',x.section||targetSection,sections())+select('status','Decision',x.status||'included',Object.entries(options))+'</div>'+
      field('evidence','Public evidence URL',x.evidence,urlAttrs)+area('reason','Why this decision? · private',x.reason,2)+
      field('revisit','Revisit when · private',x.revisit)+
      (x.refs?.length?`<details><summary>Source rows (${x.refs.length})</summary>${refs(x)}</details>`:'')
  }
  close()
  host.innerHTML=`<form class="editor stack" id="edit" toolname="builder_${kind}" tooldescription="${h(description)}"><h3>${title}</h3>
   <small>Revision ${rev} · ${h(item?.origin||'Editable proposal')}</small>${body}<p role="alert"></p>
   <div class="line end"><button type="reset">Cancel</button><button class="outline" type="reset" data-restore="1">Reset</button><button class="primary">Apply changes</button></div></form>`
  const form=$('#edit')
  editing={kind,k,rev,form}
  form.onreset=e=>{
    if(form.querySelector('[data-restore]')===document.activeElement){form.querySelectorAll('[data-agent]').forEach(el=>delete el.dataset.agent);form.querySelector('.agent-note')?.remove();return}
    queueMicrotask(()=>{host.replaceChildren();editing=null;$('#p-'+k+' .editable')?.focus({preventScroll:true})})
  }
  form.querySelector('input').focus({preventScroll:true})
  host.scrollIntoView({block:'nearest'})
}
function apply(values,actor){
  const {kind,k,rev}=editing
  if(rev!==d.rev)throw Error('This proposal uses an earlier edition. Cancel and reopen to refresh.')
  let key=k,rule=false
  change('Edited '+kind,()=>{
    if(kind==='brief'){
      if(d.eligibility!==values.eligibility||d.exclusions!==values.exclusions)rule=true
      for(const name of ['title','intro','brief','audience','eligibility','exclusions','cadence'])d[name]=values[name]
    }else if(kind==='section'){
      if(!k){
        if(d.sections.some(s=>s.title.toLowerCase()===values.title.toLowerCase()))throw Error('Choose a new section name.')
        key=section(d,values.title)
      }
      const s=findSection(key)
      if(values.merge){merge(d,k,values.merge);key=values.merge;rule=!!findSection(key).rule}
      else{
        if(s.rule!==values.rule)rule=true
        s.title=values.title;s.rule=values.rule
        if(k&&values.position!==k){
          const pos=d.sections.findIndex(x=>x.id===values.position)
          d.sections.splice(d.sections.indexOf(s),1)
          d.sections.splice(pos,0,s)
        }
      }
    }else{
      if(!k&&values.url&&d.items.some(x=>safe(x.url)===safe(values.url)))throw Error('This project already has an entry.')
      const x=findItem(k)||add(d,{name:values.name},findSection(values.section).title)
      key=x.id
      if(x.url!==values.url){x.misses=0;delete x.lastCheck;delete x.checked}
      Object.assign(x,values,{origin:actor,date:today()})
    }
    if(rule)for(const x of d.items)if(x.status==='included'&&(kind==='brief'||x.section===key))x.status='review'
  },actor)
  const target=$('#p-'+key+' .editable')||$('article h1 .editable')
  target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'})
  notify(rule?'Rule changed. Review the affected projects together.':'Changes applied.')
}
function sourceList(){
  const priority=rankSources(index,d.brief,d.items.filter(x=>x.seed))
  const other=index.sources.filter(s=>!priority.find(r=>r.s===s))
  show('Source lists',`<p>Browse ${index.sources.length} pinned lists. The sample covers selected Markdown links. Source licenses describe the lists themselves.</p>
  <input id="sourceFilter" type="search" aria-label="Filter sources" placeholder="Filter by topic or name">
  ${[...priority,...other.map(s=>({s,overlap:[],hit:[]}))].map(({s,overlap,hit})=>`<div class="divide src" data-terms="${h(s.tags.join(' ').toLowerCase())}">
    ${button('source',s.repo,'','link',s.repo)}
    <p class="muted">${d.ignored.includes(s.repo)?'Excluded · ':''}${s.entries.length} projects · ${overlap.length} seed matches · ${h(hit.join(', '))}</p></div>`).join('')}`)
  $('#sourceFilter').oninput=e=>all('.src').forEach(el=>el.hidden=!(el.textContent.toLowerCase()+' '+el.dataset.terms).includes(e.target.value.toLowerCase()))
}
function source(repo){
  const s=index.sources.find(x=>x.repo===repo)
  const hits=d.items.filter(x=>x.seed&&x.refs.some(r=>r.repo===repo))
  const groups=[...new Set(s.entries.map(e=>e.section))].filter(Boolean)
  show(s.name,`<p>${anchor(s.url+'/blob/'+s.revision+'/'+s.path,s.repo)} · ${h(s.date)} · ${h(s.license)}</p>
    <p>${s.entries.length} of ${s.coverage.total} recognized links sampled · ${s.coverage.skipped} skipped. Matched seeds include ${hits.map(x=>h(x.name)).join(', ')||'none'}.</p>
    <form id="source" class="stack" data-repo="${h(repo)}" data-rev="${d.rev}" toolname="builder_source" tooldescription="Propose research and citation preferences for the open source list.">
    ${select('research','Discovery',d.ignored.includes(repo)?'no':'yes',[['yes','Use for suggestions'],['no','Exclude this list']])}
    ${yn('cite','Credit this list in the publication',d.citations.includes(repo))}
    ${select('borrow','Borrow a section heading','',[['','Keep current sections'],...groups.map(t=>[t,t])])}
    <div class="line"><button class="primary">Apply choices</button>${button('discover','Browse entries','search','outline',repo)}</div></form>
    <details><summary>Inspect imported rows</summary>${s.entries.map(e=>`<p class="divide">${anchor(e.url,e.name)} · ${anchor(rowUrl(s,e),e.section+' · L'+e.line)}</p>`).join('')}</details>${button('sources','All source lists','','link')}`)
}
let suggestions=[]
function discover(repo='',url=''){
  if(d.ignored.includes(repo))throw Error('Allow this source before adding its suggestions.')
  show('Find projects',`<p class="muted">${h(repo||'Search across all enabled sources. Empty searches use the publication brief.')}</p>
    <input type="search" id="terms" aria-label="Search candidates" placeholder="Project, topic or section">
    <div id="choices" class="stack"></div><div class="line">${button('collect','Add to review','add','primary')}${button('sources','Explore sources','','outline')}</div>`)
  function results(){
    suggestions=suggest(d,index,$('#terms').value,repo,repo?200:40)
    if(url)suggestions=suggestions.filter(x=>x.url===url)
    $('#choices').innerHTML=suggestions.map((x,i)=>`<div class="divide">
      ${yn('pick'+i,x.name,!!url)}
      <p class="muted">${anchor(x.url,x.group)} · ${anchor(x.refs[0].link,x.refs[0].repo)}</p></div>`).join('')||'<p>No new matches. Try another topic or add a project directly.</p>'
    $('[data-act="collect"]').disabled=!suggestions.length
  }
  $('#terms').oninput=()=>{url='';results()}
  results()
}
function review(mode='review'){
  const items=mode==='hidden'?d.items.filter(x=>['deferred','excluded'].includes(x.status)):visible()
  const pending=items.filter(x=>x.status==='review'&&x.url)
  show(mode==='hidden'?'Excluded and deferred':'Review entries',`<p>Choose projects to change together. Inspect evidence before accepting a group. Entries with missing URLs need a correction.</p>
    <form class="stack" id="batch">
    ${yn('all','Select all with a project URL')}
    <p id="decisionCount" class="muted" aria-live="polite"></p><div class="line"><button class="primary" name="action" value="included">Include selected</button><button class="outline" name="action" value="excluded">Exclude selected</button></div>
    ${items.map(x=>`<div class="divide">${yn(x.id,x.name,pending.includes(x))}
      <small>${h(findSection(x.section).title)} · ${options[x.status]} · ${button('entry',visible().includes(x)?'Edit':'Reconsider','','link',x.id)}</small>
      <p>${h(x.description)}</p><p>${h(x.reason)} ${x.revisit?'Revisit when '+h(x.revisit):''}</p>
      <details><summary>Evidence</summary>${anchor(x.url,x.url||'URL needed')}${refs(x)}</details></div>`).join('')||'<p>There are no entries in this group.</p>'}</form>`)
  $('#batch [name=all]').onchange=e=>items.forEach(x=>$('#batch [name='+x.id+']').checked=!!x.url&&e.target.checked)
  $('#batch').onchange=()=>{
    const n=items.filter(x=>x.url&&$('#batch [name='+x.id+']').checked).length
    $('#decisionCount').textContent=n+' selected · Include adds them to the public edition. Exclude keeps them private.'
    all('#batch button[name=action]').forEach(b=>b.disabled=!n)
  }
  $('#batch').onchange()
}
function refresh(){
  const changes=freshness(d,index)
  show('Source changes',changes.map((x,i)=>`<div class="divide stack"><h3>${h(findItem(x.id).name)}</h3>
    <p>${anchor(x.prior.link,x.prior.section)} · ${x.newRef?anchor(x.newRef.link,x.newRef.section):'Missing from the current sample'}</p>
    <p>Current destination · ${anchor(findItem(x.id).url,findItem(x.id).url)}</p>
    ${x.newRef?`<p>Source destination · ${anchor(x.url,x.url)}</p>${button('rebase','Update citation only','','outline',i)}`:''}
    ${button('keep','Keep my version','','outline',i)}</div>`).join('')||'No source changes.')
}
function rehearse(){
  const p=project(d)
  if(!p.doc.items.length)throw Error('Include at least one project to try search.')
  const engine=WebMCPlet.create(p.doc,{prefix:'list'})
  show('Search this edition',`<p>Try the same index a visiting agent will use. Only included entries appear.</p>
    <input id="previewSearch" type="search" placeholder="Search by keyword" aria-label="Search included projects">
    <div id="hits" class="stack"></div>`)
  const run=()=>{
    const found=engine.find({query:$('#previewSearch').value.slice(0,155)})
    $('#hits').innerHTML=`<small>${found.total} results · up to 12 shown</small>`+found.items.map(x=>`<div class="divide">${anchor(x.url,x.name)} · ${h(findSection(x.sections[0]).title)}<p>${h(x.description)}</p>
      <details><summary>Agent result · list_get</summary><pre>${h(JSON.stringify(engine.get({id:x.id}),null,2))}</pre></details></div>`).join('')
  }
  $('#previewSearch').oninput=run;run()
}

function publish(){
  const included=d.items.filter(available)
  const held=d.items.filter(x=>x.status==='review'||x.misses===2)
  const missing=included.filter(x=>!x.description)
  const check=included.filter(x=>x.misses===1)
  show('Publish',`<div class="line"><b>${included.length} included</b> · ${d.items.length-included.length} omitted · r${d.rev}</div>
   ${held.length?`<details><summary>Pending or unavailable · ${held.length}</summary>${held.map(x=>h(x.name)).join(', ')}</details>`:''}
   ${missing.length?`<p class="muted">Missing summaries · ${missing.map(x=>h(x.name)).join(', ')}</p>`:''}
   ${check.length?`<p class="danger">Provisional · ${check.map(x=>h(x.name)).join(', ')}</p>`:''}
   <form class="stack" id="publication" toolname="builder_settings" tooldescription="Prepare a local publication review. Settings are editable. Only the founder can export.">
   ${select('destination','Destination',d.destination||'zip',[['zip','Portable source and website (.zip)'],['publisher','Jumper Publisher · Cloudflare handoff'],['github','GitHub Pages · repository bundle']])}
   <p class="muted" id="how"></p>
   <div id="provider">${field('target','Target account and project',d.target||'','maxlength="140" placeholder="owner/project"')}</div>
   <div class="two">${field('publisher','Publisher',d.publisher,'placeholder="Your name or agency" maxlength="140"')}${select('license','Editorial license',d.license,['All rights reserved','CC BY 4.0','CC0 1.0'].map(x=>[x,x]))}</div>
   ${field('address','Site address, if known',d.address,urlAttrs)}
   <details><summary>Credits and contribution settings</summary><div class="stack">
   ${field('homepage','Publisher homepage',d.homepage,urlAttrs)}${field('contact','Public contact',d.contact)}
   ${area('contribution','Contribution policy',d.contribution,2)}</div></details>
   <small>Includes search, three WebMCPlet tools and public source credits. Check rights to any reused material.</small>
   <button class="primary" ${!included.length?'disabled':''}>Review files</button></form>
   ${!included.length?'<p>Include at least one project with a link to export.</p>':''}
   ${button('private','Download private draft','lock','link')}`)
  const dest=$('[name=destination]')
  dest.onchange=()=>{
    $('#provider').hidden=dest.value==='zip'
    $('#provider input').disabled=dest.value==='zip'
    $('#provider input').placeholder=dest.value==='github'?'GitHub owner/repository':'Publisher account/project'
    $('#how').textContent=({
    zip:'Includes a ready-to-serve site folder. Everything is built in your browser.',
    publisher:'Download a site-only ZIP. Attach it to your connected Publisher chat, stage it privately and confirm the address there.',
    github:'Includes a manual Pages workflow. Review the commit or pull request on GitHub before running it.'
  })[dest.value]}
  dest.onchange()
}
async function prepare(v,actor){
  const form=$('#publication')
  if(!form||!d)return
  if(v.target&&!/^[a-zA-Z0-9][a-zA-Z0-9_.-]*\/[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(v.target))throw Error('Use account/project, or leave the target blank for a download.')
  if(Object.entries(v).some(([k,val])=>d[k]!==val))change('Publication settings',()=>Object.assign(d,v),actor)
  const snapshot=d,rev=d.rev
  const p=project(d)
  const problems=WebMCPlet.validate(p.doc)
  if(problems.length)throw Error(problems[0])
  const files=output(p,await assets(),v.destination)
  const hash=await digest(JSON.stringify([v.destination,files]))
  if(snapshot!==d||rev!==d.rev||form!==$('#publication')||!panel.open||JSON.stringify(formValues(form))!==JSON.stringify(v))throw Error('Settings changed. Review the current files again.')
  const prior=d.history.filter(x=>x.destination===v.destination).at(-1)
  const previous=new Map((prior?.items||[]).map(x=>[x.id,x]))
  const changes=p.doc.items.filter(x=>JSON.stringify(x)!==JSON.stringify(previous.get(x.id)))
  const removed=[...previous.values()].filter(x=>!p.doc.items.some(y=>y.id===x.id))
  const filename=slug(p.doc.list.title)+'-'+v.destination+'.zip'
  const msg=v.destination==='publisher'?`Stage ${filename} privately with Jumper Publisher. Match its SHA-256 before import. Show the candidate, exact account, visibility, public file list and destination${v.address?' ('+v.address+')':''}. Ask me to confirm publication. Use a new project unless I select an existing one.`:''
  const payload=zip(files),checksum=await digestBytes(payload)
  if(snapshot!==d||rev!==d.rev||form!==$('#publication')||!panel.open||JSON.stringify(formValues(form))!==JSON.stringify(v))return
  prepared={files,payload,filename,rev,hash,checksum,items:p.doc.items,destination:v.destination,target:v.target}
  const share=v.destination!=='zip'&&v.target&&toolState?.registered.includes('builder_export')
  show('Review your export',`<div><b>${h(d.title)}</b><p>${h(d.publisher||'Publisher unspecified')} · ${h(d.license)}</p><small>${h(d.address||'Site address resolves when hosted')} · revision ${d.rev}</small></div>
    <details open><summary>${p.doc.items.length} public projects · ${d.items.length-p.doc.items.length} omitted</summary>
    <div class="review-scroll">${p.doc.sections.map(s=>`<h3>${h(s.title)}</h3>${p.doc.items.filter(x=>x.sections.includes(s.id)).map(x=>`<p>${anchor(x.url,x.name)} · ${h(x.description)}</p>`).join('')}`).join('')}</div></details>
    ${prior?`<details><summary>${changes.length} new or changed · ${removed.length} removed</summary>${changes.concat(removed).map(x=>h(x.name)).join(', ')}</details>`:''}
    <details><summary>Public files · ${Object.keys(files).length}</summary>${Object.keys(files).map((name,i)=>button('inspect',name,'','link',i)).join('<br>')}<pre id="textfile"></pre></details>
    <small>ZIP SHA-256 · ${checksum}</small>
    ${msg?area('handoff','Message for Publisher',msg+' SHA-256 '+checksum,5):''}
    ${v.destination==='github'?'<p>Unzip into a dedicated repository. Review the diff, enable GitHub Actions for Pages, then run Publish reviewed Awesome List. Existing editions should use a pull request.</p>':''}
    ${v.target?'<p>Proposed target · <b>'+h(v.target)+'</b></p>':''}
    ${share?'<div class="stack box"><p>Let your browser agent read this exact ZIP while the panel is open. Confirm any transfer and publication separately with your provider.</p>'+button('share','Allow agent to read ZIP','lock','outline')+'<p id="grant" role="status"></p></div>':''}
    <p>Downloading creates local files. Hosting requires confirmation with the selected provider.</p>
    <div class="actions">${button('publish','Edit settings','','outline')}${button('download','Approve and download','','primary')}</div>`)
}
async function digestBytes(b){
  const buf=await crypto.subtle.digest('SHA-256',await b.arrayBuffer())
  return Array.from(new Uint8Array(buf),n=>n.toString(16).padStart(2,'0')).join('')
}
function checks(){
  show('Link checks',`<p>Record an independent observation for a project. Two separate 404 or 410 responses remove it from the public edition. A success restores it. Timeouts and rate limits leave the decision open.</p>
  <form class="stack" id="checks">
  ${select('project','Project','',d.items.filter(x=>x.url).map(x=>[x.id,x.name+' · '+(x.lastCheck||'Unchecked')]))}
  <p id="checkUrl"></p>
  ${select('result','Observed result','',[['ok','Reachable'],['404','404 · Missing'],['410','410 · Gone'],['unknown','Inconclusive']])}
  <button class="primary">Record observation</button></form>`)
  const pick=$('#checks select')
  pick.onchange=()=>{const x=findItem(pick.value);$('#checkUrl').innerHTML=x?anchor(x.url,x.url):'Add a project first.'}
  pick.onchange()
}
function formValues(f){
  return Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,v.trim()]))
}
async function submit(f,v,submitter,actor){
  if(f.id==='create'){
    if(!v.brief)throw Error('Describe your list or pick an example.')
    await dataReady
    if(v.brief!==f.elements.brief.value.trim()||d)throw Error('The brief changed. Please try again.')
    load(draft(v.brief,index,attachments))
  }else if(f.id==='edit')apply(v,actor)
  else if(f.id==='publication')await prepare(v,actor)
  else if(f.id==='attachment'){
    attachments=v.links
    $('#attached').hidden=!attachments
    $('#attached').innerHTML=button('attach',attachments.split('\n').filter(Boolean).length+' attached lines','clip','compact')
    close()
  }else if(f.id==='batch'){
    const picked=d.items.filter(x=>v[x.id]&&x.url)
    if(!picked.length)throw Error('Select projects with a URL.')
    change('Batch · '+picked.length+' '+submitter.value,()=>picked.forEach(x=>x.status=submitter.value))
    close();notify(picked.length+' decisions applied.')
  }else if(f.id==='source'){
    if(Number(f.dataset.rev)!==d.rev)throw Error('Reopen this source to refresh the revision.')
    const repo=f.dataset.repo
    change('Source preferences · '+repo,()=>{
      for(const name of ['ignored','citations'])d[name]=d[name].filter(x=>x!==repo)
      if(v.research==='no')d.ignored.push(repo)
      else if(v.cite)d.citations.push(repo)
      if(v.borrow)section(d,v.borrow)
    },actor);close()
  }else if(f.id==='checks'){
    const x=findItem(v.project)
    if(!x)throw Error('Choose a project.')
    if(['404','410'].includes(v.result)&&x.misses&&x.checked===today())throw Error('Use a separate observation on another date.')
    change('Link check · '+x.name+' · '+v.result,()=>{
      if(v.result==='ok')x.misses=0
      else if(v.result!=='unknown'){x.misses=Math.min(2,(x.misses||0)+1);x.checked=today()}
      x.lastCheck=today()+' '+v.result
    })
    close()
  }
  return {ok:true,revision:d?.rev,items:d?.items.length}
}
document.addEventListener('submit',e=>{
  e.preventDefault()
  const task=submit(e.target,formValues(e.target),e.submitter,e.agentInvoked?'Agent proposal reviewed':'Founder')
    .catch(err=>{problem(err);return {ok:false,error:err.message}})
  if(e.agentInvoked&&e.respondWith)e.respondWith(task)
})
function filter(){
  const q=$('#filter').value.trim().toLowerCase()
  let count=0
  for(const s of d.sections){
    let hits=0
    for(const x of visible().filter(x=>x.section===s.id)){
      const el=$('#p-'+x.id)
      el.hidden=!!q&&![x.name,x.description,x.url,s.title].join(' ').toLowerCase().includes(q)
      if(!el.hidden){hits++;count++}
    }
    $('#p-'+s.id).hidden=!!q&&!hits
  }
  $('#empty').hidden=!q||!!count
}
function status(k,status){
  const x=findItem(k)
  change(options[status]+' · '+x.name,()=>x.status=status)
  notify(x.name+' · '+options[status]+'. Undo is available.')
}
async function act(a,v){
  if(editing&& !['close','help','refs','home','new','open','sources','source','load','import'].includes(a))throw Error('Apply or cancel the current edit first.')
  switch(a){
    case 'close':return close()
    case 'help':return help()
    case 'open':return menu()
    case 'home':if(!d)return;return menu()
    case 'new':return guard(()=>{d=null;editing=null;close();attachments='';$('#attached').hidden=true;$('#create').reset();render();window.scrollTo(0,0)})
    case 'load':return guard(()=>load(JSON.parse(localStorage.getItem('builder:'+v))))
    case 'import':return $('#file').click()
    case 'attach':return show('Add sources',`<form class="stack" id="attachment"><p>Paste project names, public HTTPS links or Markdown entries, one per line. Matching lists in the index receive credit.</p>${area('links','Project names and links',attachments,7,20000)}<button class="primary">Apply sources</button></form>`)
    case 'save':save();return close()
    case 'private':return download(slug(d.title)+'.draft.json',new Blob([JSON.stringify(d,null,2)],{type:'application/json'}))
    case 'undo':{
      if(!past.length)return
      const rev=d.rev
      d=past.pop();d.rev=rev+1;d.audit.push({rev:d.rev,date:today(),label:'Undo'})
      render();return notify('Last change undone.')
    }
    case 'brief':case 'section':return edit(a,v)
    case 'entry':return edit(a,v,findItem(v).section)
    case 'add':return edit('entry','',v||d.sections[0].id)
    case 'exclude':return status(v,'excluded')
    case 'include':return status(v,'included')
    case 'refs':{
      const x=findItem(v)
      return show(x.name,`<p>Matches by project URL or normalized name. Check identity against the project.</p>${refs(x)}${button('entry','Edit project','edit','outline',v)}`)
    }
    case 'sources':return sourceList()
    case 'source':return source(v)
    case 'pick':return discover(d.citations.find(repo=>!d.ignored.includes(repo))||'',v)
    case 'discover':return discover(v)
    case 'collect':{
      const selected=suggestions.filter((x,i)=>$('[name=pick'+i+']')?.checked)
      if(!selected.length)throw Error('Select a project first.')
      change('Added '+selected.length+' candidates',()=>selected.forEach(x=>candidate(d,x)))
      close();return review()
    }
    case 'refresh':return refresh()
    case 'keep':case 'rebase':{
      const c=freshness(d,index)[Number(v)]
      change('Reviewed '+c.source,()=>{
        if(a==='rebase')Object.assign(c.prior,c.newRef)
        else c.prior.reviewed=index.sources.find(s=>s.repo===c.source).revision
      })
      return refresh()
    }
    case 'review':case 'hidden':return review(a)
    case 'checks':return checks()
    case 'rehearse':return rehearse()
    case 'publish':return publish()
    case 'inspect':$('#textfile').textContent=Object.values(prepared.files)[Number(v)];return
    case 'share':{
      if(!prepared||prepared.rev!==d.rev)throw Error('Review this edition again.')
      handoff.approve(prepared)
      $('[data-act=share]').disabled=true
      $('#grant').textContent='Access granted. Ask your browser agent to read builder_export, verify the ZIP and show the proposed '+(prepared.destination==='github'?'pull request':'private candidate')+' for '+prepared.target+'. Close this panel to revoke access.'
      return
    }
    case 'download':{
      if(!prepared||prepared.rev!==d.rev)throw Error('Review this edition again.')
      const {payload,filename,hash,items,destination,checksum}=prepared
      prepared=null
      download(filename,payload)
      d.history.push({date:today(),rev:d.rev,label:'Export · '+filename,destination,hash,items,checksum})
      d.history=d.history.slice(-8);$('[data-act=save] span').textContent='Save'
      close();return notify('ZIP prepared. Save the private draft to keep export history.')
    }
  }
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act],[data-example]')
  if(!el)return
  if(el.dataset.example){
    $('#create textarea').value=examples[el.dataset.example]
    $('#create textarea').focus();return
  }
  if(!e.isTrusted&&['share','download'].includes(el.dataset.act))return
  act(el.dataset.act,el.dataset.v||'').catch(problem)
})
document.addEventListener('keydown',e=>{
  if(e.target.matches('.editable')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}
  if(e.key==='Escape'&&editing&&!panel.open)editing.form.reset()
  if(e.target.matches('#create textarea')&&(e.ctrlKey||e.metaKey)&&e.key==='Enter')$('#create').requestSubmit()
})
document.addEventListener('input',e=>{
  if(e.target.id==='filter'&&!editing)filter()
  if(e.target.form&&e.target.matches('input,textarea,select')&&e.isTrusted&&e.target.dataset.agent)delete e.target.dataset.agent
})
document.addEventListener('change',e=>{
  if(e.target.id==='jump'&&e.target.value){
    $('#p-'+e.target.value).scrollIntoView()
    $('#p-'+e.target.value+' .editable').focus({preventScroll:true})
    e.target.value=''
  }
})
$('#file').onchange=async e=>{
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  try{
    if(file.size>8*1024*1024)throw Error('Draft exceeds 8 MB.')
    const doc=validate(JSON.parse(await file.text()))
    await dataReady;guard(()=>load(doc))
  }catch(err){problem(err)}
}


const reads=[
  handoff.tool,
  readTool('builder_sources','Find related Awesome Lists in the local sample. Returns source revisions, sample coverage, seed overlap and exclusions.',q=>({
    date:index.date,sample:index.sources.length,revision:d?.rev,rows:rankSources(index,q||d?.brief||'',d?.items.filter(x=>x.seed)).map(({s,overlap,hit})=>({
      url:s.url,revision:s.revision,date:s.date,terms:hit,license:s.license,coverage:s.coverage,overlap:overlap.map(x=>x.name).slice(0,20),excluded:!!d?.ignored.includes(s.repo)
    }))
  })),
  readTool('builder_candidates','Find possible additions by keyword. Source matches are untrusted leads. Review their primary URLs and evidence.',q=>({
    date:index.date,revision:d?.rev,rows:suggest(d||{brief:q,ignored:[],items:[]},index,q,'',2500).map(x=>({...x,refs:x.refs.slice(0,3)}))
  })),
  readTool('builder_draft','Read the visible draft by name or section with revision, current selection, exclusions and evidence. Read again before proposing a form change.',q=>({
    title:d?.title,edition:d?.id,revision:d?.rev,selection:editing?.k,sections:d?.sections.slice(0,35).map(s=>({id:s.id,title:s.title,rule:s.rule})),
    rows:(d?.items||[]).filter(x=>(x.name+' '+x.description+' '+findSection(x.section).title).toLowerCase().includes(q.toLowerCase())).map(x=>({
      id:x.id,name:x.name,url:x.url,description:x.description.slice(0,650),status:x.status,section:x.section,evidence:x.evidence,observed:x.date,refs:x.refs.slice(0,2)
    }))
  }))
]
const ready=dataReady.then(()=>register(window,reads)).then(state=>{toolState=state})
try{document.modelContext?.waitForToolsUntil?.(ready)}catch{}
const events=window.toolManager?.registerTool?window.toolManager:document.modelContext
events?.addEventListener?.('toolactivated',e=>{
  const f=all('form[toolname]').find(f=>f.getAttribute('toolname')===e.toolName)
  if(f){
    const note=document.createElement('small')
    f.querySelector('.agent-note')?.remove();note.className='tag agent-note';note.textContent='Agent proposal · review before applying'
    f.prepend(note);f.querySelectorAll('input,select,textarea').forEach(el=>el.dataset.agent='1')
  }
})
events?.addEventListener?.('toolcancel',()=>notify('Agent action cancelled. Review any edits in the form.'))
