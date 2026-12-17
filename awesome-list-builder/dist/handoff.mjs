// Grant access to exactly one reviewed archive. Closing the panel revokes the grant.
const CHUNK=12288
export function createHandoff(currentRevision){
  let grant
  function approve({rev,destination,checksum,filename,payload,target,plan,pageHash}){
    if(rev!==currentRevision()||!['github','publisher','pages'].includes(destination)||!target)
      throw Error('Choose a destination and review the current revision again.')
    grant=Object.freeze({rev,destination,checksum,filename,payload,target,
      pages:destination==='pages'?Object.freeze({branch:plan.branch,path:plan.path,sha256:pageHash}):undefined})
  }
  function revoke(){grant=undefined}
  const tool={
    name:'builder_export',
    description:'Read the exact reviewed public ZIP after the Expert grants access. Keep the panel open. Omit offset to get the manifest, then request base64 chunks by byte offset and SHA-256. Verify the SHA-256 on the joined bytes. This grants read access only. Ask separately before sending files to a provider or publishing.',
    annotations:{readOnlyHint:true,untrustedContentHint:true},
    inputSchema:{type:'object',properties:{checksum:{type:'string',maxLength:64},offset:{type:'integer',minimum:0}},additionalProperties:false},
    async execute(args={}){
      const g=grant
      if(!g||g.rev!==currentRevision())return {ok:false,error:'No current grant. The Expert can share the reviewed ZIP in Publish.'}
      const {checksum,destination,filename,target,rev,payload}=g
      const meta={ok:true,checksum,destination,filename,target,revision:rev,bytes:payload.size,...(g.pages?{pages:g.pages}:{})}
      if(!args||typeof args!=='object'||Object.keys(args).some(k=>!['offset','checksum'].includes(k)))return {ok:false,error:'Invalid request'}
      const {offset}=args
      if(offset===undefined&&!args.checksum)return {...meta,next_offset:0}
      if(!Number.isInteger(offset)||offset<0||offset>=payload.size||args.checksum!==checksum)
        return {ok:false,error:'Use the approved checksum and an offset from the manifest.'}
      const chunk=new Uint8Array(await payload.slice(offset,offset+CHUNK).arrayBuffer())
      if(g!==grant||g.rev!==currentRevision())return {ok:false,error:'Access ended.'}
      const end=offset+chunk.length
      return {...meta,offset,base64:btoa(String.fromCharCode(...chunk)),next_offset:end<payload.size?end:null}
    }
  }
  return {approve,revoke,tool}
}
