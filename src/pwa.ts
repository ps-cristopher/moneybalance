const IOS_USER_AGENT = /iPad|iPhone|iPod/

export const isIos = () =>
  IOS_USER_AGENT.test(navigator.userAgent) ||
  (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)

export const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true

export const requestPersistentStorage = async () => {
  if (!isStandalone() || !navigator.storage?.persist) {
    return
  }
  try {
    await navigator.storage.persist()
  } catch (error) {
    console.warn('Persistent storage request failed', error)
  }
}
