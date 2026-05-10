<template>
  <div class="min-h-screen bg-gray-50">
    <!-- 顶部导航 -->
    <header class="sticky top-0 z-20 bg-white shadow-sm border-b border-gray-100">
      <div class="container mx-auto px-6 py-4 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="bg-green-600 p-2 rounded-lg">
            <i class="fas fa-chart-line text-xl text-white"></i>
          </div>
          <div>
            <h1 class="text-xl font-bold text-gray-900">平台数据看板</h1>
            <p class="text-xs text-gray-500">实时监控全站核心指标与业务态势</p>
          </div>
        </div>
        <div class="flex items-center space-x-4">
          <div class="flex items-center bg-green-50 px-3 py-1 rounded-full border border-green-100">
            <div class="w-2 h-2 rounded-full bg-green-500 animate-pulse mr-2"></div>
            <span class="text-xs text-green-700 font-medium">系统状态: {{ metrics.systemStatus }}</span>
          </div>
          <div class="text-xs text-gray-400">
            在线率: {{ metrics.serverUptime }}
          </div>
        </div>
      </div>
    </header>

    <main class="container mx-auto px-6 py-8 space-y-8">
      <!-- 第一排：核心交易与用户指标 -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <MetricCard 
          title="总交易额 (GMV)" 
          :value="'¥' + formatNumber(metrics.totalSales)" 
          sub-title="今日交易额" 
          :sub-value="'¥' + formatNumber(metrics.todaySales)"
          icon="fa-money-bill-wave"
          color="blue"
        />
        <MetricCard 
          title="总用户数" 
          :value="formatNumber(metrics.totalUserCount)" 
          sub-title="今日新增" 
          :sub-value="'+' + formatNumber(metrics.todayNewUsers)"
          icon="fa-users"
          color="green"
        />
        <MetricCard 
          title="总订单量" 
          :value="formatNumber(metrics.totalOrderCount)" 
          sub-title="今日订单" 
          :sub-value="'+' + formatNumber(metrics.todayOrderCount)"
          icon="fa-shopping-basket"
          color="purple"
        />
        <MetricCard 
          title="总商家数" 
          :value="formatNumber(metrics.totalMerchantCount)" 
          sub-title="营业中" 
          :sub-value="formatNumber(metrics.activeMerchantCount)"
          icon="fa-store"
          color="orange"
        />
        <MetricCard 
          title="总商品数" 
          :value="formatNumber(metrics.totalProductCount)" 
          sub-title="在售中" 
          :sub-value="formatNumber(metrics.onSaleProductCount)"
          icon="fa-boxes"
          color="teal"
        />
      </div>

      <!-- 第二排：业务转化与风险监控 -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div class="flex items-center justify-between mb-2">
            <span class="text-sm font-medium text-gray-500">支付转化率</span>
            <i class="fas fa-percentage text-blue-500"></i>
          </div>
          <div class="flex items-end space-x-2">
            <span class="text-2xl font-bold text-gray-900">{{ Number(metrics.orderPayConversion).toFixed(2) }}%</span>
            <span class="text-xs text-green-500 mb-1">高于平均</span>
          </div>
          <div class="w-full bg-gray-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div class="bg-blue-500 h-full" :style="{ width: Number(metrics.orderPayConversion).toFixed(2) + '%' }"></div>
          </div>
        </div>

        <div class="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div class="flex items-center justify-between mb-2">
            <span class="text-sm font-medium text-gray-500">求购撮合情况</span>
            <i class="fas fa-handshake text-green-500"></i>
          </div>
          <div class="flex items-end space-x-2">
            <span class="text-2xl font-bold text-gray-900">{{ metrics.completedRequests }}/{{ metrics.totalRequests }}</span>
            <span class="text-xs text-gray-400 mb-1">成交/总数</span>
          </div>
          <div class="w-full bg-gray-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div class="bg-green-500 h-full" :style="{ width: (metrics.totalRequests ? (metrics.completedRequests / metrics.totalRequests * 100).toFixed(2) : 0) + '%' }"></div>
          </div>
        </div>

        <div class="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div class="flex items-center justify-between mb-2">
            <span class="text-sm font-medium text-gray-500">口碑好评率</span>
            <i class="fas fa-smile text-orange-500"></i>
          </div>
          <div class="flex items-end justify-between">
            <span class="text-2xl font-bold text-gray-900">{{ Number(metrics.positiveReviewRate).toFixed(2) }}%</span>
            <div class="text-right">
              <span class="text-[10px] block text-red-500">差评监控: {{ metrics.negativeReviewCount }}</span>
            </div>
          </div>
          <div class="w-full bg-gray-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div class="bg-orange-500 h-full" :style="{ width: Number(metrics.positiveReviewRate).toFixed(2) + '%' }"></div>
          </div>
        </div>

        <div class="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div class="flex items-center justify-between mb-2">
            <span class="text-sm font-medium text-gray-500">库存预警</span>
            <i class="fas fa-exclamation-triangle text-red-500"></i>
          </div>
          <div class="flex items-end space-x-2">
            <span class="text-2xl font-bold text-red-600">{{ metrics.lowStockProductCount }}</span>
            <span class="text-xs text-gray-400 mb-1">件商品库存不足</span>
          </div>
          <div class="mt-3 text-[10px] text-gray-400">
            建议及时提醒商家补货
          </div>
        </div>
      </div>

      <!-- 第三排：趋势分析与分布图 -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- 交易趋势图 -->
        <div class="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div class="flex items-center justify-between mb-6">
            <h3 class="text-base font-bold text-gray-800">近 7 日交易额趋势</h3>
            <div class="flex space-x-2">
              <button @click="handle7Days" :class="activeTab === '7days' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600'" class="px-3 py-1 text-xs rounded-md">7天</button>
              <button @click="handle30Days" :class="activeTab === '30days' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600'" class="px-3 py-1 text-xs rounded-md">30天</button>
            </div>
          </div>
          <div ref="salesChart" class="w-full h-72"></div>
        </div>

        <!-- 角色分布饼图 -->
        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 class="text-base font-bold text-gray-800 mb-6">用户角色分布</h3>
          <div ref="rolePieChart" class="w-full h-72"></div>
        </div>
      </div>

      <!-- 第四排：排行榜与占比 -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- 商品销量排行 -->
        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 class="text-base font-bold text-gray-800 mb-4 flex items-center">
            <i class="fas fa-trophy text-yellow-500 mr-2"></i>商品销量 TOP10
          </h3>
          <div class="space-y-4">
            <div v-for="(item, index) in metrics.topProducts" :key="index" class="flex items-center space-x-3">
              <span class="w-5 h-5 flex items-center justify-center rounded-full text-[10px] font-bold" :class="index < 3 ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-500'">{{ index + 1 }}</span>
              <span class="flex-1 text-sm text-gray-700 truncate">{{ item.name }}</span>
              <span class="text-sm font-medium text-gray-900">{{ item.value }} 笔</span>
            </div>
          </div>
        </div>

        <!-- 商家销售额排行 -->
        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 class="text-base font-bold text-gray-800 mb-4 flex items-center">
            <i class="fas fa-medal text-blue-500 mr-2"></i>商家销售额 TOP10
          </h3>
          <div class="space-y-4">
            <div v-for="(item, index) in metrics.topMerchants" :key="index" class="flex items-center space-x-3">
              <span class="w-5 h-5 flex items-center justify-center rounded-full text-[10px] font-bold" :class="index < 3 ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'">{{ index + 1 }}</span>
              <span class="flex-1 text-sm text-gray-700 truncate">{{ item.name }}</span>
              <span class="text-sm font-medium text-gray-900">¥{{ formatNumber(item.value) }}</span>
            </div>
          </div>
        </div>

        <!-- 两个分布图 -->
        <div class="space-y-6">
          <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 class="text-sm font-bold text-gray-800 mb-4">商品分类占比</h3>
            <div ref="categoryPieChart" class="w-full h-48"></div>
          </div>
          <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 class="text-sm font-bold text-gray-800 mb-4">订单状态占比</h3>
            <div ref="statusPieChart" class="w-full h-48"></div>
          </div>
        </div>
      </div>

      <!-- 第五排：系统运行与其他数据 -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div class="p-3 bg-indigo-50 rounded-lg">
            <i class="fas fa-comments text-indigo-600 text-xl"></i>
          </div>
          <div>
            <p class="text-xs text-gray-500">聊天消息总数</p>
            <p class="text-xl font-bold text-gray-900">{{ formatNumber(metrics.totalChatMessages) }}</p>
          </div>
        </div>
        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div class="p-3 bg-pink-50 rounded-lg">
            <i class="fas fa-file-alt text-pink-600 text-xl"></i>
          </div>
          <div>
            <p class="text-xs text-gray-500">文章发布总数</p>
            <p class="text-xl font-bold text-gray-900">{{ formatNumber(metrics.totalArticles) }}</p>
          </div>
        </div>
        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div class="p-3 bg-cyan-50 rounded-lg">
            <i class="fas fa-clock text-cyan-600 text-xl"></i>
          </div>
          <div>
            <p class="text-xs text-gray-500">待处理事项</p>
            <p class="text-xl font-bold text-gray-900">{{ metrics.pendingOrders }}</p>
          </div>
        </div>
        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
          <div class="p-3 bg-yellow-50 rounded-lg">
            <i class="fas fa-shield-alt text-yellow-600 text-xl"></i>
          </div>
          <div>
            <p class="text-xs text-gray-500">安全防护中</p>
            <p class="text-xl font-bold text-gray-900">Active</p>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, nextTick, onUnmounted } from "vue";
