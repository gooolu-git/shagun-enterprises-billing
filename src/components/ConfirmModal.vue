<template>
  <Transition
    enter-active-class="transition duration-150 ease-out"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition duration-150 ease-in"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="state.isOpen"
      @click.self="resolveConfirm(false)"
      class="fixed inset-0 z-[110] bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div class="w-full max-w-sm bg-white rounded-2xl border border-neutral-200/80 shadow-xl p-5 space-y-4">
        <div class="flex items-start gap-3">
          <div class="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
            <font-awesome-icon icon="fa-solid fa-triangle-exclamation" class="text-base" />
          </div>
          <div class="min-w-0">
            <h3 class="text-sm sm:text-base font-bold text-neutral-900">
              {{ state.title }}
            </h3>
            <p class="text-xs sm:text-sm text-neutral-600 mt-1 leading-relaxed">
              {{ state.message }}
            </p>
          </div>
        </div>

        <div class="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            @click="resolveConfirm(false)"
            class="px-4 py-2 rounded-xl border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            {{ state.cancelText }}
          </button>
          <button
            type="button"
            @click="resolveConfirm(true)"
            class="px-4 py-2 rounded-xl bg-red-600 text-white hover:bg-red-700 text-xs sm:text-sm font-semibold transition-colors shadow-sm cursor-pointer"
          >
            {{ state.confirmText }}
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'
import { useConfirm } from '@/composables/useConfirm'

const { state, resolveConfirm } = useConfirm()

function handleKeydown(e) {
  if (e.key === 'Escape' && state.isOpen) {
    resolveConfirm(false)
  }
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))
</script>
