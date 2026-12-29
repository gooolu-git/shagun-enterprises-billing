<template>
  <div class="space-y-6 p-1 sm:p-2">
    <!-- Top Card: 7-Day Sales Trend + Quick Actions -->
    <div class="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm">
      <div class="mb-4">
        <h2 class="text-base font-bold text-neutral-900">Last 7 days of {{ currentMonthName }}</h2>
      </div>

      <div class="relative h-64 w-full">
        <Line :data="trendChartData" :options="trendChartOptions" />
      </div>
    </div>

    <!-- Stats Grid -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <!-- 1. Total Revenue (Today) -->
      <div class="p-6 bg-white border border-neutral-200/80 rounded-2xl shadow-sm hover:shadow-md transition-all">
        <div class="flex items-center gap-4">
          <div class="p-3.5 bg-blue-50 text-blue-600 rounded-xl ring-1 ring-blue-100">
            <font-awesome-icon icon="fa-solid fa-wallet" class="text-xl" />
          </div>
          <div>
            <p class="text-xs text-neutral-500 uppercase tracking-wider font-bold">Total Revenue (Today)</p>
            <p class="text-2xl font-black text-neutral-900 mt-0.5">₹{{ dailyRevenue.toLocaleString('en-IN') }}</p>
          </div>
        </div>
      </div>

      <!-- 2. Pending Dues (Total) -->
      <router-link to="/pending-payments" class="block">
        <div class="p-6 bg-white border border-neutral-200/80 rounded-2xl shadow-sm hover:shadow-md hover:border-red-200 transition-all">
          <div class="flex items-center gap-4">
            <div class="p-3.5 bg-red-50 text-red-600 rounded-xl ring-1 ring-red-100">
              <font-awesome-icon icon="fa-solid fa-clock" class="text-xl" />
            </div>
            <div>
              <p class="text-xs text-neutral-500 uppercase tracking-wider font-bold">Pending Dues (Total)</p>
              <p class="text-2xl font-black text-red-600 mt-0.5">₹{{ totalPending.toLocaleString('en-IN') }}</p>
            </div>
          </div>
        </div>
      </router-link>

      <!-- 3. Sales Today -->
      <div class="p-6 bg-white border border-neutral-200/80 rounded-2xl shadow-sm hover:shadow-md transition-all">
        <div class="flex items-center gap-4">
          <div class="p-3.5 bg-emerald-50 text-emerald-600 rounded-xl ring-1 ring-emerald-100">
            <font-awesome-icon icon="fa-solid fa-circle-check" class="text-xl" />
          </div>
          <div>
            <p class="text-xs text-neutral-500 uppercase tracking-wider font-bold">Sales Today (Items)</p>
            <p class="text-2xl font-black text-neutral-900 mt-0.5">{{ dailySalesCount }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Card: Category Share Donut -->
    <div class="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm flex flex-col justify-between">
      <div class="flex items-start gap-3">
        <div class="p-2.5 bg-neutral-100 text-neutral-700 rounded-xl">
          <font-awesome-icon icon="fa-solid fa-chart-pie" class="text-base" />
        </div>
        <div>
          <h2 class="text-base font-bold text-neutral-900">Category Share</h2>
          <p class="text-xs text-neutral-500">Distribution over Last 7 Days</p>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 items-center gap-6 pt-4">
        <div class="relative flex items-center justify-center py-2">
          <div class="relative w-44 h-44">
            <Doughnut :data="pieChartData" :options="pieChartOptions" />
            <div class="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span class="text-xs font-bold uppercase tracking-wider text-neutral-400">Total Mix</span>
              <span class="text-lg font-extrabold text-neutral-900">{{ totalMixPercent }}%</span>
            </div>
          </div>
        </div>

        <div class="space-y-3 text-xs font-medium">
          <div class="flex items-center justify-between text-neutral-600 pb-2 border-b border-neutral-100">
            <span class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full bg-blue-500"></span> Phones</span>
            <span class="font-bold text-neutral-900">{{ phoneShare }}%</span>
          </div>
          <div class="flex items-center justify-between text-neutral-600 pb-2 border-b border-neutral-100">
            <span class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full bg-indigo-400"></span> Fridges</span>
            <span class="font-bold text-neutral-900">{{ fridgeShare }}%</span>
          </div>
          <div class="flex items-center justify-between text-neutral-600 pb-2 border-b border-neutral-100">
            <span class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full bg-teal-400"></span> Washing Machines</span>
            <span class="font-bold text-neutral-900">{{ washingShare }}%</span>
          </div>
          <div class="flex items-center justify-between text-neutral-600">
            <span class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full bg-amber-400"></span> Other</span>
            <span class="font-bold text-neutral-900">{{ otherShare }}%</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { supabase } from '@/lib/supabase'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  ArcElement,
  Filler
} from 'chart.js'
import { Line, Doughnut } from 'vue-chartjs'

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  ArcElement,
  Filler
)

