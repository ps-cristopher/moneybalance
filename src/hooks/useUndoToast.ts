import { useToast } from 'primevue/usetoast'

export const UNDO_GROUP = 'undo'

const UNDO_LIFE = 6000

export interface IUndoMessage {
  summary: string
  undo: () => void
}

export default function useUndoToast() {
  const toast = useToast()

  const showUndo = (summary: string, undo: () => void) => {
    toast.removeGroup(UNDO_GROUP)
    const message = { group: UNDO_GROUP, severity: 'secondary' as const, summary, life: UNDO_LIFE, undo }
    toast.add(message)
  }

  const removeWithUndo = <T extends { id: string }>(list: T[], id: string, summary: string) => {
    const index = list.findIndex((item) => item.id === id)
    if (index === -1) {
      return
    }
    const [removed] = list.splice(index, 1)
    showUndo(summary, () => {
      list.splice(Math.min(index, list.length), 0, removed)
    })
  }

  return { showUndo, removeWithUndo }
}
