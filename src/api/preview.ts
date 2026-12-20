import type {OrderClient,Snapshot,Stage} from './orders'
import order from '../../order.json'
import invoiceUrl from '../../invoice-demo.pdf?url'
import {view} from '../../backend/domain/order.mjs'

function preview(stage:Stage):Snapshot{
  return {...view(order,stage),stage,number:order.number,payer:order.payer,
    invoice:order.invoice.number,revision:0,approval:null}
}

export const local:OrderClient={
  load:async()=>preview(1),
  update:async({stage},command)=>preview(command.action==='scenario'?command.stage:stage===1?2:3),
  invoiceUrl
}
