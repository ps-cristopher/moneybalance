<script setup lang="ts">
import { ref } from 'vue'
import Drawer from 'primevue/drawer'
import ToggleSwitch from 'primevue/toggleswitch'

defineProps<{ userName: string }>()
const isDarkMode = defineModel<boolean>('darkMode', { required: true })
const emit = defineEmits<{ export: [], import: [] }>()

const isSettingsOpen = ref(false)

const runAndClose = (action: 'export' | 'import') => {
  isSettingsOpen.value = false
  if (action === 'export') {
    emit('export')
  } else {
    emit('import')
  }
}
</script>

<template>
  <header class="safe-area-header bg-zinc-900 text-white">
    <div class="flex items-center gap-3 h-14 pl-5 pr-3">
      <div class="rounded-full bg-sky-950 w-8 h-8 shrink-0 flex items-center justify-center">
        <i class="pi pi-user"></i>
      </div>
      <span class="flex-1 min-w-0 truncate text-lg font-semibold capitalize">{{ userName }}</span>
      <button
        type="button"
        class="w-11 h-11 flex items-center justify-center rounded-full cursor-pointer"
        aria-label="Ajustes"
        @click="isSettingsOpen = true"
      >
        <i class="pi pi-cog" style="font-size: 20px;"></i>
      </button>
    </div>

    <Drawer v-model:visible="isSettingsOpen" position="bottom" header="Ajustes" class="mobile-drawer">
      <div class="flex items-center justify-between min-h-12">
        <label for="mobile-dark-mode" class="flex-1 flex items-center gap-3">
          <i :class="isDarkMode ? 'pi pi-sun' : 'pi pi-moon'"></i>
          Modo oscuro
        </label>
        <ToggleSwitch v-model="isDarkMode" inputId="mobile-dark-mode" />
      </div>
      <button type="button" class="flex items-center gap-3 w-full min-h-12 text-left cursor-pointer" @click="runAndClose('export')">
        <i class="pi pi-download"></i>
        Exportar datos
      </button>
      <button type="button" class="flex items-center gap-3 w-full min-h-12 text-left cursor-pointer" @click="runAndClose('import')">
        <i class="pi pi-upload"></i>
        Importar datos
      </button>
      <a
        href="https://cristopherps.dev/resume/"
        class="mt-4 flex items-center justify-center gap-2 rounded-lg bg-zinc-900 text-white text-xs font-semibold p-3"
      >
        Created By <img src="@/assets/logo.png" alt="Money Balance" class="w-20" />
      </a>
    </Drawer>
  </header>
</template>
