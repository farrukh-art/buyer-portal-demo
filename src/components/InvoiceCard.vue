<script setup lang="ts">
import type {Snapshot} from '../api/orders'
import {money} from '../../backend/domain/order.mjs'
defineProps<{state:Snapshot;invoiceUrl:string}>()
</script>

<template>
<section class="bill">
    <div class="flex">Счёт {{ state.stage?'№ '+state.invoice:'' }}<small>{{ state.payment }}</small></div>
    <strong>{{ state.total==null?'Ожидаем цены':money(state.total) }}</strong>
    <p>{{ state.stage?'За '+state.count+' позиций. После завершения подбора сумма может измениться.':'Счёт появится после подбора товаров.' }}</p>
    <a v-if="state.stage" download="invoice-demo.pdf" :href="invoiceUrl">
      <svg viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>
      Скачать счёт <span>PDF</span>
    </a>
  </section>
</template>
