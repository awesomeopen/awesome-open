(function(){
 const doc=JSON.parse(document.getElementById('records').textContent)
 if(/^https?:$/.test(location.protocol)) doc.list.page_url=location.origin+location.pathname
 const actions=WebMCPlet.tools(doc,{prefix:'list',pageUrl:doc.list.page_url})
 const ready=register(window,actions)
 WebMCPlet.ready=ready.then(status=>({...status,tools:actions}))
 document.modelContext?.waitForToolsUntil?.(ready)
 bindReaderSearch(document,doc)
})()
