import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {specimen,deploymentChoice,decideDeployment,personal,decisions,sheetRow,subjects,entryFields} from '../dist/workbench.mjs'
import {validate,add,revisitHint,rankSources,suggest,sourceEvidence} from '../dist/model.mjs'
import {project,publication} from '../dist/output.mjs'

const index=JSON.parse(fs.readFileSync(new URL('../dist/sources.json',import.meta.url),'utf8'))
test('source evidence compares current visible projects with pinned lines in the index',()=>{
  const {items}=specimen('robotics',index)
  const rows=sourceEvidence(items,index)
  assert.equal(rows.length,16)
  assert.equal(rows.filter(r=>r.kind==='URL').length,12)
  assert.equal(rows.filter(r=>r.kind==='Name').length,4)
  for(const {source,entry,link} of rows){
    assert.ok(link.endsWith('/blob/'+source.revision+'/'+source.path+'#L'+entry.line))
    assert.ok(source.entries.includes(entry))
  }
  const item=items.find(x=>x.name==='Gazebo')
  assert.equal(sourceEvidence([item],index).length,3)
  assert.equal(sourceEvidence([item],index,item.refs.map(r=>r.repo)).length,0)
  item.url='https://example.org/new'
  item.name='New project'
  assert.ok(sourceEvidence([item],index).every(r=>r.kind==='Changed'))
  item.refs=[{...item.refs[0],link:'https://example.org/unrelated'}]
  assert.equal(sourceEvidence([item],index).length,0)
})

test('sample records and decisions stay out of personal briefs',()=>{
  for(const key of Object.keys(subjects)){
    const sample=specimen(key,index)
    const pending=key==='robotics'?0:1
    assert.equal(decisions(sample).count,pending)
    const edition=project(sample).doc
    assert.equal(edition.items.length,sample.items.length-pending)
    assert.ok(sample.sections.length>=2)
    assert.equal(edition.sections.length,sample.sections.length)
    for(const s of sample.sections){
      const included=sample.items.filter(x=>x.section===s.id&&x.status==='included')
      assert.ok(included.length>=2,s.title)
      assert.ok(included.every(x=>x.evidence&&x.evidence!==x.url&&(x.origin!=='Example'||x.refs.length)),s.title)
    }
    assert.equal(personal({brief:sample.brief},index).items.length,4)
    assert.equal(decisions(personal({brief:sample.brief},index)).count,0)
  }
  const own=personal({title:'Awesome Inspection',links:'https://example.org/mine'},index)
  assert.equal(own.title,'Awesome Inspection')
  assert.equal(own.items.length,1)
  assert.equal(own.items[0].url,'https://example.org/mine')
  assert.throws(()=>personal({},index))
})

test('a shared word cannot turn German learning into machine learning',()=>{
  const title='Awesome German Learning'
  const repo='awesome-german/learning-tools'
  const without={...index,sources:index.sources.filter(s=>s.repo!==repo)}
  const empty=personal({title},without)
  assert.deepEqual(empty.items,[])
  assert.deepEqual(rankSources(without,title),[])
  assert.deepEqual(suggest(empty,without),[])
  assert.deepEqual(personal({title:'Awesome Finnish Learning'},index).items,[])
  for(const brief of ['','For students using machine learning to study vocabulary.']){
    const result=personal({title,brief},index)
    assert.equal(result.items.length,6)
    assert.deepEqual(result.sections.map(s=>result.items.filter(x=>x.section===s.id).length),[2,2,2])
    for(const item of result.items){
      assert.equal(item.status,'included')
      assert.deepEqual(item.refs.map(r=>r.repo),[repo])
    }
  }
  const ml=personal({title:'Awesome Machine Learning'},index)
  assert.deepEqual(ml.sections.map(s=>ml.items.filter(x=>x.section===s.id).length),[2,2,2])
  assert.ok(ml.items.length&&ml.items.every(x=>x.refs[0].repo==='josephmisiti/awesome-machine-learning'))
  const links='https://example.org/lernen'
  assert.deepEqual(personal({title,links},index).items.map(x=>x.url),[links])
})

test('a new list goes directly to the reader and export with only real exceptions held back',()=>{
  for(const title of ['Awesome Machine Learning','Awesome German Learning','Awesome Robotics','Awesome Video Editing','Awesome Data Engineering']){
    const d=personal({title},index)
    assert.equal(decisions(d).count,0)
    const edition=project(d)
    assert.ok(edition.doc.items.length>=4)
    assert.deepEqual(edition.doc.items.map(x=>x.url).sort(),d.items.map(x=>x.url).sort())
    const {body,readme}=publication(edition)
    assert.ok(d.items.every(x=>body.includes(x.url)&&readme.includes(x.url)))
  }
  const d=personal({title:'Awesome Machine Learning'},index)
  for(const [i,status] of ['review','deferred','excluded'].entries())d.items[i].status=status
  d.items[3].misses=2
  const reopened=validate(JSON.parse(JSON.stringify(d)))
  assert.equal(decisions(reopened).count,1)
  assert.equal(project(reopened).doc.items.length,2)
  const mixed=personal({title:'Awesome Robotics',links:'YARP\nUnlisted simulator'},index)
  assert.deepEqual(project(mixed).doc.items.map(x=>x.name),['YARP'])
  assert.equal(decisions(mixed).missing[0].name,'Unlisted simulator')
})

