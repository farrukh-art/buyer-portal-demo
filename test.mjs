import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {view,money} from './backend/domain/order.mjs'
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

import test from 'node:test'
import {api} from './backend/http/orders.mjs'
import {openStore} from './backend/db/store.mjs'
test('API: isolated sessions, approval, concurrency and invoice',async t=>{
  const store=await openStore(process.env.TEST_DATABASE_URL)
  t.after(()=>store.close())
  const handle=api(store)
  const call=(cookie='',route='',body)=>handle(new Request('https://demo.test/api/orders/853933'+route,{
    method:body?'POST':'GET',headers:{cookie,'content-type':'application/json'},body:JSON.stringify(body)
  }))
  assert.equal((await call('','/invoice')).status,401)
  const first=await call()
  const cookie=first.headers.get('set-cookie').split(';')[0]
  assert.equal((await first.json()).total,13178600)
  assert.deepEqual(Buffer.from(await (await call(cookie,'/invoice')).arrayBuffer()),readFileSync('invoice-demo.pdf'))
  assert.equal((await call(cookie,'/scenario',{revision:0,stage:9})).status,422)
  const attempts=await Promise.all([1,2].map(()=>call(cookie,'/advance',{revision:0})))
  assert.deepEqual(attempts.map(x=>x.status).sort(),[200,409])
  await call(cookie,'/advance',{revision:1,total:1})
  const saved=await (await call(cookie)).json()
  assert.equal(saved.stage,3)
  assert.equal(saved.approval.total,13178600)
  assert.deepEqual(saved.approval.ids,[1,2,3,4,5,6,7,8,9])
  assert.equal((await (await call()).json()).stage,1)
  assert.equal((await call(cookie,'/advance',{revision:2})).status,409)
  await call(cookie,'/scenario',{stage:0,revision:2})
  assert.equal((await call(cookie,'/invoice')).status,409)
})

test('PostgreSQL migrations are repeatable and preserve existing rows',{skip:!process.env.TEST_DATABASE_URL},async t=>{
  const {Pool}=await import('pg')
  const {migrate}=await import('./backend/db/migrate.mjs')
  const pool=new Pool({connectionString:process.env.TEST_DATABASE_URL})
  t.after(()=>pool.end())
  const before=await pool.query('SELECT * FROM snapshots ORDER BY id')
  assert.ok(before.rowCount>0)
  assert.deepEqual(await migrate(pool),[])
  const after=await pool.query('SELECT * FROM snapshots ORDER BY id')
  assert.deepEqual(after.rows,before.rows)
  assert.deepEqual((await pool.query('SELECT name FROM schema_migrations ORDER BY name')).rows.map(r=>r.name),
    ['001_snapshots.sql','002_expiration.sql'])
  assert.ok((await pool.query("SELECT to_regclass('snapshots_expiration_idx') AS idx")).rows[0].idx)
})
