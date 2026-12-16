// An uncompressed ZIP with deterministic ordering, timestamps and UTF-8 names.
const utf8=new TextEncoder()
function crc32(bytes){
  let n=-1
  for(const byte of bytes){
    n^=byte
    for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0)
  }
  return (n^-1)>>>0
}
function record(...fields){
  const a=new Uint8Array(fields.reduce((size,v)=>size+(Array.isArray(v)?4:2),0))
  const view=new DataView(a.buffer)
  let pos=0
  for(const f of fields)if(Array.isArray(f)){view.setUint32(pos,f[0],true);pos+=4}
  else {view.setUint16(pos,f,true);pos+=2}
  return a
}
export function zip(files){
  let at=0,length=0
  const contents=[],directory=[]
  for(const [path,text] of Object.entries(files).sort()){
    const name=utf8.encode(path),data=utf8.encode(text)
    const common=[20,2048,0,0,33,[crc32(data)],[data.length],[data.length],name.length,0]
    const header=record([0x04034b50],...common)
    contents.push(header,name,data)
    const entry=record([0x02014b50],20,...common,0,0,0,[0],[at])
    directory.push(entry,name)
    length+=entry.length+name.length
    at+=header.length+name.length+data.length
  }
  const n=directory.length/2
  return new Blob([...contents,...directory,record([0x06054b50],0,0,n,n,[length],[at],0)],{type:'application/zip'})
}
export async function digest(text){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))
  return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')
}
