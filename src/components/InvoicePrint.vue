<template>
  <div class="max-w-2xl mx-auto bg-white p-8 border border-neutral-200 rounded-2xl shadow-sm print:shadow-none print:border-none print:p-0">

    <!-- Action Bar (Hidden when printing) -->
    <div class="mb-6 flex justify-between items-center print:hidden border-b border-neutral-100 pb-4">
      <h2 class="text-lg font-bold text-neutral-800 flex items-center gap-2">
        <font-awesome-icon icon="fa-solid fa-file-invoice" class="text-neutral-500" />
        Invoice Preview
      </h2>
      <button
        @click="printInvoice"
        class="inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 transition-all cursor-pointer shadow-sm active:scale-95"
      >
        <font-awesome-icon icon="fa-solid fa-print" />
        Print Invoice
      </button>
    </div>

    <!-- Printable Area -->
    <div id="printable-invoice" class="space-y-6">

      <!-- Store Header -->
      <div class="flex justify-between items-start border-b border-neutral-200 pb-6">
        <div>
          <h1 class="text-2xl font-black tracking-tight text-neutral-900 uppercase flex items-center gap-2">
            Shagun Enterprises And Communication
          </h1>
          <p class="text-xs text-neutral-500 mt-1 flex items-center gap-1.5">
            Electronics, Appliances & Mobile Store
          </p>
          <p class="text-xs text-neutral-500 flex items-center gap-1.5 mt-0.5">
            <font-awesome-icon icon="fa-solid fa-location-dot" class="text-neutral-400" />
            Ferusa Nahar Chowk , Chapra (Saran)
          </p>
          <p class="text-xs text-neutral-500 font-mono mt-0.5 flex items-center gap-1.5">
            <font-awesome-icon icon="fa-solid fa-phone" class="text-neutral-400" />
            Contact: 9097625322 , 9110908760
          </p>
          <!-- GSTIN Details -->
          <p class="text-xs font-semibold text-neutral-700 font-mono mt-1 flex items-center gap-1.5">
            <font-awesome-icon icon="fa-solid fa-building-columns" class="text-neutral-400" />
            GSTIN: 10DJTPK6228K1ZW
          </p>
        </div>
        <div class="text-right">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 bg-neutral-100 text-neutral-800 font-bold text-xs rounded-md uppercase tracking-wider">
            <font-awesome-icon icon="fa-solid fa-receipt" class="text-neutral-500" />
            Tax Invoice
          </span>
          <p class="text-xs font-mono text-neutral-500 mt-2 flex items-center justify-end gap-1">
            Inv: {{ (primarySale?.invoice_id || primarySale?.id) ? (primarySale.invoice_id || primarySale.id).slice(0, 8).toUpperCase() : 'N/A' }}
          </p>
          <p class="text-xs text-neutral-600 mt-0.5 flex items-center justify-end gap-1">
            <font-awesome-icon icon="fa-regular fa-calendar" class="text-neutral-400" />
            Date: {{ primarySale?.sale_date || new Date().toISOString().split('T')[0] }}
          </p>
        </div>
      </div>

      <!-- Customer Info & Verification QR -->
      <div class="grid grid-cols-2 gap-4 bg-neutral-50 p-4 rounded-xl border border-neutral-100">
        <div>
          <p class="text-[10px] uppercase font-bold text-neutral-400 tracking-wider flex items-center gap-1.5">
            <font-awesome-icon icon="fa-solid fa-user-gear" />
            Customer Details
          </p>
          <p class="font-bold text-sm text-neutral-900 mt-1 flex items-center gap-1.5">
            {{ customer?.name || 'Valued Customer' }}
          </p>
          <p class="text-xs text-neutral-600 font-mono mt-0.5 flex items-center gap-1.5">
            <font-awesome-icon icon="fa-solid fa-mobile-screen-button" class="text-neutral-400" />
            {{ customer?.phone_number || 'N/A' }}
          </p>
          <p class="text-xs text-neutral-500 mt-0.5 flex items-center gap-1.5">
            <font-awesome-icon icon="fa-solid fa-map-pin" class="text-neutral-400" />
            {{ customer?.address || 'N/A' }}
          </p>
        </div>

        <!-- Verification QR Code -->
        <div class="flex flex-col items-end justify-center">
          <canvas ref="qrCanvas" class="w-20 h-20 border border-neutral-200 rounded-lg p-1 bg-white shadow-xs"></canvas>
          <p class="text-[9px] font-semibold text-neutral-400 mt-1 tracking-tight flex items-center gap-1">
            <font-awesome-icon icon="fa-solid fa-qrcode" />
            Scan to Verify Bill
          </p>
        </div>
      </div>

      <!-- Item Details Table -->
      <table class="w-full text-left text-sm border-collapse">
        <thead>
          <tr class="border-b border-neutral-200 text-xs font-bold uppercase text-neutral-500 bg-neutral-50">
            <th class="py-2.5 px-3">
              <span class="flex items-center gap-1.5">
                <font-awesome-icon icon="fa-solid fa-box" class="text-neutral-400" />
                Item Description
              </span>
            </th>
            <th class="py-2.5 px-3">
              <span class="flex items-center gap-1.5">
                <font-awesome-icon icon="fa-solid fa-tags" class="text-neutral-400" />
                Category
              </span>
            </th>
            <th class="py-2.5 px-3">
              <span class="flex items-center gap-1.5">
                <font-awesome-icon icon="fa-solid fa-barcode" class="text-neutral-400" />
                IMEI / Serial
              </span>
            </th>
            <th class="py-2.5 px-3 text-right">
              <span class="flex items-center justify-end gap-1.5">
                <font-awesome-icon icon="fa-solid fa-indian-rupee-sign" class="text-neutral-400" />
                Amount
              </span>
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-neutral-100">
          <tr v-for="item in itemsList" :key="item.id">
            <td class="py-3 px-3 font-semibold text-neutral-900">{{ item?.item_name || 'Item' }}</td>
            <td class="py-3 px-3 text-xs capitalize text-neutral-500">{{ (item?.item_category || 'other').replace('_', ' ') }}</td>
            <td class="py-3 px-3 text-xs font-mono text-neutral-600">{{ item?.imei_or_serial_no || '-' }}</td>
            <td class="py-3 px-3 text-right font-bold text-neutral-900">₹{{ Number(item?.price || 0).toLocaleString('en-IN') }}</td>
          </tr>
        </tbody>
      </table>

      <!-- Payment Breakdown -->
      <div class="border-t border-neutral-200 pt-4 flex justify-end">
        <div class="w-64 space-y-2 text-sm">
          <div class="flex justify-between text-neutral-600">
            <span class="flex items-center gap-1.5">
              <font-awesome-icon icon="fa-solid fa-calculator" class="text-neutral-400 text-xs" />
              Total Price:
            </span>
            <span class="font-semibold text-neutral-900">₹{{ totalPrice.toLocaleString('en-IN') }}</span>
          </div>
          <div class="flex justify-between text-emerald-600">
            <span class="flex items-center gap-1.5">
              <font-awesome-icon icon="fa-solid fa-circle-check" class="text-emerald-500 text-xs" />
              Amount Paid:
            </span>
            <span class="font-semibold">₹{{ totalPaid.toLocaleString('en-IN') }}</span>
          </div>

          <!-- Payment Mode Field -->
          <div class="flex justify-between text-neutral-600">
            <span class="flex items-center gap-1.5">
              <font-awesome-icon icon="fa-solid fa-credit-card" class="text-neutral-400 text-xs" />
              Payment Mode:
            </span>
            <span class="font-semibold uppercase text-neutral-900">
              {{ displayPaymentMethod }}
            </span>
          </div>

          <div class="flex justify-between text-neutral-900 font-bold border-t border-neutral-200 pt-2 text-base">
            <span class="flex items-center gap-1.5">
              <font-awesome-icon icon="fa-solid fa-wallet" class="text-xs" :class="totalRemaining > 0 ? 'text-amber-600' : 'text-emerald-600'" />
              Remaining Due:
            </span>
            <span :class="totalRemaining > 0 ? 'text-amber-600' : 'text-emerald-600'">
              ₹{{ totalRemaining.toLocaleString('en-IN') }}
            </span>
          </div>
        </div>
      </div>

      <!-- Footer Terms -->
      <div class="border-t border-neutral-200 pt-4 text-[10px] text-neutral-400 text-center space-y-1">
        <p class="font-semibold text-neutral-500 flex items-center justify-center gap-1.5">
          <font-awesome-icon icon="fa-solid fa-heart" class="text-red-500 text-[10px]" />
          Thank you for shopping with Shagun Enterprises!
          <font-awesome-icon icon="fa-solid fa-heart" class="text-red-500 text-[10px]" />
        </p>
        <p class="flex items-center justify-center gap-1">
          This is a computer-generated invoice and carries an authentic digital verification link via the QR code above.
        </p>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import QRCode from 'qrcode'
