/* Preview-only browser coverage. Uses the existing PR-local server and Chromium. */
const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_NO_SANDBOX==='1'?{args:['--no-sandbox']}:{}),...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const context=await browser.newContext({viewport:{width:1440,height:1100},reducedMotion:'reduce'});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const url=new URL('exhibition.html',process.env.SITE_URL||'http://127.0.0.1:8000/').href;
 const ready=()=>page.waitForSelector('body[data-exhibition-ready=true]');
 const fits=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'No horizontal overflow');
 const capture=async name=>{await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:'tmp/site-qa/'+name,fullPage:false});};
 fs.mkdirSync('tmp/site-qa',{recursive:true});
 try {
 await page.goto(url);await ready();await fits();
 const data=await page.locator('#exhibition-data').evaluate(n=>JSON.parse(n.textContent));
 assert.equal(await page.locator('#ex-sort').inputValue(),'name');
 assert.deepEqual(await page.locator('#ex-list>.project-card').evaluateAll(ns=>ns.map(n=>n.dataset.projectId)),await page.evaluate(()=>{const d=JSON.parse(document.getElementById('exhibition-data').textContent);return OpenCatalog.selectProjects(d.projects,{...OpenCatalog.DEFAULTS,sort:'name'},d).map(p=>p.id);}));
 const expectedExhibitIds=data.projects.filter(p=>p.leader_categories.includes('infrastructure--devops') && p.artwork).map(p=>p.id).sort();
 const checkExhibits=async view=>{
   assert.deepEqual(await view.locator('.exhibit').evaluateAll(nodes=>nodes.map(n=>n.dataset.projectId).sort()),expectedExhibitIds,'Exactly the illustrated category leaders are exhibited');
   assert.match(await view.locator('.entrance-note').innerText(),new RegExp(String(expectedExhibitIds.length).padStart(2,'0')+' on display'));
   assert.equal(await view.locator('#ex-hall').getAttribute('aria-label'),`${expectedExhibitIds.length} exhibited ${expectedExhibitIds.length===1?'specimen':'specimens'}`);
   const count=expectedExhibitIds.length;
   assert.equal(await view.locator('#hall-caption').innerText(),count ? `${count} illustrated category ${count===1?'leader':'leaders'} by cached GitHub stars. Drawings interpret their functions.` : 'No illustrated category leaders. All category records are in the ledger below.');
   for(const id of expectedExhibitIds){
     const exhibit=view.locator(`.exhibit[data-project-id="${id}"]`);
     for(const link of await exhibit.locator('[data-inspect]').all()){
       assert.equal(await link.getAttribute('data-inspect'),id);
       assert.equal(await link.getAttribute('href'),'#project-'+id);
     }
   }
 };
 await checkExhibits(page);
 assert.equal(await page.locator('#ex-list .project-card').count(),data.projects.length);
 await page.locator('.ex-hall img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
 await capture('exhibition-desktop.png');
 for(const target of expectedExhibitIds){
   const link=page.locator(`.exhibit[data-project-id="${target}"] .inspect-link`);
   await link.click();
   assert.ok(await page.locator('#project-'+target+' > .specimen-drawer').evaluate(n=>n.open));
   assert.equal(new URL(page.url()).hash,'#project-'+target);
 }
 await capture('exhibition-record.png');
 await page.goto(url);await ready();await page.locator('#ex-search').fill('OpenTofu');
 assert.equal(await page.locator('#ex-hall').isVisible(),false);
 // Search covers names, descriptions and alternative names, so catalog additions
 // may legitimately add matches. Derive identities independently of OpenCatalog.
 const expectedSearchIds=data.projects.filter(project=>[
   project.name,project.description,...(project.alternatives||[]).map(item=>item.name)
 ].join(' ').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes('opentofu'))
   .map(project=>project.id).sort();
 const openTofu=data.projects.find(project=>project.name==='OpenTofu');
 assert.ok(openTofu,'The search fixture includes OpenTofu');
 assert.ok(expectedSearchIds.includes(openTofu.id),'OpenTofu must match its own name');
 const visibleSearchIds=await page.locator('#ex-list .project-card:visible')
   .evaluateAll(cards=>cards.map(card=>card.dataset.projectId).sort());
 assert.deepEqual(visibleSearchIds,expectedSearchIds,'Search shows exactly the matching project identities');
 await page.locator('#ex-reset').click();assert.equal(await page.locator('#ex-hall').evaluate(n=>n.hidden),false);assert.equal(await page.locator('#hall-caption').isVisible(),true);
 await page.locator('[data-view=ledger]').click();assert.equal(await page.locator('#ex-hall').isVisible(),false);
 await page.reload();await ready();assert.equal(await page.locator('[data-view=ledger]').getAttribute('aria-pressed'),'true');
 await page.locator('[data-view=exhibition]').click();
 await page.locator('#ex-license').selectOption('unknown');assert.equal(await page.locator('#ex-hall').isVisible(),false);
 await page.locator('#ex-reset').click();
 await page.locator('#ex-sort').selectOption('stars');
 const ordered=await page.evaluate(()=>{const d=JSON.parse(document.getElementById('exhibition-data').textContent);return OpenCatalog.selectProjects(d.projects,{...OpenCatalog.DEFAULTS,sort:'stars'},d).map(p=>p.id);});
 assert.deepEqual(await page.locator('#ex-list>.project-card').evaluateAll(ns=>ns.map(n=>n.dataset.projectId)),ordered);
 const noArt=data.projects.find(p=>!p.artwork);assert.ok(noArt);assert.equal(await page.locator('#project-'+noArt.id+' .specimen-art').count(),0);
 const noArtDrawer=page.locator('#project-'+noArt.id+' > .specimen-drawer');
 await noArtDrawer.locator(':scope > summary').click();
 assert.ok(await noArtDrawer.evaluate(n=>n.open),'The no-artwork project drawer is open');
 const noArtSource=noArtDrawer.locator('.plate-departure > a');
 assert.equal(await noArtSource.isVisible(),true,'The no-artwork project outbound link is visible');
 assert.equal(await noArtSource.getAttribute('href'),noArt.url,'The outbound link matches the project URL');
 for(const width of [320,390,600,768,900,1024]) {await page.setViewportSize({width,height:900});await page.goto(url);await ready();await fits();if(width===390)await capture('exhibition-mobile.png');}
 await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').getAttribute('class'),'skip-link');
 await page.keyboard.press('Enter');assert.equal(new URL(page.url()).hash,'#ex-ledger');
 const fallback=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:900}});await fallback.goto(url);
 await checkExhibits(fallback);assert.equal(await fallback.locator('#ex-search-form').isVisible(),false);
 const clickSettledSummary=async summary=>{
   // Native anchor scrolling continues after the inspect click. With page scripts
   // disabled, an actionability retry can stall on its in-page callback. Observe
   // settling from Node before the normal pointer click; keep one 30-second budget.
   const deadline=performance.now()+30000;
   let previous=null,stable=0;
   while(stable<4 && performance.now()<deadline){
     const box=await summary.boundingBox({timeout:Math.max(1,deadline-performance.now())});
     const current=box && JSON.stringify(box);
     stable=current && current===previous ? stable+1 : 0;
     previous=current;
     if(stable<4)await new Promise(resolve=>setTimeout(resolve,Math.min(50,Math.max(0,deadline-performance.now()))));
   }
   assert.equal(stable,4,'The no-JavaScript drawer settles after native anchor navigation');
   assert.ok(performance.now()<deadline,'The drawer interaction stays within its 30-second budget');
   await summary.click({timeout:deadline-performance.now()});
 };
 for(const target of expectedExhibitIds){
   await fallback.locator(`.exhibit[data-project-id="${target}"] .inspect-link`).click();
   assert.equal(new URL(fallback.url()).hash,'#project-'+target);
   const drawer=fallback.locator('#project-'+target+' > .specimen-drawer');
   const summary=drawer.locator(':scope > summary');
   await clickSettledSummary(summary);
   assert.ok(await drawer.evaluate(n=>n.open));
   assert.equal(new URL(fallback.url()).hash,'#project-'+target);
 }
 await fallback.reload();
 await clickSettledSummary(fallback.locator('#ex-list summary').first());assert.ok(await fallback.locator('#ex-list details').first().evaluate(n=>n.open));await fallback.close();
 assert.deepEqual(errors,[]);console.log('Exhibition preview: desktop/mobile, artwork, inspect, search, filters, sort, view URL, missing art, keyboard and no-JS checks pass.');
 }catch(e){await capture('exhibition-failure.png').catch(()=>{});throw e;}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
