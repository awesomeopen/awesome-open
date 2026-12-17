import {pagesPlan,verifyPages} from './pages.mjs'
import {editorial} from './guides.mjs'
import {xray} from './xray.mjs'
import {entryDescription,specimen,personal,applyGroup,deploymentChoice,decideDeployment,subjects,sheetRow,entryFields,decisions,instruments,readerView} from './workbench.mjs'
import {esc as h,safe,canonical,slug,today,validate,add,section,merge,suggest,candidate,rankSources,freshness,rowUrl,sourceEvidence,entryKeys,manualFields} from './model.mjs'
import {icon,paint} from './icons.mjs'
import {project,available,assets,output,publication} from './output.mjs'
import {register,readTool,signalReady,eventTarget} from './bridge.mjs'
import {createHandoff} from './handoff.mjs'
import {zip,digest} from './archive.mjs'

const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const workspace=$('#workspace'),panel=$('#panel'),nav=$('#nav'),start=$('#start')
paint()

let d=null,index={sources:[],date:''},past=[],saved='',timer,editing,prepared,toolState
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
  const slot=panel.open?$('#panel [role=alert]'):$('.editor [role=alert]')||(starter&&$('#startError'))
  if(slot){slot.textContent=msg;slot.scrollIntoView({block:'nearest'})}
  else notify(msg)
}
function download(filename,blob){
  const a=document.createElement('a')
  a.download=filename;a.href=URL.createObjectURL(blob);document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function load(doc){
  validate(doc);ray.reset();stopPlayback();close();starter='';distance='list';selected='';query='';d=doc;past=[];editing=null;$('#startError').textContent=""
  saved=JSON.stringify(d)===localStorage.getItem('builder:'+d.id)?JSON.stringify(d):''
  render();window.scrollTo(0,0)
}
function markSaved(label){
  const control=$('#nav [data-act=save]')
  if(!control)return
  control.querySelector('span').textContent=label
  control.setAttribute('aria-label',label)
  control.title=label
}
function save(){
  if(editing)throw Error('Apply or cancel the current edit first.')
  const json=JSON.stringify(d)
  localStorage.setItem('builder:'+d.id,json)
  saved=json;notify('Draft saved in this browser.')
  markSaved('Saved')
}
function change(label,fn,actor='The Expert',itemId=''){
  handoff.revoke()
  const before=structuredClone(d)
  try{
    fn()
    d.rev++
    d.audit.push({date:today(),rev:d.rev,label,actor,itemId:typeof itemId==="function"?itemId():itemId})
    validate(d)
  }catch(e){d=before;throw e}
  past.push(before)
  if(past.length>35)past.shift()
  prepared=null
  if(editing&&starter==='example')starter=''
  if(editing?.kind==='entry')morph(render,editing.k)
  else render()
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
    ${d?`<details><summary>Changes and exports</summary>${[...d.audit,...d.history].sort((a,b)=>b.rev-a.rev).slice(0,40).map(a=>`<p>r${h(a.rev)} · ${h(a.label)} · ${h(editingMark(a.actor)||a.date)}</p>`).join('')||'<p>First draft</p>'}</details>`:''}
    ${button('help','How it works','help','link')}`)
}
function guard(action){
  if(dirty()&&!confirm('Leave this draft and discard unsaved changes?'))return
  action()
}
window.addEventListener('beforeunload',e=>{if(dirty()){e.preventDefault();e.returnValue=true}})
function runHelp(){
  show('Two ways to run the draft',`
    <div><h3>Run example</h3><p>Watch the current draft fill in, one project at a time. Playback makes zero WebMCP calls. Your edits stay in the draft.</p></div>
    <div><h3>Run native</h3><p>The Builder supplies a Gazebo suggestion. The browser runs <code>builder_sources</code> to find lists and <code>builder_entry</code> to open the suggestion for editing. After you apply changes, <code>builder_draft</code> reads back the saved text and revision.</p></div>
    <p>Both use the same snapshot of public Awesome Lists. For Run native, open X-Ray on a fresh robotics draft in a browser with WebMCP tool execution. A connected agent can bring its own suggestions.</p>
    <div class="divide"><h3>Try your own wording</h3><p>Put a distinctive phrase in the recommendation and apply it. Search for it in Preview. Under Publish → Review files, open Public files and find it in the HTML. The portable ZIP also includes <code>site/list.json</code>.</p></div>`)
}
function inspectSources(){
  const rows=sourceEvidence(visible(),index,d.ignored)
  const counts=rows.reduce((n,row)=>{n[row.kind]++;return n},{URL:0,Name:0,Changed:0})
  const summary=Object.entries(counts).filter(([,n])=>n).map(([kind,n])=>
    kind==='Changed'?n+' changed':n+' '+(kind==='Name'?'name':'URL')+' match'+(n===1?'':'es')).join(' · ')
  const groups=new Map()
  for(const row of rows){
    if(!groups.has(row.item))groups.set(row.item,[])
    groups.get(row.item).push(row)
  }
  show('Source rows',`<div><h3>${summary}</h3>
    <p>Snapshot · ${h(index.date)}. Open a line number to see the original link in GitHub.</p>
    <small>URL matches include links upgraded to HTTPS. Name matches point to a different URL.${counts.Changed?' Changed rows retain an earlier reference.':''} Use Check links to test availability.</small></div>
    ${Array.from(groups,([item,matches])=>`<div class="divide evidenceRows">
      <h3>${anchor(item.url,item.name)}</h3><small>${h(item.url)}</small>
      ${matches.map(({source,entry,kind,link})=>`<p><strong>${kind}</strong> · ${anchor(link.replace('#L','?plain=1#L'),source.repo+' · L'+entry.line)}
        ${kind==='URL'?'':'<br>'+h(entry.name)+' · '+anchor(entry.url,entry.url)}</p>`).join('')}
    </div>`).join('')}`)
}
function help(){
  show('How it works',`<p><b>Run example</b> animates this draft in Form. <b>Run native</b> in X-Ray uses the browser’s WebMCP tools to open a Gazebo proposal and read back your changes.</p>
    <p>Form shows each project’s fields. Click a field to edit it in place. The information button opens sources, review timing and history. Press Escape to return. List folds the fields into readable recommendations. Switch views while editing to see the surrounding projects at either scale.</p>
    <p>Turn on X-Ray over List or Form. Select a recommendation to see the HTML and tool parameter. Compare it with Expert insight, where you write public advice in your own words.</p>
    <p>Light blue marks research, emerald marks form activity and purple marks the agent. A yellow question needs your judgment. Use the pink glasses to preview the public selection.</p>
    <p><b>Where projects come from</b> · The Builder searches a snapshot of ${index.sources.length} public Awesome Lists from ${h(index.date)}. Inspect source rows to compare each match with the original GitHub line. Use New list to bring your own project names and HTTPS links. A connected agent can research other sources and propose entries.</p>
    <p><b>Browser agent</b> · ${toolState?.registered.length?toolState.registered.length+' read tools registered via '+toolState.provider+'.':'Manual editing available. WebMCP registration '+(toolState?.provider||'pending')+'.'} Ask a compatible browser agent to research the draft and fill an open form. Only share what you want the agent to see.</p>
    <small>Save a draft in this browser or download it privately. Publish prepares files for your approval. Check eligibility and upstream licenses before publication.</small>`)
}
function top(a,label,i){
  return `<button data-act="${a}" aria-label="${label}" title="${label}" ${a==='undo'&&!past.length?'disabled':''}>${icon(i)}<span>${label}</span></button>`
}
function titleEdit(tag,text,act,key='',cls=''){
  return `<${tag} class="${cls}"><span tabindex="0" class="editable" role="button" data-act="${act}" data-v="${key}" aria-label="Edit ${h(text)}">${h(text)}${icon('edit')}</span></${tag}>`
}
function entry(x,s,n){
  return `<div class="record entry" id="p-${x.id}" data-n="${n}">
    ${sheetRow(x,s,n,false)}
    <div class="entryline">
      <p><button class="editable" data-act="entry" data-v="${x.id}" aria-label="Edit ${h(x.name)}">${h(x.name)}</button> — ${h(x.description||'Add a short recommendation.')}
        ${x.insight?`<span class="take"><b>Expert insight</b> ${h(x.insight)}</span>`:''}
        ${x.status==='review'?'<span class="tag warn">Pending</span>':''}
        ${x.misses?'<span class="tag warn">Check link</span>':''}
      </p>
      <div class="entrytools">
        ${x.url?`<a href="${h(safe(x.url))}" rel="noreferrer" target="_blank" aria-label="Visit ${h(x.name)}" title="${h(x.url)}">${icon('link')}</a>`:'<small>URL needed</small>'}
        <button data-act="exclude" data-v="${x.id}" aria-label="Exclude" title="Exclude ${h(x.name)}">${icon('close')}</button>
      </div>
    </div>
    <div id="slot-${x.id}"></div></div>`
}
function block(s,counter){
  const rows=visible().filter(x=>x.section===s.id)
  return `<section class="block" id="p-${s.id}">
    <div class="row section-title">${titleEdit('h2',s.title,'section',s.id)}<button type="button" class="compact" data-act="add" data-v="${s.id}" aria-label="Add project to ${h(s.title)}" title="Add project">${icon('add')}</button></div>
    ${s.rule?`<p class="muted section-rule">${h(s.rule)}</p>`:''}
    <div id="slot-${s.id}"></div>
    ${rows.map(x=>entry(x,s,++counter.n)).join('')||(d.items.length?'<p class="muted">Add a project or select the heading to merge this section.</p>':'')}
  </section>`
}

const create=$('#create'),reader=$('#reader'),paper=$('#document')
const publicPage=$('#publicPage').attachShadow({mode:'open'})
let starter='example',distance='form',selected='',query='',playback=null,openingFocus
const dirty=()=>editing||(starter==='personal'?[...new FormData(create).values()].some(x=>x.trim()):!starter&&d&&saved!==JSON.stringify(d))
const sampleName=()=>Object.hasOwn(subjects,d?.example)?subjects[d.example]:''
const editingMark=label=>label==='Founder'?'The Expert':label
function pickSample(name='robotics'){
  stopPlayback()
  create.reset()
  clearProposal(create)
  d=specimen(name,index)
  ray.reset(d)
  selected='';past=[];saved='';query='';editing=null;distance='form';starter='example'
  close();render();window.scrollTo(0,0)
}
function startPersonal(reset=false){
  if(reset){close();create.reset();clearProposal(create);window.scrollTo(0,0)}
  if(starter==='personal'&&!reset)return
  stopPlayback()
  ray.reset()
  starter='personal';d=null;past=[];saved='';query='';editing=null;selected='';distance='form'
  render()
}
function activate(){
  if(starter==='example'){starter='';render()}
}
function clearProposal(f){
  f.querySelectorAll('[data-agent]').forEach(el=>delete el.dataset.agent)
  f.querySelector('.agent-note')?.remove()
}
function preview(){
  if(reader.open){reader.close();return}
  if(!d)return
  const el=openingFocus||document.activeElement
  const position={x:scrollX,y:scrollY,from:el?.selectionStart,to:el?.selectionEnd}
  openingFocus=null
  readerView(publicPage,d)
  reader.onclose=()=>{
    document.body.classList.remove('reading')
    publicPage.replaceChildren()
    if(el?.isConnected){
      el.focus({preventScroll:true})
      if(position.from!=null)el.setSelectionRange(position.from,position.to)
    }
    window.scrollTo(position.x,position.y)
  }
  document.body.classList.add('reading')
  reader.showModal()
  reader.scrollTop=0
}
document.addEventListener('pointerdown',e=>{
  openingFocus=e.target.closest('[data-act=preview]')&&!reader.open?document.activeElement:null
})
function labelActivity(text){
  $('#activity').textContent=text
}
function channels(){
  const ranks=d?rankSources(index,d.brief,d.items.filter(x=>x.seed),d.title).filter(r=>!d.ignored.includes(r.s.repo)):[]
  const {read,forms}=instruments({d,index,locked:!!editing,starter,changes:d?freshness(d,index).length:0,ranks,needs:d?decisions(d):null})
  ray.refresh()
  $('#research').innerHTML=read
  $('#forms').innerHTML=forms
  if(d&&!playback){
    const count=sourceEvidence(visible(),index,d.ignored).length
    if(count)$('#inspectRows').innerHTML=button('evidence','Inspect '+count+' source row'+(count===1?'':'s'),'','link')
  }
  if(sampleName()){
    const run=$('#run')
    run.innerHTML=button('run','Run example','play','yes')+
      `<button type="button" data-act="run-help" aria-label="About Run example" aria-haspopup="dialog" title="Compare playback and browser tools">${icon('help')}</button>`
    run.querySelector('[data-act=run]').title='Animate the current draft in Form. Playback makes zero WebMCP calls.'
  }
  for(const b of all('#nav [data-act=publish],#nav [data-act=save],#nav [data-act=undo],#run [data-act=run]')){
    b.disabled=!!editing||!d||(b.dataset.act==='undo'&&!past.length)
    if(editing)b.title='Apply or cancel the open edit first.'
    else if(b.title.startsWith('Apply or cancel'))b.removeAttribute('title')
  }
  if(d&&!starter){
    $('#results').innerHTML=ranks.slice(0,3).map(({s})=>button('source',s.name,'','link',s.repo)).join('')
  }
  if(editing){
    $('#fillProgress').append($('#progress'))
    const a={brief:'brief',entry:'entries',section:'outline'}[editing.kind]
    $('#forms [data-act="'+a+'"]')?.classList.add('active')
  }
  const personal=starter==='personal'
  for(const input of all('.findline input,.findline select'))input.disabled=!!editing
  syncViews(personal)
}
function syncViews(personal=false){
  for(const b of all('.zoom [data-act=zoom]')){
    b.setAttribute('aria-pressed',String(b.dataset.v===distance))
    b.disabled=personal
  }
}
function controls(){
  const personal=starter==='personal'
  nav.innerHTML=`${top('new','New list','add')}${top('open',starter?'Open draft':'Drafts','folder')}
    ${starter?'':top('undo','Undo','undo')+top('save',saved===JSON.stringify(d)?'Saved':'Save','save')}
    <button data-act="help" aria-label="Help" title="How it works">${icon('help')}</button>
    <button data-act="preview" class="glasses" aria-label="Preview" title="Reader preview" ${personal?'disabled':''}><img alt="" src="mark.svg">Preview</button>
    <button data-act="publish" class="ink" ${personal?'disabled':''}>Publish</button>`
  $('#stamp').hidden=!!sampleName()
  $('#stamp').textContent=d?'Draft · r'+d.rev:'New draft'
  $('#edition').textContent=starter==='example'?sampleName():d?d.items.filter(available).length+' included · '+d.sections.length+' sections':'Awesome List'
  channels()
}
function identity(){
  return `<div class="identity">
   <div><small>1a &nbsp; Publication title</small>${titleEdit('h1',d.title,'brief')}</div>
   <div><small>1b &nbsp; Introduction</small>${titleEdit('p',d.intro||'Add an introduction','brief','','intro')}</div>
   </div><div id="slot-brief"></div>`
}
function questions(){
  const {review,missing,ready}=decisions(d)
  if(!review.length)return ''
  if(review.length===1){
    const x=review[0]
    return `<div class="question" id="decision"><b>${icon('help')}${x.url?'Does '+h(x.name)+' belong in this guide?':'What is the project URL for '+h(x.name)+'?'}</b>
      <div class="line">${x.url?button('include','Keep','','compact yes',x.id):button('entry','Add URL','','compact yes',x.id)}
      ${button('exclude','No','','compact',x.id)}</div></div>`
  }
  return `<div class="question" id="decision"><b>${icon('help')}${ready.length} ready for review${missing.length?' · '+missing.length+' need a URL':''}</b>
    ${button('review','Inspect '+review.length+' proposals','','compact yes')}</div>`
}
function ruleQuestion(){
  const choice=deploymentChoice(d,index)
  if(!choice||starter)return ''
  const {simulation,hardware,additions}=choice
  const group=(items,label)=>`<p><b>${label} · ${items.length}</b> ${items.map(x=>anchor(x.evidence,x.name)).join(', ')}</p>`
  return `<div class="question policy" id="policy" role="group" aria-label="Deployment rule">
    <b>${icon('help')}${additions?'Add '+additions.length+' projects and reserve Deployment for hardware setup guides?':'Should Deployment require setup instructions for real hardware?'}</b>
    <div class="line">
      ${button('policy',additions?'Add and split':'Require hardware guides','','compact yes','split')}
      ${button('policy',additions?'Keep my list':'Keep together','','compact','combined')}
      <details><summary>See the split · ${simulation.length+hardware.length} projects</summary>
      ${group(simulation,'Simulation')}${group(hardware,'Deployment')}
      ${additions?`<p><b>Proposed additions</b></p>${additions.map(x=>`<p>${anchor(x.url,x.name)} · ${h(x.description)} ${anchor(x.refs[0].link.replace('#L','?plain=1#L'),x.refs[0].repo)}</p>`).join('')}`:''}</details>
    </div></div>`
}
function sheet(){
  const rows=visible()
  const n=rows.reduce((n,x)=>n+x.refs.filter(r=>!d.ignored.includes(r.repo)).length,0)
  const counter={n:0}
  return `<div class="rubric"><b>2 &nbsp; Project declarations</b><span>Complete one block per project.</span></div>
    ${tools()}<div id="slot-new"></div><p id="empty" hidden>No matching projects.</p>
    ${!d.items.length?`<div class="no-matches">
      <h2>${index.sources.length?'No matching projects in the '+index.sources.length+' sampled lists':'Source index unavailable'}</h2>
      <p>Add a project you know or ask your browser agent to research “${h(d.title)}”.</p>
      ${button('add','Add project','add','outline')}</div>`:''}
    ${ruleQuestion()}<div class="sheetrows">${d.sections.map(s=>block(s,counter)).join('')}</div>
    <div class="credits"><span>3 &nbsp; Sources &amp; attribution</span><span id="tally">${starter?rows.length+' seed projects':n+' source rows'}</span></div>`
}
function tools(){
  return `<div class="findline"><div class="lookup">${icon('search')}<input type="search" id="filter" placeholder="Find in this list" aria-label="Find in this list" value="${h(query)}"></div>
  <select id="jump" aria-label="Jump to section"><option value="">Jump to section</option>${sections().map(([k,v])=>`<option value="${k}">${h(v)}</option>`).join('')}</select></div>
`
}
// Reserve the extra height for a scaled editor, including a growing recommendation.
const editorSize=new ResizeObserver(([{target}])=>{
  const lift=Number(getComputedStyle(target).getPropertyValue('--lift'))
  target.style.marginBottom=Math.ceil((lift-1)*target.offsetHeight+6)+'px'
})
function render(){
  editorSize.disconnect()
  editing=null
  const personal=starter==='personal'
  workspace.classList.remove('focused')
  create.inert=false
  start.hidden=!starter
  create.classList.toggle('personal',personal)
  $('#personal').hidden=!personal
  create.elements.title.placeholder=personal?'Awesome …':d?.title||''
  create.elements.brief.placeholder=personal?'Who is it for? What belongs here?':d?.audience?'For '+d.audience+'.':''
  create.elements.brief.rows=personal?3:1
  if(starter)create.setAttribute('toolname','builder_start')
  else create.removeAttribute('toolname')
  document.body.classList.toggle('form-mode',distance==='form')
  document.body.classList.toggle('sample',starter==='example')
  document.title=(starter?'':d.title+' · ')+'Awesome List Builder'
  controls()
  if(personal){
    paper.replaceChildren()
    labelActivity('Start with a title, brief or project link.')
    return
  }
  const hidden=d.items.length-visible().length
  const pending=decisions(d).review
  paper.innerHTML=(starter?'':identity())+(!starter&&pending.length>1?questions():'')+sheet()+
    (starter?`<div class="exampleline">${button('examples','Other examples','book','compact')}</div>`:
    `<div class="divide line bottomtools">${button('section','Add section','add','compact')}
      ${hidden?button('hidden',hidden+' excluded or deferred','','compact'):''}
      ${button('rehearse','Try search','search','compact')}</div>`)
  if(!starter&&pending.length===1)$('#p-'+pending[0].id).insertAdjacentHTML('beforeend',questions())
  if(query)filter()
  labelActivity(starter?'Run the example or type your own title and brief.':'Draft · r'+d.rev+' · '+(toolState?.registered.length?'WebMCP tools ready':'Manual editing'))
}
function locate(k){
  const el=$('#p-'+k)||$('#decision')
  if(!el)return
  const box=el.getBoundingClientRect()
  if(box.top<120||box.top>innerHeight-42)el.scrollIntoView({block:'nearest'})
  ;(Array.from(el.querySelectorAll('.editable,button')).find(b=>b.getClientRects().length)||el).focus({preventScroll:true})
}
const motionOK=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches
// Keep project rows on the same sheet. Animate from each visible row's previous
// position, with the selected row as the scroll anchor on longer documents.
function morph(update,key=selected){
  const before=new Map()
  for(const row of paper.querySelectorAll('.record')){
    if(row.hidden)continue
    const box=row.getBoundingClientRect()
    if(box.bottom>120&&box.top<innerHeight)before.set(row.id,box.top)
    if(box.top>innerHeight)break
  }
  const anchor=before.has('p-'+key)?'p-'+key:before.keys().next().value
  update()
  const target=anchor&&document.getElementById(anchor)
  if(target&&scrollY>0&&target.getClientRects().length){
    window.scrollBy(0,target.getBoundingClientRect().top-before.get(anchor))
  }
  if(!motionOK())return
  for(const [id,top] of before){
    const row=document.getElementById(id)
    if(!row||!row.getClientRects().length)continue
    const delta=top-row.getBoundingClientRect().top
    if(Math.abs(delta)>1)row.animate([{translate:'0 '+delta+'px'},{translate:'0 0'}],{duration:310,easing:'cubic-bezier(.2,.72,.22,1)'})
  }
}
function setDistance(value){
  distance=value
  document.body.classList.toggle('form-mode',value==='form')
}
// Keep the editor mounted, including any pending browser tool invocation.
function zoom(value,k=''){
  if(value===distance&&!k)return
  if(editing){
    const {form}=editing
    const top=form.getBoundingClientRect().top
    setDistance(value)
    syncViews()
    if(workspace.classList.contains('focused')){
      const scale=workspace.getBoundingClientRect().width/workspace.offsetWidth
      const pivot=(form.getBoundingClientRect().top-workspace.getBoundingClientRect().top)/scale
      workspace.style.setProperty('--pivot',pivot+'px')
    }
    window.scrollBy(0,form.getBoundingClientRect().top-top)
    keepInView(form.contains(document.activeElement)?document.activeElement:form)
    return
  }
  morph(()=>{
    setDistance(value)
    if(starter==='example'&&value==='list')activate()
    else channels()
    if((k||value==='form')&&query){$('#filter').value='';filter()}
  },k||selected)
  if(k)locate(k)
}
// A pointer click on a lens leaves the text selection and focus in the field.
// Keyboard navigation still focuses the buttons normally.
$('.zoom').addEventListener('mousedown',e=>{
  if(e.button===0&&workspace.contains(document.activeElement))e.preventDefault()
})
function keepInView(el){
  const bar=$('.toolbar')
  const top=getComputedStyle(bar).position==='sticky'?bar.getBoundingClientRect().bottom:65
  const bottom=innerHeight-14
  let box=el.getBoundingClientRect()
  const editor=el.closest('.in-place')
  if(editor){
    const bounds=editor.getBoundingClientRect()
    // Include the final lift while the opening transition is still running.
    const scale=workspace.getBoundingClientRect().width/workspace.offsetWidth
    const height=editor.offsetHeight*Number(getComputedStyle(editor).getPropertyValue('--lift'))*scale
    if(height<=bottom-top)box={top:bounds.top,bottom:bounds.top+height}
  }
  if(box.top<top)window.scrollBy(0,Math.floor(box.top-top))
  else if(box.bottom>bottom)window.scrollBy(0,Math.ceil(box.bottom-bottom))
}
function stopPlayback(){
  if(!playback)return
  playback.abort()
  playback=null
  create.inert=false
  workspace.classList.remove('running','local-fill')
  workspace.removeAttribute('aria-busy')
}
function rewind(){
  const original=playback.original
  ray.note('Playback stopped · draft unchanged')
  stopPlayback()
  morph(()=>{
    distance=original.distance;query=original.query
    render()
  })
  $('#run button')?.focus({preventScroll:true})
}
async function play(simulated){
  if(playback)return
  const controller=new AbortController()
  controller.original={distance,query}
  playback=controller
  controller.simulated=simulated
  const step=ms=>new Promise(resolve=>setTimeout(resolve,simulated?ms:ms/4))
  const prefix=simulated?'Playback · ':'Local matching · '
  const rows=visible()
  if(rows.length>12||!rows.length||!motionOK()){finish();return}
  morph(()=>{
    if(query){$('#filter').value='';filter()}
    setDistance('form')
    workspace.classList.add('running')
    workspace.classList.toggle('local-fill',!simulated)
    workspace.querySelectorAll('.filled').forEach(el=>el.classList.remove('filled'))
    channels()
  })
  create.inert=true
  workspace.setAttribute('aria-busy','true')
  if(simulated){
    $('#run').innerHTML=button('stop','Stop','stop','yes')
    $('#run button').focus({preventScroll:true})
  }
  $('#research [data-act=sources]').classList.add('active')
  $('#progress').innerHTML=`<span class="searching">${icon('search')}Finding source rows…</span>`
  labelActivity(prefix+'Finding source rows')
  const refs=rows.flatMap(x=>x.refs.filter(r=>!d.ignored.includes(r.repo)))
  ray.note(prefix+refs.length+' source rows','builder_sources','lookup')
  $('#results').innerHTML=`<b>${refs.length} source matches</b><p>${[...new Set(refs.map(r=>h(r.repo)))].slice(0,3).join('<br>')}</p>`
  await step(760)
  if(controller.signal.aborted)return
  $('#research [data-act=sources]').classList.remove('active')
  $('#forms [data-act=entries]').classList.add('active')
  $('#fillProgress').append($('#progress'))
  for(const [i,row] of Array.from(paper.querySelectorAll('.record')).entries()){
    row.classList.add('filled','filling')
    const name=row.querySelector('.name .value').textContent
    const number=row.querySelector('.name small span').textContent
    $('#progress').innerHTML=`<span>Now completing</span><strong>${h(number)}–e · ${h(name)}</strong>
      <progress aria-label="Projects filled" value="${i+1}" max="${rows.length}"></progress>`
    labelActivity(prefix+'Filling '+name)
    ray.note(prefix+'Filling '+number+'–e','','fill',row.dataset.n)
    $('#tally').textContent=(i+1)+' of '+rows.length+' projects'
    await step(1740/rows.length)
    row.classList.remove('filling')
    if(controller.signal.aborted)return
  }
  $('#forms [data-act=entries]').classList.remove('active')
  $('#forms [data-act=outline]').classList.add('active')
  ray.note(prefix+rows.length+' entry blocks filled','','fill')
  $('#progress').textContent='Arranging sections…'
  await step(480)
  if(!controller.signal.aborted)finish()
}
function finish(){
  const example=playback.simulated
  ray.note(example?'Playback complete · 0 WebMCP calls':'Local matching complete')
  const restore=$('#run')?.contains(document.activeElement)
  morph(()=>{
    stopPlayback()
    starter='';distance=example?'form':'list';query=''
    render()
  })
  if(restore)$('#run button')?.focus({preventScroll:true})
}
function cancelEdit(){
  if(!editing)return true
  const {form,initial}=editing
  if(JSON.stringify(formValues(form))!==initial&&!confirm('Discard the changes to this open form?'))return false
  exitEdit()
  return true
}

const urlAttrs='type="url" maxlength="1400" placeholder="https://"'
function exitEdit(){
  ray.abort()
  editorSize.disconnect()
  const {k,form}=editing
  const host=form.parentElement
  const row=form.closest('.record')
  morph(()=>{
    form.querySelector('dialog[open]')?.close()
    row?.classList.remove('open')
    host.replaceChildren()
    editing=null
    create.inert=false
    if(starter)create.setAttribute('toolname','builder_start')
    workspace.classList.remove('focused')
    if(starter==='example'&&distance==='list')activate()
    else channels()
  },k)
  if(k)locate(k)
  else $('article h1 .editable')?.focus({preventScroll:true})
}
function entryInfo(){
  const item=findItem(editing.k)
  const history=d.audit.filter(a=>a.itemId===item?.id&&item).slice(-6).reverse()
  const others=item?suggest(d,index,'',item.refs.find(r=>!d.ignored.includes(r.repo))?.repo||'',3):[]
  $('#support').innerHTML=item?`<h3>Source rows (${item.refs.length})</h3>
    ${refs(item)||'<p>No matching rows in the local index.</p>'}
    <h3>Evidence and history</h3><p>Recorded ${h(item.date)} · ${h(item.lastCheck||'Link unchecked')}</p>
    ${history.map(a=>`<p>r${h(a.rev)} · ${h(a.date)} · ${h(a.label)} · ${h(['The Expert','Founder'].includes(a.actor)?'Edited by you':a.actor)}</p>`).join('')||'<p>'+h(editingMark(item.origin))+'</p>'}
    ${others.length?`<h3>Related candidates</h3>${others.map(x=>`<p>${anchor(x.url,x.name)} · ${anchor(x.refs[0].link,x.group)}</p>`).join('')}`:''}`:''
  $('#entryInfo').showModal()
}
function edit(kind,k='',targetSection='',focusField='name'){
  if(editing)throw Error('Apply or cancel the open edit first.')
  if(query&&(!k||$('#p-'+k)?.hidden)){$('#filter').value='';filter()}
  const item=findItem(k),s=findSection(k)
  if(item||s)selected=k
  const host=$('#slot-'+(kind==='brief'?'brief':k||'new'))||$('#slot-new')
  const rev=d.rev,row=host.closest('.record')
  let body,title,description
  if(kind==='brief'){
    title='Publication brief';description='Propose changes to the brief and public heading. Preserve the Expert’s instructions.'
    body=field('title','List title',d.title,'required maxlength="180"')+area('intro','Public introduction',d.intro)+
      area('brief','Research brief · private',d.brief,3,5000)+field('audience','Audience',d.audience)+
      field('eligibility','Eligibility rule',d.eligibility)+field('exclusions','Exclusions',d.exclusions)+field('cadence','Review cadence',d.cadence)+
      '<small>Changing a rule flags existing entries for review. Your decisions and text stay intact.</small>'
  }else if(kind==='section'){
    title=s?'Edit section':'Add section';description='Prepare the title, order and inclusion rule for this section. The Expert applies changes.'
    body=field('title','Section title',s?.title,'required maxlength="110"')+area('rule','Inclusion rule',s?.rule,2,500)
    if(s)body+=select('position','Position',k,sections().map(([v,t],i)=>[v,(i+1)+' · '+t]))+
      select('merge','Merge all '+d.items.filter(x=>x.section===k).length+' entries into','',[['','Keep separate'],...sections().filter(([v])=>v!==k)])
  }else{
    title=item?'Edit '+item.name:'Add project'
    description=entryDescription
    const x=item||{section:targetSection||d.sections[0].id,status:'included'}
    body=entryFields(d,x,row?.dataset.n||visible().length+1,options)
  }
  close()
  const entry=kind==='entry'
  if(entry){
    const y=(row||host).getBoundingClientRect().top-workspace.getBoundingClientRect().top
    workspace.style.setProperty('--pivot',y+'px')
  }
  morph(()=>{
    if(entry)workspace.classList.add('focused')
    create.inert=true
    if(starter)create.removeAttribute('toolname')
    row?.classList.add('open')
    host.innerHTML=`<form class="editor ${entry?'in-place':'stack'}" id="edit" aria-label="${h(title)}" toolname="builder_${kind}" tooldescription="${h(description)}">
      ${entry?'':`<h3>${title}</h3>`}${body}<p role="alert"></p>
      <div class="line end">
        ${entry?`<button type="button" data-act="info" aria-label="Project details" aria-haspopup="dialog" title="Sources, history and review timing">${icon('info')}</button>`:''}
        <button type="reset">Cancel</button><button class="outline" type="reset" data-restore="1">Reset</button><button class="primary">Apply changes</button>
      </div></form>`
  },k)
  const form=$('#edit')
  if(entry)editorSize.observe(form)
  editing={kind,k,rev,form,initial:JSON.stringify(formValues(form)),manual:new Set()}
  channels()
  form.onreset=()=>{
    ray.abort()
    if(form.querySelector('[data-restore]')===document.activeElement){
      clearProposal(form)
      editing.manual.clear()
      form.querySelectorAll('[data-corrected]').forEach(el=>delete el.dataset.corrected)
      return
    }
    queueMicrotask(()=>{if(editing?.form===form)exitEdit()})
  }
  const input=form.elements.namedItem(focusField)||form.querySelector('input')
  input.focus({preventScroll:true})
  if(entry&&input.matches('input,textarea'))input.select()
  // On first selection keep a visible cell under the pointer. When a lens
  // changes, use the space below the inspector to include the editor actions.
  if(entry&&$('#xray').hidden){
    const box=input.getBoundingClientRect()
    if(box.top<Math.max(128,$('.toolbar').getBoundingClientRect().bottom)||box.bottom>innerHeight-14){
      input.scrollIntoView({block:'nearest'})
    }
  }else keepInView(entry?input:form)
}
function apply(values,actor){
  const {kind,k,rev}=editing
  if(rev!==d.rev)throw Error('This proposal uses an earlier edition. Cancel and reopen to refresh.')
  let key=k,rule=false
  change(kind==='entry'?'Edited '+values.name:'Edited '+kind,()=>{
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
      const manual=new Set(k?manualFields(x):[])
      for(const name of entryKeys){
        if(editing.manual.has(name))manual.add(name)
        else if(values[name]!==x[name])manual.delete(name)
      }
      Object.assign(x,values,{manual:[...manual],origin:actor,date:today()})
    }
    if(rule)for(const x of d.items)if(x.status==='included'&&(kind==='brief'||x.section===key))x.status='review'
  },actor,()=>key)
  selected=key
  ray.note((actor==='The Expert'?'Local edit':'Browser proposal')+' · applied r'+d.rev)
  channels()
  if(key)locate(key)
  else $('article h1 .editable')?.focus({preventScroll:true})
  notify(rule?'Rule changed. Review the affected projects together.':'Changes applied.')
}
function sourceList(){
  const priority=rankSources(index,d.brief,d.items.filter(x=>x.seed),d.title)
  const other=index.sources.filter(s=>!priority.find(r=>r.s===s))
  show('Source lists',`<p>Browse ${index.sources.length} pinned lists. The sample covers selected Markdown links. Source licenses describe the lists themselves.</p>
  <div class="lookup">${icon('search')}<input id="sourceFilter" type="search" aria-label="Filter sources" placeholder="Filter by topic or name"></div>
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
    <div class="lookup">${icon('search')}<input type="search" id="terms" aria-label="Search candidates" placeholder="Project, topic or section"></div>
    <div id="choices" class="stack"></div><div class="line">${button('collect','Add to list','add','primary')}${button('sources','Explore sources','','outline')}</div>`)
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
function groupProjects(){
  const rows=d.items.filter(available)
  show('Group projects',`<form class="stack" id="groupProjects" data-rev="${d.rev}" toolname="builder_group" tooldescription="Propose a new section for at least two included projects. Match project IDs from builder_draft to evidence. The Expert reviews and applies the group.">
    ${field('title','New section','','required maxlength="110"')}
    ${area('rule','What belongs here?','',2,500)}
    <div class="groupRows">${rows.map(x=>`<div class="divide">
      <label><input type="checkbox" name="projects" value="${x.id}">${h(x.name)}</label>
      <small>${h(findSection(x.section).title)} · ${x.evidence?anchor(x.evidence,'Evidence'):x.refs.length?anchor(x.refs[0].link,'Source row'):'Evidence pending'}</small></div>`).join('')}</div>
    <p id="groupSummary" role="status"></p>
    <div class="actions">${button('close','Cancel','','outline')}<button class="primary">Apply group</button></div></form>`)
  const form=$('#groupProjects')
  form.elements.rule.required=true
  form.oninput=()=>{
    const ids=new Set(new FormData(form).getAll('projects'))
    const chosen=rows.filter(x=>ids.has(x.id))
    $('#groupSummary').textContent=chosen.length?'Move '+chosen.length+' to '+(form.elements.title.value.trim()||'the new section')+' · '+chosen.map(x=>x.name).join(', '):'Choose at least two projects. Their links and recommendations stay intact.'
    // Chrome needs an enabled submit button to propose a declarative edit.
    form.querySelector('[name=projects]').setCustomValidity(chosen.length<2?'Choose at least two projects.':'')
  }
  form.oninput()
}
function review(mode='review'){
  const items=mode==='decisions'?d.items:mode==='hidden'?d.items.filter(x=>['deferred','excluded'].includes(x.status)):visible()
  const pending=items.filter(x=>x.status==='review'&&x.url)
  const title={decisions:'Edit selection',hidden:'Excluded and deferred',review:'Entries'}[mode]
  show(title,`<p>Select projects to include or exclude together. Edit a project to change its details.</p>
    <form class="stack" id="batch">
    ${yn('all','Select all with a project URL')}
    <p id="decisionCount" class="muted" aria-live="polite"></p><div class="line"><button class="primary" name="action" value="included">Include selected</button><button class="outline" name="action" value="excluded">Exclude selected</button></div>
    ${items.map(x=>`<div class="divide">${yn(x.id,x.name,mode==='review'&&pending.includes(x))}
      <small>${h(findSection(x.section).title)} · ${options[x.status]} · ${button('entry',visible().includes(x)?'Edit':'Reconsider','','link',x.id)}</small>
      <p>${h(x.description)}</p>${x.insight?'<p><b>Expert insight</b> '+h(x.insight)+'</p>':''}
      <details><summary>Evidence and private notes</summary>${anchor(x.url,x.url||'URL needed')}
        ${x.evidence?' · '+anchor(x.evidence,'Evidence'):''}${refs(x)}
        ${x.reason?'<p>Why include this · '+h(x.reason)+'</p>':''}
        ${x.revisit?'<p>Revisit when · '+h(x.revisit)+'</p>':''}</details></div>`).join('')||'<p>There are no entries in this group.</p>'}</form>`)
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
    <div class="lookup">${icon('search')}<input id="previewSearch" type="search" placeholder="Search by keyword" aria-label="Search included projects"></div>
    <div id="hits" class="stack"></div>`)
  const run=()=>{
    const found=engine.find({query:$('#previewSearch').value.slice(0,155)})
    $('#hits').innerHTML=`<small>${found.total} results · up to 12 shown</small>`+found.items.map(x=>`<div class="divide">${anchor(x.url,x.name)} · ${h(findSection(x.sections[0]).title)}<p>${h(x.description)}</p>
      <details><summary>Agent result · list_get</summary><pre>${h(JSON.stringify(engine.get({id:x.id}),null,2))}</pre></details></div>`).join('')
  }
  $('#previewSearch').oninput=run;run()
}

