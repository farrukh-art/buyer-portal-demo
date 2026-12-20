import { steps, guidance, view, money } from './model.mjs'

const server = document.documentElement.dataset.mode === 'api'
const endpoint = './api/orders/853933'
const invoiceUrl = server ? endpoint+'/invoice' : './invoice-demo.pdf'
const reload = () => location.reload()

async function request(url, body) {
  const response = await fetch(url, body ? {
    method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)
  } : {})
  if (!response.ok) throw new Error(String(response.status))
  return response.json()
}

async function loadVue() {
  if (server) return import('./vue.js')
  const file='vue@3.5.21/dist/vue.esm-browser.prod.js'
  return import('https://cdn.jsdelivr.net/npm/'+file).catch(()=>import('https://unpkg.com/'+file))
}

async function start() {
  const [{createApp,ref,computed},data] = await Promise.all([
    loadVue(), request(server ? endpoint : './order.json')
  ])
  const preview = stage => ({...view(data,stage),stage,payer:data.payer,invoice:data.invoice.number})
  createApp({
    setup(){
      const state = ref(server ? data : preview(1))
      const stage = computed(()=>state.value.stage)
      const filter = ref('all')
      const busy = ref(false)
      const error = ref('')
      const details = ref(null)
      const payer = data.payer
      const fields = {'Организация':payer.name,'ИНН':payer.inn,'КПП':payer.kpp,'Адрес':payer.address,'Электронная почта':payer.email}
      const title = computed(()=>[
        'Заявка на проверке',
        'Подобрано '+state.value.count+' из '+state.value.items.length+' позиций',
        'Согласуйте часть заявки','Часть заявки подтверждена'
      ][stage.value])
      const filters = computed(()=>[
        {key:'all', name:'Все', count:state.value.items.length},
        {key:'matched', name:'Подобраны', count:state.value.count},
        {key:'pending', name:'В подборе', count:state.value.pending}
      ])
      const rows = computed(()=>state.value.items.filter(i=>filter.value==='all'||i.status===filter.value))
      async function update(action, next){
        if(busy.value)return
        busy.value=true
        error.value=''
        try {
          state.value = server
            ? await request(endpoint+'/'+action,{revision:state.value.revision,stage:next})
            : preview(next ?? stage.value+1)
          filter.value='all'
        } catch(e) {
          error.value=e.message==='409'?'Заявка изменилась. Обновите данные.':'Изменения не сохранены. Обновите страницу.'
        } finally {
          busy.value=false
        }
      }
      return {server,details,payer,fields,stage,steps,guidance,title,state,money,invoiceUrl,
        filters,filter,rows,busy,error,update,reload}
    }
  }).mount('#app')
  document.querySelector('#app').hidden=false
  document.querySelector('#loading').remove()
}

start().catch(()=>{
  const message=document.querySelector('#loading')
  message.textContent='Не удалось загрузить заявку. '
  const button=document.createElement('button')
  button.textContent='Повторить'
  button.onclick=reload
  message.append(button)
})
