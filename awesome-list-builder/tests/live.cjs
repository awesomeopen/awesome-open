// Opt-in check of the public Pages deployment. Keep regular tests offline.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const url='https://jumpermcp.github.io/webmcplet/robotics/'
const approved='2e1d74fade6b1be0cd8f64af92f09cf5ef59b95cdf6d87eb673b7b89f1a9c820'

async function main(){
  const browser=await chromium.launch({args:['--enable-blink-features=WebMCP']})
  try{
    const page=await browser.newPage({serviceWorkers:'block'})
    page.setDefaultTimeout(15000)
    await page.route('**/*',route=>route.request().url()===url?route.continue():route.abort())
    const response=await page.goto(url)
    assert.equal(response.status(),200)
    const hash=createHash('sha256').update(await response.body()).digest('hex')
    assert.equal(hash,approved)
    console.log('Public HTML',page.url(),hash,browser.version())
    await page.waitForFunction(async()=> (await document.modelContext.getTools()).some(t=>t.name==='list_find'))
    const use=(name,args={})=>page.evaluate(async({name,args})=>{
      const registry=document.modelContext
      const tool=(await registry.getTools()).find(t=>t.name===name)
      const result=await registry.executeTool(tool,args)
      return typeof result==='string'?JSON.parse(result):result
    },{name,args})
    assert.ok((await use('list_sections')).ok)
    for(const [query,name] of [['Deployment Franka','Franka ROS 2'],['Simulation Gazebo','Gazebo']]){
      const result=await use('list_find',{query})
      assert.equal(result.total,1)
      const detail=await use('list_get',{id:result.items[0].id})
      assert.equal(detail.name,name)
      assert.match(JSON.stringify(detail),name==='Gazebo'?/harmonic\/sensors/:/franka_bringup/)
      console.log('Public list_find and list_get',query,detail.name)
    }
    await page.getByRole('searchbox').fill('Deployment')
    assert.equal(await page.locator('li:visible').count(),2)
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