import { supabase } from '@/lib/supabase'

const props = defineProps({
  sale: { type: Object, required: true },
  sales: { type: Array, default: () => [] },
  customer: { type: Object, required: true },
  baseUrl: { type: String, default: 'http://shagun-enterprises-billing:5173' }
})

const itemsList = computed(() => {
  if (props.sales && props.sales.length > 0) return props.sales
  return props.sale ? [props.sale] : []
})

const primarySale = computed(() => itemsList.value[0] || props.sale)

const totalPrice = computed(() =>
  itemsList.value.reduce((sum, item) => sum + Number(item?.price || 0), 0)
)
const totalPaid = computed(() =>
  itemsList.value.reduce((sum, item) => sum + Number(item?.paid_amount || 0), 0)
)
const totalRemaining = computed(() =>
  itemsList.value.reduce((sum, item) => sum + Number(item?.remaining_amount ?? Math.max(0, Number(item?.price || 0) - Number(item?.paid_amount || 0))), 0)
)

const qrCanvas = ref(null)
const fetchedPaymentMethod = ref(null)

// Fetch payment method(s) from the payments table linked via sale_id
async function fetchPaymentMethod() {
  const saleIds = itemsList.value.map(item => item?.id).filter(Boolean)
  if (saleIds.length === 0) return
  try {
    const { data, error } = await supabase
      .from('payments')
      .select('payment_method')
      .in('sale_id', saleIds)
      .order('created_at', { ascending: false })

    if (!error && data && data.length > 0) {
      const uniqueMethods = [...new Set(data.map(p => p.payment_method).filter(Boolean))]
      fetchedPaymentMethod.value = uniqueMethods.join(' / ')
    }
  } catch (err) {
    console.error('Error fetching payment method from DB:', err)
  }
}

