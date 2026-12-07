<script setup lang="ts">
import { site } from "#shared/site";

const player = usePlayerStore();
const year = new Date().getFullYear();
</script>

<template>
  <div class="max-[524px]:bg-[#111]">
    <AppContainer>
      <footer
        class="mt-20 mb-5 flex items-center justify-between max-[761px]:flex-col max-[761px]:items-center max-[761px]:gap-6 max-[761px]:text-center max-[524px]:mt-0 max-[524px]:flex-col-reverse max-[524px]:text-white"
      >
        <div
          class="text-lg font-bold text-black max-[524px]:mt-[30px] max-[524px]:flex max-[524px]:flex-col max-[524px]:items-center"
        >
          <p
            class="m-0 text-sm leading-[1.7] text-black max-[524px]:mt-5 max-[524px]:text-[18px] max-[524px]:leading-[1.7] max-[524px]:text-white/[0.333]"
          >
            {{ site.name }}
          </p>
          <p
            class="m-0 text-sm leading-[1.7] text-black max-[524px]:text-white/[0.333]"
          >
            All Rights Reserved &copy; {{ year }}
          </p>
          <a
            :href="`mailto:${site.email}`"
            class="text-sm leading-[1.7] text-black no-underline transition-colors duration-[400ms] hover:text-black"
          >{{ site.email }}</a>
        </div>

        <NuxtLink
          to="/terms-and-conditions"
          class="text-sm font-bold leading-[1.7] text-[#666] no-underline transition-colors duration-[400ms] hover:text-[#57b846]"
        >
          Terms &amp; Conditions
        </NuxtLink>
      </footer>
    </AppContainer>

    <section
      class="mt-5 flex h-10 items-center justify-center bg-[#111] text-white/40 hover:text-white"
      :class="player.isVisible && 'mb-[60px]'"
    >
      <span>
        <a
          href="mailto:fshera96@gmail.com"
          class="text-[10px] leading-[1.7] text-[#666] no-underline transition-colors duration-[400ms] hover:text-[#57b846] max-[524px]:text-[9px]"
        >
          Developed by Franklin Shera
        </a>
      </span>
    </section>
  </div>
</template>
