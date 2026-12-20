<script setup lang="ts">
import type {Snapshot} from '../api/orders'
import {usePositions} from '../composables/usePositions'
import {money} from '../../backend/domain/order.mjs'
const props=defineProps<{state:Snapshot}>()
const {filter,filters,rows}=usePositions(()=>props.state)
</script>

<template>
<section id="goods">
  <div class="flex tools"><h2>Позиции заявки</h2>
    <div id="filters">
      <button v-for="tab in filters" :key="tab.key" :aria-pressed="filter===tab.key" :disabled="!tab.count" @click="filter=tab.key">
        {{ tab.name }} <b>{{ tab.count }}</b>
      </button>
    </div>
  </div>
  <div class="row head"><span>№</span><span>Ваша заявка</span><span>Предложение поставщика</span><span>Кол-во</span><span>Цена за ед.</span><span>Сумма</span><span>Отгрузка после оплаты</span></div>
  <article v-for="i in rows" :key="i.id" class="row">
    <span class="number">{{ String(i.id).padStart(2,'0') }}</span>
    <div data-label="Ваша заявка">{{ i.clientName }}</div>
    <div data-label="Предложение поставщика">
      <template v-if="i.status==='matched'">{{ i.supplierName }}<em>{{ i.supplierSku }}</em></template>
      <template v-else><small>В подборе</small><em>В сумму не входит</em></template>
    </div>
    <span data-label="Кол-во">{{ i.quantity }} {{ i.unit }}</span>
    <span data-label="Цена за ед.">{{ money(i.unitPriceKopecks) }}</span>
    <b data-label="Сумма">{{ money(i.lineTotalKopecks) }}</b>
    <span data-label="Отгрузка после оплаты">{{ i.shippingEta?.replace(' после оплаты','').replace('-','–') || 'Уточняется' }}</span>
  </article>
</section>
</template>
