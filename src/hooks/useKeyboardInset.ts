import { useEventListener } from '@vueuse/core'

const MIN_KEYBOARD_HEIGHT = 100

export default function useKeyboardInset() {
  const viewport = window.visualViewport
  if (!viewport) {
    return
  }

  const update = () => {
    const hidden = window.innerHeight - viewport.height - viewport.offsetTop
    const isKeyboardOpen = Math.abs(viewport.scale - 1) < 0.01 && hidden > MIN_KEYBOARD_HEIGHT
    document.documentElement.style.setProperty('--keyboard-inset', isKeyboardOpen ? `${hidden}px` : '0px')
  }

  useEventListener(viewport, ['resize', 'scroll'], update)
}
