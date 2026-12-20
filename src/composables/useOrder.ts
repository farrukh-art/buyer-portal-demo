import {computed, onMounted, ref} from 'vue'
import {api, type Snapshot, type Command, type Stage} from '../api/orders'

export const server=import.meta.env.MODE!=='pages'

export function useOrder(){
  const state=ref<Snapshot>()
  const busy=ref(false)
  const error=ref('')
  const invoiceUrl=ref('')
  const stage=computed(()=>state.value?.stage ?? 1)
  async function run(command?:Command){
    if(busy.value)return
    busy.value=true
    error.value=''
    try{
      const client=server ? api : (await import('../api/preview')).local
      invoiceUrl.value=client.invoiceUrl
      state.value=command && state.value ? await client.update(state.value,command) : await client.load()
    }catch(e){
      error.value=e instanceof Error && e.message==='409'
        ? 'Заявка изменилась в другой вкладке. Обновите данные.'
        : 'Не удалось выполнить запрос. Обновите данные.'
    }finally{
      busy.value=false
    }
  }
  function change(event:Event){
    const select=event.target as HTMLSelectElement
    const next=Number(select.value) as Stage
    select.value=String(stage.value)
    return run({action:'scenario',stage:next})
  }
  onMounted(()=>run())
  return {state,stage,busy,error,invoiceUrl,change,refresh:()=>run(),advance:()=>run({action:'advance'})}
}
