<script setup lang="ts">
import { cfImg, cfSrcset } from '#shared/utils/img'

defineProps<{
  src: string
  alt?: string
  isInteractive?: boolean
}>()

const emit = defineEmits<{ load: []; error: [] }>()

const interactiveClass =
  'group overflow-hidden grayscale-80 transition-[scale,filter] duration-300 ease-in-out group-hover:scale-140 group-hover:grayscale-0 pointer-coarse:grayscale-30'

const img = useTemplateRef<HTMLImageElement>('img')
const isLoaded = ref(false)
const hasError = ref(false)

function onReady(): void {
  if (isLoaded.value) {
    return
  }

  isLoaded.value = true
  emit('load')
  console.log('loaded')
}

function error(): void {
  hasError.value = true
}

// La photo peut finir de charger avant que Vue n'attache @load (rendu serveur, cache)
onMounted(() => {
  if (img.value?.complete) {
    onReady()
  }
})
</script>

<template>
  <div
    v-if="!hasError"
    class="relative aspect-square size-full overflow-hidden"
    :class="isInteractive ? 'group cursor-pointer' : ''"
  >
    <USkeleton v-if="!isLoaded" class="absolute inset-0 rounded-[5px]" />

    <div
      class="size-full transition-opacity duration-300"
      :class="isLoaded ? 'opacity-100' : 'opacity-0'"
    >
      <img
        ref="img"
        :src="cfImg(src, 640)"
        :srcset="cfSrcset(src)"
        sizes="auto"
        :alt="alt"
        class="size-full rounded-[5px] object-cover"
        :class="isInteractive ? interactiveClass : ''"
        loading="lazy"
        decoding="async"
        @load="onReady()"
        @error="error()"
      />
      <slot />
    </div>
  </div>
</template>
