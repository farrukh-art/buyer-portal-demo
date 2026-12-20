export const steps = ['Заявка принята','Подбор товаров','Согласование','Подтверждено']
export const guidance = [
  'Проверяем список. Затем запросим цены у поставщиков. От вас пока ничего не требуется.',
  'Уточняем цену и срок отгрузки тройника DN160/110. Дождитесь подбора или согласуйте доступную часть отдельно.',
  'Проверьте товары и сроки. Можно подтвердить 9 позиций сейчас. Тройник останется в подборе.',
  'Вы подтвердили 9 позиций. После оплаты поставщик начнёт отгрузку. По тройнику подготовим отдельное предложение.'
]
export function view(order, stage) {
  const items = order.items.map(item => stage ? item : {
    id:item.id, clientName:item.clientName, quantity:item.quantity, unit:item.unit, status:'pending'
  })
  const matched = items.filter(i => i.status === 'matched')
  return {
    items, count:matched.length, pending:items.length - matched.length,
    total:matched.length ? matched.reduce((sum,i)=>sum+i.quantity*i.unitPriceKopecks,0) : null,
    payment:stage ? (order.paymentStatus === 'unpaid' ? 'Не оплачен' : 'Оплачен') : 'Не выставлен'
  }
}
export const money = n => n == null ? '—' : (n/100).toLocaleString('ru-RU')+' ₽'
