<!-- 代码已包含 CSS：使用 TailwindCSS , 安装 TailwindCSS 后方可看到布局样式效果 -->

<template>
  <div class="min-h-screen bg-white">
    <!-- 顶部导航 -->
    <header class="sticky top-0 z-10 bg-white shadow-sm">
      <div class="container mx-auto px-6 py-4 flex items-center justify-between">
        <div class="flex items-center space-x-2">
          <i class="fas fa-chart-line text-2xl text-green-600"></i>
          <h1 class="text-xl font-bold text-gray-800">数据看板</h1>
        </div>
        <div class="flex items-center space-x-4">
          <!-- <div class="relative">
            <i
              class="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            ></i>
            <input
              type="text"
              placeholder="搜索..."
              class="pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div> -->
        </div>
      </div>
    </header>

    <main class="container mx-auto px-6 py-8">
      <!-- 关键指标卡片 -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-500">总销售额</p>
              <p class="text-2xl font-bold text-gray-800 mt-2">¥{{ metrics.totalSales }}</p>
            </div>
            <div class="p-3 rounded-lg bg-green-50">
              <i class="fas fa-shopping-cart text-xl text-green-600"></i>
            </div>
          </div>
          <div class="mt-4 flex items-center text-sm text-gray-500">
            <i class="fas fa-arrow-up text-green-500 mr-1"></i>
            <span>较上月增长</span>
          </div>
        </div>

        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-500">今日新增用户</p>
              <p class="text-2xl font-bold text-gray-800 mt-2">{{ metrics.todayNewUsers }}</p>
            </div>
            <div class="p-3 rounded-lg bg-green-50">
              <i class="fas fa-user-plus text-xl text-green-600"></i>
            </div>
          </div>
          <div class="mt-4 flex items-center text-sm text-gray-500">
            <i class="fas fa-arrow-down text-red-500 mr-1"></i>
            <span>较昨日减少</span>
          </div>
        </div>

        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-500">待处理订单</p>
              <p class="text-2xl font-bold text-gray-800 mt-2">{{ metrics.pendingOrders }}</p>
            </div>
            <div class="p-3 rounded-lg bg-green-50">
              <i class="fas fa-clipboard-list text-xl text-green-600"></i>
            </div>
          </div>
          <div class="mt-4 flex items-center text-sm text-gray-500">
            <i class="fas fa-arrow-up text-green-500 mr-1"></i>
            <span>较上周增长</span>
          </div>
        </div>

        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-500">活跃商家</p>
              <p class="text-2xl font-bold text-gray-800 mt-2">{{ metrics.activeMerchants }}</p>
            </div>
            <div class="p-3 rounded-lg bg-green-50">
              <i class="fas fa-store text-xl text-green-600"></i>
            </div>
          </div>
          <div class="mt-4 flex items-center text-sm text-gray-500">
            <i class="fas fa-minus text-gray-500 mr-1"></i>
            <span>与昨日持平</span>
          </div>
        </div>
      </div>

      <!-- 时间筛选 -->
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-lg font-semibold text-gray-800">数据趋势分析</h2>
        <div class="flex space-x-2">
          <button
            @click="handle7Days"
            :class="{
              'bg-green-600 text-white': activeTab === '7days',
              'bg-white text-gray-700': activeTab !== '7days',
            }"
            class="!rounded-button whitespace-nowrap px-4 py-2 border border-gray-200 shadow-sm text-sm font-medium"
          >
            最近7天
          </button>
          <button
            @click="handle30Days"
            :class="{
              'bg-green-600 text-white': activeTab === '30days',
              'bg-white text-gray-700': activeTab !== '30days',
            }"
            class="!rounded-button whitespace-nowrap px-4 py-2 border border-gray-200 shadow-sm text-sm font-medium"
          >
            最近30天
          </button>
        </div>
      </div>

      <!-- 图表区域 -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-base font-medium text-gray-800">平台销售额增长曲线</h3>
            <div class="flex items-center space-x-2">
              <div class="flex items-center">
                <div class="w-3 h-3 rounded-full bg-green-500 mr-1"></div>
                <span class="text-xs text-gray-500">销售额</span>
              </div>
            </div>
          </div>
          <div ref="salesChart" class="w-full h-64"></div>
        </div>

        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-base font-medium text-gray-800">用户增长曲线</h3>
            <div class="flex items-center space-x-4">
              <div class="flex items-center">
                <div class="w-3 h-3 rounded-full bg-green-500 mr-1"></div>
                <span class="text-xs text-gray-500">新增用户</span>
              </div>
              <div class="flex items-center">
                <div class="w-3 h-3 rounded-full bg-green-300 mr-1"></div>
                <span class="text-xs text-gray-500">总用户</span>
              </div>
            </div>
          </div>
          <div ref="userChart" class="w-full h-64"></div>
        </div>
      </div>

      <!-- 底部数据表格 -->
      <div class="mt-8 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-200">
          <h2 class="text-lg font-semibold text-gray-800">详细数据</h2>
        </div>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th
                  scope="col"
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  日期
                </th>
                <th
                  scope="col"
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  销售额
                </th>
                <th
                  scope="col"
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  订单数
                </th>
                <th
                  scope="col"
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  新增用户
                </th>
                <th
                  scope="col"
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  总用户
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="(item, index) in combinedData" :key="index">
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ item.date }}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {{ item.salesAmount || "-" }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {{ item.orderCount || "-" }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {{ item.newUserCount || "-" }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {{ item.totalUserCount || "-" }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </main>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, nextTick, onUnmounted } from "vue";
import * as echarts from "echarts";
import { getDashboardStats, getSalesTrend, getUserGrowthTrend } from "@/api/statistics/statistics";

// 保存图表实例的引用
let salesChartInstance: echarts.ECharts | null = null;
let userChartInstance: echarts.ECharts | null = null;
let resizeHandler: (() => void) | null = null;

// 关键指标数据
const metrics = ref({
  totalSales: 0,
  todayNewUsers: 0,
  pendingOrders: 0,
  activeMerchants: 0,
});

// 时间筛选
const activeTab = ref("30days");

// 销售数据
const salesData = ref([]);

// 用户数据
const userData = ref([]);

// 合并数据用于表格展示
const combinedData = computed(() => {
  const combined = [];
  const allDates = new Set([
    ...salesData.value.map((item) => item.date),
    ...userData.value.map((item) => item.date),
  ]);

  allDates.forEach((date) => {
    const salesItem = salesData.value.find((item) => item.date === date);
    const userItem = userData.value.find((item) => item.date === date);

    combined.push({
      date,
      salesAmount: salesItem?.salesAmount,
      orderCount: salesItem?.orderCount,
      newUserCount: userItem?.newUserCount,
      totalUserCount: userItem?.totalUserCount,
    });
  });

  return combined.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
});

// 图表引用
const salesChart = ref<HTMLElement | null>(null);
const userChart = ref<HTMLElement | null>(null);

// 初始化图表
const initCharts = () => {
  nextTick(() => {
    // 销毁旧的销售图表实例
    if (salesChartInstance) {
      salesChartInstance.dispose();
      salesChartInstance = null;
    }
    // 销毁旧的用户图表实例
    if (userChartInstance) {
      userChartInstance.dispose();
      userChartInstance = null;
    }

    // 移除之前的 resize 监听器
    if (resizeHandler) {
      window.removeEventListener("resize", resizeHandler);
      resizeHandler = null;
    }

    if (salesChart.value && userChart.value) {
      // 创建新的销售图表实例
      salesChartInstance = echarts.init(salesChart.value);
      salesChartInstance.setOption({
        animation: false,
        tooltip: {
          trigger: "axis",
          formatter: "{b}<br/>{a0}: {c0}",
        },
        grid: {
          left: "3%",
          right: "4%",
          bottom: "3%",
          containLabel: true,
        },
        xAxis: {
          type: "category",
          boundaryGap: false,
          data: salesData.value.map((item) => item.date),
          axisLine: {
            lineStyle: {
              color: "#e5e7eb",
            },
          },
          axisLabel: {
            color: "#9ca3af",
          },
        },
        yAxis: {
          type: "value",
          axisLine: {
            show: false,
          },
          axisLabel: {
            color: "#9ca3af",
            formatter: "¥{value}",
          },
          splitLine: {
            lineStyle: {
              color: "#f3f4f6",
            },
          },
        },
        series: [
          {
            name: "销售额",
            type: "line",
            data: salesData.value.map((item) => item.salesAmount),
            symbol: "circle",
            symbolSize: 6,
            itemStyle: {
              color: "#10b981",
            },
            lineStyle: {
              width: 3,
              color: "#10b981",
            },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                {
                  offset: 0,
                  color: "rgba(16, 185, 129, 0.2)",
                },
                {
                  offset: 1,
                  color: "rgba(16, 185, 129, 0)",
                },
              ]),
            },
          },
        ],
      });

      // 创建新的用户图表实例
      userChartInstance = echarts.init(userChart.value);
      userChartInstance.setOption({
        animation: false,
        tooltip: {
          trigger: "axis",
          formatter: (params: any) => {
            const date = params[0].axisValue;
            const newUser = params[0].data;
            const totalUser = params[1].data;
            return `${date}<br/>新增用户: ${newUser}<br/>总用户: ${totalUser}`;
          },
        },
        grid: {
          left: "3%",
          right: "4%",
          bottom: "3%",
          containLabel: true,
        },
        xAxis: {
          type: "category",
          boundaryGap: false,
          data: userData.value.map((item) => item.date),
          axisLine: {
            lineStyle: {
              color: "#e5e7eb",
            },
          },
          axisLabel: {
            color: "#9ca3af",
          },
        },
        yAxis: {
          type: "value",
          axisLine: {
            show: false,
          },
          axisLabel: {
            color: "#9ca3af",
          },
          splitLine: {
            lineStyle: {
              color: "#f3f4f6",
            },
          },
        },
        series: [
          {
            name: "新增用户",
            type: "line",
            data: userData.value.map((item) => item.newUserCount),
            symbol: "circle",
            symbolSize: 6,
            itemStyle: {
              color: "#10b981",
            },
            lineStyle: {
              width: 3,
              color: "#10b981",
            },
          },
          {
            name: "总用户",
            type: "line",
            data: userData.value.map((item) => item.totalUserCount),
            symbol: "circle",
            symbolSize: 6,
            itemStyle: {
              color: "#6ee7b7",
            },
            lineStyle: {
              width: 3,
              color: "#6ee7b7",
            },
          },
        ],
      });

      // 窗口大小变化时重新调整图表大小
      resizeHandler = () => {
        salesChartInstance?.resize();
        userChartInstance?.resize();
      };
      window.addEventListener("resize", resizeHandler);
    }
  });
};

