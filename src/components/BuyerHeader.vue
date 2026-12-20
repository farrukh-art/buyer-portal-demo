<script setup lang="ts">
import {ref,computed} from 'vue'
import type {Payer} from '../api/orders'
const props=defineProps<{payer:Payer}>()
const details=ref<HTMLDialogElement>()
const fields=computed(()=>({
  'Организация':props.payer.name,'ИНН':props.payer.inn,'КПП':props.payer.kpp,
  'Адрес':props.payer.address,'Электронная почта':props.payer.email
}))
</script>

<template>
<header><div class="wrap flex">
<strong><svg width="34" height="36" viewBox="0 0 34 36" aria-hidden="true"><path fill="#2458ec" d="M1 9 17 0 33 9 17 18ZM1 13 17 22 33 13V26L17 35 1 26Z"/></svg>Снаб</strong>
<span class="caption">Кабинет покупателя</span>
<button id="company" aria-haspopup="dialog" @click="details?.showModal()"><svg viewBox="0 0 24 24"><path d="M3 21h18M5 21V3h11v18m0-13h4v13M9 7h3m-3 4h3m-3 4h3"/></svg><span>{{ payer.name }}</span></button>
</div></header>
<dialog ref="details" aria-labelledby="heading">
<form method="dialog"><button aria-label="Закрыть">×</button></form>
<h2 id="heading">Покупатель и плательщик</h2>
<dl><template v-for="(value,key) in fields" :key="key"><dt>{{ key }}</dt><dd>{{ value }}</dd></template></dl>
</dialog>
</template>
