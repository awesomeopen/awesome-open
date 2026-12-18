export function pagesPlan(target,branch,path){
  const nested=path==='docs/awesome-list/index.html'
  if(!nested&&path!=='docs/index.html')throw Error('Choose a GitHub Pages location.')
  if(!target)return {path}
  if(!/^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?\/[a-z0-9_.-]{1,100}$/i.test(target)||/\/\.{1,2}$|\.git$/i.test(target))throw Error('Enter a GitHub owner/repository.')
  if(!/^[a-z0-9][a-z0-9._-]{0,99}$/i.test(branch)||/\.\.|\.lock$|\.$/i.test(branch))throw Error('Use a branch like main or master.')
  const [owner,repo]=target.toLowerCase().split('/')
  const root='https://'+owner+'.github.io/'
  const url=root+(repo===owner+'.github.io'?'':target.split('/')[1]+'/')+(nested?'awesome-list/':'')
  const git='https://github.com/'+target
  return {target,branch,path,url,create:git+'/new/'+branch+'?filename='+path,settings:git+'/settings/pages'}
}

// Check only the chosen GitHub Pages path, on explicit request. Send no draft data.
export async function verifyPages(plan,expected,request=fetch){
  const {url}=pagesPlan(plan.target,plan.branch,plan.path)
  if(!url)throw Error('Choose a repository first.')
  const res=await request(url,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'})
  if(!res.ok)throw Error('Pages returned HTTP '+res.status+'. Check the source branch and deployment.')
  const bytes=await res.arrayBuffer()
  const sum=await crypto.subtle.digest('SHA-256',bytes)
  const actual=Array.from(new Uint8Array(sum),n=>n.toString(16).padStart(2,'0')).join('')
  return actual===expected
}
