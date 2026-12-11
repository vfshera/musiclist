<script setup lang="ts">
import type { Stats } from "#shared/types";

definePageMeta({
  name: "dashboard",
  layout: "admin",
  middleware: "auth",
});

useSeo("Dashboard");

const { data: stats } = await useFetch<Stats>("/api/admin/stats", {
  key: "admin-stats",
});

interface Order {
  id: number;
  name: string;
  avatar: string;
  product: string;
  quantity: number;
  status: "Complete" | "Pending";
}

const orders: Order[] = [
  { id: 5469, name: "Louis Stanley", avatar: "/storage/gallery/GALLERY_01.svg", product: "iMax", quantity: 231, status: "Complete" },
  { id: 5468, name: "Grace Dixon", avatar: "/storage/gallery/GALLERY_02.svg", product: "iPad", quantity: 250, status: "Complete" },
  { id: 5467, name: "Catherine Dixon", avatar: "/storage/gallery/GALLERY_03.svg", product: "SSD", quantity: 250, status: "Complete" },
  { id: 5466, name: "Mary Silva", avatar: "/storage/gallery/GALLERY_04.svg", product: "Magic Mouse", quantity: 250, status: "Pending" },
  { id: 5465, name: "Johnny Stephens", avatar: "/storage/gallery/GALLERY_05.svg", product: "Monitor", quantity: 250, status: "Complete" },
];
</script>

<template>
  <div>
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div class="rounded-lg border border-[#e6e8eb] bg-white p-5 shadow-sm">
        <div class="flex items-center gap-4">
          <div class="flex h-12 w-12 items-center justify-center rounded-full bg-[#fff3e8] text-[#ff8c42]">
            <Icon
              name="lucide:wallet"
              class="text-2xl"
              aria-hidden="true"
            />
          </div>
          <div>
            <div class="text-2xl font-bold text-body">
              $<span>235</span>
            </div>
            <div class="text-sm text-[#777]">
              Revenue
            </div>
          </div>
        </div>
      </div>

      <div class="rounded-lg border border-[#e6e8eb] bg-white p-5 shadow-sm">
        <div class="flex items-center gap-4">
          <div class="flex h-12 w-12 items-center justify-center rounded-full bg-[#eef7ff] text-[#4da3ff]">
            <Icon
              name="lucide:shopping-cart"
              class="text-2xl"
              aria-hidden="true"
            />
          </div>
          <div>
            <div class="text-2xl font-bold text-body">
              <span>84</span>
            </div>
            <div class="text-sm text-[#777]">
              Orders
            </div>
          </div>
        </div>
      </div>

      <div class="rounded-lg border border-[#e6e8eb] bg-white p-5 shadow-sm">
        <div class="flex items-center gap-4">
          <div class="flex h-12 w-12 items-center justify-center rounded-full bg-[#f3f0ff] text-[#7c6cff]">
            <Icon
              name="lucide:headphones"
              class="text-2xl"
              aria-hidden="true"
            />
          </div>
          <div>
            <div class="text-2xl font-bold text-body">
              <span>{{ stats?.beats ?? 0 }}</span>
            </div>
            <div class="text-sm text-[#777]">
              Beats
            </div>
          </div>
        </div>
      </div>

      <div class="rounded-lg border border-[#e6e8eb] bg-white p-5 shadow-sm">
        <div class="flex items-center gap-4">
          <div class="flex h-12 w-12 items-center justify-center rounded-full bg-[#eefaf3] text-[#34c38f]">
            <Icon
              name="lucide:drum"
              class="text-2xl"
              aria-hidden="true"
            />
          </div>
          <div>
            <div class="text-2xl font-bold text-body">
              <span>{{ stats?.kits ?? 0 }}</span>
            </div>
            <div class="text-sm text-[#777]">
              Drumkits
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="mt-6 rounded-lg border border-[#e6e8eb] bg-white shadow-sm">
      <div class="border-b border-[#e6e8eb] px-5 py-4">
        <h4 class="m-0 text-lg font-semibold text-body">
          Orders
        </h4>
      </div>
      <div class="overflow-x-auto">
        <table class="min-w-[720px] w-full border-collapse text-left text-sm">
          <thead class="bg-[#fafbfc] text-[#666]">
            <tr>
              <th class="px-4 py-3 font-semibold">
                #
              </th>
              <th class="px-4 py-3 font-semibold">
                Avatar
              </th>
              <th class="px-4 py-3 font-semibold">
                ID
              </th>
              <th class="px-4 py-3 font-semibold">
                Name
              </th>
              <th class="px-4 py-3 font-semibold">
                Product
              </th>
              <th class="px-4 py-3 font-semibold">
                Quantity
              </th>
              <th class="px-4 py-3 font-semibold">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(order, index) in orders"
              :key="order.id"
              class="border-t border-[#eef0f2]"
            >
              <td class="px-4 py-3">
                {{ index + 1 }}.
              </td>
              <td class="px-4 py-3">
                <div class="h-10 w-10 overflow-hidden rounded-full bg-[#f3f3f3]">
                  <img
                    class="h-full w-full object-cover"
                    :src="order.avatar"
                    :alt="order.name"
                  >
                </div>
              </td>
              <td class="px-4 py-3">
                #{{ order.id }}
              </td>
              <td class="px-4 py-3">
                <span>{{ order.name }}</span>
              </td>
              <td class="px-4 py-3">
                <span>{{ order.product }}</span>
              </td>
              <td class="px-4 py-3">
                <span>{{ order.quantity }}</span>
              </td>
              <td class="px-4 py-3">
                <span
                  class="inline-flex rounded-full px-2.5 py-1 text-xs font-semibold"
                  :class="order.status === 'Complete' ? 'bg-[#e8f7ef] text-[#1f9d63]' : 'bg-[#fff4e5] text-[#d9822b]'"
                >
                  {{ order.status }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
