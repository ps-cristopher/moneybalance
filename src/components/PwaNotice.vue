<script setup lang="ts">
import { computed } from 'vue'
import { useEventListener, useStorage } from '@vueuse/core'
import { useRegisterSW } from 'virtual:pwa-register/vue'
import { IOS_INSTALL_DISMISSED_STORAGE_KEY } from '@/constants'
import { isIos, isStandalone } from '@/pwa'

const props = defineProps<{ hasUser: boolean }>()

let registration: ServiceWorkerRegistration | undefined

const { needRefresh, updateServiceWorker } = useRegisterSW({
  onRegisteredSW: (_url, registered) => {
    registration = registered
  },
})

useEventListener(document, 'visibilitychange', () => {
  if (document.visibilityState === 'visible' && navigator.onLine) {
    registration?.update().catch(() => undefined)
  }
})

const installDismissed = useStorage<boolean>(IOS_INSTALL_DISMISSED_STORAGE_KEY, false)
const canInstallOnIos = isIos() && !isStandalone()
const showInstall = computed(() => canInstallOnIos && props.hasUser && !installDismissed.value)
</script>

<template>
  <div
    v-if="needRefresh || showInstall"
    role="status"
    class="pwa-notice fixed left-4 right-4 lg:left-auto lg:w-96 z-50 rounded-lg bg-zinc-800 text-white shadow-lg p-4 text-sm"
  >
    <template v-if="needRefresh">
      <p class="font-bold mb-1">Hay una nueva versión</p>
      <p class="mb-3">Guarda lo que estés editando antes de actualizar.</p>
      <div class="flex justify-end gap-2">
        <Button label="Más tarde" size="small" severity="secondary" @click="needRefresh = false" />
        <Button label="Actualizar" size="small" icon="pi pi-refresh" @click="updateServiceWorker()" />
      </div>
    </template>
    <template v-else>
      <p class="font-bold mb-1">Instala Balancash en tu dispositivo</p>
      <p class="mb-2">Toca Compartir y luego «Agregar a inicio».</p>
      <p class="mb-3">La app instalada empieza vacía: exporta tus datos aquí e impórtalos al abrirla.</p>
      <div class="flex justify-end">
        <Button label="Entendido" size="small" @click="installDismissed = true" />
      </div>
    </template>
  </div>
</template>
