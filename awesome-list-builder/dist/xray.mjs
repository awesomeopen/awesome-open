import {entryFields,entryDescription} from './workbench.mjs'

// Inspect the real editor, or the same template with no draft values attached.
// Never serialize a live control or log a user's tool arguments.
const $=s=>document.querySelector(s)
const sample=document.createElement('template')
sample.innerHTML=entryFields({sections:[],cadence:'Monthly'},{},3,{})
const example={name:'Gazebo',description:'Test simulated sensors before connecting hardware.',url:'https://gazebosim.org/',evidence:'https://gazebosim.org/docs/harmonic/sensors/',section:'section-id'}
function tag(el){
  const attrs=['name','type','maxlength','required'].filter(k=>el.hasAttribute(k))
  return '<'+el.localName+attrs.map(k=>k==='required'?' required':' '+k+'="'+el.getAttribute(k)+'"').join('')+'>'
}
export function xray(getState,openEntry,reads){
  const panel=$('#xray'),toggle=$('#xrayToggle'),run=$('#native'),trace=$('#trace')
  const lookupFor=name=>reads.find(tool=>tool.name===name)
  const history=[]
  let field='description',number=3,receipt='',exercise,original,lookup=lookupFor('builder_sources')
  const api=()=>[document.modelContext,window.toolManager].find(x=>x?.getTools&&x.executeTool)
  function showContract(){
    if(panel.hidden)return
    const {editing,personal}=getState()
    const form=editing?.form||(personal?$('#create'):null)
    const entry=!form||editing?.kind==='entry'
    const source=form||sample.content
    const input=entry?source.querySelector('[name="'+field+'"]'):source.querySelector('[name=title]')
    if(!input)return
    const name=form?.getAttribute('toolname')||'builder_entry'
    const description=form?.getAttribute('tooldescription')||entryDescription
    const caption=input.closest('.cell')?.querySelector('small')?.textContent
    const label=caption?(form?caption:caption.replace(/^2\.3/,'2.'+number)):'Title'
    const html=tag(input)
    $('#mapping').textContent='Declarative · '+label
    $('#markup').textContent='<form toolname="'+name+'">\n  '+html
    $('#contract').textContent=(form?'Open form':'Editor template')+' · '+input.name+' → '+(input.type==='select-one'?'option ID':input.type==='url'?'URL':'string')
    $('#declaration').textContent='<form toolname="'+name+'"\n  tooldescription="'+description+'">\n  '+html+'\n  …\n</form>'
    $('#domExample').textContent=`// Example for the open form\nconst field = document.querySelector('#${form?.id||'edit'} [name="${input.name}"]')\nfield.value = value\nfield.dispatchEvent(new Event('input', {bubbles: true}))`
    $('#arguments').textContent='Example argument · '+JSON.stringify({[input.name]:example[input.name]||'Awesome Robotics'})
  }
  function inspect(cell){
    if(!cell||getState().playing)return
    const {editing}=getState()
    if(editing&&!editing.form.contains(cell))return
    field=cell.dataset.field
    number=cell.closest('.record')?.dataset.n||1
    showContract()
  }
  function refresh(){
    if(panel.hidden)return
    const {doc,editing,tools,playing}=getState()
    const provider=tools?.provider
    const registered=tools?.registered.includes(lookup.name)
    const supported=tools?.registered.includes('builder_sources')&&tools.registered.includes('builder_draft')&&api()
    const method=registered?provider+'.registerTool':'registerTool'
    $('#lookup').textContent=method+'({\n  name: "'+lookup.name+'", … })'
    const dataset=lookup.name==='builder_draft'?'local draft':'local index'
    $('#registry').textContent=registered?'Registered · '+dataset:tools?'Browser registration unavailable':'Checking browser support…'
    const props='description, inputSchema, annotations'
    $('#registration').textContent='// Registration excerpt · '+lookup.description+'\n'+method+'({\n  name: "'+lookup.name+'", execute,\n  '+(provider==='window.toolManager'?'naturalLanguageProperties: { '+props+' }':props)+'\n})\n// inputSchema\n'+JSON.stringify(lookup.inputSchema,null,2)
    showContract()
    const fresh=doc===original&&doc?.rev===1&&doc.example==='robotics'
    run.disabled=!!exercise||!!editing||playing||!supported||!fresh
    const hint=!supported?'Native requires a WebMCP browser with tool execution.':!fresh?'Use a fresh robotics example to try native.':'Try native opens a Gazebo proposal for you to edit.'
    run.title=hint
    trace.textContent=receipt||hint
  }
  // Keep only bounded operation labels and counts, including when X-Ray is closed.
  // Collapse the nine simulated fills into one step so the lookup stays visible.
  function note(message,operation='',step=''){
    if(lookupFor(operation))lookup=lookupFor(operation)
    if(step&&history.at(-1)?.step===step)history.pop()
    if(history.at(-1)?.message!==message)history.push({message,step})
    if(history.length>8)history.shift()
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
    field='description';number=3;receipt=''
    lookup=lookupFor('builder_sources')
    history.length=0
    $('#recentCalls').hidden=true
    $('#recentCalls ol').replaceChildren()
  }
  async function native(){
    if(run.disabled)return
    const bridge=api(),ctrl=new AbortController(),{signal}=ctrl
    exercise=ctrl
    $('#compare').open=false
    const {doc}=getState()
    const item=doc.items.find(x=>x.name==='Gazebo')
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
      const read=await invoke('builder_draft',{query:''})
      const saved=read.rows.find(row=>row.id===item.id)
      if(read.edition!==doc.id||read.revision!==result.revision||!saved||saved.description!==item.description.slice(0,650))throw Error()
      note('Native · '+(saved.description===proposal.description?'proposal':'your correction')+' read back · r'+read.revision)
    }catch{
      if(!signal.aborted)note('Native run interrupted · check the current form or replay the example.')
    }finally{
      if(exercise===ctrl)exercise=null
      refresh()
    }
  }
  toggle.onclick=()=>{
    panel.hidden=!panel.hidden
    toggle.setAttribute('aria-expanded',String(!panel.hidden))
    if(panel.hidden)$('#compare').open=false
    refresh()
  }
  run.onclick=native
  $('#workspace').addEventListener('pointerover',e=>inspect(e.target.closest('.cell')))
  $('#workspace').addEventListener('focusin',e=>inspect(e.target.closest('.cell')))
  return {refresh,note,reset,abort,activating:()=>!!exercise}
}
