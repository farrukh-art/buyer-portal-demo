import {steps,guidance,view,money} from './model.mjs'
const $ = s => document.querySelector(s)
const select = $('#scenario')
const filters = $('#filters')
let stage = 1, filter = 'all', order
const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const download = '<svg viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>'

function render(){
  const {count,items,total,payment} = view(order,stage)
  select.value = stage
  const progress = steps.map((name,i)=>`
    <li class="${i<stage?'done':i===stage?'now':''}" ${i===stage?'aria-current="step"':''}>
    <i>${i<stage?'✓':i+1}</i>${name}</li>`).join('')
  $('#overview').innerHTML = `
    <section class="status">
      <ol>${progress}</ol>
      <div class="detail"><h2>${['Заявка на проверке','Подобрано '+count+' из '+items.length+' позиций','Согласуйте часть заявки','Часть заявки подтверждена'][stage]}</h2>
      <p>${guidance[stage]}</p>
      ${stage===1?'<button data-next>Проверить предложение →</button>':stage===2?'<button data-next>Подтвердить 9 позиций →</button>':''}</div>
    </section>
    <section class="bill">
      <div class="flex">Счёт ${stage?'№ '+escape(order.invoice.number):''}<small>${payment}</small></div>
      <strong>${total==null?'Ожидаем цены':money(total)}</strong>
      <p>${stage?'За 9 позиций. После подбора 10-й общая сумма может измениться.':'Счёт появится после подбора товаров.'}</p>
      ${stage?'<a download="invoice-demo.pdf" href="./invoice-demo.pdf">'+download+' Скачать счёт <span>PDF</span></a>':''}
    </section>`
  $('#goods').hidden=false
  renderRows()
}
function renderRows(){
  const {items,count,pending}=view(order,stage)
  filters.innerHTML = [['all','Все',items.length],['matched','Подобраны',count],['pending','В подборе',pending]]
    .map(([key,name,n])=>`<button data-filter="${key}" aria-pressed="${filter===key}" ${n?'':'disabled'}>${name} <b>${n}</b></button>`).join('')
  const rows=items.filter(i=>filter==='all'||i.status===filter)
  $('#list').innerHTML = `<div class="row head"><span>№</span><span>Ваша заявка</span><span>Предложение поставщика</span><span>Кол-во</span><span>Цена за ед.</span><span>Сумма</span><span>Отгрузка после оплаты</span></div>`+
    rows.map(i=>`<article class="row">
      <span class="number">${String(i.id).padStart(2,'0')}</span>
      <div data-label="Ваша заявка">${escape(i.clientName)}</div>
      <div data-label="Предложение поставщика">${i.status==='matched'?escape(i.supplierName)+'<em>'+escape(i.supplierSku)+'</em>':'<small>В подборе</small><em>В сумму не входит</em>'}</div>
      <span data-label="Кол-во">${i.quantity} ${escape(i.unit)}</span>
      <span data-label="Цена за ед.">${money(i.unitPriceKopecks)}</span>
      <b data-label="Сумма">${money(i.lineTotalKopecks)}</b>
      <span data-label="Отгрузка после оплаты">${i.shippingEta?escape(i.shippingEta.replace(' после оплаты','').replace('-','–')):'Уточняется'}</span>
    </article>`).join('')
}
function change(value){
  stage=value
  filter='all'
  render()
}
select.onchange=()=>change(Number(select.value))
$('#overview').onclick=e=>{if(e.target.closest('[data-next]')) change(stage+1)}
filters.onclick=e=>{
  const button=e.target.closest('button')
  if(!button)return
  filter=button.dataset.filter
  renderRows()
  $('[aria-pressed=true]').focus({preventScroll:true})
}
try {
  const response=await fetch('./order.json')
  if(!response.ok) throw Error()
  order=await response.json()
  const p=order.payer
  $('#company span').textContent=p.name
  $('#company').onclick=()=>$('dialog').showModal()
  $('dl').innerHTML=[['Организация',p.name],['ИНН',p.inn],['КПП',p.kpp],['Адрес',p.address],['Электронная почта',p.email]]
    .map(([label,value])=>`<dt>${label}</dt><dd>${escape(value)}</dd>`).join('')
  select.innerHTML=steps.map((s,i)=>`<option value="${i}">${s}</option>`).join('')
  select.disabled=$('#company').disabled=false
  render()
} catch {
  $('#overview').innerHTML='Не удалось загрузить заявку. <a href="">Повторить</a>'
}
