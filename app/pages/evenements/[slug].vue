<script setup lang="ts">
import { formatEventDate } from '~/utils/date'

import gsap from 'gsap'
import { Flip } from 'gsap/Flip'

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

const REORDER_EVERY = 2000 // ms

// Ordre d'affichage = indices dans e.photos
// Pas de mélange côté serveur : on évite une différence entre le HTML du serveur et le client
const order = ref<number[]>(e.value.photos.slice(0, 6).map((_, i) => i))

const grid = useTemplateRef<HTMLElement>('grid')
const hovering = ref(false)
const visibility = useDocumentVisibility()
const motion = usePreferredReducedMotion()
let tween: gsap.core.Timeline | undefined

function swapTwo(list: number[]): number[] {
  const next = [...list]
  console.log(next)

  if (next.length < 2) {
    return next
  }

  const a = Math.floor(Math.random() * (next.length - 1))
  let b = Math.floor(Math.random() * (next.length - 1))
  if (b === a) {
    if (a === next.length - 1) {
      b = a - 1
    } else {
      b = a + 1
    }
  }

  console.log(a, b)
  ;[next[a], next[b]] = [next[b]!, next[a]!]

  console.log(next)
  return next
}

async function reorder() {
  if (
    !grid.value ||
    open.value || // modale ouverte
    hovering.value || // la souris est sur la grille : on ne déplace pas ce qu'elle vise
    visibility.value !== 'visible' ||
    motion.value === 'reduce' ||
    tween?.isActive()
  ) {
    return
  }

  const state = Flip.getState(grid.value.querySelectorAll('[data-flip]'))
  order.value = swapTwo(order.value)
  await nextTick() // Vue a déplacé les éléments dans le DOM

  tween = Flip.from(state, {
    duration: 0.6,
    ease: 'power3.inOut',
    stagger: 0.03,
  })
}

const { resume } = useIntervalFn(reorder, REORDER_EVERY, { immediate: false })

onMounted(() => {
  gsap.registerPlugin(Flip)
  if (order.value.length > 1) {
    resume()
  }
})
onBeforeUnmount(() => tween?.kill())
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
        <div ref="grid" class="relative mt-4 grid grid-cols-2 gap-2 md:grid-cols-3">
          <div v-for="i in order" :key="i" data-flip>
            <ImageWithSkeleton
              v-if="e.photos[i]"
              :src="e.photos[i]"
              :alt="`${e.name}, photo ${i + 1}`"
              is-interactive
              @click="openModalOnSelectedImage(i)"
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
