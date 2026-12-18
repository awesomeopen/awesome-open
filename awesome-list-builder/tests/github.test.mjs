import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {examples,validate,manualFields} from '../dist/model.mjs'
import {personal,applyGroup,deploymentChoice,decideDeployment} from '../dist/workbench.mjs'
import {project,output,publication} from '../dist/output.mjs'
import {pagesPlan,verifyPages} from '../dist/pages.mjs'
import {digest} from '../dist/archive.mjs'
import {createHandoff} from '../dist/handoff.mjs'

const read=name=>fs.readFileSync(new URL('../dist/'+name,import.meta.url),'utf8')
const index=JSON.parse(read('sources.json'))
const assets=['vendor/webmcplet.js','vendor/LICENSE','bridge.mjs','site.js'].map(read)
const robotics=()=>personal({brief:examples.robotics},index)
const pages=()=>pagesPlan('Team/My-List','main','docs/awesome-list/index.html')

test('a personal robotics brief proposes real additions before changing the selection',()=>{
  const d=robotics()
  assert.equal(d.example,undefined)
  assert.equal(project(d).doc.items.length,4)
  const choice=deploymentChoice(d,index)
  assert.equal(choice.additions.length,4)
  assert.ok(choice.additions.every(x=>x.refs.length&&x.evidence&&x.description))
  const seedIds=d.items.map(x=>x.id)
  d.items[2].description='Keep this correction'
  decideDeployment(d,true,index)
  const copy=validate(JSON.parse(JSON.stringify(d)))
  assert.equal(deploymentChoice(copy,index),undefined)
  assert.deepEqual(copy.items.slice(0,4).map(x=>x.id),seedIds)
  assert.equal(copy.items[2].description,'Keep this correction')
  const {items}=project(copy).doc
  assert.deepEqual(items.filter(x=>x.fields.section_title==='Deployment').map(x=>x.name).sort(),['Franka ROS 2','Universal Robots ROS 2 Driver'])
  assert.equal(items.filter(x=>x.fields.section_title==='Simulation').length,3)
  assert.equal(items.length,8)
  assert.throws(()=>decideDeployment(copy,true,index))
})

test('recompute the offer from allowed sources and honor evidence changes and refusals',()=>{
  const d=robotics()
  d.ignored=deploymentChoice(d,index).hardware.flatMap(x=>x.refs.map(r=>r.repo))
  assert.equal(deploymentChoice(d,index),undefined)
  assert.equal(deploymentChoice(robotics(),{sources:[]}),undefined)
  const corrected=robotics()
  corrected.items.find(x=>x.name==='Gazebo').evidence='https://example.org/custom'
  assert.equal(deploymentChoice(corrected,index),undefined)
  const kept=robotics()
  decideDeployment(kept,false,index)
  assert.equal(kept.items.length,4)
  assert.equal(deploymentChoice(validate(structuredClone(kept)),index),undefined)
})

test('an Expert can group another topic by evidence while keeping identities and prior edits',()=>{
  const d=personal({title:'Awesome Warehouse Automation'},index)
  assert.equal(d.items.length,6)
  assert.ok(d.items.every(x=>x.evidence&&x.description&&x.refs.length))
  const ids=d.items.slice(2,4).map(x=>x.id)
  const original=structuredClone(d)
  assert.throws(()=>applyGroup(d,0,'Robots','Robots used in picking',ids))
  assert.throws(()=>applyGroup(d,1,'Robots','Robots used in picking',[...ids,'unknown']))
  assert.throws(()=>applyGroup(d,1,'Robots','Robots used in picking',[ids[0],ids[0]]))
  assert.deepEqual(d,original)
  assert.equal(applyGroup(d,1,'Robots','Robots used in picking',ids),2)
  assert.ok(d.items.filter(x=>ids.includes(x.id)).every(x=>manualFields(x).includes('section')))
  assert.equal(project(d).doc.items.filter(x=>x.fields.section_title==='Robots').length,2)
  assert.deepEqual(d.items.map(x=>x.refs),original.items.map(x=>x.refs))
})

test('Pages adds one standalone file while keeping public Markdown and private notes separate',()=>{
  const d=robotics()
  d.items[0].reason='PRIVATE_EDITOR'
  d.items[1].status='excluded'
  d.items[2].description='</script><script>unexpected()</script> $&'
  const p=project(d),files=output(p,assets,'pages'),html=files[pages().path]
  assert.deepEqual(Object.keys(files),[pages().path])
  assert.doesNotMatch(html,/PRIVATE_EDITOR|<script>unexpected|<\/script>\s*<script src=|moveit\.ai/)
  assert.match(html,/MIT License/)
  assert.ok(html.includes(assets[0]))
  assert.deepEqual(JSON.parse(html.match(/id="records" type="application\/json">(.+?)<\/script>/)[1]),p.doc)
  assert.doesNotMatch(publication(p).markdown,/PRIVATE_EDITOR|CONTRIBUTING\.md|moveit\.ai/)
  assert.throws(()=>output(p,assets,'pages','../index.html'))
})
test('GitHub handoff binds the destination, branch, path and content to this grant',async()=>{
  const {tool,approve,revoke}=createHandoff(()=>3)
  const plan=pages()
  const args={rev:3,payload:new Blob(['test']),pageHash:'a'.repeat(64),destination:'pages',plan,target:plan.target}
  approve(args)
  const r=await tool.execute()
  assert.deepEqual(r.pages,{path:plan.path,branch:plan.branch,sha256:args.pageHash})
  revoke()
  assert.equal((await tool.execute()).ok,false)
})
test('verify the exact GitHub Pages bytes without sending draft data or following redirects',async()=>{
  const plan=pages()
  assert.equal(plan.url,'https://team.github.io/My-List/awesome-list/')
  assert.equal(pagesPlan('me/me.github.io','master','docs/index.html').url,'https://me.github.io/')
  for(const bad of ['me/..','me/test?','me/test.git','me/evil/../wow'])assert.throws(()=>pagesPlan(bad,'main',plan.path))
  assert.throws(()=>pagesPlan('me/list','../x',plan.path))
  const request=async (url,init)=>{
    assert.equal(url,plan.url)
    assert.deepEqual(init,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'})
    return new Response('html')
  }
  assert.ok(await verifyPages(plan,await digest('html'),request))
  assert.equal(await verifyPages(plan,await digest('changed'),request),false)
  await assert.rejects(verifyPages(plan,'',async()=>new Response('',{status:404})))
})
