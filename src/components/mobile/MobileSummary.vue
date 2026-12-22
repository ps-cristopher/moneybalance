<script setup lang="ts">
import { computed } from 'vue'
import Checkbox from 'primevue/checkbox'
import MobileSection from '@/components/mobile/MobileSection.vue'
import { formatCurrency } from '@/utils'
import type { IMobileSummarySection, ItemType } from '@/types'

const props = defineProps<{
  totalIncomes: number,
  totalToPay: number,
  totalToSave: number,
  totalPaid: number,
  totalPending: number,
  sections: IMobileSummarySection[],
}>()
const emit = defineEmits<{
  togglePaid: [id: string, type: ItemType, value: boolean],
  toggleAll: [ids: string[], type: ItemType, value: boolean],
}>()

const paidPercentage = computed(() => {
  return props.totalToPay > 0 ? Math.min(Math.round((props.totalPaid / props.totalToPay) * 100), 100) : 0
})

const areAllPaid = (section: IMobileSummarySection) => section.records.every((record) => record.isPaid)
const areSomePaid = (section: IMobileSummarySection) => section.records.some((record) => record.isPaid)
const toggleSection = (section: IMobileSummarySection, value: boolean) => {
  if (section.itemType) {
    emit('toggleAll', section.records.map((record) => record.id), section.itemType, value)
  }
}
</script>

<template>
  <div class="grid grid-cols-1 gap-3 p-4">
    <section class="mobile-card p-5">
      <h1 class="mobile-muted text-sm font-semibold">Disponible</h1>
      <p :class="['text-4xl font-bold mb-4 break-words', totalToSave >= 0 ? 'mobile-positive' : 'mobile-negative']">
        {{ formatCurrency(totalToSave) }}
      </p>
      <dl class="grid grid-cols-2 gap-3 mb-4">
        <div>
          <dt class="mobile-muted text-sm">Ingresos</dt>
          <dd class="font-bold text-lg">{{ formatCurrency(totalIncomes) }}</dd>
        </div>
        <div>
          <dt class="mobile-muted text-sm">Monto a pagar</dt>
          <dd class="font-bold text-lg">{{ formatCurrency(totalToPay) }}</dd>
        </div>
      </dl>
      <template v-if="totalToPay > 0">
        <div
          class="mobile-progress h-2 rounded-full overflow-hidden mb-2"
          role="progressbar"
          aria-label="Pagado"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-valuenow="paidPercentage"
        >
          <div class="h-full bg-emerald-500" :style="{ width: `${paidPercentage}%` }"></div>
        </div>
        <div class="flex flex-wrap justify-between gap-x-3 text-sm">
          <span>Pagado {{ formatCurrency(totalPaid) }}</span>
          <span>Falta {{ formatCurrency(totalPending) }}</span>
        </div>
      </template>
    </section>

    <MobileSection
      v-for="section in sections"
      :key="section.title"
      :title="section.title"
      :icon="section.icon"
      :detail="formatCurrency(section.total)"
    >
      <p v-if="section.records.length === 0" class="mobile-muted text-sm">{{ section.emptyLabel }}</p>
      <template v-else>
        <label v-if="section.itemType" class="mobile-row flex items-center justify-between gap-3 min-h-12 text-sm font-semibold">
          Marcar todo como pagado
          <Checkbox
            :binary="true"
            :model-value="areAllPaid(section)"
            :indeterminate="areSomePaid(section) && !areAllPaid(section)"
            @update:model-value="(value) => toggleSection(section, Boolean(value))"
          />
        </label>
        <component
          :is="section.itemType ? 'label' : 'div'"
          v-for="record in section.records"
          :key="record.id"
          class="mobile-row flex items-center gap-3 py-3"
        >
          <span class="flex-1 min-w-0">
            <span class="block break-words">{{ record.title }}</span>
            <span class="mobile-muted block text-sm">{{ record.subtitle }}</span>
          </span>
          <span class="font-bold whitespace-nowrap">{{ formatCurrency(record.amount) }}</span>
          <Checkbox
            v-if="section.itemType"
            :binary="true"
            :model-value="Boolean(record.isPaid)"
            :aria-label="`Pagado: ${record.title}`"
            @update:model-value="(value) => section.itemType && emit('togglePaid', record.id, section.itemType, Boolean(value))"
          />
        </component>
      </template>
    </MobileSection>

    <slot />
  </div>
</template>
