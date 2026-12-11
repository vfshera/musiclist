<script setup lang="ts">
import { site } from "#shared/site";

const player = usePlayerStore();
const year = new Date().getFullYear();

const columns = [
  {
    label: "Shop",
    links: [
      { label: "Beats", to: "/beats" },
      { label: "Drumkits", to: "/kits" },
      { label: "Gallery", to: "/gallery" },
    ],
  },
  {
    label: "Read",
    links: [
      { label: "Notes", to: "/notes" },
      { label: "Info", to: "/info" },
      { label: "Terms", to: "/terms-and-conditions" },
    ],
  },
  {
    label: "More",
    links: [
      { label: "Contact", to: "/#contact" },
      { label: "Donate", to: "/donate" },
    ],
  },
];
</script>

<template>
  <footer class="border-t border-white/15 bg-ink text-paper">
    <StoreContainer class="py-14 md:py-20">
      <div class="grid gap-12 md:grid-cols-[1.15fr_1fr] md:gap-16">
        <div>
          <NuxtLink
            to="/"
            aria-label="Musiclist home"
          >
            <img
              src="/storage/site-img/logo.svg"
              alt="Musiclist"
              width="105"
              height="30"
              class="h-9 w-auto rounded-[4px] ring-1 ring-white/20"
            >
          </NuxtLink>

          <p class="mt-6 max-w-[34ch] text-[0.95rem] leading-relaxed text-paper/65">
            One producer. Beats, drumkits, and studio notes from the same room.
          </p>

          <a
            :href="`mailto:${site.email}`"
            class="mt-6 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-paper transition-colors duration-150 hover:text-accent"
          >
            {{ site.email }}
            <Icon
              name="lucide:arrow-up-right"
              class="size-3"
              aria-hidden="true"
            />
          </a>
        </div>

        <nav
          aria-label="Footer"
          class="grid grid-cols-2 gap-8 sm:grid-cols-3"
        >
          <div
            v-for="column in columns"
            :key="column.label"
          >
            <p class="m-0 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-smoke">
              {{ column.label }}
            </p>
            <ul class="m-0 mt-4 list-none space-y-2.5 p-0">
              <li
                v-for="link in column.links"
                :key="link.to"
              >
                <NuxtLink
                  :to="link.to"
                  class="text-sm text-paper/70 transition-colors duration-150 hover:text-accent"
                >
                  {{ link.label }}
                </NuxtLink>
              </li>
            </ul>
          </div>
        </nav>
      </div>

      <div class="mt-14 flex flex-col gap-3 border-t border-white/15 pt-6 font-mono text-[9px] uppercase tracking-[0.1em] text-paper/55 sm:flex-row sm:items-center sm:justify-between">
        <p class="m-0">
          &copy; {{ year }} {{ site.name }}. All rights reserved.
        </p>
        <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a
            href="mailto:fshera96@gmail.com"
            class="text-paper/55 transition-colors duration-150 hover:text-paper"
          >
            Site by Franklin Shera
          </a>
          <a
            href="#main"
            class="text-paper/55 transition-colors duration-150 hover:text-paper"
          >
            Back to top &uarr;
          </a>
        </div>
      </div>
    </StoreContainer>

    <div
      v-if="player.isVisible"
      class="h-[calc(96px+env(safe-area-inset-bottom))] md:h-[84px]"
      aria-hidden="true"
    />
  </footer>
</template>
