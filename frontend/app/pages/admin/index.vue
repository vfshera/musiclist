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
  <div class="dashboard">
    <div class="content">
      <div class="animated fadeIn">
        <div class="row">
          <div class="col-lg-3 col-md-6">
            <div class="card">
              <div class="card-body">
                <div class="stat-widget-five">
                  <div class="stat-icon dib flat-color-1">
                    <i class="ti-wallet" />
                  </div>
                  <div class="stat-content">
                    <div class="text-left dib">
                      <div class="stat-text">$<span class="count">235</span></div>
                      <div class="stat-heading">Revenue</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-lg-3 col-md-6">
            <div class="card">
              <div class="card-body">
                <div class="stat-widget-five">
                  <div class="stat-icon dib flat-color-2">
                    <i class="ti-shopping-cart-full" />
                  </div>
                  <div class="stat-content">
                    <div class="text-left dib">
                      <div class="stat-text"><span class="count">84</span></div>
                      <div class="stat-heading">Orders</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-lg-3 col-md-6">
            <div class="card">
              <div class="card-body">
                <div class="stat-widget-five">
                  <div class="stat-icon dib flat-color-3">
                    <i class="ti-headphone" />
                  </div>
                  <div class="stat-content">
                    <div class="text-left dib">
                      <div class="stat-text">
                        <span class="count">{{ stats?.beats ?? 0 }}</span>
                      </div>
                      <div class="stat-heading">Beats</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-lg-3 col-md-6">
            <div class="card">
              <div class="card-body">
                <div class="stat-widget-five">
                  <div class="stat-icon dib flat-color-4">
                    <i class="fas fa-drum" />
                  </div>
                  <div class="stat-content">
                    <div class="text-left dib">
                      <div class="stat-text">
                        <span class="count">{{ stats?.kits ?? 0 }}</span>
                      </div>
                      <div class="stat-heading">Drumkits</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="clearfix" />

        <div class="orders">
          <div class="row">
            <div class="col-xl-12">
              <div class="card">
                <div class="card-body">
                  <h4 class="box-title">Orders</h4>
                </div>
                <div class="card-body--">
                  <div class="table-stats order-table ov-h">
                    <table class="table">
                      <thead>
                        <tr>
                          <th class="serial">#</th>
                          <th class="avatar">Avatar</th>
                          <th>ID</th>
                          <th>Name</th>
                          <th>Product</th>
                          <th>Quantity</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="(order, index) in orders" :key="order.id">
                          <td class="serial">{{ index + 1 }}.</td>
                          <td class="avatar">
                            <div class="round-img">
                              <img
                                class="rounded-circle"
                                :src="order.avatar"
                                :alt="order.name"
                              >
                            </div>
                          </td>
                          <td>#{{ order.id }}</td>
                          <td><span class="name">{{ order.name }}</span></td>
                          <td><span class="product">{{ order.product }}</span></td>
                          <td><span class="count">{{ order.quantity }}</span></td>
                          <td>
                            <span
                              class="badge"
                              :class="
                                order.status === 'Complete'
                                  ? 'badge-complete'
                                  : 'badge-pending'
                              "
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
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
