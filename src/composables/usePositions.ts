import {computed,ref,watch} from 'vue'
import type {Snapshot,Item} from '../api/orders'

export function usePositions(order:()=>Snapshot){
  const filter=ref<'all'|Item['status']>('all')
  watch(order,()=>{filter.value='all'})
  const filters=computed(()=>[
    {key:'all',name:'Все',count:order().items.length},
    {key:'matched',name:'Подобраны',count:order().count},
    {key:'pending',name:'В подборе',count:order().pending}
  ] as const)
  const rows=computed(()=>order().items.filter(i=>filter.value==='all'||filter.value===i.status))
  return {filter,filters,rows}
}