import * as echarts from "echarts";
import { getDashboardStats, getSalesTrend } from "@/api/statistics/statistics";

// --- 内部组件：指标卡片 ---
const MetricCard = {
  props: ['title', 'value', 'subTitle', 'subValue', 'icon', 'color'],
  template: `
    <div class="bg-white p-5 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div class="flex items-center justify-between mb-4">
        <div :class="'p-2 rounded-lg bg-' + color + '-50'">
          <i :class="'fas ' + icon + ' text-lg text-' + color + '-600'"></i>
        </div>
      </div>
      <div>
        <p class="text-xs font-medium text-gray-500">{{ title }}</p>
        <p class="text-xl font-black text-gray-900 mt-1">{{ value }}</p>
      </div>
      <div class="mt-4 pt-4 border-t border-gray-50 flex items-center justify-between">
        <span class="text-[10px] text-gray-400">{{ subTitle }}</span>
        <span :class="'text-xs font-bold text-' + color + '-600'">{{ subValue }}</span>
      </div>
    </div>
  `
};

// 状态定义
const metrics = ref({
  totalUserCount: 0,
  todayNewUsers: 0,
  totalMerchantCount: 0,
  activeMerchantCount: 0,
  totalProductCount: 0,
  onSaleProductCount: 0,
  totalOrderCount: 0,
  todayOrderCount: 0,
  totalSales: 0,
  todaySales: 0,
  orderPayConversion: 0,
  pendingOrders: 0,
  totalRequests: 0,
  completedRequests: 0,
  positiveReviewRate: 0,
  negativeReviewCount: 0,
  lowStockProductCount: 0,
  totalChatMessages: 0,
  totalArticles: 0,
  systemStatus: "Healthy",
  serverUptime: "99.99%",
  topProducts: [],
  topMerchants: [],
  userRoleDistribution: [],
  productCategoryDistribution: [],
  orderStatusDistribution: []
});

