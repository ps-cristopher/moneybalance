<script setup lang="ts">
import { computed, ref } from 'vue'
import InputText from 'primevue/inputtext'
import { formatCurrency } from '@/utils'
import { PAGINATION_ROWS_PER_PAGE } from '@/constants'
import type { IMobileRecord } from '@/types'

const props = defineProps<{
  title: string,
  total: number,
  records: IMobileRecord[],
  emptyLabel: string,
}>()
const search = defineModel<string>('search', { required: true })
const emit = defineEmits<{ select: [id: string] }>()

const limit = ref(PAGINATION_ROWS_PER_PAGE)
const visibleRecords = computed(() => props.records.slice(0, limit.value))
</script>

<template>
  <div class="px-4 pt-4">
    <div class="flex items-baseline justify-between gap-3 mb-3">
      <h1 class="text-xl font-bold">{{ title }}</h1>
      <span class="text-lg font-bold">{{ formatCurrency(total) }}</span>
    </div>
    <InputText v-model="search" type="search" placeholder="Buscar" aria-label="Buscar" class="w-full mb-3" />

    <ul v-if="records.length > 0" class="grid gap-2">
      <li v-for="record in visibleRecords" :key="record.id">
        <button
          type="button"
          class="mobile-card w-full flex items-center gap-3 p-4 text-left cursor-pointer"
          @click="emit('select', record.id)"
        >
          <span class="flex-1 min-w-0">
            <span class="block font-semibold break-words">{{ record.title }}</span>
            <span class="mobile-muted block text-sm">{{ record.subtitle }}</span>
          </span>
          <span class="font-bold whitespace-nowrap">{{ formatCurrency(record.amount) }}</span>
          <i class="pi pi-chevron-right mobile-muted" style="font-size: 12px;"></i>
        </button>
      </li>
    </ul>
    <p v-else class="mobile-muted text-center py-8">
      <i class="pi pi-info-circle"></i>
      {{ search ? 'Sin resultados' : emptyLabel }}
    </p>

    <Button
      v-if="records.length > limit"
      class="w-full mt-3"
      severity="secondary"
      :label="`Ver más (${records.length - limit})`"
      @click="limit += PAGINATION_ROWS_PER_PAGE"
    />
  </div>
</template>
