export type Stage = 0 | 1 | 2 | 3
export type Payer = {name:string; inn:string; kpp:string; address:string; email:string}
export interface Item {
  id:number
  clientName:string
  quantity:number
  unit:string
  status:'pending'|'matched'
  supplierName?:string|null
  supplierSku?:string|null
  unitPriceKopecks?:number|null
  lineTotalKopecks?:number|null
  shippingEta?:string|null
}
export interface Snapshot {
  number:string
  stage:Stage
  revision:number
  payer:Payer
  items:Item[]
  invoice:string
  payment:string
  count:number
  pending:number
  total:number|null
  approval:{ids:number[];total:number;at:string}|null
}
export type Command = {action:'advance'} | {action:'scenario';stage:Stage}
export interface OrderClient {
  load():Promise<Snapshot>
  update(current:Snapshot, command:Command):Promise<Snapshot>
  invoiceUrl:string
}

const base='/api/orders/853933'
async function request(path:string, body?:{revision:number;stage?:Stage}):Promise<Snapshot>{
  const response=await fetch(base+path,body ? {
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)
  } : {})
  if(!response.ok) throw new Error(String(response.status))
  return response.json()
}

export const api:OrderClient={
  load:()=>request(''),
  update:({revision},command)=>request('/'+command.action,command.action==='advance'
    ? {revision} : {revision,stage:command.stage}),
  invoiceUrl:base+'/invoice'
}
