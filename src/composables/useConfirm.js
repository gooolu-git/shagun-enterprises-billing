import { reactive } from 'vue'

const state = reactive({
  isOpen: false,
  title: 'Confirm Action',
  message: '',
  confirmText: 'Delete',
  cancelText: 'Cancel',
  resolver: null
})

export function useConfirm() {
  function confirm({
    title = 'Confirm Delete',
    message = 'Are you sure you want to proceed?',
    confirmText = 'Delete',
    cancelText = 'Cancel'
  } = {}) {
    if (state.resolver) {
      state.resolver(false)
    }

    state.title = title
    state.message = message
    state.confirmText = confirmText
    state.cancelText = cancelText
    state.isOpen = true

    return new Promise((resolve) => {
      state.resolver = resolve
    })
  }

  function resolveConfirm(result) {
    state.isOpen = false
    if (state.resolver) {
      state.resolver(result)
      state.resolver = null
    }
  }

  return {
    state,
    confirm,
    resolveConfirm
  }
}
