<script setup lang="ts">
import type { TimelineItem } from '@nuxt/ui'
import { formatEventDate, isUpcoming } from '~/utils/date'

const { data: events } = await useFetch('/api/events', { default: () => [] })
type KramEvent = (typeof events.value)[number]
type EventItem = TimelineItem & { event: KramEvent }

const activeSlug = ref<string | undefined>(events.value[0]?.slug)

const items = computed<EventItem[]>(() =>
  events.value.map((e) => ({
    value: e.slug,
    date: e.date,
    title: e.name,
    description: e.location,
    icon: isUpcoming(e.date) ? 'i-lucide-calendar-clock' : 'i-lucide-calendar-check',
    class: [
      'transition-opacity duration-300',
      e.slug === activeSlug.value ? 'opacity-100' : 'opacity-40',
    ],
    event: e,
  })),
)
</script>

<template>
  <main class="relative z-1 flex h-dvh w-full items-center justify-center overflow-hidden">
    <UTimeline
      :items="items"
      :model-value="activeSlug"
      color="neutral"
      size="sm"
      class="py-[30dvh]"
      :ui="{
        wrapper: 'pb-10',
        date: 'text-xs uppercase tracking-wide text-fg/60',
        title: 'text-lg font-semibold text-fg',
        description: 'text-sm text-fg/70',
      }"
    >
      <template #date="{ item }">
        {{ formatEventDate(item.event.date) }}
        <UBadge
          v-if="isUpcoming(item.event.date)"
          label="À venir"
          color="neutral"
          size="sm"
          class="ms-2"
        />
      </template>

      <template #title="{ item }">
        <NuxtLink
          :to="`/evenements/${item.event.slug}`"
          :data-slug="item.event.slug"
          class="underline-offset-4 hover:underline"
        >
          {{ item.event.name }}
        </NuxtLink>
      </template>

      <template #description="{ item }">
        <p v-if="item.event.location" class="flex items-center gap-1">
          <UIcon name="i-lucide-map-pin" class="size-4 shrink-0" />
          {{ item.event.location }}
        </p>

        <div v-if="item.event.styles?.length" class="mt-2 flex flex-wrap gap-1">
          <UBadge
            v-for="style in item.event.styles"
            :key="style"
            :label="style"
            color="neutral"
            variant="outline"
            size="sm"
          />
        </div>

        <p v-if="item.event.guests?.length" class="mt-2">
          {{ item.event.guests.join(', ') }}
        </p>
      </template>
    </UTimeline>
  </main>
</template>