// Compute the final payment method string to show
const displayPaymentMethod = computed(() => {
  return primarySale.value?.payment_method || primarySale.value?.payment_mode || fetchedPaymentMethod.value || 'cash'
})

async function generateQRCode() {
  await nextTick()
  const qrSaleId = primarySale.value?.id || props.sale?.id
  if (!qrSaleId || !qrCanvas.value) return

  const verifyUrl = `${props.baseUrl}/verify-sale/${qrSaleId}`

  QRCode.toCanvas(
    qrCanvas.value,
    verifyUrl,
    {
      width: 100,
      margin: 1,
      color: {
        dark: '#171717',
        light: '#ffffff'
      }
    },
    (err) => {
      if (err) console.error('Error generating verification QR code:', err)
    }
  )
}

function printInvoice() {
  window.print()
}

onMounted(() => {
  generateQRCode()
  fetchPaymentMethod()
})

watch(
  [() => props.sale, () => props.sales],
  () => {
    generateQRCode()
    fetchPaymentMethod()
  },
  { deep: true }
)
</script>

<style>
@media print {
  @page {
    size: auto;
    margin: 10mm;
  }

  body * {
    visibility: hidden !important;
  }

  #printable-invoice,
  #printable-invoice * {
    visibility: visible !important;
  }

  #printable-invoice {
    position: absolute !important;
    left: 0 !important;
    top: 0 !important;
    width: 100% !important;
    max-width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    background: white !important;
  }
}
</style>