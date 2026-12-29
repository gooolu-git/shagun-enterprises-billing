import { ref } from 'vue'

const toasts = ref([])
let nextId = 1

export function useToast() {
  function removeToast(id) {
    toasts.value = toasts.value.filter(t => t.id !== id)
  }

  function showToast(message, type = 'success', duration = 3500) {
    const id = nextId++
    toasts.value.push({ id, message, type })

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id)
      }, duration)
    }

    return id
  }

  return {
    toasts,
    showToast,
    removeToast,
    success: (msg, duration = 3500) => showToast(msg, 'success', duration),
    error: (msg, duration = 4500) => showToast(msg, 'error', duration),
    info: (msg, duration = 3500) => showToast(msg, 'info', duration)
  }
}
