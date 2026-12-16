(function(){
 const doc=JSON.parse(document.getElementById('records').textContent)
 if(/^https?:$/.test(location.protocol)) doc.list.page_url=location.origin+location.pathname
 const actions=WebMCPlet.tools(doc,{prefix:'list',pageUrl:doc.list.page_url})
 const ready=register(window,actions)
 WebMCPlet.ready=ready.then(status=>({...status,tools:actions}))
 document.modelContext?.waitForToolsUntil?.(ready)
 const query=document.querySelector('input')
 query.addEventListener('input',()=>{
   const terms=query.value.toLowerCase().trim().split(/\s+/)
   let count=0
   for(const section of document.querySelectorAll('section')){
     let any=false
     const title=section.querySelector('h2').textContent
     for(const row of section.querySelectorAll('li')){
       row.hidden=!terms.every(t=>(title+' '+row.textContent).toLowerCase().includes(t))
       if(!row.hidden){any=true;count++}
     }
     section.hidden=!any
   }
   document.querySelector('output').textContent=count+' of '+doc.items.length+' projects'
 })
})()
