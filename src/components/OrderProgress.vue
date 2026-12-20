<script setup lang="ts">
import {computed} from 'vue'
import type {Snapshot} from '../api/orders'
import {steps,guidance} from '../../backend/domain/order.mjs'
const props=defineProps<{state:Snapshot;busy:boolean}>()
const emit=defineEmits<{advance:[]}>()
const stage=computed(()=>props.state.stage)
const title=computed(()=>[
  'Заявка на проверке',
  'Подобрано '+props.state.count+' из '+props.state.items.length+' позиций',
  'Согласуйте часть заявки','Часть заявки подтверждена'
][stage.value])
</script>

<template>
<section class="status">
    <ol>
      <li v-for="(name,index) in steps" :key="index" :class="{done:index<stage,now:index===stage}" :aria-current="index===stage?'step':undefined">
        <i>{{ index < stage?'✓':index+1 }}</i>{{ name }}
      </li>
    </ol>
    <div class="detail">
      <h2>{{ title }}</h2>
      <p>{{ guidance[stage] }}</p>
      <button v-if="stage===1 || stage===2" :disabled="busy" @click="emit('advance')">
        {{ stage===1?'Проверить предложение':'Подтвердить '+state.count+' позиций' }} →
      </button>
      <p v-if="state.approval">Согласование сохранено · {{ new Date(state.approval.at).toLocaleString('ru-RU') }}</p>
    </div>
  </section>
</template>
