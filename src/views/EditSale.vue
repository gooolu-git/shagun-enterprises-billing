<template>
  <div class="min-h-screen bg-neutral-50/50 pb-24 pt-4 sm:pt-6">
    <div class="mx-auto max-w-4xl px-3 sm:px-6 space-y-6">

      <!-- TOP BAR -->
      <div class="flex items-center justify-between border-b border-neutral-200/80 pb-4">
        <button
          @click="goBack"
          type="button"
          class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors cursor-pointer"
        >
          <font-awesome-icon icon="fa-solid fa-arrow-left" class="text-xs" />
          Back
        </button>
        <h3 class="text-base sm:text-xl font-bold text-neutral-900 flex items-center gap-2">
          <font-awesome-icon icon="fa-solid fa-pen-to-square" class="text-neutral-700" />
          Edit Bill
        </h3>
      </div>

      <!-- LOADING STATE -->
      <div v-if="pageLoading" class="bg-white rounded-xl border border-neutral-200 p-10 text-center shadow-sm">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-4 border-neutral-200 border-t-black mb-3"></div>
        <p class="text-xs sm:text-sm text-neutral-500 font-medium">Loading bill details...</p>
      </div>

      <!-- ERROR STATE -->
      <div v-else-if="loadError" class="bg-white rounded-xl border border-red-200 p-8 text-center shadow-sm space-y-3">
        <p class="text-sm font-semibold text-red-600">{{ loadError }}</p>
        <button
          @click="goBack"
          type="button"
          class="px-4 py-2 bg-neutral-900 text-white rounded-lg text-xs font-semibold cursor-pointer"
        >
          Go Back
        </button>
      </div>

      <!-- EDIT FORM -->
      <form v-else @submit.prevent="handleUpdate" class="space-y-4 sm:space-y-6">

        <!-- 1. CUSTOMER DETAILS CARD -->
        <div class="bg-white rounded-xl border border-neutral-200 p-3.5 sm:p-5 shadow-sm space-y-3 sm:space-y-4">
          <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-neutral-100 pb-3">
            <h4 class="text-[11px] sm:text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
              <font-awesome-icon icon="fa-solid fa-user-tag" />
              Customer Details & Bill Date
            </h4>

            <div class="w-full sm:w-auto flex items-center gap-2">
              <label class="text-xs font-semibold text-neutral-600 whitespace-nowrap">
                Sale Date:
              </label>
              <input
                v-model="form.sale_date"
                type="date"
                required
                class="px-3 py-1.5 border border-neutral-300 rounded-lg text-xs sm:text-sm bg-neutral-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900 cursor-pointer"
              />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label class="block text-xs font-medium text-neutral-600 mb-1">
                Customer Name <span class="text-red-500 font-bold">*</span>
              </label>
              <input
                v-model="form.customer_name"
                type="text"
                required
                class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
              />
            </div>

            <div>
              <label class="block text-xs font-medium text-neutral-600 mb-1">
                Phone Number <span class="text-red-500 font-bold">*</span>
              </label>
              <input
                v-model="form.phone_number"
                type="tel"
                required
                class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
              />
            </div>

            <div>
              <label class="block text-xs font-medium text-neutral-600 mb-1">
                WhatsApp Number
              </label>
              <input
                v-model="form.whatsapp_number"
                type="tel"
                class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
              />
            </div>

            <div>
              <label class="block text-xs font-medium text-neutral-600 mb-1">
                Address
              </label>
              <input
                v-model="form.address"
                type="text"
                class="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
              />
            </div>
          </div>
        </div>

        <!-- 2. ITEMS IN THIS BILL -->
        <div class="bg-white rounded-xl border border-neutral-200 p-3.5 sm:p-5 shadow-sm space-y-4">
          <div class="flex items-center justify-between border-b border-neutral-100 pb-3">
            <h4 class="text-[11px] sm:text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
              <font-awesome-icon icon="fa-solid fa-boxes-stacked" />
              Bill Items ({{ items.length }})
            </h4>

            <button
              type="button"
              @click="addItem"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              <font-awesome-icon icon="fa-solid fa-plus" class="text-[10px]" />
              Add Item
            </button>
          </div>

          <div
            v-for="(item, index) in items"
            :key="item.localKey"
            class="p-3.5 rounded-xl border border-neutral-200/80 bg-neutral-50/50 space-y-3"
          >
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-neutral-500">Item #{{ index + 1 }}</span>
              <button
                v-if="items.length > 1"
                type="button"
                @click="removeItem(index)"
                class="text-xs font-semibold text-red-600 hover:text-red-700 cursor-pointer"
              >
                Remove
              </button>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div class="sm:col-span-2">
                <label class="block text-xs font-medium text-neutral-600 mb-1">
                  Item Name <span class="text-red-500 font-bold">*</span>
                </label>
                <input
                  v-model="item.item_name"
                  type="text"
                  required
                  class="w-full px-3 py-2 bg-white border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                />
              </div>

              <div>
                <label class="block text-xs font-medium text-neutral-600 mb-1">Category</label>
                <select
                  v-model="item.item_category"
                  class="w-full px-3 py-2 bg-white border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                >
                  <option value="phone">Phone</option>
                  <option value="fridge">Fridge</option>
                  <option value="washing_machine">Washing Machine</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-medium text-neutral-600 mb-1">IMEI / Serial No</label>
                <input
                  v-model="item.imei_or_serial_no"
                  type="text"
                  placeholder="Optional"
                  class="w-full px-3 py-2 bg-white border border-neutral-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-neutral-900"
                />
              </div>

              <div>
                <label class="block text-xs font-medium text-neutral-600 mb-1">
                  Price (₹) <span class="text-red-500 font-bold">*</span>
                </label>
                <input
                  v-model.number="item.price"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  class="w-full px-3 py-2 bg-white border border-neutral-300 rounded-lg text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-neutral-900"
                />
              </div>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div class="flex items-center gap-2">
                <label class="text-xs font-medium text-neutral-600">Status:</label>
                <select
                  v-model="item.status"
                  class="px-2.5 py-1 bg-white border border-neutral-300 rounded-lg text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-neutral-900"
                >
                  <option value="active">Active</option>
                  <option value="returned">Returned</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <span class="text-xs text-neutral-500">
                Paid on item: <strong class="text-emerald-700">₹{{ getItemPaidTotal(item).toLocaleString('en-IN') }}</strong>
              </span>
            </div>
          </div>
        </div>

        <!-- 3. PAYMENTS HISTORY -->
        <div class="bg-white rounded-xl border border-neutral-200 p-3.5 sm:p-5 shadow-sm space-y-4">
          <div class="flex items-center justify-between border-b border-neutral-100 pb-3">
            <h4 class="text-[11px] sm:text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
              <font-awesome-icon icon="fa-solid fa-credit-card" />
              Payments & Payment Mode
            </h4>
          </div>

          <div v-if="payments.length === 0" class="text-xs text-neutral-500 py-2">
            No payment rows recorded for this bill.
          </div>

          <div
            v-for="(pay, pIndex) in payments"
            :key="pay.id"
            class="grid grid-cols-1 sm:grid-cols-4 gap-3 p-3 rounded-xl border border-neutral-200/80 bg-neutral-50/50 items-end"
          >
            <div>
              <label class="block text-xs font-medium text-neutral-600 mb-1">Item</label>
              <p class="text-xs font-semibold text-neutral-800 truncate py-2">
                {{ getSaleName(pay.sale_id) }}
              </p>
            </div>

            <div>
              <label class="block text-xs font-medium text-neutral-600 mb-1">Payment Mode</label>
              <select
                v-model="pay.payment_method"
                class="w-full px-3 py-2 bg-white border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
              >
                <option value="cash">Cash</option>
                <option value="upi">UPI</option>
                <option value="card">Card</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="emi">EMI</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-medium text-neutral-600 mb-1">Amount Paid (₹)</label>
              <input
                v-model.number="pay.amount_paid"
                type="number"
                min="0.01"
                step="0.01"
                required
                class="w-full px-3 py-2 bg-white border border-neutral-300 rounded-lg text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-neutral-900"
              />
            </div>

            <div>
              <label class="block text-xs font-medium text-neutral-600 mb-1">Notes</label>
              <div class="flex items-center gap-2">
                <input
                  v-model="pay.notes"
                  type="text"
                  placeholder="Optional"
                  class="w-full px-3 py-2 bg-white border border-neutral-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                />
                <button
                  type="button"
                  @click="removePayment(pIndex)"
                  class="px-2.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                  title="Delete payment entry"
                >
                  <font-awesome-icon icon="fa-solid fa-trash" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- SUMMARY & SAVE -->
        <div class="bg-white rounded-xl border border-neutral-200 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div class="flex flex-wrap items-center gap-4 text-sm">
            <div>
              <span class="text-neutral-500">Total Bill:</span>
              <span class="font-bold text-neutral-900 ml-1">₹{{ totalBillPrice.toLocaleString('en-IN') }}</span>
            </div>
            <div>
              <span class="text-neutral-500">Total Paid:</span>
              <span class="font-bold text-emerald-600 ml-1">₹{{ totalBillPaid.toLocaleString('en-IN') }}</span>
            </div>
            <div>
              <span class="text-neutral-500">Due:</span>
              <span class="font-bold text-amber-600 ml-1">₹{{ Math.max(0, totalBillPrice - totalBillPaid).toLocaleString('en-IN') }}</span>
            </div>
          </div>

          <div class="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              @click="goBack"
              class="px-4 py-2.5 border border-neutral-300 rounded-xl text-xs sm:text-sm font-semibold text-neutral-700 hover:bg-neutral-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="saving"
              class="px-6 py-2.5 bg-neutral-900 text-white rounded-xl text-xs sm:text-sm font-semibold hover:bg-neutral-800 disabled:opacity-50 transition-all cursor-pointer shadow-sm"
            >
              {{ saving ? 'Saving...' : 'Save Changes' }}
            </button>
          </div>
        </div>

      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { supabase } from '@/lib/supabase'
