// A read-only demonstration. The agent follows a fixed editorial policy using
// native tool results. Playwright performs the Expert's gestures for the camera.
const {chromium}=require('playwright')
const {readFileSync,writeFileSync,mkdirSync}=require('node:fs')
const {join,resolve,sep}=require('node:path')
const {createHash}=require('node:crypto')
const {execFileSync}=require('node:child_process')
const assert=require('node:assert/strict')
const brief="I’m starting a digital agency specializing in industrial robotics. I want to publish an Awesome List for engineers integrating robots into manufacturing environments. I already know ROS 2, MoveIt, Gazebo and OpenCV should be included. Research existing Awesome Lists in this space, identify what’s missing from them, and help me create something distinctive. I want to publish it under my agency’s name and make it searchable by AI agents."
const live='https://jumpermcp.github.io/webmcplet/robotics/'
const approved='2e1d74fade6b1be0cd8f64af92f09cf5ef59b95cdf6d87eb673b7b89f1a9c820'
const origin='https://builder.example.test'
const out='robotics-take'
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const events=[]
let started
const log=(key,value)=>{const ms=Date.now()-started;events.push({ms,key,value});console.log(ms,key,value)}
const hold=ms=>new Promise(done=>setTimeout(done,ms))
const button=(page,name)=>page.getByRole('button',{name,exact:true})
const mark=label=>log('scene',label)
const call=async(page,name,input={})=>{
  await page.waitForFunction(async n=>(await document.modelContext.getTools()).some(t=>t.name===n),name)
  const begin=Date.now()-started
  const result=await page.evaluate(async({name,input})=>{
    const api=document.modelContext
    const tool=(await api.getTools()).find(t=>t.name===name)
    const response=await api.executeTool(tool,input)
    return typeof response==='string'?JSON.parse(response):response
  },{name,input})
  log(name,{begin,query:input.query,offset:input.offset,ok:result.ok,total:result.total,revision:result.revision})
  return result
}
function parse(html,id){
  const tag=html.match(/<script[^>]*>/g).find(s=>s.includes('id="'+id+'"')&&s.includes('type="application/json"'))
  assert.ok(tag,'Missing public '+id)
  return JSON.parse(html.split(tag)[1].split('</script>')[0])
}
function comparable(doc){
  const section=id=>doc.sections.find(s=>s.id===id).title
  return {list:doc.list,sections:doc.sections.map(s=>s.title),fields:doc.fields,
    items:doc.items.map(({id,sections,...row})=>({...row,sections:sections.map(section)}))}
}
const provenance=entries=>entries.flatMap(x=>x.refs.map(r=>r.link)).sort()