const activeTab = ref("7days");
const salesData = ref<any[]>([]);

// 图表实例与引用
const salesChart = ref<HTMLElement | null>(null);
const rolePieChart = ref<HTMLElement | null>(null);
const categoryPieChart = ref<HTMLElement | null>(null);
const statusPieChart = ref<HTMLElement | null>(null);

let charts: echarts.ECharts[] = [];

// 初始化图表
const initCharts = () => {
  nextTick(() => {
    // 清理旧实例
    charts.forEach(c => {
      if (!c.isDisposed()) c.dispose();
    });
    charts = [];

    // 1. 交易趋势图
    if (salesChart.value && salesData.value.length > 0) {
      const c = echarts.init(salesChart.value);
      c.setOption(getLineOption("交易额趋势", salesData.value.map(d => d.date), salesData.value.map(d => d.salesAmount), "#10b981"));
      charts.push(c);
    }

    // 2. 角色分布
    if (rolePieChart.value && metrics.value.userRoleDistribution?.length > 0) {
      const c = echarts.init(rolePieChart.value);
      c.setOption(getPieOption(metrics.value.userRoleDistribution));
      charts.push(c);
    }

    // 3. 分类占比
    if (categoryPieChart.value && metrics.value.productCategoryDistribution?.length > 0) {
      const c = echarts.init(categoryPieChart.value);
      c.setOption(getPieOption(metrics.value.productCategoryDistribution));
      charts.push(c);
    }

    // 4. 订单状态占比
    if (statusPieChart.value && metrics.value.orderStatusDistribution?.length > 0) {
      const c = echarts.init(statusPieChart.value);
      c.setOption(getPieOption(metrics.value.orderStatusDistribution));
      charts.push(c);
    }
  });
};