// 获取数据指标
const loadMetrics = async () => {
  const res = await getDashboardStats();
  if (res?.code === 200) {
    metrics.value = res.data;
  }
};

// 获取销售趋势数据
const loadSalesData = async (day = 30) => {
  const res = await getSalesTrend(day);
  if (res?.code === 200) {
    salesData.value = res.data;
  }
};

// 获取用户趋势数据
const loadUserData = async (day = 30) => {
  const res = await getUserGrowthTrend(day);
  if (res?.code === 200) {
    userData.value = res.data;
  }
};

// 处理7天切换
const handle7Days = async () => {
  activeTab.value = "7days";
  await loadSalesData(7);
  await loadUserData(7);
  initCharts();
};

// 处理30天切换
const handle30Days = async () => {
  activeTab.value = "30days";
  await loadSalesData(30);
  await loadUserData(30);
  initCharts();
};

// 组件挂载
onMounted(async () => {
  await loadMetrics();
  await Promise.all([loadSalesData(), loadUserData()]);
  initCharts();
});

// 组件卸载时清理资源
onUnmounted(() => {
  if (salesChartInstance) {
    salesChartInstance.dispose();
    salesChartInstance = null;
  }
  if (userChartInstance) {
    userChartInstance.dispose();
    userChartInstance = null;
  }
  if (resizeHandler) {
    window.removeEventListener("resize", resizeHandler);
    resizeHandler = null;
  }
});
</script>

<style scoped>
/* 自定义滚动条样式 */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* 表格行悬停效果 */
tbody tr:hover {
  background-color: #f9fafb;
}

/* 图表容器样式 */
.chart-container {
  transition: all 0.3s ease;
}
</style>