test('ten and a hundred entries with the same exception ask the same question',()=>{
  for(const n of [10,100]){
    const d=specimen('robotics',index)
    d.items.find(x=>x.name==='Gazebo').status='review'
    for(let i=d.items.length;i<n;i++)add(d,{name:'Project '+i,url:'https://example.org/'+i},'Middleware')
    assert.equal(decisions(d).count,1)
    assert.equal(decisions(d).ready[0].name,'Gazebo')
    decisions(d).ready[0].status='excluded'
    const reopened=validate(JSON.parse(JSON.stringify(d)))
    assert.equal(decisions(reopened).count,0)
    assert.equal(project(reopened).doc.items.length,n-1)
    for(const x of reopened.items)if(x.status==='included')x.status='review'
    assert.equal(decisions(reopened).count,1)
    assert.equal(decisions(reopened).ready.length,n-1)
  }
})

test('reader and ZIP share sanitized public records and the styling handoff',()=>{
  const d=specimen('robotics',index)
  d.items.find(x=>x.name==='Gazebo').status='excluded'
  d.items[1].insight='Public <script>alert(1)</script>'
  d.brief=d.items[1].reason=d.items[1].revisit='private note'
  d.items[0].description='<script>alert(1)</script>'
  const {html,readme,body}=publication(project(d))
  assert.ok(html.includes(body))
  for(const text of [html,readme,body])assert.doesNotMatch(text,/private note|Gazebo|<script>alert/)
  for(const text of [html,readme,body])assert.match(text,/Expert insight.*Public/)
  assert.match(readme,/Ready for your agent to style/)
  assert.match(readme,/Tailwind CSS/)
  const blank=sheetRow(d.items[0],d.sections[0],1,true)
  assert.match(blank,/ROS 2/)
  assert.doesNotMatch(blank,/alert/)
  assert.match(sheetRow(d.items[0],d.sections[0],1,false),/&lt;script&gt;/)
})

test('Form and the inline editor share field labels and respect per-field corrections',()=>{
  const d=specimen('robotics',index),x=d.items[0],s=d.sections[0]
  const labels=html=>Array.from(html.matchAll(/data-field="(\w+)"/g),m=>m[1])
  const row=sheetRow(x,s,1,false)
  assert.deepEqual(labels(row),labels(entryFields(d,x,1,{})))
  assert.equal(row.match(/data-auto/g).length,5)
  x.manual=['url','description']
  const copy=validate(structuredClone(d))
  assert.equal(sheetRow(copy.items[0],s,1,false).match(/data-auto/g).length,3)
  assert.match(revisitHint(d,x),/Monthly/)
  x.revisit='After the trial'
  assert.equal(revisitHint(d,x),'After the trial')
  assert.doesNotMatch(JSON.stringify(project(d)),/After the trial|manual/)
  x.manual='url'
  assert.throws(()=>validate(d))
})

test('one optional rule splits five documented projects and survives reopening',()=>{
  for(const split of [false,true]){
    const d=specimen('robotics',index)
    const {simulation,hardware}=deploymentChoice(d)
    assert.deepEqual(simulation.map(x=>x.name),['Gazebo','Webots','MuJoCo'])
    assert.equal(hardware.length,2)
    assert.equal(project(d).doc.items.length,9)
    decideDeployment(d,split)
    const copy=validate(JSON.parse(JSON.stringify(d)))
    assert.equal(deploymentChoice(copy),undefined)
    assert.equal(project(copy).doc.items.length,9)
    assert.deepEqual(copy.sections.map(s=>copy.items.filter(x=>x.section===s.id).length),split?[2,3,2,2]:[2,5,2])
    assert.throws(()=>decideDeployment(copy,split))
  }
})
test('the rule respects new evidence, moves, exclusions and corrections',()=>{
  const d=specimen('robotics',index)
  const {simulation:[a,b,c],hardware:[driver],group}=deploymentChoice(d)
  a.evidence='https://example.org/new'
  b.section=d.sections[0].id
  c.description='My recommendation'
  driver.status='excluded'
  decideDeployment(d,true)
  assert.equal(a.section,group.id)
  assert.equal(b.section,d.sections[0].id)
  assert.equal(driver.section,group.id)
  assert.equal(driver.status,'excluded')
  assert.equal(c.description,'My recommendation')
  assert.equal(project(d).doc.items.length,8)
})
test('featured title-only lists offer specific advice and separate evidence',()=>{
  for(const title of ['Awesome Machine Learning','Awesome German Learning']){
    const d=personal({title},index)
    assert.equal(d.items.length,6)
    for(const x of d.items){
      assert.ok(x.description&&x.evidence&&x.evidence!==x.url,x.name)
      assert.doesNotMatch(x.description,/Listed under/)
    }
  }
})