// ECharts 配置生成器
const getLineOption = (name: string, xAxis: string[], data: number[], color: string) => ({
  grid: { top: 20, left: 40, right: 20, bottom: 40 },
  tooltip: { trigger: 'axis' },
  xAxis: { type: 'category', data: xAxis, axisLine: { lineStyle: { color: '#f3f4f6' } }, axisLabel: { color: '#9ca3af', fontSize: 10 } },
  yAxis: { type: 'value', splitLine: { lineStyle: { color: '#f3f4f6' } }, axisLabel: { color: '#9ca3af', fontSize: 10 } },
  series: [{
    name, type: 'line', smooth: true, data,
    lineStyle: { width: 3, color },
    itemStyle: { color },
    areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: color + '33' }, { offset: 1, color: color + '00' }]) }
  }]
});

const getPieOption = (data: any[]) => ({
  tooltip: { trigger: 'item' },
  legend: { bottom: '0%', left: 'center', icon: 'circle', textStyle: { fontSize: 10, color: '#9ca3af' } },
  series: [{
    type: 'pie',
    radius: ['40%', '70%'],
    avoidLabelOverlap: false,
    itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
    label: { show: false },
    emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' } },
    data
  }]
});

// 数据加载
const loadAllData = async () => {
  const statsRes = await getDashboardStats();
  if (statsRes?.code === 200) metrics.value = statsRes.data;

  const trendRes = await getSalesTrend(activeTab.value === '7days' ? 7 : 30);
  if (trendRes?.code === 200) salesData.value = trendRes.data;
  
  initCharts();
};

const handle7Days = () => { activeTab.value = '7days'; loadAllData(); };
const handle30Days = () => { activeTab.value = '30days'; loadAllData(); };

const formatNumber = (val: number) => {
  if (!val) return '0';
  return val.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 });
};

const handleResize = () => charts.forEach(c => c.resize());

onMounted(() => {
  loadAllData();
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  charts.forEach(c => c.dispose());
});
</script>

<style scoped>
.scrollbar-hide::-webkit-scrollbar { display: none; }
</style>
