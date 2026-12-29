<template>
  <!-- Levitating Minimalist Bottom Dock (Visible on all screen sizes, flush with bottom edge) -->
  <div class="fixed bottom-0 left-0 right-0 z-50 w-full pointer-events-none">
    <div
      class="dock-container pointer-events-auto h-16 px-2 pb-[env(safe-area-inset-bottom)] w-full max-w-md mx-auto flex items-center justify-around rounded-t-[1.75rem] rounded-b-none border border-b-0 border-neutral-200/80 bg-white/90 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl"
    >
      <!-- Dock Items mapped from navigation and actions -->
      <template v-for="(item, i) in dockItems" :key="i">
        <router-link
          :to="item.to"
          class="relative flex flex-col items-center justify-center py-1.5 px-2 transition-all duration-300 group cursor-pointer"
        >
          <!-- Central Action Button (Floating Pill) -->
          <div
            v-if="item.isAction"
            class="flex items-center justify-center w-11 h-11 -mt-6 rounded-2xl bg-[linear-gradient(135deg,#1a73e8_0%,#4285f4_55%,#34a853_100%)] text-white shadow-md transition-transform duration-300 group-hover:scale-105"
          >
            <component :is="item.icon" class="w-5 h-5 stroke-[2.5]" />
          </div>

          <!-- Standard Navigation Items -->
          <template v-else>
            <component
              :is="item.icon"
              class="w-5 h-5 mb-1 transition-all duration-200"
              :class="[
                $route.path === item.to
                  ? `${item.color} stroke-[2.5]`
                  : 'text-neutral-400 stroke-[2] group-hover:text-neutral-700'
              ]"
            />
            <span
              class="text-[10px] tracking-tight leading-none truncate max-w-[4rem] transition-all duration-200"
              :class="[
                $route.path === item.to
                  ? 'text-neutral-900 font-semibold'
                  : 'text-neutral-400 font-normal'
              ]"
            >
              {{ item.label }}
            </span>
          </template>

          <!-- Minimalist Active Indicator Dot -->
          <span
            v-if="!item.isAction && $route.path === item.to"
            class="absolute -bottom-0.5 w-1 h-1 rounded-full"
            :class="item.dotColor"
          ></span>
        </router-link>
      </template>
    </div>
  </div>
</template>

<script setup>
import { Home, Users, Plus, Wallet, LineChart } from 'lucide-vue-next'

const dockItems = [
  { label: 'Dashboard', icon: Home, to: '/', color: 'text-blue-500', dotColor: 'bg-blue-500' },
  { label: 'Sales', icon: Users, to: '/customers', color: 'text-indigo-500', dotColor: 'bg-indigo-500' },
  { label: 'New Sale', icon: Plus, to: '/add-sale', isAction: true },
  { label: 'Pending Dues', icon: Wallet, to: '/pending-payments', color: 'text-amber-500', dotColor: 'bg-amber-500' },
  { label: 'Analytics', icon: LineChart, to: '/analytics', color: 'text-emerald-500', dotColor: 'bg-emerald-500' }
]
</script>
