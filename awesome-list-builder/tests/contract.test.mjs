import test from 'node:test'
import assert from 'node:assert/strict'
import {fieldContract,schemaShape} from '../dist/contract.mjs'

function control(name='description'){
  const attrs={maxlength:'1500',...(name?{name}:{'data-insight':''})}
  return {localName:'textarea',type:'textarea',name,maxLength:1500,value:'Private text',
    hasAttribute:k=>Object.hasOwn(attrs,k),getAttribute:k=>attrs[k]}
}
test('the field trace distinguishes markup, browser constraints and unavailable keys',()=>{
  const input=control()
  const spec={type:'object',properties:{description:{type:'string',maxLength:200,default:'Private text',enum:['Private text']},other:{type:'string'}},required:['description']}
  assert.equal(schemaShape({inputSchema:'?'},[input]),null)
  assert.equal(schemaShape(null,[input]),null)
  assert.match(fieldContract(input,'builder_entry',null).detail,/HTML control.*1500/)
  for(const tool of [{inputSchema:spec},{naturalLanguageProperties:{inputSchema:JSON.stringify(spec)}}]){
    const schema=schemaShape(tool,[input])
    assert.deepEqual([...schema.keys()],['description'])
    assert.deepEqual(schema.get('description'),{type:'string',limit:200,required:true})
    const field=fieldContract(input,'builder_entry',schema)
    assert.match(field.summary,/builder_entry\.description · string · required/)
    assert.match(field.detail,/browser schema.*200/)
    assert.doesNotMatch(JSON.stringify(field),/Private text/)
  }
  assert.match(fieldContract(input,'builder_entry',new Map()).summary,/Absent/)
})
test('Expert insight shows the unnamed HTML control and stays out of tool arguments',()=>{
  const input=control('')
  const schema=schemaShape({inputSchema:{properties:{description:{type:'string'}}}},[input])
  assert.equal(schema.size,0)
  const result=fieldContract(input,'builder_entry',schema)
  assert.match(result.html,/data-insight/)
  assert.doesNotMatch(result.html,/name=|Private text/)
  assert.match(result.summary,/No tool parameter/)
})
