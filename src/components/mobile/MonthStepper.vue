<script setup lang="ts">
import { computed, ref } from 'vue'
import Drawer from 'primevue/drawer'
import { useStore } from '@/stores/store'
import type { IMonth, IYear } from '@/types'

const month = defineModel<IMonth>('month', { required: true })
const year = defineModel<IYear>('year', { required: true })

const { months, years } = useStore()

const now = new Date()
const toIndex = (yearValue: number, monthValue: number) => yearValue * 12 + monthValue - 1
const minIndex = toIndex(now.getFullYear(), Math.max(now.getMonth(), 1))
const maxIndex = toIndex(years[years.length - 1].value, 12)

const isPickerOpen = ref(false)
const pickerYear = ref(year.value.value)
const currentIndex = computed(() => toIndex(year.value.value, month.value.value))
const minYear = Math.floor(minIndex / 12)
const maxYear = Math.floor(maxIndex / 12)

const isAllowed = (index: number) => index >= minIndex && index <= maxIndex

const select = (index: number) => {
  const nextMonth = months.find((item) => item.value === (index % 12) + 1)
  const nextYear = years.find((item) => item.value === Math.floor(index / 12))
  if (!isAllowed(index) || !nextMonth || !nextYear) {
    return
  }
  month.value = nextMonth
  year.value = nextYear
  isPickerOpen.value = false
}

const openPicker = () => {
  pickerYear.value = year.value.value
  isPickerOpen.value = true
}
</script>

<template>
  <div class="sticky top-0 z-30 bg-sky-950 text-white flex items-center justify-between px-2 h-14">
    <button
      type="button"
      class="w-11 h-11 cursor-pointer disabled:opacity-30"
      aria-label="Mes anterior"
      :disabled="!isAllowed(currentIndex - 1)"
      @click="select(currentIndex - 1)"
    >
      <i class="pi pi-chevron-left"></i>
    </button>
    <button type="button" class="h-11 px-4 font-semibold cursor-pointer" aria-haspopup="dialog" @click="openPicker">
      {{ month.label }} {{ year.label }}
      <i class="pi pi-chevron-down ml-1" style="font-size: 12px;"></i>
    </button>
    <button
      type="button"
      class="w-11 h-11 cursor-pointer disabled:opacity-30"
      aria-label="Mes siguiente"
      :disabled="!isAllowed(currentIndex + 1)"
      @click="select(currentIndex + 1)"
    >
      <i class="pi pi-chevron-right"></i>
    </button>

    <Drawer v-model:visible="isPickerOpen" position="bottom" header="Elegir mes" class="mobile-drawer">
      <div class="flex items-center justify-between mb-3">
        <Button icon="pi pi-chevron-left" text rounded aria-label="Año anterior" :disabled="pickerYear <= minYear" @click="pickerYear--" />
        <span class="text-lg font-semibold">{{ pickerYear }}</span>
        <Button icon="pi pi-chevron-right" text rounded aria-label="Año siguiente" :disabled="pickerYear >= maxYear" @click="pickerYear++" />
      </div>
      <div class="grid grid-cols-3 gap-2">
        <Button
          v-for="item in months"
          :key="item.value"
          :label="item.label"
          :severity="toIndex(pickerYear, item.value) === currentIndex ? undefined : 'secondary'"
          :disabled="!isAllowed(toIndex(pickerYear, item.value))"
          @click="select(toIndex(pickerYear, item.value))"
        />
      </div>
    </Drawer>
  </div>
</template>
