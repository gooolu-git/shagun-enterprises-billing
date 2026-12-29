<template>
  <div class="fixed top-4 right-4 left-4 sm:left-auto z-[100] flex flex-col items-center sm:items-end gap-2.5 pointer-events-none">
    <TransitionGroup
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2 scale-95"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0 scale-100"
      leave-to-class="opacity-0 -translate-y-2 scale-95"
    >
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="pointer-events-auto w-full sm:w-auto sm:min-w-[280px] sm:max-w-sm rounded-2xl border px-4 py-3 shadow-lg backdrop-blur-xl flex items-center justify-between gap-3"
        :class="toastClasses(toast.type)"
      >
        <div class="flex items-center gap-2.5 min-w-0">
          <font-awesome-icon :icon="toastIcon(toast.type)" class="text-sm shrink-0" />
          <p class="text-xs sm:text-sm font-semibold leading-snug break-words">
            {{ toast.message }}
          </p>
        </div>

        <button
          @click="removeToast(toast.id)"
          class="opacity-60 hover:opacity-100 transition-opacity cursor-pointer shrink-0 p-0.5"
          aria-label="Close notification"
        >
          <font-awesome-icon icon="fa-solid fa-xmark" class="text-xs" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup>
import { useToast } from '@/composables/useToast'

const { toasts, removeToast } = useToast()

function toastClasses(type) {
  if (type === 'error') {
    return 'bg-red-50/95 border-red-200 text-red-800'
  }
  if (type === 'info') {
    return 'bg-blue-50/95 border-blue-200 text-blue-800'
  }
  return 'bg-emerald-50/95 border-emerald-200 text-emerald-900'
}

function toastIcon(type) {
  if (type === 'error') return 'fa-solid fa-circle-exclamation'
  if (type === 'info') return 'fa-solid fa-circle-info'
  return 'fa-solid fa-circle-check'
}
</script>
