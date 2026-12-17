import {validate,esc as h,safe,slug} from './model.mjs'
import {icon} from './icons.mjs'
import {digest} from './archive.mjs'

const md=s=>String(s).replace(/[\r\n]/g,' ').replace(/[\\*_\x60<>\[\]#!|&~]/g,'\\$&')
const href=s=>safe(s).replaceAll('(','%28').replaceAll(')','%29')
const link=(label,url)=>`<a rel="noreferrer" href="${h(safe(url))}">${h(label)}</a>`
export const available=x=>x.status==='included'&&x.misses!==2
export function project(d){
  validate(d)
  const items=d.items.filter(available)
  const sections=d.sections.filter(s=>items.some(x=>x.section===s.id))
  const records=sections.flatMap(s=>items.filter(x=>x.section===s.id).map(x=>({
    id:x.id,name:x.name,url:safe(x.url),description:x.description,sections:[s.id],
    fields:{section_title:s.title,...(x.insight?{insight:x.insight}:{}),...(x.evidence?{evidence:safe(x.evidence)}:{})}
  })))
  const doc={webmcplet:1,list:{title:d.title,description:d.intro,page_url:safe(d.address)||'https://example.org/'+slug(d.title)+'/'},
    sections:sections.map(({id,title})=>({id,title})),items:records,
    fields:{insight:{label:'Expert insight',meaning:'Public advice from the Expert',type:'text',search:true},section_title:{label:'Section',meaning:'Public section heading',type:'string',search:true},
      evidence:{label:'Evidence',meaning:'Public supporting source selected by the editor',type:'string',display:'link'}}}
  const credits=items.map(x=>({id:x.id,observed:x.date,refs:x.refs.filter(r=>!d.ignored.includes(r.repo)).map(({repo,link,date,section,revision,license})=>({repo,link,date,section,revision,license}))}))
  const citations=d.citations.filter(s=>!d.ignored.includes(s)&&/^[\w.-]+\/[\w.-]+$/.test(s))
  return {doc,credits,citations,publisher:d.publisher,homepage:d.homepage,contact:d.contact,license:d.license,contribution:d.contribution}
}

const css=`*{box-sizing:border-box}body{margin:0 auto;padding:6vh 22px;max-width:860px;background:#f7f8fa;color:#232136;font:17px/1.6 system-ui,sans-serif;overflow-wrap:anywhere}h1,h2{font:normal clamp(2.5rem,6vw,4.5rem)/1.1 Georgia,serif;letter-spacing:-.04em;margin:.45em 0}h2{font-size:2rem;margin:1.5em 0 .5em}p{margin:.4em 0 1.2em}ul{list-style:none;margin:0;padding:0}li{padding:1em 0;border-top:1px solid #d8d7e1}a{color:#4e3cc6;text-underline-offset:3px}li>a{font-size:1.15rem;font-weight:630}
.insight{margin:.5em 0;padding:.35em .75em;border-left:3px solid #e9b710}.insight b{display:block;font-size:.86em}
.lookup{display:block;position:relative;margin:8px 0}
.lookup svg{position:absolute;top:50%;left:14px;transform:translateY(-50%);width:20px;height:20px;stroke:#095b83;stroke-width:1.8;fill:none;pointer-events:none}
input{padding:.8rem 1rem .8rem 44px;border:1px solid #6ac9f5;background:#e8f7ff;color:#232136;border-radius:8px;width:100%;font:inherit}
input::placeholder{color:#37647c;opacity:1}
input:focus{outline:2px solid #095b83;outline-offset:1px;background:white}
nav,small,output,footer{display:block;font-size:.9rem;color:#605d70}nav{display:flex;flex-wrap:wrap;gap:5px 16px;margin:18px 0}footer{border-top:1px solid #ddd;margin-top:3em;padding:1em 0}`
export function publication(p){
  const {doc,credits,citations,publisher,homepage,contact,license,contribution}=p
  const {list,items,sections}=doc
  let readme='# '+md(list.title)+'\n\n'+md(list.description)+'\n\n'+md(publisher)+'\n'
  let html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>${h(list.title)}</title><style>${css}</style><body><main>
<small>${homepage?link(publisher,homepage):h(publisher)}</small><h1>${h(list.title)}</h1><p>${h(list.description)}</p>
<label>Search this list<span class="lookup">${icon('search')}<input type="search" maxlength="160" placeholder="Search projects and sections"></span></label><output aria-live="polite">${items.length} project${items.length===1?'':'s'}</output>
<nav>${sections.map(s=>`<a href="#${s.id}">${h(s.title)}</a>`).join('')}</nav>`
  for(const s of sections){
    readme+='\n## '+md(s.title)+'\n\n'
    html+=`<section id="${s.id}"><h2>${h(s.title)}</h2><ul>`
    for(const item of items.filter(x=>x.sections[0]===s.id)){
      const refs=credits.find(x=>x.id===item.id).refs
      const sources=refs.map(r=>[r.repo,r.link])
      if(item.fields.evidence)sources.unshift(['Evidence',item.fields.evidence])
      const insight=item.fields.insight
      readme+=`- [${md(item.name)}](${href(item.url)})${item.description?' — '+md(item.description):''} ${sources.map(([t,u])=>'['+md(t)+']('+href(u)+')').join(' ')}\n`
      if(insight)readme+='  - **Expert insight** '+md(insight)+'\n'
      html+=`<li id="${item.id}">${link(item.name,item.url)}<div>${h(item.description)}</div>${insight?`<div class="insight"><b>Expert insight</b>${h(insight)}</div>`:''}<small>${sources.map(([t,u])=>link(t,u)).join(' · ')}</small></li>`
    }
    html+='</ul></section>'
  }
  const markdown=readme+(citations.length?'\n## Credits\n\n'+citations.map(s=>'['+s+'](https://github.com/'+s+')').join(' · ')+'\n':'')+
    '\n'+md(license)+' · Search with [WebMCPlet](https://github.com/JumperMCP/webmcplet)\n'
  readme+='\n## Credits\n\n'+citations.map(s=>'['+s+'](https://github.com/'+s+')').join(' · ')+'\n\n'+md(license)+' · [Contribute](CONTRIBUTING.md)\n'
  readme+='\n## Ready for your agent to style\n\nYour Awesome List includes semantic HTML, structured project data, accessible navigation and WebMCP-enabled search. Give the source to your coding agent to apply your brand, introduce Tailwind CSS or integrate the list into your existing website.\n\nStart with the style block and semantic markup in `site/index.html`. Keep the embedded records aligned with `site/list.json`, preserve attribution in `site/credits.json`, and retain the stable section links. After restyling, check keyboard navigation, search, `list_sections`, `list_find` and `list_get`.\n'
  html+=`</main><footer>${citations.map(s=>link(s,'https://github.com/'+s)).join(' · ')}<p>${h(contribution)} ${h(contact)}</p>${h(license)} · Search with ${link('WebMCPlet','https://github.com/JumperMCP/webmcplet')}</footer>`
  const body=html.slice(html.indexOf('<body>')+6)
  html+=`
<script id="records" type="application/json">${JSON.stringify(doc).replaceAll('<','\\u003c')}</script>
<script src="webmcplet.js"></script><script src="site.js"></script></body></html>`
  return {html,readme,markdown,body,css}
}
const workflow=`name: Publish reviewed Awesome List
on: workflow_dispatch
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: false
jobs:
  publish:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: \${{ steps.deploy.outputs.page_url }}
    steps:
      - uses: actions/checkout@11d5960a326750d5838078e36cf38b85af677262
        with:
          persist-credentials: false
      - uses: actions/upload-pages-artifact@7b1f4a764d45c48632c6b24a0339c27f5614fb0b
        with:
          path: site
      - id: deploy
        uses: actions/deploy-pages@d6db90164ac5ed86f2b6aed7e0febac5b3c0c03e
`
export async function assets(){
  const files=await Promise.all(['vendor/webmcplet.js','vendor/LICENSE','bridge.mjs','site.js'].map(async path=>{
    const r=await fetch(new URL(path,import.meta.url))
    if(!r.ok)throw Error('The export files could not load. Retry when connected.')
    return r.text()
  }))
  if(await digest(files[0])!=='ede79f0d6adc3b8a7f3f7feab36955f20e86ec5e8e7b03241d417bb080c3e507')throw Error('WebMCPlet integrity check failed.')
  return files
}
// An existing repository can add one page alongside its README and site.
// Insert fixed scripts with a callback so JavaScript replacement tokens stay literal.
export function singlePage(p,assets){
  const [runtime,license,adapter,script]=assets
  const {html}=publication(p)
  const credits=JSON.stringify({sources:p.citations,entries:p.credits}).replaceAll('<','\\u003c')
  const code=[runtime,adapter.replaceAll('export ','')+'\n;\n'+script]
  if(code.some(js=>/<\/script/i.test(js)))throw Error('Check the embedded scripts before exporting.')
  return html.replace('<script src="webmcplet.js"></script><script src="site.js"></script>',()=>
    `<script type="application/json" id="credits">${credits}</script>
<!-- WebMCPlet v0.4.3
${license}-->
${code.map(js=>'<script>\n'+js+'\n</script>').join('\n')}`)+'\n'
}

export function output(p,assets,destination='zip',path='docs/awesome-list/index.html'){
  if(destination==='pages'){
    if(!['docs/awesome-list/index.html','docs/index.html'].includes(path))throw Error('Choose a GitHub Pages location.')
    return {[path]:singlePage(p,assets)}
  }
  const [runtime,license,adapter,script]=assets
  const {html,readme}=publication(p)
  const site={'index.html':html,'list.json':JSON.stringify(p.doc,null,2),'site.js':adapter.replaceAll('export ','')+'\n;\n'+script,'webmcplet.js':runtime,'WEBMCPLET-LICENSE.txt':license,
    'credits.json':JSON.stringify({sources:p.citations,entries:p.credits},null,2)}
  if(destination==='publisher')return site
  const files=Object.fromEntries(Object.entries(site).map(([path,v])=>['site/'+path,v]))
  files['README.md']=readme
  files['CONTRIBUTING.md']='# Contributions\n\n'+md(p.contribution)+'\n\n'+md(p.contact)+'\n'
  files['LICENSE.txt']=[p.publisher,p.license,p.license==='CC BY 4.0'?'https://creativecommons.org/licenses/by/4.0/':p.license==='CC0 1.0'?'https://creativecommons.org/publicdomain/zero/1.0/':'','WebMCPlet v0.4.3 is distributed under site/WEBMCPLET-LICENSE.txt. Upstream projects retain their respective licenses.'].join('\n')
  files['edition.json']=JSON.stringify(p,null,2)
  files['DEPLOY.md']='# Publish this edition\n\nServe site/ at the domain root or a project path. The site resolves its address when opened. Set the public address in Builder before export for a permanent list.json URL.\n\nFor GitHub Pages, put these files in a dedicated repository. Select GitHub Actions as the Pages source. Review the pinned manual workflow and run it from the chosen branch. Verify the returned URL, search and source links. Revert to the previous commit and rerun to roll back.\n\nSave the private working draft separately in Builder. Before updating, compare the current repository with this export, reconcile community changes in your draft, and review a pull request. Only site/ is deployed.\n'
  if(destination==='github')files['.github/workflows/pages.yml']=workflow
  return files
}
