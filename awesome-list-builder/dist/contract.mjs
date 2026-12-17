// Keep only the shape of controls we own. Browser descriptions, defaults, enum
// values and field contents can contain draft text and stay out of the inspector.
export function schemaShape(tool,controls){
  let schema=tool?.inputSchema??tool?.naturalLanguageProperties?.inputSchema
  if(typeof schema==='string'){
    try{schema=JSON.parse(schema)}catch{return null}
  }
  const properties=schema?.properties
  if(!properties||typeof properties!=='object'||Array.isArray(properties))return null
  const result=new Map()
  for(const input of controls){
    const name=input.name
    if(!name||!Object.hasOwn(properties,name))continue
    const spec=properties[name]
    const type=['string','number','integer','boolean','array','object'].includes(spec?.type)?spec.type:''
    const required=Array.isArray(schema.required)&&schema.required.includes(name)
    const limit=Number.isSafeInteger(spec?.maxLength)?spec.maxLength:null
    result.set(name,{type,required,limit})
  }
  return result
}

export function fieldContract(input,tool,schema){
  const key=input.name
  const param=schema?.get(key)
  const html=`<${input.localName}`+['name','type','maxlength','required','multiple','data-insight']
    .filter(k=>input.hasAttribute(k))
    .map(k=>input.getAttribute(k)?' '+k+'="'+input.getAttribute(k)+'"':' '+k).join('')+'>'
  if(!key)return {html,summary:'No tool parameter · public and searchable',detail:'The Expert writes this advice. The unnamed control stays outside the tool inputs. On submit, the Builder adds it to the public HTML, Markdown and search index.'}
  if(schema&&!param)return {html,summary:'Absent from the browser schema',detail:'The named control appears in the editor. The current browser tool omits this parameter.'}
  const type=param?param.type:input.type==='checkbox'?'boolean':input.multiple?'array':'string'
  const hints=[type,(param?param.required:input.required)?'required':'optional']
  if(input.type==='url')hints.push('URL')
  if(input.localName==='select')hints.push('choice')
  const limit=param?param.limit:input.maxLength
  const summary=tool+'.'+key+' · '+hints.filter(Boolean).join(' · ')
  const detail='The name attribute supplies the parameter key. '+
    (limit>0?'The '+(schema?'browser schema':'HTML control')+' limits it to '+limit+' characters. ':'')+
    'The Expert can correct the proposal before submitting the form.'
  return {html,summary,detail}
}
