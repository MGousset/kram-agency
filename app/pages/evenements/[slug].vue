<script setup lang="ts">
import { formatEventDate } from '~/utils/date'

const route = useRoute()
const { data: event } = await useFetch(() => `/api/events/${route.params.slug}`)
if (!event.value) {
  throw createError({ statusCode: 404, statusMessage: 'Événement introuvable', fatal: true })
}
const e = computed(() => event.value!)

useSeoMeta({
  title: () => `${e.value.name} · Kram Agency`,
  description: () => `${formatEventDate(e.value.date)} · ${e.value.location}`,
  ogImage: () => e.value.photos[0],
})

const selectedIndex = ref(0)
const open = ref(false)

async function openModalOnSelectedImage(i: number) {
  selectedIndex.value = i
  open.value = true
}

// TODO animate with GSAP
</script>

<template>
  <main class="max-4/5 relative z-1 mx-auto w-3/5 min-w-90! pt-28 pb-20 text-fg">
    <NuxtLink to="/evenements" class="text-white/70 hover:text-white">← Événements</NuxtLink>

    <div class="mt-4 rounded-[5px] bg-bg p-4">
      <header class="mt-4 border-b-2 border-fg pb-4">
        <time :datetime="e.date" class="text-white/70">{{ formatEventDate(e.date) }}</time>
        <h1 class="text-[4rem] leading-tight max-[550px]:text-[2.5rem]">{{ e.name }}</h1>
        <p class="text-xl">{{ e.location }}</p>
        <ul class="mt-2 flex flex-wrap gap-1">
          <li
            v-for="style in e.styles"
            :key="style"
            class="rounded-[5px] bg-white/70 p-2 px-2 py-1 font-bold text-black transition-colors duration-100 hover:bg-white"
          >
            {{ style }}
          </li>
        </ul>
        <p v-if="e.guests.length" class="mt-3">
          Line-up :
          {{ e.guests.join(', ') }}
        </p>
      </header>

      <section v-if="e.videos.length" class="mt-8">
        <h2 class="text-5xl">Vidéos</h2>
        <div class="mt-4 grid gap-4 md:grid-cols-2">
          <video
            v-for="v in e.videos"
            :key="v.url"
            :src="v.url"
            :poster="v.poster"
            controls
            playsinline
            preload="none"
            class="w-full rounded-[5px] bg-black"
          />
        </div>
      </section>

      <section v-if="e.photos.length" class="mt-8">
        <h2 class="text-5xl">Photos</h2>
        <div class="relative mt-4 grid grid-cols-2 gap-2 md:grid-cols-3">
          <div
            v-for="(url, i) in e.photos.slice(0, 6)"
            :key="url"
            @click="openModalOnSelectedImage(i)"
          >
            <ImageWithSkeleton
              :src="url"
              :alt="`${e.name}, photo ${i + 1}`"
              :is-interactive="true"
            />
          </div>
        </div>
      </section>
    </div>

    <UModal v-model:open="open" class="w-4/5 max-w-full! min-w-90! rounded-[5px] bg-bg">
      <template #content>
        <div class="flow-row align-center flex min-w-90 justify-center p-4">
          <ImageCarousel :image-urls="e.photos" :index="selectedIndex" />
        </div>
      </template>
    </UModal>
  </main>
</template>
