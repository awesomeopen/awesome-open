import {fieldContract,schemaShape} from './contract.mjs'
import {entryFields,entryDescription} from './workbench.mjs'

// Inspect the real editor, or the same template with no draft values attached.
// Never serialize a live control or log a user's tool arguments.
const $=s=>document.querySelector(s)
const sample=document.createElement('template')
sample.innerHTML=entryFields({sections:[],cadence:'Monthly'},{},3,{})
const example={name:'Gazebo',description:'Test simulated sensors before connecting hardware.',url:'https://gazebosim.org/',evidence:'https://gazebosim.org/docs/harmonic/sensors/',section:'section-id'}
export function xray(getState,openEntry,reads,keepInView){
  const panel=$('#xray'),toggle=$('#xrayToggle'),run=$('#native'),trace=$('#trace')
  const lookupFor=name=>reads.find(tool=>tool.name===name)
  const history=[]
  let field='description',number=3,receipt='',exercise,original,lookup=lookupFor('builder_sources')
  const api=()=>[document.modelContext,window.toolManager].find(x=>x?.getTools&&x.executeTool)
  const compare=$('#compare'),explain=$('#explain'),pair=$('#pair')
  const control=(root,key)=>key==='insight'?root.querySelector('[data-insight]'):root.querySelector('[name="'+key+'"]')
  let liveForm,schema,reading,otherControl
  // Discovery is optional. An unopened editor always describes its template.
  function discover(form){
    const registry=[document.modelContext,window.toolManager].find(x=>x?.getTools)
    if(!form||!registry||panel.hidden||reading===form)return
    reading=form
    const name=form.getAttribute('toolname')
    requestAnimationFrame(async()=>{
      if(reading!==form||!form.isConnected||panel.hidden)return
      try{
        const tools=await registry.getTools()
        if(reading!==form||!form.isConnected||form.getAttribute('toolname')!==name)return
        schema=schemaShape(tools.find(t=>t.name===name),form.elements)
        showContract()
      }catch{ /* The HTML is available in every browser. */ }
    })
  }
  function showContract(){
    if(panel.hidden)return
    const {editing,personal,playing}=getState()
    const create=$('#create')
    const inspectStart=personal||(!playing&&otherControl?.form===create&&create.hasAttribute('toolname'))
    const form=editing?.form||(inspectStart?create:null)
    const entry=!form||editing?.kind==='entry'
    const source=form||sample.content
    if(liveForm!==form){
      liveForm=form
      schema=null
      reading=null
      setExplanation(false)
    }
    discover(form)
    const active=otherControl?.isConnected&&otherControl.form===form
    const input=entry?control(source,field)||control(source,'description'):active?otherControl:control(source,'title')
    if(!input)return
    const name=form?.getAttribute('toolname')||'builder_entry'
    const description=form?.getAttribute('tooldescription')||entryDescription
    const caption=input.closest('.cell')?.querySelector('small')?.textContent
    const label=caption?(form?caption:caption.replace(/^2\.3/,'2.'+number)):
      input.hasAttribute('data-insight')?'Expert insight':input.getAttribute('aria-label')||input.closest('label')?.firstChild?.textContent.trim()||'Title'
    const {html,summary,detail}=fieldContract(input,name,schema)
    const expert=!input.name
    panel.classList.toggle('expertField',expert)
    $('#mapping').textContent=label
    $('#origin').textContent=!form?'Editor template':schema?'Browser schema':'From HTML'
    pair.hidden=!entry
    pair.textContent=expert?'Inspect recommendation (WebMCP)':'Inspect expert insight (user input)'
    $('#fieldRole').textContent=expert?'The Expert · public advice':'Declarative · HTML'
    $('#markup').textContent='<form toolname="'+name+'">\n  '+html
    $('#contract').textContent=summary
    $('#fieldHeading').textContent=expert?'Expert insight in the shared form':'Declarative WebMCP · '+name
    $('#fieldExplanation').textContent=detail
    $('#declaration').textContent='<form toolname="'+name+'"\n  tooldescription="'+description+'">\n  '+html+'\n  …\n</form>'
    const selector=expert?'[data-insight]':'[name="'+input.name+'"]'
    $('#domExample').textContent=`// In the open editor\nconst field = document.querySelector('#${form?.id||'edit'} ${selector}')\nfield.value = value\nfield.dispatchEvent(new Event('input', {bubbles: true}))`
    const names=schema?[...schema.keys()]:[...source.querySelectorAll('[name]')].map(el=>el.name)
    $('#parameters').textContent=(schema?'Browser parameters':'Named controls in HTML')+' · '+names.join(', ')
    const arg=example[input.name]||({title:'Awesome Robotics',status:'included'})[input.name]
    const args=$('#arguments')
    args.hidden=!expert&&(!arg||!!schema&&!schema.has(input.name))
    args.textContent=expert?'// Read separately when applying an edit\nform.querySelector("[data-insight]").value':
      arg?'// Example argument\n'+JSON.stringify({[input.name]:arg}):''
  }
  function inspect(el){
    const {editing,playing}=getState()
    if(playing||editing&&!editing.form.contains(el))return
    if(el.matches('#create [name],#edit:not(.in-place) [name]')){
      otherControl=el
      showContract()
      return
    }
    const row=el.closest('.record')
    if(row)number=row.dataset.n
    const cell=el.closest('.cell')
    if(cell)field=cell.dataset.field
    else if(el.closest('[data-insight],.take'))field='insight'
    else if(el.matches('select[name=status]'))field='status'
    else if(el.closest('.entryline'))field='description'
    else return
    otherControl=null
    showContract()
  }
  function setExplanation(open){
    explain.hidden=!open
    compare.setAttribute('aria-expanded',String(open))
    if(!open)panel.scrollTop=0
  }
  compare.onclick=()=>{
    setExplanation(explain.hidden)
    const {editing}=getState()
    if(editing?.kind==='entry'&&getComputedStyle($('.toolbar')).position==='sticky')keepInView(editing.form)
  }
  pair.onclick=()=>{
    field=field==='insight'?'description':'insight'
    setExplanation(false)
    const input=getState().editing?.form
    if(input){
      const target=control(input,field)
      target.focus({preventScroll:true})
      keepInView(target)
    }
    showContract()
  }
  function refresh(){
    if(panel.hidden)return
    const {doc,editing,tools,playing}=getState()
    const provider=tools?.provider
    const registered=tools?.registered.includes(lookup.name)
    const supported=tools?.registered.includes('builder_sources')&&tools.registered.includes('builder_draft')&&api()
    const method=registered?provider+'.registerTool':'registerTool'
    $('#lookup').textContent='registerTool({\n  name: "'+lookup.name+'", … })'
    $('#operation').textContent=lookup.description
    const dataset=lookup.name==='builder_draft'?'local draft':'local index'
    $('#registry').textContent=registered?'Registered · '+dataset:tools?'Browser registration unavailable':'Checking browser support…'
    const props='description, inputSchema, annotations'
    $('#registration').textContent='// Registration excerpt\n'+method+'({\n  name: "'+lookup.name+'", execute,\n  '+(provider==='window.toolManager'?'naturalLanguageProperties: { '+props+' }':props)+'\n})\n// inputSchema\n'+JSON.stringify(lookup.inputSchema,null,2)
    showContract()
    const fresh=doc===original&&doc?.rev===1&&doc.example==='robotics'
    run.disabled=!!exercise||!!editing||playing||!supported||!fresh
    const cue=$('#nativeCue')
    cue.textContent=exercise?'Gazebo proposal in progress':!supported?'Requires browser support for WebMCP execution':
      !fresh?'Start with a fresh robotics draft':editing?'Apply or cancel your edit first':playing?'Wait for playback to finish':'Open a Gazebo proposal to edit'
    run.title=run.disabled?cue.textContent:'Use browser tools to find sources, propose a Gazebo edit and read back your changes.'
    trace.textContent=receipt
  }
  // Keep only bounded operation labels and counts, including when X-Ray is closed.
  // Collapse the nine simulated fills into one step so the lookup stays visible.
  function note(message,operation='',step='',rowNumber){
    panel.dataset.phase=step
    if(rowNumber){number=rowNumber;field='description';otherControl=null}
    else if(step==='fill')number=getState().doc?.example==='robotics'?3:1
    if(lookupFor(operation))lookup=lookupFor(operation)
    if(step&&history.at(-1)?.step===step)history.pop()
    if(history.at(-1)?.message!==message)history.push({message,step})
    if(history.length>12)history.shift()
    receipt=message
    $('#recentCalls').hidden=false
    $('#recentCalls ol').replaceChildren(...history.map(({message})=>{
      const li=document.createElement('li')
      li.textContent=message
      return li
    }))
    refresh()
  }
  function abort(){
    if(!exercise)return
    exercise.abort()
    exercise=null
    note('Native cancelled · draft unchanged')
  }
  function reset(doc){
    abort()
    original=doc
    field='description';number=doc?.example==='robotics'?3:1;receipt=''
    otherControl=document.activeElement?.matches('#create [name]')?document.activeElement:null
    lookup=lookupFor('builder_sources')
    history.length=0
    panel.dataset.phase=''
    reading=liveForm=schema=null
    setExplanation(false)
    $('#recentCalls').hidden=true
    $('#recentCalls ol').replaceChildren()
  }
  async function native(){
    if(run.disabled)return
    const bridge=api(),ctrl=new AbortController(),{signal}=ctrl
    exercise=ctrl
    setExplanation(false)
    const {doc}=getState()
    const item=doc.items.find(x=>x.name==='Gazebo')
    let calls=0
    async function invoke(name,args){
      // Rediscover after the editor mounts. Never retain a stale form handle.
      let tool
      for(let i=0;i<12&&!tool;i++){
        signal.throwIfAborted()
        tool=(await bridge.getTools()).find(t=>t.name===name)
        if(!tool)await new Promise(resolve=>setTimeout(resolve,50))
      }
      signal.throwIfAborted()
      if(!tool)throw Error()
      const response=await bridge.executeTool(tool,args,{signal})
      signal.throwIfAborted()
      const result=typeof response==='string'?JSON.parse(response):response
      if(!result?.ok)throw Error()
      calls++
      return result
    }
    try{
      note('Native · finding robotics sources…','builder_sources')
      const sources=await invoke('builder_sources',{query:'robotics'})
      const state=getState()
      if(!sources.total||doc!==state.doc||doc.rev!==1||state.editing||state.playing||$('dialog[open]'))throw Error()
      openEntry(item)
      const proposal={name:item.name,url:item.url,section:item.section,status:item.status,description:example.description,evidence:item.evidence,revisit:'Check the sensor tutorial at the next Gazebo release'}
      const result=await invoke('builder_entry',proposal)
      if(getState().doc!==doc||result.revision!==doc.rev)throw Error()
      const expected=item.description
      const read=await invoke('builder_draft',{query:''})
      const saved=read.rows.find(row=>row.id===item.id)
      if(read.edition!==doc.id||read.revision!==result.revision||!saved||saved.description!==expected)throw Error()
      note(calls+' WebMCP calls · '+(saved.description===proposal.description?'proposal':'your correction')+' read back · r'+read.revision)
    }catch{
      if(!signal.aborted)note('Native run interrupted · check the current form or replay the example.')
    }finally{
      if(exercise===ctrl)exercise=null
      refresh()
    }
  }
  toggle.onclick=()=>{
    const active=document.activeElement
    const focused=$('#workspace').contains(active)
    const top=focused?active.getBoundingClientRect().top:0
    panel.hidden=!panel.hidden
    toggle.setAttribute('aria-expanded',String(!panel.hidden))
    if(panel.hidden){
      setExplanation(false)
      reading=liveForm=schema=null
    }
    refresh()
    if(focused){
      window.scrollBy(0,active.getBoundingClientRect().top-top)
      keepInView(active)
    }else if(getState().editing&&getComputedStyle($('.toolbar')).position==='sticky'){
      keepInView(getState().editing.form)
    }
  }
  run.onclick=native
  $('#workspace').addEventListener('pointerover',e=>{
    if(!panel.hidden&&!getState().editing&&explain.hidden)inspect(e.target)
  })
  $('#workspace').addEventListener('focusin',e=>inspect(e.target))
  return {refresh,note,reset,abort,activating:()=>!!exercise}
}
