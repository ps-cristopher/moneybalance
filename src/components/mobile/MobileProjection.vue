<script setup lang="ts">
import { ref, watch } from 'vue'
import MobileSection from '@/components/mobile/MobileSection.vue'
import { formatCurrency } from '@/utils'
import type { IDebt, IExpense, INextMonth } from '@/types'

const props = defineProps<{
  months: {
    date: INextMonth,
    income: number,
    amountToPay: number,
    availabeToSave: number,
    expenses: IExpense[],
    debts: IDebt[],
  }[],
}>()

const openIndex = ref<number | null>(null)

watch(() => props.months[0].date, () => {
  openIndex.value = null
})

const toggle = (index: number) => {
  openIndex.value = openIndex.value === index ? null : index
}
</script>

<template>
  <MobileSection title="Proyección de 12 meses" icon="pi-chart-line">
    <div v-for="(item, index) in months" :key="`${item.date.year}-${item.date.month}`" class="mobile-row">
      <button
        type="button"
        class="w-full min-h-12 flex items-center gap-3 text-left cursor-pointer"
        :aria-expanded="openIndex === index"
        @click="toggle(index)"
      >
        <span class="flex-1">{{ item.date.label }} {{ item.date.year }}</span>
        <span :class="['font-bold', item.availabeToSave >= 0 ? 'mobile-positive' : 'mobile-negative']">
          {{ formatCurrency(item.availabeToSave) }}
        </span>
        <i :class="`pi mobile-muted ${openIndex === index ? 'pi-chevron-up' : 'pi-chevron-down'}`" style="font-size: 12px;"></i>
      </button>
      <dl v-if="openIndex === index" class="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 pb-3 text-sm">
        <dt class="font-semibold">Ingresos</dt>
        <dd class="font-semibold text-right">{{ formatCurrency(item.income) }}</dd>
        <dt class="font-semibold">Gastos</dt>
        <dd class="font-semibold text-right">{{ formatCurrency(item.amountToPay) }}</dd>
        <template v-for="entry in [...item.expenses, ...item.debts]" :key="entry.id">
          <dt class="mobile-muted break-words pl-3">{{ entry.name }}</dt>
          <dd class="mobile-muted text-right">{{ formatCurrency(entry.amount) }}</dd>
        </template>
      </dl>
    </div>
  </MobileSection>
</template>
