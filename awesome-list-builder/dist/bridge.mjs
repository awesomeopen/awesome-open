// Use the first available registration API. Each initialization replaces the last.
const active=new WeakMap()
export async function register(win,tools){
  active.get(win)?.abort()
  const ctrl=new AbortController()
  active.set(win,ctrl)
  const current=win.toolManager?.registerTool ? win.toolManager : null
  const registry=current||win.document?.modelContext||win.navigator?.modelContext
  const registered=[],failed=[]
  const provider=current?"window.toolManager":win.document?.modelContext?"document.modelContext":registry?"navigator.modelContext":"unavailable"
  if(registry?.registerTool)for(const {name,execute,description,inputSchema,annotations} of tools){
    if(ctrl.signal.aborted)break
    const props={description,inputSchema,annotations}
    try{
      await registry.registerTool(current ? {name,execute,naturalLanguageProperties:props} : {name,execute,...props},{signal:ctrl.signal})
      registered.push(name)
    }catch{failed.push(name)}
  }
  win.addEventListener?.('pagehide',e=>{if(!e.persisted)ctrl.abort()},{once:true,signal:ctrl.signal})
  return {provider,registered,failed,stop:()=>ctrl.abort()}
}
// Tool lifecycle events and readiness moved separately during WebMCP rollout.
export function signalReady(win,ready){
  const provider=win.toolManager?.waitForToolsUntil?win.toolManager:win.document?.modelContext
  try{provider?.waitForToolsUntil?.(ready)}catch{} // Manual editing still works.
}
export function eventTarget(win,type){
  const supported=p=>p&&('on'+type in p)
  return [win.toolManager,win.document?.modelContext].find(supported)||win
}
export function readTool(name,description,read){
  return {name,description,
    annotations:{readOnlyHint:true,untrustedContentHint:true},
    inputSchema:{type:'object',properties:{query:{type:'string',maxLength:150},offset:{type:'integer',minimum:0}},additionalProperties:false},
    async execute(args={}){
      if(!args||typeof args!=='object'||Array.isArray(args)||Object.keys(args).some(k=>!['query','offset'].includes(k))||
         typeof (args.query??'')!=='string'||args.query===null||args.query?.length>150||!Number.isInteger(args.offset??0)||args.offset===null||(args.offset??0)<0)return {ok:false,error:'Use a short text query and a nonnegative integer offset.'}
      try{
        const {rows,...meta}=read(args.query||'')
        const start=args.offset||0,page=rows.slice(start,start+10)
        return {ok:true,...meta,total:rows.length,rows:page,next_offset:start+page.length<rows.length?start+page.length:null}
      }catch{return {ok:false,error:'Draft or index unavailable. Retry once the page finishes loading.'}}
    }}
}

// The local preview and the ZIP filter the same public records with WebMCPlet.
export function bindReaderSearch(root,doc){
  const engine=WebMCPlet.create(doc,{prefix:'list'})
  const search=root.querySelector('input')
  const rows=Array.from(root.querySelectorAll('li'))
  search.oninput=()=>{
    const query=search.value.trim().slice(0,160)
    const matches=new Set()
    if(query){
      let offset=0
      for(;;){
        const result=engine.find({query,offset})
        for(const item of result.items)matches.add(item.id)
        if(result.next_offset==null)break
        offset=result.next_offset
      }
    }
    for(const row of rows)row.hidden=!!query&&!matches.has(row.id)
    for(const s of root.querySelectorAll('section')){
      s.hidden=!s.querySelector('li:not([hidden])')
      root.querySelector('nav a[href="#'+s.id+'"]').hidden=s.hidden
    }
    root.querySelector('output').textContent=rows.filter(x=>!x.hidden).length+' of '+rows.length+' projects'
  }
}
