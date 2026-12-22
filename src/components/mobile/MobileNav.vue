<script setup lang="ts">
const links = [
  { to: '/', label: 'Resumen', icon: 'pi-chart-line' },
  { to: '/incomes', label: 'Ingresos', icon: 'pi-dollar' },
  { to: '/expenses', label: 'Gastos', icon: 'pi-wallet' },
  { to: '/debts', label: 'Deudas', icon: 'pi-credit-card' },
  { to: '/future-expenses', label: 'Futuros', icon: 'pi-calendar-clock' },
]
</script>

<template>
  <nav class="mobile-nav fixed bottom-0 inset-x-0 z-40 bg-zinc-900 text-zinc-400 grid grid-cols-5" aria-label="Secciones">
    <RouterLink
      v-for="link in links"
      :key="link.to"
      :to="link.to"
      class="flex flex-col items-center justify-center gap-1 h-16 text-xs font-semibold"
      exact-active-class="text-emerald-400"
    >
      <i :class="`pi ${link.icon}`" style="font-size: 18px;"></i>
      {{ link.label }}
    </RouterLink>
  </nav>
</template>
