import { computed } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { DESKTOP_MEDIA_QUERY } from '@/constants'

export default function useIsMobile() {
  const isDesktop = useMediaQuery(DESKTOP_MEDIA_QUERY)
  return computed(() => !isDesktop.value)
}
