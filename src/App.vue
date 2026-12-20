<script setup lang="ts">
import BuyerHeader from './components/BuyerHeader.vue'
import InvoiceCard from './components/InvoiceCard.vue'
import OrderProgress from './components/OrderProgress.vue'
import PositionList from './components/PositionList.vue'
import {server,useOrder} from './composables/useOrder'
import {steps} from '../backend/domain/order.mjs'

const {state,busy,stage,change,advance,error,refresh,invoiceUrl}=useOrder()
</script>

<template>
<div v-if="error" class="wrap" role="alert">{{ error }} <button @click="refresh">Обновить</button></div>
<template v-if="state">
<BuyerHeader :payer="state.payer" />
<main class="wrap">
<div class="flex title"><h1>Заявка №{{ state.number }}</h1>
<label>Демо <select id="scenario" aria-label="Сценарий демонстрации" :value="stage" :disabled="busy" @change="change">
<option v-for="(label,index) in steps" :key="index" :value="index">{{ label }}</option>
</select></label></div>
<div id="overview" aria-live="polite">
  <OrderProgress :state="state" :busy="busy" @advance="advance" />
  <InvoiceCard :state="state" :invoice-url="invoiceUrl" />
</div>
<PositionList :state="state" />
<footer>Учебный кабинет · Все данные вымышлены. Счёт не предназначен для оплаты.<br>
{{ server ? 'Серверный режим · Смена сценария сбрасывает согласование' : 'Деморежим · Изменения действуют до перезагрузки' }}<br><a v-if="server" class="docs" href="/docs/">Документация API</a></footer>
</main>
</template>
<p v-else-if="busy" class="wrap">Загружаем заявку…</p>
</template>