import { useToast } from '@/composables/useToast'
import { useConfirm } from '@/composables/useConfirm'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const { confirm } = useConfirm()

const pageLoading = ref(true)
const loadError = ref(null)
const saving = ref(false)

const customerId = ref(null)
const billInvoiceId = ref(null)
const primarySaleId = ref(null)

const form = reactive({
  customer_name: '',
  phone_number: '',
  whatsapp_number: '',
  address: '',
  sale_date: ''
})

const items = ref([])
const removedSaleIds = ref([])
const payments = ref([])
const removedPaymentIds = ref([])

function getItemPaidTotal(item) {
  if (!item.id) return 0
  return payments.value
    .filter(p => p.sale_id === item.id)
    .reduce((sum, p) => sum + Number(p.amount_paid || 0), 0)
}

function getSaleName(saleId) {
  const found = items.value.find(i => i.id === saleId)
  return found ? found.item_name : 'Item'
}

const totalBillPrice = computed(() =>
  items.value.reduce((sum, i) => sum + Number(i.price || 0), 0)
)

const totalBillPaid = computed(() =>
  payments.value.reduce((sum, p) => sum + Number(p.amount_paid || 0), 0)
)

function addItem() {
  items.value.push({
    id: null,
    localKey: `new-${Date.now()}-${Math.random()}`,
    item_name: '',
    item_category: 'phone',
    imei_or_serial_no: '',
    price: 0,
    status: 'active'
  })
}

