<script setup lang="ts">
import type { ArtistEntry } from '#shared/types/artist'
import { DEFAULT_BG, useBgColors } from '~/composables/useBgColors'

const { entry } = defineProps<{ entry: ArtistEntry }>()
const bg = useBgColors()

function onClick(slug: string) {
  return navigateTo(`/artistes/${slug}`, { redirectCode: 301 })
}

const src = entry.artist.imgUrls[0]
</script>

<template>
  <article
    class="relative aspect-square overflow-hidden rounded-[5px] bg-bg text-fg"
    @mouseenter="bg = entry.bgColors"
    @mouseleave="bg = DEFAULT_BG"
    @click="onClick(entry.slug)"
  >
    <div>
      <ImageWithSkeleton
        v-if="src != null"
        :src="src"
        :alt="entry.artist.name"
        :is-interactive="true"
      >
        <div class="absolute inset-0 z-1 flex flex-col p-2">
          <h2 class="text-[4rem] leading-tight max-[550px]:text-5xl">{{ entry.artist.name }}</h2>
          <ul class="flex flex-wrap">
            <li
              v-for="style in entry.artist.styles"
              :key="style"
              class="m-1 rounded-[5px] bg-bg/70 p-2 font-bold transition-colors duration-100 hover:bg-bg"
            >
              {{ style }}
            </li>
          </ul>
          <button
            class="absolute top-[55%] left-1/2 z-2 w-40 -translate-1/2 cursor-pointer rounded-[5px] bg-white/80 p-3 text-center text-2xl text-fg-inverse opacity-0 transition-opacity duration-300 group-focus-within:opacity-100 group-hover:opacity-100 hover:bg-white"
          >
            Show
          </button>
        </div>
      </ImageWithSkeleton>
    </div>
  </article>
</template>
