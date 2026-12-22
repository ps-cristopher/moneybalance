<script setup lang="ts">
defineProps<{ label: string }>()
</script>

<template>
  <Button icon="pi pi-plus" rounded :aria-label="label" class="mobile-fab" />
</template>
