<script setup lang="ts">
import { defineProps, useTemplateRef } from 'vue'

const props = defineProps<{
  imageUrls: string[]
  index?: number
}>()

const carousel = useTemplateRef('carousel')
const activeIndex = ref(0)

function onSelect(index: number) {
  activeIndex.value = index
}

function select(index: number, jump?: boolean) {
  activeIndex.value = index

  carousel.value?.emblaApi?.scrollTo(index, jump)
}

onMounted(() => {
  select(props.index ?? activeIndex.value, true)
})
</script>

<template>
  <div class="w-full">
    <UCarousel
      ref="carousel"
      v-slot="{ item }"
      :items="imageUrls"
      arrows
      loop
      :ui="{
        item: 'basis-full lg:basis-1/3',
      }"
      class="mx-auto w-full"
      @select="onSelect"
    >
      <div>
        <ImageWithSkeleton :src="item" />
      </div>
    </UCarousel>

    <div class="mx-auto hidden justify-between gap-1 overflow-x-auto pt-2 md:flex">
      <button
        v-for="(item, i) in imageUrls"
        :key="item"
        :alt="`Photo ${i + 1}`"
        type="button"
        class="aspect-square w-20 shrink-0 rounded-[5px] transition-opacity"
        :class="i === activeIndex ? 'opacity-100' : 'opacity-50 hover:opacity-100'"
        :aria-label="`Photo ${i + 1}`"
        @click="select(i)"
      >
        <ImageWithSkeleton :src="item" />
      </button>
    </div>
  </div>
</template>
