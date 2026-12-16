// Run with the repository's pinned Playwright in a Chromium WebMCP test context.
// Route local fixtures in memory. No remote provider, login or model is involved.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {execFileSync}=require('node:child_process')
const os=require('node:os')

async function main(){
  const scratch=fs.mkdtempSync(path.join(os.tmpdir(),'list-builder-'))
  const browser=await chromium.launch({args:['--enable-blink-features=WebMCP']})
  try{
    const context=await browser.newContext()
    const base='https://builder.example.test'
    const errors=[]
    await context.route('**/*',route=>{
      const {origin,pathname}=new URL(route.request().url())
      if(origin!==base)return route.abort()
      const exported=pathname.startsWith('/demo/')||pathname.startsWith('/root/')
      const root=exported?path.join(scratch,'site'):path.resolve(__dirname,'../dist')
      const name=pathname.replace(/^\/(demo\/|root\/)?/,'')||'index.html'
      const file=path.resolve(root,name)
      if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.fulfill({status:404})
      return route.fulfill({path:file,...(name.endsWith('.mjs')?{contentType:'text/javascript'}:{})})
    })
    const page=await context.newPage()
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(12000)
    const btn=name=>page.getByRole('button',{name,exact:true})
    const use=(name,args={})=>page.evaluate(async({name,args})=>{
      const bridge=document.modelContext
      const tool=(await bridge.getTools()).find(t=>t.name===name)
      if(!tool)throw Error('Missing '+name)
      const result=await bridge.executeTool(tool,args)
      return typeof result==='string'?JSON.parse(result):result
    },{name,args})
    const waitFor=name=>page.waitForFunction(async name=>(await document.modelContext.getTools()).some(t=>t.name===name),name)
    await page.goto(base)
    console.log('Chromium',browser.version(),await page.evaluate(()=>location.origin))
    await waitFor('builder_sources')
    const related=await use('builder_sources',{query:'robotics'})
    assert.ok(related.total>=3)
    await waitFor('builder_start')
    const prefill=use('builder_start',{brief:'Create Awesome Industrial Robotics for factories. Include ROS 2, MoveIt, Gazebo and OpenCV.'})
    await page.waitForFunction(()=>document.querySelector('#create textarea').value.includes('Gazebo'))
    await page.locator('#create textarea').fill('Create Awesome Robotics Integration for factories. Include ROS 2, MoveIt, Gazebo and OpenCV.')
    await btn('Build list').click()
    assert.equal((await prefill).ok,true)
    const state=await use('builder_draft')
    assert.equal(state.total,4)
    assert.equal(state.title,'Awesome Robotics Integration')
    let rejected=false
    try{rejected=!(await use('builder_draft',{offset:-1})).ok}catch{rejected=true}
    assert.ok(rejected)
    assert.deepEqual(await use('builder_draft'),state)
    console.log('Native brief prefill, correction, readback and invalid input passed')
    await btn('Edit Gazebo').click()
    await waitFor('builder_entry')
    await page.getByLabel('Public description').fill('Check a factory cell before connecting hardware.')
    await page.getByLabel(/Why this decision/).fill('Private fixture')
    await btn('Apply changes').click()
    await page.getByRole('button',{name:'Exclude',exact:true}).first().click()
    await btn('Save').click()
    await page.reload()
    await btn('Open draft').click()
    await btn('Awesome Robotics Integration').click()
    assert.equal((await use('builder_draft',{query:'Gazebo'})).rows[0].description,'Check a factory cell before connecting hardware.')
    await page.setViewportSize({width:375,height:812})
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'narrow layout overflow')
    await btn('Publish').click()
    await btn('Review files').click()
    const event=page.waitForEvent('download')
    await btn('Approve and download').click()
    const file=await (await event).path()
    execFileSync('unzip',['-q',file,'-d',scratch])
    assert.ok(!fs.readFileSync(path.join(scratch,'edition.json'),'utf8').includes('Private fixture'))
    for(const prefix of ['demo','root']){
      await page.goto(base+'/'+prefix+'/')
      await waitFor('list_find')
      const found=await use('list_find',{query:'Gazebo'})
      assert.equal(found.total,1)
      const detail=await use('list_get',{id:found.items[0].id})
      assert.match(JSON.stringify(detail),/factory cell/)
      assert.equal((await use('list_find',{query:'ROS 2'})).total,0)
      assert.ok((await use('list_sections')).ok)
      await page.locator('input').fill('Gazebo')
      assert.equal(await page.locator('li:visible').count(),1)
    }
    assert.deepEqual(errors,[])
    console.log('Native tools, privacy, second session, mobile, ZIP and published search passed')
  } finally{
    await browser.close()
    fs.rmSync(scratch,{recursive:true,force:true})
  }
}
main().catch(e=>{console.error(e);process.exitCode=1})
