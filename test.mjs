import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {view,money} from './model.mjs'
const order=JSON.parse(readFileSync('order.json'))
const initial=view(order,0)
assert.equal(initial.total,null)
assert.equal(initial.pending,10)
assert.equal(money(null),'—')
for(const stage of [1,2,3]){
  const state=view(order,stage)
  assert.equal(state.total,13178600)
  assert.equal(state.total,order.totalKopecks)
  assert.equal(state.payment,'Не оплачен')
  assert.equal(state.count,9)
  assert.equal(state.pending,1)
  for(const i of state.items) assert.equal(i.lineTotalKopecks,i.status==='matched'?i.unitPriceKopecks*i.quantity:null)
}
assert.equal(readFileSync(order.invoice.filename).subarray(0,5).toString(),'%PDF-')