function githubReview(plan,pageHash){
  const {target,path,branch,url,create,settings}=plan
  return `<section class="pagesReview">
    <h3>GitHub Pages</h3>
    <p>${target?'<b>'+h(target)+'</b> · '+h(branch)+' · ':''}<code>${h(path)}</code></p>
    <p>One HTML file includes search, WebMCPlet and source credits. Your README stays in place.</p>
    <div class="line">${button('copy-page','Copy HTML','','primary')}
      ${target?anchor(create,'Open GitHub editor'):button('publish','Choose repository','','link')}</div>
    <p id="copyResult" role="status"></p>
    <details><summary>Markdown for your README</summary>
    <p>Copy the entries you want to propose alongside the existing list.</p>
    <textarea id="publicMarkdown" readonly aria-label="Public Markdown" rows="6"></textarea></details>
    ${target?`<p>Paste the file into GitHub. Choose a new branch and propose a pull request. If this path exists, compare it before replacing anything.</p>
      <p>${anchor(settings,'Pages settings')} · For branch deployment, choose <b>${h(branch)}</b> and <b>/docs</b>. GitHub publishes the entire folder. Check its contents first. Keep an existing Pages build in place.</p>
      <div class="line">${anchor(url,'Expected address · '+url)} ${button('verify-pages','Check live page','','outline')}</div>
      <p id="pageResult" role="status"></p>`:
      '<p>Copy into a new file in your repository, or download the ZIP. Add a repository above for a direct link to the GitHub editor.</p>'}
    <details><summary>Verify this edition</summary><small>HTML SHA-256 · ${h(pageHash)}</small>
      <p>After the pull request merges, compare the live file with this edition. To restore the previous edition, revert the merged change on GitHub.</p></details>
  </section>`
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
   <form class="stack" id="publication" toolname="builder_settings" tooldescription="Prepare a local publication review. Settings are editable. Only the Expert can export.">
   ${select('destination','Destination',d.destination||'pages',[['pages','GitHub Pages · one HTML file'],['zip','Portable source and website (.zip)'],['github','GitHub Actions · full repository bundle'],['publisher','Jumper Publisher · Cloudflare handoff']])}
   <p class="muted" id="how"></p>
   <div id="provider">${field('target','Target account and project',d.target||'','maxlength="140" placeholder="owner/project"')}</div>
   <div id="pagesOptions" class="two">
    ${field('branch','Pages branch',d.branch||'main','maxlength="100" required')}
    ${select('pagePath','Add page at',d.pagePath||'docs/awesome-list/index.html',[['docs/awesome-list/index.html','docs/awesome-list/index.html'],['docs/index.html','docs/index.html']])}
   </div>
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
  const target=$('#provider input'),address=$('#publication [name=address]')
  const targets={[(d.destination||'pages')==='publisher'?'publisher':'github']:d.target||''}
  let prior=dest.value
  const key=x=>x==='publisher'?'publisher':'github'
  dest.onchange=()=>{
    targets[key(prior)]=target.value
    target.value=targets[key(dest.value)]||''
    prior=dest.value
    const pages=dest.value==='pages'
    $('#pagesOptions').hidden=!pages
    for(const el of all('#pagesOptions input,#pagesOptions select'))el.disabled=!pages
    address.disabled=address.closest('label').hidden=pages
    $('#provider').hidden=dest.value==='zip'
    $('#provider input').disabled=dest.value==='zip'
    target.placeholder=dest.value==='publisher'?'Publisher account/project':'GitHub owner/repository (optional)'
    $('#how').textContent=({
    pages:'Use GitHub’s file editor to add a searchable page. Everything runs in the browser. Nothing to install.',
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
  const plan=v.destination==='pages'?pagesPlan(v.target,v.branch,v.pagePath):null
  if(!['pages','github','zip','publisher'].includes(v.destination))throw Error('Choose a destination.')
  if(Object.entries(v).some(([k,val])=>d[k]!==val))change('Publication settings',()=>Object.assign(d,v),actor)
  const snapshot=d,rev=d.rev
  const p=project(d)
  if(plan)p.doc.list.page_url=plan.url||'https://example.org/'+slug(p.doc.list.title)+'/'
  const problems=WebMCPlet.validate(p.doc)
  if(problems.length)throw Error(problems[0])
  const files=output(p,await assets(),v.destination,plan?.path)
  const pageHash=plan?await digest(files[plan.path]):undefined
  const hash=await digest(JSON.stringify([v.destination,v.target,plan,files]))
  if(snapshot!==d||rev!==d.rev||form!==$('#publication')||!panel.open||JSON.stringify(formValues(form))!==JSON.stringify(v))throw Error('Settings changed. Review the current files again.')
  const prior=d.history.filter(x=>x.destination===v.destination&&x.target===v.target&&x.path===plan?.path&&x.branch===plan?.branch).at(-1)
  const previous=new Map((prior?.items||[]).map(x=>[x.id,x]))
  const changes=p.doc.items.filter(x=>JSON.stringify(x)!==JSON.stringify(previous.get(x.id)))
  const removed=[...previous.values()].filter(x=>!p.doc.items.some(y=>y.id===x.id))
  const filename=slug(p.doc.list.title)+'-'+v.destination+'.zip'
  const msg=v.destination==='publisher'?`Stage ${filename} privately with Jumper Publisher. Match its SHA-256 before import. Show the candidate, exact account, visibility, public file list and destination${v.address?' ('+v.address+')':''}. Ask me to confirm publication. Use a new project unless I select an existing one.`:''
  const payload=zip(files),checksum=await digestBytes(payload)
  if(snapshot!==d||rev!==d.rev||form!==$('#publication')||!panel.open||JSON.stringify(formValues(form))!==JSON.stringify(v))return
  prepared={files,payload,filename,rev,hash,checksum,plan,pageHash,items:p.doc.items,destination:v.destination,target:v.target}
  const share=v.destination!=='zip'&&v.target&&toolState?.registered.includes('builder_export')
  show('Review your export',`<div><b>${h(d.title)}</b><p>${h(d.publisher||'Publisher unspecified')} · ${h(d.license)}</p><small>${h((plan?plan.url:d.address)||'Site address resolves when hosted')} · revision ${d.rev}</small></div>
    ${plan?githubReview(plan,pageHash):''}
    <details open><summary>${p.doc.items.length} public projects · ${d.items.length-p.doc.items.length} omitted</summary>
    <div class="review-scroll">${p.doc.sections.map(s=>`<h3>${h(s.title)}</h3>${p.doc.items.filter(x=>x.sections.includes(s.id)).map(x=>`<p>${anchor(x.url,x.name)} · ${h(x.description)}${x.fields.insight?'<br>Expert insight · '+h(x.fields.insight):''}</p>`).join('')}`).join('')}</div></details>
    ${prior?`<details><summary>${changes.length} new or changed · ${removed.length} removed</summary>${changes.concat(removed).map(x=>h(x.name)).join(', ')}</details>`:''}
    <details><summary>Public files · ${Object.keys(files).length}</summary>${Object.keys(files).map((name,i)=>button('inspect',name,'','link',i)).join('<br>')}<pre id="textfile"></pre></details>
    <small>ZIP SHA-256 · ${checksum}</small>
    ${msg?area('handoff','Message for Publisher',msg+' SHA-256 '+checksum,5):''}
    ${v.destination==='github'?'<p>Unzip into a dedicated repository. Review the diff, enable GitHub Actions for Pages, then run Publish reviewed Awesome List. Existing editions should use a pull request.</p>':''}
    ${!plan&&v.target?'<p>Proposed target · <b>'+h(v.target)+'</b></p>':''}
    ${share?'<div class="stack box"><p>Let your browser agent read this exact ZIP while the panel is open. Confirm any transfer and publication separately with your provider.</p>'+button('share','Allow agent to read ZIP','lock','outline')+'<p id="grant" role="status"></p></div>':''}
    ${plan?'':'<p>Downloading creates local files. Hosting requires confirmation with the selected provider.</p>'}
    <div class="actions">${button('publish','Edit settings','','outline')}${button('download',plan?'Download ZIP':'Approve and download','',plan?'outline':'primary')}</div>`)
  if(plan)$('#publicMarkdown').value=publication(p).markdown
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
  const fields=Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,v.trim()]))
  // Unnamed control. The browser's declarative tool cannot supply an Expert insight.
  const insight=f.querySelector('[data-insight]')
  if(insight)fields.insight=insight.value.trim()
  return fields
}
async function submit(f,v,submitter,actor){
  if(f.id==='create'){
    await dataReady
    if(!starter||JSON.stringify(v)!==JSON.stringify(formValues(f)))throw Error('The brief changed. Please try again.')
    const next=personal(v,index)
    if(actor!=='The Expert')for(const item of next.items)item.manual=[]
    load(next)
    await play(false)
    if(d===next)labelActivity('Local matching · '+next.items.length+' project'+(next.items.length===1?'':'s')+' · '+index.sources.length+' source lists')
  }else if(f.id==='edit')apply(v,actor)
  else if(f.id==='publication')await prepare(v,actor)
  else if(f.id==='groupProjects'){
    const ids=new FormData(f).getAll('projects')
    change('Grouped '+ids.length+' in '+v.title,()=>applyGroup(d,Number(f.dataset.rev),v.title,v.rule,ids),actor)
    close()
    ray.note('Section rule · '+ids.length+' projects · r'+d.rev)
    notify('Moved '+ids.length+' projects. Undo is available.')
    locate(ids[0])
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
  if(e.agentInvoked)ray.note('Browser · submit · '+e.target.getAttribute('toolname'))
  const actor=ray.activating()&&e.target===editing?.form?'Native proposal reviewed':e.agentInvoked?'Agent proposal reviewed':'The Expert'
  const task=submit(e.target,formValues(e.target),e.submitter,actor)
    .catch(err=>{problem(err);return {ok:false,error:err.message}})
  if(e.agentInvoked&&e.respondWith)e.respondWith(task)
})
function filter(){
  if(!query&&$('#filter').value.trim())ray.note('Local · filter this list','builder_draft')
  query=$('#filter').value.trim()
  const q=query.toLowerCase()
  const decision=$('#decision')
  if(decision){
    const pending=decisions(d).review
    if(!q&&pending.length===1)$('#p-'+pending[0].id).append(decision)
    else if(decision.parentElement!==paper)paper.insertBefore(decision,$('.findline'))
  }
  let count=0
  for(const s of d.sections){
    let hits=0
    for(const x of visible().filter(x=>x.section===s.id)){
      const el=$('#p-'+x.id)
      el.hidden=!!q&&![x.name,x.description,x.insight,x.url,s.title].join(' ').toLowerCase().includes(q)
      if(!el.hidden){hits++;count++}
    }
    $('#p-'+s.id).hidden=!!q&&!hits
  }
  $('#empty').hidden=!q||!!count
}
function status(k,status){
  const x=findItem(k)
  change(options[status]+' · '+x.name,()=>x.status=status,'The Expert',k)
  notify(x.name+' · '+options[status]+'. Undo is available.')
}
async function act(a,v,focusField){
  if(a==='info')return entryInfo()
  if(a==='dismiss-info')return $('#entryInfo').close()
  if(a==='preview'){
    if(playback)finish()
    return preview()
  }
  if(a==='close')return close()
  if(a==='help')return help()
  if(a==='run-help')return runHelp()
  if(a==='evidence')return inspectSources()
  if(a==='stop'&&playback)return rewind()
  if(playback)finish()
  if(a==='zoom')return zoom(v)
  if(a==='read'){ray.note('Local · read draft','builder_draft');return displayReadback()}
  if(a==='sources')ray.note('Local · browse lists','builder_sources')
  if(a==='discover')ray.note('Local · find projects','builder_candidates')
  if(editing&&a==='entry'&&editing.kind==='entry'&&!cancelEdit())return
  if(editing&&!['home','new','open','load','import','private'].includes(a))throw Error('Apply or cancel the current edit first.')
  if(starter==='example'&&!['open','home','new','load','import','examples','sample','run','brief','entry'].includes(a))activate()
  switch(a){
    case 'open':case 'home':return menu()
    case 'new':return guard(()=>{startPersonal(true);create.elements.title.focus()})
    case 'examples':return show('Try an example',`<p>Choose an editable draft. Each draws on the same snapshot of public Awesome Lists.</p>
      ${Object.entries(subjects).map(([key,name])=>button('sample',name,{robotics:'bot',data:'database',video:'film'}[key],'outline',key)).join('')}`)
    case 'sample':return guard(()=>pickSample(v))
    case 'run':return play(true)
    case 'policy':{
      const split=v==='split'
      const choice=deploymentChoice(d,index)
      if(!choice)return
      const n=choice.hardware.length+choice.simulation.length
      const label=split?choice.simulation.length+' in Simulation · '+choice.hardware.length+' in Deployment':choice.additions?'Kept the current list':n+' kept together'
      if(query)query=''
      change(label,()=>decideDeployment(d,split,index))
      ray.note('Expert rule · '+label+' · r'+d.rev)
      if(choice.additions){
        notify(label+'. Undo is available.')
        return locate(choice.simulation[0].id)
      }
      notify(label+'. Undo is available.')
      const first=$('#p-'+choice.simulation[0].id)
      first.querySelectorAll('.editable').forEach(el=>{if(el.getClientRects().length)el.focus({preventScroll:true})})
      if(split&&motionOK())for(const x of [...choice.simulation,...choice.hardware]){
        $('#p-'+x.id).animate([{background:'#fff1ac'},{background:'transparent'}],{duration:1200})
      }
      return
    }
    case 'scope':{
      $('#policy').scrollIntoView({block:'center'})
      return $('#policy button').focus({preventScroll:true})
    }
    case 'resolve':{
      if(v&&findItem(v)&&!findItem(v).url)return edit('entry',v)
      if(!v)return review()
      const target=$('#decision')
      target.scrollIntoView({block:'center'});return target.querySelector('button').focus({preventScroll:true})
    }
    case 'group-projects':return groupProjects()
    case 'outline':return show('Sections',button('section','Add section','add','outline')+
      (d.items.filter(available).length>=2?button('group-projects','Group projects','tree','outline'):'')+d.sections.map(s=>`<div class="row divide">${button('jump',s.title,'','link',s.id)}${button('section','Edit','edit','compact',s.id)}</div>`).join(''))
    case 'entries':return review()
    case 'decisions':return review('decisions')
    case 'jump':close();return zoom('list',v)
    case 'load':return guard(()=>load(JSON.parse(localStorage.getItem('builder:'+v))))
    case 'import':return $('#file').click()
    case 'save':save();return close()
    case 'private':return download(slug(d.title)+'.draft.json',new Blob([JSON.stringify(d,null,2)],{type:'application/json'}))
    case 'undo':{
      if(!past.length)return
      const rev=d.rev
      d=past.pop();d.rev=rev+1;d.audit.push({rev:d.rev,date:today(),label:'Undo'})
      ray.note('Undo · r'+d.rev)
      render();return notify('Last change undone.')
    }
    case 'brief':if(starter){create.elements.title.focus();return}return edit(a,v)
    case 'section':return edit(a,v)
    case 'entry':return edit(a,v,findItem(v).section,focusField)
    case 'add':return edit('entry','',v||d.sections[0].id)
    case 'exclude':return status(v,'excluded')
    case 'include':return status(v,'included')
    case 'sources':return sourceList()
    case 'source':return source(v)
    case 'pick':return discover(d.citations.find(repo=>!d.ignored.includes(repo))||'',v)
    case 'discover':return discover(v)
    case 'collect':{
      const selected=suggestions.filter((x,i)=>$('[name=pick'+i+']')?.checked)
      if(!selected.length)throw Error('Select a project first.')
      const label='Added '+selected.length+' project'+(selected.length===1?'':'s')
      change(label,()=>selected.forEach(x=>candidate(d,x)))
      close()
      if(query){$('#filter').value='';filter()}
      return notify(label+'. Undo is available.')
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
    case 'copy-page':case 'verify-pages':{
      const current=prepared
      if(!current?.plan||d.rev!==current.rev)throw Error('Review this edition again.')
      const {plan,pageHash}=current
      if(a==='copy-page'){
        const html=current.files[plan.path],result=$('#copyResult')
        try{
          await navigator.clipboard.writeText(html)
          result.textContent='Copied. Paste into '+plan.path+' on GitHub.'
        }catch{
          result.innerHTML='<label>Copy the selected HTML<textarea readonly rows="3"></textarea></label>'
          const field=result.querySelector('textarea')
          field.value=html;field.select()
        }
        return
      }
      const result=$('#pageResult')
      result.textContent='Checking the published file…'
      try{
        const matches=await verifyPages(plan,pageHash)
        if(current!==prepared||d.rev!==current.rev||!panel.open)return
        result.textContent=matches?'Verified · the published HTML matches this edition.':'The live file differs. Check the deployment and the GitHub diff.'
        if(matches&&!d.history.some(x=>x.verified&&x.hash===current.hash)){
          d.history.push({date:today(),rev:d.rev,label:'Verified · '+plan.url,destination:'pages',...plan,hash:current.hash,items:current.items,pageHash,verified:true})
          d.history=d.history.slice(-8);markSaved('Save')
        }
      }catch{result.textContent='Verification unavailable. Open the expected address and check the Pages deployment.'}
      return
    }
    case 'inspect':$('#textfile').textContent=Object.values(prepared.files)[Number(v)];return
    case 'share':{
      if(!prepared||prepared.rev!==d.rev)throw Error('Review this edition again.')
      handoff.approve(prepared)
      $('[data-act=share]').disabled=true
      $('#grant').textContent='Access granted. Ask your browser agent to read builder_export, verify the ZIP and show the proposed '+(prepared.destination!=='publisher'?'pull request':'private candidate')+' for '+prepared.target+'. Close this panel to revoke access.'
      return
    }
    case 'download':{
      if(!prepared||prepared.rev!==d.rev)throw Error('Review this edition again.')
      const {payload,filename,hash,items,destination,checksum,target,plan}=prepared
      prepared=null
      download(filename,payload)
      d.history.push({date:today(),rev:d.rev,label:'Export · '+filename,destination,target,...plan,hash,items,checksum})
      d.history=d.history.slice(-8);markSaved('Save')
      close();return notify('ZIP prepared. Save the private draft to keep export history.')
    }
  }
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]')
  if(!el){
    if(editing&&!panel.open&&!reader.open&&e.target.matches('#desk,#workspace,.center'))cancelEdit()
    return
  }
  if(el.getAttribute('aria-disabled')==='true'){notify(el.dataset.reason);return}
  if(!e.isTrusted&&['share','download','verify-pages','copy-page'].includes(el.dataset.act))return
  act(el.dataset.act,el.dataset.v||'',e.target.closest('[data-field]')?.dataset.field).catch(problem)
})
document.addEventListener('keydown',e=>{
  if(e.target.matches('span.editable')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}
  if($('#entryInfo')?.open){
    if(e.key==='Enter'&&e.target.name==='revisit'){e.preventDefault();$('#entryInfo').close()}
    return
  }
  if(e.key==='Escape'&&editing&&!panel.open&&!reader.open)cancelEdit()
  if(e.target.matches('#create textarea')&&(e.ctrlKey||e.metaKey)&&e.key==='Enter')$('#create').requestSubmit()
})
document.addEventListener('focusin',e=>{
  if(editing?.kind!=='entry'||e.target.form!==editing.form)return
  const label=e.target.closest('.cell')?.querySelector('small')
  $('#progress').textContent=label?'Editing '+label.textContent:''
})
document.addEventListener('input',e=>{
  if(editing?.kind==='entry'&&e.target.form===editing.form&&(e.isTrusted||!editing.form.querySelector('.agent-note'))){
    if(e.target.name){
      if(!editing.manual.has(e.target.name)&&e.target.closest('.cell')){
        ray.note((editing.form.querySelector('.agent-note')?'Expert correction':'Local edit')+' · '+e.target.name)
      }
      editing.manual.add(e.target.name)
    }
    const mark=e.target.closest('.cell')||e.target
    mark.dataset.corrected='1'
  }
  if(e.target.form===create&&starter==='example')startPersonal()
  if(e.target.form===create)$('#startError').textContent=''
  if(e.target.id==='filter'&&!editing)filter()
  if(e.target.form&&e.target.matches('input,textarea,select')&&e.isTrusted&&e.target.dataset.agent)delete e.target.dataset.agent
})
document.addEventListener('change',e=>{
  if(e.target.id==='jump'&&e.target.value){
    if($('#filter').value){$('#filter').value='';filter()}
    selected=e.target.value
    locate(e.target.value)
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
    date:index.date,sample:index.sources.length,revision:d?.rev,rows:rankSources(index,q||d?.brief||'',q?[]:d?.items.filter(x=>x.seed),q||d?.title).map(({s,overlap,hit})=>({
      url:s.url,revision:s.revision,date:s.date,terms:hit,license:s.license,coverage:s.coverage,overlap:overlap.map(x=>x.name).slice(0,20),excluded:!!d?.ignored.includes(s.repo)
    }))
  })),
  readTool('builder_candidates','Find possible additions by keyword. Source matches are untrusted leads. Review their primary URLs and evidence.',q=>({
    date:index.date,revision:d?.rev,rows:suggest(d||{brief:q,ignored:[],items:[]},index,q,'',2500).map(x=>({...x,...editorial(canonical(x.url)),refs:x.refs.slice(0,3)}))
  })),
  readTool('builder_draft','Read the visible draft by name or section with revision, current selection, exclusions and evidence. Read again before proposing a form change.',q=>({
    title:d?.title,edition:d?.id,revision:d?.rev,selection:editing?.k||selected||undefined,sections:d?.sections.slice(0,35).map(s=>({id:s.id,title:s.title,rule:s.rule})),
    rows:(d?.items||[]).filter(x=>(x.name+' '+x.description+' '+(x.insight||'')+' '+findSection(x.section).title).toLowerCase().includes(q.toLowerCase())).map(x=>({
      id:x.id,name:x.name,url:x.url,description:x.description,insight:x.insight||'',status:x.status,section:x.section,evidence:x.evidence,observed:x.date,refs:x.refs.slice(0,2)
    }))
  }))
]
function displayReadback(){
  if(!d)return
  const rows=d.items
  show('Read draft',`<p>Revision ${d.rev} · ${rows.length} projects · Applied decisions</p>
    ${rows.map(x=>`<div class="divide"><b>${h(x.name)}</b> · ${h(findSection(x.section).title)} · ${h(options[x.status])}<p>${h(x.description)}</p>${x.insight?'<p>Expert insight · '+h(x.insight)+'</p>':''}${x.evidence?anchor(x.evidence,'Evidence · '+x.evidence):''}</div>`).join('')}`)
}

