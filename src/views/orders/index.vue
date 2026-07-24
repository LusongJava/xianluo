<template>
  <div class="orders-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>订单管理</span>
          <div class="search-bar">
            <el-input
              v-model="searchParams.keyword"
              placeholder="搜索订单号/用户/技师"
              style="width: 200px"
              clearable
              @clear="handleSearch"
            />
            <el-select v-model="searchParams.status" placeholder="状态筛选" clearable style="width: 120px">
              <el-option label="待支付" :value="0" />
              <el-option label="待接单" :value="1" />
              <el-option label="已接单" :value="2" />
              <el-option label="服务中" :value="4" />
              <el-option label="已完成" :value="6" />
              <el-option label="已取消" :value="7" />
            </el-select>
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
              style="width: 240px"
              @change="handleDateChange"
            />
            <el-button type="primary" @click="handleSearch">搜索</el-button>
          </div>
        </div>
      </template>
      
      <!-- 统计卡片 -->
      <el-row :gutter="20" style="margin-bottom: 20px;">
        <el-col :span="6">
          <el-card shadow="hover">
            <div class="stat-card">
              <div class="stat-label">今日订单</div>
              <div class="stat-value">{{ orderStats.todayCount || 0 }}</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover">
            <div class="stat-card">
              <div class="stat-label">本月订单</div>
              <div class="stat-value">{{ orderStats.monthCount || 0 }}</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card shadow="hover">
            <div class="stat-card">
              <div class="stat-label">状态分布</div>
              <div class="status-tags">
                <el-tag
                  v-for="item in orderStats.statusCounts"
                  :key="item.status"
                  :type="getStatusType(item.status)"
                  style="margin-right: 8px;"
                >
                  {{ getStatusText(item.status) }}: {{ item.count }}
                </el-tag>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
      
      <!-- 订单列表 -->
      <el-table :data="orderList" stripe v-loading="loading">
        <el-table-column prop="orderNo" label="订单号" width="150" />
        <el-table-column prop="serviceName" label="服务项目" />
        <el-table-column prop="addressName" label="联系人" width="100" />
        <el-table-column prop="addressPhone" label="联系电话" width="120" />
        <el-table-column prop="appointDate" label="预约日期" width="120" />
        <el-table-column prop="appointStart" label="预约时间" width="100" />
        <el-table-column prop="payAmount" label="实付金额" width="100">
          <template #default="{ row }">
            ¥{{ row.payAmount }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="下单时间" width="180" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleViewDetail(row)">
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <el-pagination
        v-model:current-page="searchParams.page"
        v-model:page-size="searchParams.pageSize"
        :page-sizes="[10, 20, 50]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        style="margin-top: 20px; justify-content: flex-end;"
        @size-change="handleSearch"
        @current-change="handleSearch"
      />
    </el-card>
    
    <!-- 订单详情弹窗 -->
    <el-dialog v-model="detailVisible" title="订单详情" width="600">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="订单号">{{ currentOrder.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="服务项目">{{ currentOrder.serviceName }}</el-descriptions-item>
        <el-descriptions-item label="服务时长">{{ currentOrder.serviceDuration }}分钟</el-descriptions-item>
        <el-descriptions-item label="单价">¥{{ currentOrder.unitPrice }}</el-descriptions-item>
        <el-descriptions-item label="数量">{{ currentOrder.quantity }}</el-descriptions-item>
        <el-descriptions-item label="总金额">¥{{ currentOrder.totalAmount }}</el-descriptions-item>
        <el-descriptions-item label="实付金额">¥{{ currentOrder.payAmount }}</el-descriptions-item>
        <el-descriptions-item label="支付方式">{{ currentOrder.payMethod }}</el-descriptions-item>
        <el-descriptions-item label="联系人">{{ currentOrder.addressName }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ currentOrder.addressPhone }}</el-descriptions-item>
        <el-descriptions-item label="服务地址" :span="2">{{ currentOrder.addressFull }}</el-descriptions-item>
        <el-descriptions-item label="预约日期">{{ currentOrder.appointDate }}</el-descriptions-item>
        <el-descriptions-item label="预约时间">{{ currentOrder.appointStart }} - {{ currentOrder.appointEnd }}</el-descriptions-item>
        <el-descriptions-item label="订单状态">
          <el-tag :type="getStatusType(currentOrder.status)">
            {{ getStatusText(currentOrder.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="下单时间">{{ currentOrder.createdAt }}</el-descriptions-item>
        <el-descriptions-item v-if="currentOrder.userRemark" label="用户备注" :span="2">
          {{ currentOrder.userRemark }}
        </el-descriptions-item>
        <el-descriptions-item v-if="currentOrder.adminRemark" label="管理员备注" :span="2">
          {{ currentOrder.adminRemark }}
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { getOrderList, getOrderDetail, getOrderStats } from '../../api/admin'

const loading = ref(false)
const orderList = ref<any[]>([])
const total = ref(0)
const orderStats = ref<any>({})
const dateRange = ref<string[]>([])

const detailVisible = ref(false)
const currentOrder = ref<any>({})

const searchParams = reactive({
  keyword: '',
  status: undefined as number | undefined,
  startDate: '',
  endDate: '',
  page: 1,
  pageSize: 10
})

onMounted(() => {
  handleSearch()
  loadStats()
})

const loadStats = async () => {
  try {
    orderStats.value = await getOrderStats()
  } catch (error) {
    console.error('获取订单统计失败:', error)
  }
}

const handleSearch = async () => {
  loading.value = true
  try {
    const res: any = await getOrderList(searchParams)
    orderList.value = res.list
    total.value = res.total
  } catch (error) {
    console.error('获取订单列表失败:', error)
  } finally {
    loading.value = false
  }
}

const handleDateChange = (dates: string[] | null) => {
  if (dates) {
    searchParams.startDate = dates[0]
    searchParams.endDate = dates[1]
  } else {
    searchParams.startDate = ''
    searchParams.endDate = ''
  }
  handleSearch()
}

const handleViewDetail = async (row: any) => {
  try {
    currentOrder.value = await getOrderDetail(row.orderNo)
    detailVisible.value = true
  } catch (error) {
    console.error('获取订单详情失败:', error)
  }
}

const getStatusType = (status: number) => {
  const types: Record<number, string> = {
    0: 'info',
    1: 'warning',
    2: '',
    3: '',
    4: 'success',
    5: '',
    6: 'success',
    7: 'info',
    8: 'warning',
    9: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status: number) => {
  const texts: Record<number, string> = {
    0: '待支付',
    1: '待接单',
    2: '已接单',
    3: '技师出发',
    4: '服务中',
    5: '待评价',
    6: '已完成',
    7: '已取消',
    8: '退款中',
    9: '已退款'
  }
  return texts[status] || '未知'
}
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-bar {
  display: flex;
  gap: 10px;
}

.stat-card {
  text-align: center;
}

.stat-label {
  color: #909399;
  font-size: 14px;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.status-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  justify-content: center;
}
</style>