async function run(){
  mkdirSync(out,{recursive:true})
  const browser=await chromium.launch({args:['--enable-blink-features=WebMCP']})
  const cameras=[]
  async function camera(name,width){
    const size={width,height:900}
    const page=await browser.newPage({viewport:size,recordVideo:{dir:out,size},serviceWorkers:'block'})
    page.setDefaultTimeout(9000)
    cameras.push({page,name})
    return page
  }
  try{
    const author=await camera('builder',1440)
    started=Date.now()
    log('browser',browser.version())
    const root=resolve(__dirname,'../dist')
    await author.route('**/*',route=>{
      const url=new URL(route.request().url())
      const path=resolve(root,url.pathname.slice(1)||'index.html')
      if(url.origin!==origin||!path.startsWith(root+sep))return route.abort()
      return route.fulfill({path,...(path.endsWith('.mjs')?{contentType:'text/javascript'}:{})})
    })
    const click=name=>button(author,name).click()
    const read=(query='')=>call(author,'builder_draft',{query})
    const propose=async(tool,params,selector,apply,review)=>{
      const pending=call(author,tool,params)
      pending.catch(()=>{}) // Observe a rejected proposal while waiting for its UI.
      await author.locator(selector+' .agent-note').waitFor()
      await review()
      await click(apply)
      assert.equal((await pending).ok,true)
    }
    await author.goto(origin)
    await author.locator('.record').first().waitFor()
    mark('sheet')
    await hold(3200)
    await click('New list')
    mark('brief')
    await propose('builder_start',{brief},'#create','Build list',async()=>{
      assert.equal(await author.locator('#create [name=brief]').inputValue(),brief)
      await hold(6500)
    })
    const first=await read()
    assert.equal(first.total,4)
    log('seeds',first.rows.map(x=>x.name))
    await hold(2850)
    mark('research')
    const sources=await call(author,'builder_sources')
    const gap=sources.rows.find(s=>!s.excluded&&!s.overlap.length&&/robot-drivers/i.test(s.url))
    assert.ok(gap)
    log('source',gap.url)
    await hold(1250)
    await click('Find lists')
    await hold(5000)
    await click('Close')
    const candidates=[]
    for(const query of ['Franka','Universal Robots','Webots','MuJoCo']){
      const page=await call(author,'builder_candidates',{query})
      candidates.push(...page.rows.filter(x=>x.kind&&x.evidence))
    }
    const hardware=[...new Map(candidates.filter(x=>x.kind==='hardware').map(x=>[x.url,x])).values()]
    assert.equal(hardware.length,2)
    log('hardware guides',hardware.map(x=>x.evidence))
    mark('guides')
    await author.locator('#policy summary').click()
    const links=await author.locator('#policy a').evaluateAll(nodes=>nodes.map(x=>x.href))
    assert.ok(hardware.every(x=>links.includes(x.evidence)))
    await hold(5650)
    mark('decision')
    await click('Add and split')
    const edition=await read()
    assert.equal(edition.total,8)
    const section=(d,row)=>d.sections.find(s=>s.id===row.section).title
    const drivers=edition.rows.filter(x=>section(edition,x)==='Deployment')
    assert.deepEqual(drivers.map(x=>x.evidence).sort(),hardware.map(x=>x.evidence).sort())
    const group=edition.rows.filter(x=>section(edition,x)==='Simulation')
    assert.equal(group.length,3)
    log('grouping',{Deployment:drivers.map(x=>x.name),Simulation:group.map(x=>x.name)})
    await hold(4000)
    const simulator=group.find(row=>first.rows.some(seed=>seed.id===row.id))
    await click('Form')
    await hold(1400)
    await click('Edit '+simulator.name)
    mark('prefill')
    const {name,url,description,section:sectionId,status,evidence}=simulator
    // Demonstrate a broad citation being corrected to the specific guide.
    await propose('builder_entry',{name,url,description,section:sectionId,status,evidence:url,
      revisit:'Check the next simulator release'},'#edit','Apply changes',async()=>{
      const field=author.locator('#edit [name=evidence]')
      assert.equal(await field.inputValue(),url)
      await field.focus()
      await hold(2300)
      await click('X-Ray')
      await field.evaluate(el=>el.scrollIntoView({block:'center'}))
      mark('contract')
      await hold(4100)
      await click('X-Ray')
      await field.focus()
      await field.evaluate(el=>el.scrollIntoView({block:'center'}))
      await hold(1000)
      mark('correction')
      await field.fill(evidence)
      await hold(3500)
    })
    await click('List')
    await hold(900)
    const candidate=(await call(author,'builder_candidates',{query:'YARP'})).rows.find(x=>x.name==='YARP')
    assert.ok(candidate)
    mark('extra')
    await click('Find projects')
    await author.locator('#terms').fill(candidate.name)
    await author.locator('#choices label').filter({hasText:candidate.name}).first().locator('input').check()
    await hold(2100)
    await click('Add to list')
    const omit=author.locator('[title="Exclude YARP"]')
    await omit.scrollIntoViewIfNeeded()
    await hold(1500)
    await omit.click()
    mark('readback')
    const again=await call(author,'builder_sources')
    const checked=await read()
    assert.equal(checked.revision,again.revision)
    assert.equal(checked.edition,first.edition)
    assert.equal(checked.rows.find(x=>x.id===simulator.id).evidence,evidence)
    assert.equal(checked.rows.find(x=>x.name===candidate.name).status,'excluded')
    assert.equal(checked.rows.filter(x=>x.status==='included').length,8)
    log('preserved',{evidence,excluded:candidate.name})
    await hold(3000)
    mark('intro')
    await click('Publication')
    await author.getByLabel('Public introduction').fill('Start with a robot model in simulation. When you move to the factory floor, the Deployment guides cover setup on physical arms.')
    await hold(2700)
    await click('Apply changes')
    await click('Preview')
    mark('preview')
    const box=author.getByRole('searchbox',{name:'Search this list'})
    await hold(2000)
    await box.fill('Deployment')
    await hold(3550)
    await click('Exit preview')
    await click('Publish')
    mark('review')
    const form=author.locator('#publication')
    await form.locator('[name=destination]').selectOption('github')
    await form.locator('[name=target]').fill('JumperMCP/webmcplet')
    await form.locator('[name=address]').fill(live)
    await form.locator('[name=publisher]').fill('JumperMCP · WebMCPlet showcase')
    await form.locator('summary').click()
    await form.locator('[name=homepage]').fill('https://github.com/JumperMCP/webmcplet/tree/main/showcase/robotics')
    await form.locator('[name=contribution]').fill('Suggest a correction with the project link and a supporting guide on GitHub.')
    await hold(2000)
    await click('Review files')
    await hold(2400)
    assert.equal((await call(author,'builder_export')).ok,false)
    const grant=button(author,'Allow agent to read ZIP')
    await grant.scrollIntoViewIfNeeded()
    mark('grant')
    await hold(2400)
    await grant.click()
    const manifest=await call(author,'builder_export')
    assert.equal(manifest.target,'JumperMCP/webmcplet')
    assert.equal(manifest.destination,'github')
    const parts=[]
    for(let offset=0;offset!==null;){
      const chunk=await call(author,'builder_export',{checksum:manifest.checksum,offset})
      assert.ok(chunk.ok&&chunk.offset===offset&&(chunk.next_offset===null||chunk.next_offset>offset))
      parts.push(Buffer.from(chunk.base64,'base64'))
      offset=chunk.next_offset
    }
    const zip=Buffer.concat(parts)
    assert.equal(sha(zip),manifest.checksum)
    writeFileSync('reviewed.zip',zip)
    const draft=JSON.parse(execFileSync('unzip',['-p','reviewed.zip','edition.json'],{encoding:'utf8'}))
    assert.equal(draft.doc.items.length,8)
    assert.ok(!JSON.stringify(draft).includes(brief)&&!JSON.stringify(draft).includes(candidate.name))
    log('reviewed ZIP',manifest.checksum)
    await author.locator('#grant').scrollIntoViewIfNeeded()
    await hold(2350)
    await click('Close')
    assert.equal((await call(author,'builder_export')).ok,false)
    await click('List')
    await author.evaluate(()=>scrollTo(0,0))
    await hold(1000)
    const reader=await camera('reader',850)
    mark('reader')
    await reader.route('**/*',route=>route.request().url()===live&&route.request().method()==='GET'?route.continue():route.abort())
    const response=await reader.goto(live)
    assert.equal(response.status(),200)
    const bytes=await response.body()
    assert.equal(sha(bytes),approved)
    log('live',{url:reader.url(),sha256:approved})
    const html=bytes.toString()
    const doc=parse(html,'records')
    assert.deepEqual(comparable(draft.doc),comparable(doc))
    assert.deepEqual(provenance(draft.credits),provenance(parse(html,'credits').entries))
    log('matched',{projects:doc.items.length,sections:doc.sections.length,sources:provenance(draft.credits).length})
    const sections=await call(reader,'list_sections')
    assert.equal(sections.ok,true)
    mark('match')
    await hold(4300)
    for(const item of [drivers.find(x=>x.name.startsWith('Franka')),simulator]){
      const query=section(checked,item)+' '+item.name.split(' ')[0]
      const result=await call(reader,'list_find',{query})
      assert.equal(result.total,1)
      const details=await call(reader,'list_get',{id:result.items[0].id})
      assert.equal(details.name,item.name)
      assert.ok(JSON.stringify(details).includes(item.evidence))
      log('resolved',{project:details.name,evidence:item.evidence})
      mark(item===simulator?'simulation':'deployment')
      await reader.getByRole('searchbox').fill(section(checked,item))
      await reader.getByRole('link',{name:item.name,exact:true}).focus()
      await hold(4800)
    }
    await reader.getByRole('searchbox').fill('')
    mark('finish')
    await hold(3700)
  }finally{
    writeFileSync(join(out,'trace.json'),JSON.stringify(events,null,2))
    await Promise.all(cameras.map(async({page,name})=>{
      const video=page.video()
      await page.close()
      await video.saveAs(join(out,name+'.webm'))
      await video.delete()
    }))
    await browser.close()
  }
}
run().catch(e=>{console.error(e);process.exitCode=1})