async function removeItem(index) {
  const item = items.value[index]
  if (item.id) {
    const ok = await confirm({
      title: 'Remove Item',
      message: `Remove "${item.item_name}" from this bill? Its linked payments will also be deleted.`,
      confirmText: 'Remove',
      cancelText: 'Cancel'
    })
    if (!ok) return
    removedSaleIds.value.push(item.id)
    payments.value = payments.value.filter(p => p.sale_id !== item.id)
  }
  items.value.splice(index, 1)
}

async function removePayment(index) {
  const pay = payments.value[index]
  const ok = await confirm({
    title: 'Delete Payment Entry',
    message: `Delete this ₹${pay.amount_paid} payment entry?`,
    confirmText: 'Delete',
    cancelText: 'Cancel'
  })
  if (!ok) return
  if (pay.id) removedPaymentIds.value.push(pay.id)
  payments.value.splice(index, 1)
}

function goBack() {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push({ name: 'dashboard' })
  }
}

onMounted(async () => {
  const saleId = route.params.id
  if (!saleId) {
    loadError.value = 'Missing sale ID.'
    pageLoading.value = false
    return
  }

  try {
    const { data: sale, error: saleErr } = await supabase
      .from('sales')
      .select('*, customers(*)')
      .eq('id', saleId)
      .single()

    if (saleErr) throw saleErr

    customerId.value = sale.customer_id
    billInvoiceId.value = sale.invoice_id || crypto.randomUUID()

    form.customer_name = sale.customers?.name || ''
    form.phone_number = sale.customers?.phone_number || ''
    form.whatsapp_number = sale.customers?.whatsapp_number || ''
    form.address = sale.customers?.address || ''
    form.sale_date = sale.sale_date

    // Load all items belonging to this bill
    let billQuery = supabase
      .from('sales')
      .select('*')
      .order('created_at', { ascending: true })

    if (sale.invoice_id) {
      billQuery = billQuery.eq('invoice_id', sale.invoice_id)
    } else {
      billQuery = billQuery
        .eq('customer_id', sale.customer_id)
        .eq('sale_date', sale.sale_date)
        .eq('status', sale.status)
    }

    const { data: billItems, error: billErr } = await billQuery
    if (billErr) throw billErr

    const loadedItems = billItems && billItems.length > 0 ? billItems : [sale]
    primarySaleId.value = loadedItems[0].id

    items.value = loadedItems.map(s => ({
      id: s.id,
      localKey: s.id,
      item_name: s.item_name,
      item_category: s.item_category || 'other',
      imei_or_serial_no: s.imei_or_serial_no || '',
      price: Number(s.price || 0),
      status: s.status || 'active'
    }))

    // Load payments for all items in this bill
    const saleIds = loadedItems.map(s => s.id)
    const { data: paymentRows, error: payErr } = await supabase
      .from('payments')
      .select('*')
      .in('sale_id', saleIds)
      .order('created_at', { ascending: true })

    if (payErr) throw payErr
    payments.value = (paymentRows || []).map(p => ({ ...p, amount_paid: Number(p.amount_paid) }))
  } catch (err) {
    loadError.value = err.message || 'Failed to load bill.'
  } finally {
    pageLoading.value = false
  }
})

