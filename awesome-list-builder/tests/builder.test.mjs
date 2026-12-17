import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {draft,validate,merge,suggest,examples,safe,section,add,freshness,rankSources} from '../dist/model.mjs'
import {register,readTool,signalReady,eventTarget} from '../dist/bridge.mjs'
import {project,output} from '../dist/output.mjs'
import {digest,zip} from '../dist/archive.mjs'
const web=createRequire(import.meta.url)('../dist/vendor/webmcplet.js')
const read=p=>fs.readFileSync(new URL('../dist/'+p,import.meta.url),'utf8')
const index=JSON.parse(read('sources.json'))
const assets=['vendor/webmcplet.js','vendor/LICENSE','bridge.mjs','site.js'].map(read)
const fresh=()=>draft(examples.robotics,index)
test('pinned source coverage and holdouts',()=>{
  assert.ok(index.sources.length>=30&&index.sources.length<=50)
  for(const s of index.sources){
    assert.match(s.revision,/^[a-f0-9]{40}$/)
    assert.equal(s.coverage.imported+s.coverage.skipped,s.coverage.total)
    assert.ok(!s.repo.toLowerCase().startsWith('ishandutta2007/'))
    assert.ok(s.entries.every(x=>x.line>0&&safe(x.url)))
  }
  assert.ok(rankSources(index,'robotics').length>=4)
})
test('brief, suggestions, source matches and corrections',()=>{
  const d=fresh()
  assert.deepEqual(d.items.map(x=>x.name),['ROS 2','MoveIt','Gazebo','OpenCV'])
  assert.ok(d.items.every(x=>x.refs.length))
  assert.ok(suggest(d,index).length)
  assert.equal(new Set(suggest(d,index).map(x=>x.url)).size,suggest(d,index).length)
  d.items[2].description='Edited'
  const target=d.sections[0].id
  merge(d,d.sections[2].id,target)
  d.items[0].status='excluded'
  const saved=validate(JSON.parse(JSON.stringify(d)))
  assert.equal(saved.items[2].section,target)
  assert.equal(saved.items[2].description,'Edited')
  assert.ok(!suggest(saved,index).some(x=>x.url===d.items[0].url))
  assert.deepEqual(freshness(saved,index),[])
  assert.deepEqual(project(saved),project(d))
})
test('new upstream evidence preserves editorial decisions',()=>{
  const d=fresh(),r=d.items[0].refs[0]
  const changed=structuredClone(index)
  const s=changed.sources.find(s=>s.repo===r.repo)
  s.revision='b'.repeat(40);s.entries=[]
  d.items[0].status='deferred'
  assert.ok(freshness(d,changed).length)
  assert.equal(d.items[0].status,'deferred')
})
test('custom seeds, untrusted Markdown, URLs and deduplication',()=>{
  const d=draft('Music for children',index,'[Example](https://github.com/test/example)\nhttps://github.com/Test/example.git')
  assert.equal(d.items.length,1)
  for(const u of ['javascript:alert(1)','http://insecure.com','https://u:p@example.org','https://127.0.0.1/','https://[::1]','https://a.local'])assert.equal(safe(u),'')
  d.items[0].description='</script><script>alert(1)</script>'
  const f=output(project(d),assets)
  assert.ok(!f['site/index.html'].includes(d.items[0].description))
  d.items[0].url='javascript:alert(1)'
  assert.throws(()=>project(d))
})
test('WebMCPlet release, manual results and export privacy',async()=>{
  assert.equal(await digest(assets[0]),'ede79f0d6adc3b8a7f3f7feab36955f20e86ec5e8e7b03241d417bb080c3e507')
  const d=fresh()
  d.brief='PRIVATE_NOTE'
  d.items[2].reason='PRIVATE_NOTE'
  d.items[2].insight='Check the calibration fixture.'
  d.items[0].status='excluded'
  d.items[1].status='review'
  d.items[3].misses=2
  const p=project(d)
  const f=output(p,assets,'github')
  assert.ok(!JSON.stringify(f).includes('PRIVATE_NOTE'))
  assert.equal(p.doc.items.length,1)
  assert.match(f['.github/workflows/pages.yml'],/workflow_dispatch/)
  assert.deepEqual(web.validate(p.doc),[])
  const [sections,find,get]=web.tools(p.doc,{prefix:'list'})
  assert.equal((await sections.execute({})).ok,true)
  assert.equal((await find.execute({query:'MoveIt'})).total,0)
  assert.equal((await find.execute({query:'calibration fixture'})).total,1)
  const hit=await find.execute({query:'Gazebo'})
  assert.equal((await find.execute({query:'Simulation Gazebo'})).total,1)
  assert.equal((await get.execute({id:hit.items[0].id})).name,'Gazebo')
  assert.ok(!(await get.execute({id:'other'})).ok)
  assert.ok(Object.keys(output(p,assets,'publisher')).every(k=>f['site/'+k]))
  const bytes=Buffer.from(await zip(f).arrayBuffer())
  assert.deepEqual(bytes,Buffer.from(await zip(output(p,assets,'github')).arrayBuffer()))
  execFileSync('python3',['-c','import zipfile,sys,io; z=zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read())); assert not z.testzip() and "site/index.html" in z.namelist()'],{input:bytes})
})
test('large clean batches use one model and keep every entry',()=>{
  for(const n of [10,100]){
    const d=fresh()
    while(d.items.length<n)add(d,{name:'Project '+d.items.length,url:'https://example.org/'+d.items.length},'Software')
    assert.equal(project(d).doc.items.length,n)
    assert.equal(section(d,'Software'),d.items.at(-1).section)
    assert.deepEqual(web.validate(project(d).doc),[])
  }
})
test('registry preference, read bounds, teardown, failure and fallback',async()=>{
  const tool=readTool('lookup','Lookup',()=>({rows:[1]}))
  assert.equal((await tool.execute({offset:-1})).ok,false)
  for(const modern of [true,false]){
    const calls=[]
    const registry={registerTool:(item,opts)=>calls.push([item,opts])}
    const w={document:{modelContext:registry},toolManager:modern?registry:null}
    await register(w,[tool]);await register(w,[tool])
    assert.equal(calls.length,2)
    assert.equal(calls[0][1].signal.aborted,true)
    assert.equal(!!calls[0][0].naturalLanguageProperties,modern)
    assert.deepEqual((await calls[1][0].execute({})).rows,[1])
  }
  assert.deepEqual((await register({},[tool])).registered,[])
  assert.deepEqual((await register({toolManager:{registerTool(){throw Error()}}},[tool])).failed,['lookup'])
})