const loading = ref(false)

// CARD METRICS
const dailyRevenue = ref(0)
const totalPending = ref(0)
const dailySalesCount = ref(0)

// GRAPH METRICS
const trendData = ref({
  phone: [0, 0, 0, 0, 0, 0, 0],
  fridge: [0, 0, 0, 0, 0, 0, 0],
  washing_machine: [0, 0, 0, 0, 0, 0, 0],
  other: [0, 0, 0, 0, 0, 0, 0]
})

const phoneShare = ref(0)
const fridgeShare = ref(0)
const washingShare = ref(0)
const otherShare = ref(0)
const categoryAmounts = ref({
  phone: 0,
  fridge: 0,
  washing_machine: 0,
  other: 0
})

const currentMonthName = new Date().toLocaleDateString('en-IN', { month: 'long' })

const formattedDate = new Date().toLocaleDateString('en-IN', {
  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
})

// Helper: Local Date Formatter (YYYY-MM-DD)
function getLocalDateString(dateObj = new Date()) {
  return dateObj.toLocaleDateString('en-CA')
}

// Helper calculations for SVG chart lines
const last7DaysInfo = computed(() => {
  const info = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const dateString = getLocalDateString(d)
    const label = String(d.getDate())
    info.push({ dateString, label })
  }
  return info
})

const last7DaysLabels = computed(() => last7DaysInfo.value.map(i => i.label))

const totalMixPercent = computed(() =>
  phoneShare.value + fridgeShare.value + washingShare.value + otherShare.value
)

const trendChartData = computed(() => ({
  labels: last7DaysLabels.value,
  datasets: [
    {
      label: 'Phones',
      data: trendData.value.phone,
      borderColor: '#3b82f6',
      backgroundColor: 'rgba(59, 130, 246, 0.08)',
      borderWidth: 2.5,
      tension: 0.35,
      pointRadius: 3,
      pointHoverRadius: 5,
      fill: false
    },
    {
      label: 'Fridges',
      data: trendData.value.fridge,
      borderColor: '#818cf8',
      backgroundColor: 'rgba(129, 140, 248, 0.08)',
      borderWidth: 2.5,
      tension: 0.35,
      pointRadius: 3,
      pointHoverRadius: 5,
      fill: false
    },
    {
      label: 'Washing Machines',
      data: trendData.value.washing_machine,
      borderColor: '#2dd4bf',
      backgroundColor: 'rgba(45, 212, 191, 0.08)',
      borderWidth: 2.5,
      tension: 0.35,
      pointRadius: 3,
      pointHoverRadius: 5,
      fill: false
    },
    {
      label: 'Other',
      data: trendData.value.other,
      borderColor: '#fbbf24',
      backgroundColor: 'rgba(251, 191, 36, 0.08)',
      borderWidth: 2.5,
      tension: 0.35,
      pointRadius: 3,
      pointHoverRadius: 5,
      fill: false
    }
  ]
}))

const trendChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    mode: 'index',
    intersect: false
  },
  plugins: {
    legend: {
      position: 'top',
      align: 'start',
      labels: {
        usePointStyle: true,
        pointStyle: 'circle',
        boxWidth: 5,
        boxHeight: 5,
        padding: 8,
        font: { size: 10, weight: '500' }
      }
    },
    tooltip: {
      backgroundColor: '#171717',
      padding: 10,
      cornerRadius: 8,
      callbacks: {
        label: (ctx) => ` ${ctx.dataset.label}: ₹${Number(ctx.parsed.y || 0).toLocaleString('en-IN')}`
      }
    }
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: { color: '#737373', font: { size: 11, weight: '600' } }
    },
    y: {
      beginAtZero: true,
      border: { display: false },
      grid: { color: 'rgba(229, 229, 229, 0.6)' },
      title: {
        display: true,
        text: '₹ (in thousands)',
        color: '#737373',
        font: { size: 11, weight: '600' }
      },
      ticks: {
        color: '#737373',
        font: { size: 11 },
        callback: (val) => {
          const inThousands = Number(val) / 1000
          return Number.isInteger(inThousands) ? String(inThousands) : inThousands.toFixed(1)
        }
      }
    }
  }
}

const pieChartData = computed(() => {
  if (totalMixPercent.value === 0) {
    return {
      labels: ['No Sales'],
      datasets: [
        {
          data: [1],
          backgroundColor: ['#f1f5f9'],
          borderWidth: 0
        }
      ]
    }
  }

  return {
    labels: ['Phones', 'Fridges', 'Washing Machines', 'Other'],
    datasets: [
      {
        data: [
          categoryAmounts.value.phone,
          categoryAmounts.value.fridge,
          categoryAmounts.value.washing_machine,
          categoryAmounts.value.other
        ],
        backgroundColor: ['#3b82f6', '#818cf8', '#2dd4bf', '#fbbf24'],
        borderWidth: 2,
        borderColor: '#ffffff',
        hoverOffset: 4
      }
    ]
  }
})

const pieChartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  cutout: '70%',
  plugins: {
    legend: { display: false },
    tooltip: {
      enabled: totalMixPercent.value > 0,
      backgroundColor: '#171717',
      padding: 10,
      cornerRadius: 8,
      callbacks: {
        label: (ctx) => ` ${ctx.label}: ₹${Number(ctx.parsed || 0).toLocaleString('en-IN')}`
      }
    }
  }
}))

// ==========================================
// UNTOUCHED ORIGINAL DASHBOARD STATS LOGIC
// ==========================================
async function fetchDashboardStats() {
  loading.value = true
  try {
    const today = getLocalDateString(new Date())

    const now = new Date()
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0).toISOString()
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999).toISOString()

    // 1. TOTAL SALES COUNT: Active items entered in sales table today (using created_at)
    const { count: salesCount, error: salesError } = await supabase
      .from('sales')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', startOfToday)
      .lte('created_at', endOfToday)
      .eq('status', 'active')

    dailySalesCount.value = salesError ? 0 : (salesCount || 0)

    // 2. TOTAL REVENUE: Sum of money collected today in payments table (using created_at)
    const { data: todayPayments, error: paymentsError } = await supabase
      .from('payments')
      .select('amount_paid')
      .gte('created_at', startOfToday)
      .lte('created_at', endOfToday)

    if (!paymentsError && todayPayments) {
      dailyRevenue.value = todayPayments.reduce((sum, p) => sum + Number(p.amount_paid || 0), 0)
    } else {
      dailyRevenue.value = 0
    }

    // 3. PENDING DUES: Sum of all remaining balances across customer_dues view
    const { data: dues, error: duesError } = await supabase
      .from('customer_dues')
      .select('*')

    if (!duesError && dues) {
      totalPending.value = dues.reduce((sum, d) => sum + Number(d.total_due || 0), 0)
    } else {
      totalPending.value = 0
    }

    // 4. Update Trend Graph
    await fetchGraphLogic()

  } catch (err) {
    console.error('Error fetching dashboard stats:', err)
  } finally {
    loading.value = false
  }
}

// ==========================================
// UNTOUCHED ORIGINAL GRAPH LOGIC
// ==========================================
function getLast7DaysCreatedRange() {
  const start = new Date()
  start.setDate(start.getDate() - 6)
  start.setHours(0, 0, 0, 0)

  const end = new Date()
  end.setHours(23, 59, 59, 999)

  return {
    startIso: start.toISOString(),
    endIso: end.toISOString()
  }
}