async function handleUpdate() {
  // Validate paid_amount <= price per existing item
  for (const item of items.value) {
    const itemPaid = getItemPaidTotal(item)
    if (itemPaid > Number(item.price || 0)) {
      toast.error(`Paid amount (₹${itemPaid}) cannot exceed price (₹${item.price}) for "${item.item_name}".`)
      return
    }
  }

  saving.value = true
  try {
    // 1. Update Customer
    const { error: custErr } = await supabase
      .from('customers')
      .update({
        name: form.customer_name.trim(),
        phone_number: form.phone_number.trim(),
        whatsapp_number: form.whatsapp_number?.trim() || null,
        address: form.address?.trim() || null
      })
      .eq('id', customerId.value)

    if (custErr) throw custErr

    // 2. Delete removed payments
    if (removedPaymentIds.value.length > 0) {
      const { error: delPayErr } = await supabase
        .from('payments')
        .delete()
        .in('id', removedPaymentIds.value)
      if (delPayErr) throw delPayErr
    }

    // 3. Update remaining payments
    for (const pay of payments.value) {
      const { error: updPayErr } = await supabase
        .from('payments')
        .update({
          payment_method: pay.payment_method,
          amount_paid: Number(pay.amount_paid),
          notes: pay.notes || null
        })
        .eq('id', pay.id)
      if (updPayErr) throw updPayErr
    }

    // 4. Delete removed items
    if (removedSaleIds.value.length > 0) {
      const { error: delSaleErr } = await supabase
        .from('sales')
        .delete()
        .in('id', removedSaleIds.value)
      if (delSaleErr) throw delSaleErr
    }

    // 5. Update existing items (including synced paid_amount) & insert new items
    const newItemsPayload = []
    for (const item of items.value) {
      if (item.id) {
        const itemPaid = getItemPaidTotal(item)
        const { error: updSaleErr } = await supabase
          .from('sales')
          .update({
            invoice_id: billInvoiceId.value,
            item_name: item.item_name.trim(),
            item_category: item.item_category,
            imei_or_serial_no: item.imei_or_serial_no?.trim() || null,
            price: Number(item.price),
            paid_amount: itemPaid,
            sale_date: form.sale_date,
            status: item.status
          })
          .eq('id', item.id)

        if (updSaleErr) throw updSaleErr
      } else {
        newItemsPayload.push({
          customer_id: customerId.value,
          invoice_id: billInvoiceId.value,
          item_name: item.item_name.trim(),
          item_category: item.item_category,
          imei_or_serial_no: item.imei_or_serial_no?.trim() || null,
          price: Number(item.price),
          sale_date: form.sale_date,
          status: item.status
        })
      }
    }

    let redirectSaleId = items.value.find(i => i.id)?.id || primarySaleId.value

    if (newItemsPayload.length > 0) {
      const { data: inserted, error: insErr } = await supabase
        .from('sales')
        .insert(newItemsPayload)
        .select('id')
      if (insErr) throw insErr
      if (!redirectSaleId && inserted?.length > 0) {
        redirectSaleId = inserted[0].id
      }
    }

    toast.success('Bill updated successfully!')
    router.push({ name: 'verify-sale', params: { id: redirectSaleId } })
  } catch (err) {
    if (err.code === '23505') {
      toast.error('This IMEI/Serial number is already active in another sale.')
    } else {
      toast.error('Failed to save changes: ' + (err.message || err))
    }
  } finally {
    saving.value = false
  }
}
</script>
