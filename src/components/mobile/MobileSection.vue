<script setup lang="ts">
import { ref } from 'vue'

defineProps<{
  title: string,
  icon: string,
  detail?: string,
}>()

const isOpen = ref(false)
</script>

<template>
  <section class="mobile-card">
    <h2>
      <button
        type="button"
        class="w-full flex items-center gap-3 p-4 text-left cursor-pointer"
        :aria-expanded="isOpen"
        @click="isOpen = !isOpen"
      >
        <i :class="`pi ${icon}`"></i>
        <span class="flex-1 min-w-0 font-semibold">{{ title }}</span>
        <span v-if="detail" class="font-bold whitespace-nowrap">{{ detail }}</span>
        <i :class="`pi mobile-muted ${isOpen ? 'pi-chevron-up' : 'pi-chevron-down'}`" style="font-size: 12px;"></i>
      </button>
    </h2>
    <div v-if="isOpen" class="px-4 pb-4">
      <slot />
    </div>
  </section>
</template>