async function fetchGraphLogic() {
  const { startIso, endIso } = getLast7DaysCreatedRange()

  const { data: graphSales, error } = await supabase
    .from('sales')
    .select('price, item_category, created_at, status')
    .gte('created_at', startIso)
    .lte('created_at', endIso)
    .eq('status', 'active')

  if (!error && graphSales) {
    const pTrend = [0, 0, 0, 0, 0, 0, 0]
    const fTrend = [0, 0, 0, 0, 0, 0, 0]
    const wTrend = [0, 0, 0, 0, 0, 0, 0]
    const oTrend = [0, 0, 0, 0, 0, 0, 0]

    last7DaysInfo.value.forEach((dayInfo, index) => {
      const daySales = graphSales.filter(
        s => s.created_at && getLocalDateString(new Date(s.created_at)) === dayInfo.dateString
      )
      daySales.forEach(s => {
        const val = Number(s.price || 0)
        if (s.item_category === 'phone') pTrend[index] += val
        else if (s.item_category === 'fridge') fTrend[index] += val
        else if (s.item_category === 'washing_machine') wTrend[index] += val
        else oTrend[index] += val
      })
    })

    trendData.value = {
      phone: pTrend,
      fridge: fTrend,
      washing_machine: wTrend,
      other: oTrend
    }
  }
}

// ==========================================
// NEW SEPARATE FUNCTION: PIE CHART (7-DAY MIX)
// ==========================================
async function fetch7DayPieChartData() {
  try {
    const { startIso, endIso } = getLast7DaysCreatedRange()

    const { data: pieSales, error } = await supabase
      .from('sales')
      .select('price, item_category')
      .gte('created_at', startIso)
      .lte('created_at', endIso)
      .eq('status', 'active')

    if (error || !pieSales || pieSales.length === 0) {
      phoneShare.value = 0
      fridgeShare.value = 0
      washingShare.value = 0
      otherShare.value = 0
      categoryAmounts.value = { phone: 0, fridge: 0, washing_machine: 0, other: 0 }
      return
    }

    let phoneTotal = 0
    let fridgeTotal = 0
    let washingTotal = 0
    let otherTotal = 0

    pieSales.forEach(item => {
      const price = Number(item.price || 0)
      const cat = (item.item_category || '').toLowerCase()

      if (cat === 'phone') {
        phoneTotal += price
      } else if (cat === 'fridge') {
        fridgeTotal += price
      } else if (cat === 'washing_machine' || cat === 'washing machine') {
        washingTotal += price
      } else {
        otherTotal += price
      }
    })

    const grandTotal = phoneTotal + fridgeTotal + washingTotal + otherTotal
    categoryAmounts.value = {
      phone: phoneTotal,
      fridge: fridgeTotal,
      washing_machine: washingTotal,
      other: otherTotal
    }

    if (grandTotal > 0) {
      const shares = [
        Math.round((phoneTotal / grandTotal) * 100),
        Math.round((fridgeTotal / grandTotal) * 100),
        Math.round((washingTotal / grandTotal) * 100),
        Math.round((otherTotal / grandTotal) * 100)
      ]
      const diff = 100 - shares.reduce((a, b) => a + b, 0)
      if (diff !== 0) {
        const maxIdx = shares.indexOf(Math.max(...shares))
        shares[maxIdx] = Math.max(0, shares[maxIdx] + diff)
      }
      phoneShare.value = shares[0]
      fridgeShare.value = shares[1]
      washingShare.value = shares[2]
      otherShare.value = shares[3]
    } else {
      phoneShare.value = 0
      fridgeShare.value = 0
      washingShare.value = 0
      otherShare.value = 0
    }
  } catch (err) {
    console.error('Error fetching 7-day pie chart data:', err)
  }
}

// Unified Refresh Trigger
async function refreshAll() {
  await fetchDashboardStats()
  await fetch7DayPieChartData()
}

onMounted(refreshAll)
</script>