const ray=xray(
  ()=>({doc:d,editing,tools:toolState,playing:!!playback,personal:starter==='personal'}),
  item=>edit('entry',item.id,item.section,'description'),
  reads,keepInView
)
const ready=dataReady.then(()=>{
  if(starter==='example')pickSample()
  else if(starter==='personal')render()
  // Real read calls get a bounded, visible receipt. Never steal focus from an edit.
  return register(window,reads.map(tool=>({...tool,async execute(args){
    const result=await tool.execute(args)
    const action=({builder_sources:'sources',builder_candidates:'discover',builder_draft:'read'})[tool.name]
    if(action&&!reader.open&&!playback){
      const b=$('#research [data-act="'+action+'"]')
      if(b){
        b.classList.add('active')
        setTimeout(()=>b.classList.remove('active'),2400)
      }
      const summary=result.ok?result.total+' results':'Request declined'
      labelActivity('Browser · '+tool.name+' · '+summary)
      ray.note('Browser · '+tool.name+' · '+summary,tool.name)
      const out=$('#results')
      if(out){
        const rows=(result.rows||[]).slice(0,3)
        out.innerHTML='<b>'+h(summary)+'</b>'+rows.map(x=>'<div>'+anchor(x.url,x.name||x.url)+'</div>').join('')
      }
    }
    return result
  }})))
}).then(state=>{toolState=state;ray.refresh()})
signalReady(window,ready)
const activeForm=name=>all('form[toolname]').find(f=>f.getAttribute('toolname')===name)
eventTarget(window,'toolactivated').addEventListener('toolactivated',e=>{
  const f=activeForm(e.toolName)
  if(!f)return
  if(f===create&&starter==='example')startPersonal()
  if(f===editing?.form&&editing.kind==='entry'){
    editing.manual.clear()
    f.querySelectorAll('[data-corrected]').forEach(el=>delete el.dataset.corrected)
  }
  ray.note('Browser · toolactivated · '+e.toolName+(ray.activating()?' · edit, apply or cancel':''))
  labelActivity('Browser · '+e.toolName)
  clearProposal(f)
  const note=document.createElement('small')
  note.className='tag agent-note'
  note.textContent=ray.activating()?'Native proposal · try changing the recommendation':'Agent proposal · review before applying'
  f.prepend(note)
  if(f.id==='groupProjects')f.oninput()
  const initial=f===editing?.form?JSON.parse(editing.initial):{}
  f.querySelectorAll('[name]').forEach(el=>{
    if(el.value!==(initial[el.name]??el.defaultValue))el.dataset.agent='1'
  })
})
eventTarget(window,'toolcancel').addEventListener('toolcancel',e=>{
  const f=activeForm(e.toolName)
  if(!f)return
  clearProposal(f)
  if(f.id==='groupProjects')f.oninput()
  ray.note('Browser proposal cancelled')
  labelActivity('Browser proposal cancelled · Manual editing')
  notify('Browser proposal cancelled. Review the current fields.')
})
