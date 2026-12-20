import {readFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import {view} from '../domain/order.mjs'

const load = name => readFileSync(new URL('../../'+name,import.meta.url))
const order=JSON.parse(load('order.json'))
const invoice=load(order.invoice.filename)
const base='/api/orders/'+order.number
const json=(body,status=200,headers={})=>Response.json(body,{status,headers})
const fail=status=>json({error:status},status)
export function api(store) {
  return async request=>{
    const path=new URL(request.url).pathname
    if(path==='/health') {
      await store.read('health')
      return json({ok:true})
    }
    if(![base,base+'/invoice',base+'/advance',base+'/scenario'].includes(path))return fail(404)
    let id=request.headers.get('cookie')?.match(/(?:^|; *)buyer=([a-f0-9-]{36})(?:;|$)/)?.[1]
    let state=id && await store.read(id)
    const snapshot=()=>({...state,number:order.number,payer:order.payer,invoice:order.invoice.number,...view(order,state.stage)})
    if(request.method==='GET' && path===base) {
      const headers={}
      if(!state){
        id=randomUUID()
        state={stage:1,revision:0,approval:null}
        await store.save(id,null,state)
        headers['Set-Cookie']='buyer='+id+'; Path=/api; Max-Age=86400; HttpOnly; SameSite=Strict'+(request.url.startsWith('https:')?'; Secure':'')
      }
      return json(snapshot(),200,headers)
    }
    if(!state)return fail(401)
    if(request.method==='GET' && path===base+'/invoice'){
      if(!state.stage)return fail(409)
      return new Response(invoice,{headers:{'content-type':'application/pdf','content-disposition':'attachment; filename="invoice-demo.pdf"'}})
    }
    if(request.method!=='POST'||![base+'/advance',base+'/scenario'].includes(path))return fail(405)
    if((request.headers.get('content-type')??'').split(';')[0]!=='application/json')return fail(415)
    const body=await request.json().catch(()=>null)
    if(!body || !Number.isInteger(body.revision))return fail(400)
    if(body.revision!==state.revision)return fail(409)
    const demo=path.endsWith('/scenario')
    if(!demo && ![1,2].includes(state.stage))return fail(409)
    const stage=demo?body.stage:state.stage+1
    if(![0,1,2,3].includes(stage))return fail(422)
    const previous=state.revision
    const approval=!demo && stage===3 ? {
      ids:order.items.filter(i=>i.status==='matched').map(i=>i.id),
      total:view(order,stage).total,at:new Date().toISOString()
    }:null
    state={revision:previous+1,stage,approval}
    if(!await store.save(id,previous,state))return fail(409)
    return json(snapshot())
  }
}