test('readiness and proposal events follow the supported browser interfaces',()=>{
  const seen=[],pending=Promise.resolve()
  const provider=label=>({ontoolactivated:null,ontoolcancel:null,waitForToolsUntil:p=>seen.push([label,p])})
  const win={document:{modelContext:provider('document')},toolManager:provider('manager')}
  signalReady(win,pending)
  assert.equal(eventTarget(win,'toolactivated'),win.toolManager)
  delete win.toolManager.ontoolcancel
  assert.equal(eventTarget(win,'toolcancel'),win.document.modelContext)
  delete win.toolManager
  signalReady(win,pending)
  assert.equal(eventTarget(win,'toolactivated'),win.document.modelContext)
  delete win.document.modelContext
  signalReady(win,pending)
  assert.equal(eventTarget(win,'toolcancel'),win)
  assert.deepEqual(seen,[['manager',pending],['document',pending]])
})

import {createHandoff} from '../dist/handoff.mjs'
test('a reviewed ZIP is available only for its own grant and revision',async()=>{
  let rev=1
  const grant=createHandoff(()=>rev)
  const p=project(fresh())
  const payload=zip(output(p,assets,'publisher'))
  const checksum=await digest('reviewed')
  const ask=grant.tool.execute
  assert.equal((await ask()).ok,false)
  const offer={payload,rev,target:'demo/robotics',destination:'publisher',checksum,filename:'list.zip'}
  grant.approve(offer)
  const chunks=[]
  let manifest=await ask()
  assert.equal(manifest.bytes,payload.size)
  assert.equal((await ask({offset:0,checksum:'stale'})).ok,false)
  while(manifest.next_offset!==null){
    manifest=await ask({offset:manifest.next_offset,checksum})
    chunks.push(Buffer.from(manifest.base64,'base64'))
  }
  assert.deepEqual(Buffer.concat(chunks),Buffer.from(await payload.arrayBuffer()))
  grant.revoke()
  assert.equal((await ask()).ok,false)
  grant.approve(offer);rev++
  assert.equal((await ask()).ok,false)
  assert.throws(()=>grant.approve(offer))
})
