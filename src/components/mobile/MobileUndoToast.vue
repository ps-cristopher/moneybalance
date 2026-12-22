<script setup lang="ts">
import Toast from 'primevue/toast'
import type { ToastMessageOptions } from 'primevue/toast'
import { useToast } from 'primevue/usetoast'
import { UNDO_GROUP } from '@/hooks/useUndoToast'
import type { IUndoMessage } from '@/hooks/useUndoToast'

const toast = useToast()

const onUndo = (message: ToastMessageOptions & Partial<IUndoMessage>) => {
  message.undo?.()
  toast.removeGroup(UNDO_GROUP)
}
</script>

<template>
  <Toast :group="UNDO_GROUP" position="bottom-center" class="mobile-undo-toast">
    <template #message="{ message }">
      <div class="flex items-center justify-between gap-3 flex-1">
        <span>{{ message.summary }}</span>
        <Button label="Deshacer" size="small" text @click="onUndo(message)" />
      </div>
    </template>
  </Toast>
</template>
