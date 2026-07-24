<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>今日订单</span>
              <el-icon><Document /></el-icon>
            </div>
          </template>
          <div class="card-value">{{ dashboardData.today?.orderCount || 0 }}</div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>今日GMV</span>
              <el-icon><Money /></el-icon>
            </div>
          </template>
          <div class="card-value">¥{{ dashboardData.today?.gmv || 0 }}</div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>新增用户</span>
              <el-icon><User /></el-icon>
            </div>
          </template>
          <div class="card-value">{{ dashboardData.today?.newUsers || 0 }}</div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card shadow="hover" class="clickable-card" @click="showPendingOrders">
          <template #header>
            <div class="card-header">
              <span>待处理订单</span>
              <el-icon><Clock /></el-icon>
            </div>
          </template>
          <div class="card-value warning">{{ dashboardData.today?.pendingOrders || 0 }}</div>
          <div class="card-tip">点击处理订单 →</div>
        </el-card>
      </el-col>
    </el-row>
    
    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="16">
        <el-card>
          <template #header>
            <span>最近订单</span>
          </template>
          <el-table :data="dashboardData.recentOrders" stripe>
            <el-table-column prop="orderNo" label="订单号" width="150" />
            <el-table-column prop="serviceName" label="服务项目" />
            <el-table-column prop="payAmount" label="金额" width="100">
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
          </el-table>
        </el-card>
      </el-col>
      
      <el-col :span="8">
        <el-card>
          <template #header>
            <span>本月概览</span>
          </template>
          <div class="month-stats">
            <div class="stat-item">
              <span class="label">订单数</span>
              <span class="value">{{ dashboardData.thisMonth?.orderCount || 0 }}</span>
            </div>
            <div class="stat-item">
              <span class="label">GMV</span>
              <span class="value">¥{{ dashboardData.thisMonth?.gmv || 0 }}</span>
            </div>
            <div class="stat-item">
              <span class="label">新增用户</span>
              <span class="value">{{ dashboardData.thisMonth?.newUsers || 0 }}</span>
            </div>
            <div class="stat-item">
              <span class="label">活跃技师</span>
              <span class="value">{{ dashboardData.thisMonth?.activeTechnicians || 0 }}</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 待处理订单列表 -->
    <el-card v-if="pendingVisible" style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
          <span>待处理订单（待接单 / 已接单 / 技师出发 / 服务中 / 待评价）</span>
          <el-button size="small" @click="pendingVisible = false">收起</el-button>
        </div>
      </template>
      <el-table :data="pendingOrders" stripe v-loading="pendingLoading">
        <el-table-column prop="orderNo" label="订单号" width="160" />
        <el-table-column prop="serviceName" label="服务项目" />
        <el-table-column prop="addressName" label="联系人" width="90" />
        <el-table-column prop="appointDate" label="预约日期" width="110" />
        <el-table-column prop="appointStart" label="预约时间" width="90" />
        <el-table-column prop="payAmount" label="金额" width="80">
          <template #default="{ row }">
            ¥{{ row.payAmount }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="openProcessDialog(row)">
              处理
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!pendingLoading && pendingOrders.length === 0" description="暂无待处理订单" />
    </el-card>

    <!-- 订单处理弹窗 -->
    <el-dialog v-model="processVisible" title="订单处理" width="520">
      <el-descriptions :column="2" border size="small" style="margin-bottom: 20px;">
        <el-descriptions-item label="订单号">{{ processingOrder.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="服务项目">{{ processingOrder.serviceName }}</el-descriptions-item>
        <el-descriptions-item label="联系人">{{ processingOrder.addressName }}</el-descriptions-item>
        <el-descriptions-item label="预约时间">{{ processingOrder.appointDate }} {{ processingOrder.appointStart }}</el-descriptions-item>
        <el-descriptions-item label="当前状态">
          <el-tag :type="getStatusType(processingOrder.status)">
            {{ getStatusText(processingOrder.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="实付金额">¥{{ processingOrder.payAmount }}</el-descriptions-item>
      </el-descriptions>

      <el-form label-width="90px">
        <el-form-item label="分配技师">
          <el-select v-model="processForm.technicianId" placeholder="请选择技师" clearable style="width: 100%">
            <el-option
              v-for="t in technicianOptions"
              :key="t.id"
              :label="t.name + '（评分 ' + t.rating + '）'"
              :value="t.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="变更状态">
          <el-select v-model="processForm.status" placeholder="请选择目标状态" style="width: 100%">
            <el-option label="待接单" :value="1" />
            <el-option label="已接单" :value="2" />
            <el-option label="技师出发" :value="3" />
            <el-option label="服务中" :value="4" />
            <el-option label="待评价" :value="5" />
            <el-option label="已完成" :value="6" />
            <el-option label="已取消" :value="7" />
          </el-select>
        </el-form-item>
        <el-form-item label="管理员备注">
          <el-input v-model="processForm.adminRemark" type="textarea" :rows="2" placeholder="可选填写备注" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="processVisible = false">取消</el-button>
        <el-button type="primary" :loading="processLoading" @click="handleProcess">确认处理</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getDashboard, getPendingOrders, assignOrderTechnician, updateOrderStatus, getTechnicianList } from '../../api/admin'

const dashboardData = ref<any>({})

// 待处理订单
const pendingVisible = ref(false)
const pendingLoading = ref(false)
const pendingOrders = ref<any[]>([])

// 订单处理弹窗
const processVisible = ref(false)
const processLoading = ref(false)
const processingOrder = ref<any>({})
const technicianOptions = ref<any[]>([])
const processForm = reactive({
  technicianId: undefined as number | undefined,
  status: undefined as number | undefined,
  adminRemark: ''
})

onMounted(async () => {
  try {
    dashboardData.value = await getDashboard()
  } catch (error) {
    console.error('获取仪表盘数据失败:', error)
  }
})

// 显示待处理订单列表
const showPendingOrders = async () => {
  pendingVisible.value = true
  pendingLoading.value = true
  try {
    const res: any = await getPendingOrders()
    pendingOrders.value = Array.isArray(res) ? res : (res.list || [])
  } catch (error) {
    console.error('获取待处理订单失败:', error)
  } finally {
    pendingLoading.value = false
  }
}

// 打开处理弹窗
const openProcessDialog = async (row: any) => {
  processingOrder.value = row
  processForm.technicianId = row.technicianId || undefined
  processForm.status = row.status
  processForm.adminRemark = ''
  processVisible.value = true
  // 加载可用技师列表
  if (technicianOptions.value.length === 0) {
    try {
      const res: any = await getTechnicianList({ page: 1, pageSize: 100 })
      const list = res.list || res || []
      technicianOptions.value = list.filter((t: any) => t.status === 1)
    } catch (error) {
      console.error('获取技师列表失败:', error)
    }
  }
}

// 确认处理
const handleProcess = async () => {
  if (processForm.status === undefined) {
    ElMessage.warning('请选择目标状态')
    return
  }
  processLoading.value = true
  try {
    const orderNo = processingOrder.value.orderNo
    // 分配技师
    if (processForm.technicianId) {
      await assignOrderTechnician(orderNo, processForm.technicianId)
    }
    // 变更状态
    await updateOrderStatus(orderNo, processForm.status, processForm.adminRemark || undefined)
    ElMessage.success('订单处理成功')
    processVisible.value = false
    // 刷新待处理列表和仪表盘
    await showPendingOrders()
    dashboardData.value = await getDashboard()
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || '处理失败')
  } finally {
    processLoading.value = false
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

.card-value {
  font-size: 32px;
  font-weight: bold;
  color: #303133;
}

.card-value.warning {
  color: #e6a23c;
}

.clickable-card {
  cursor: pointer;
  transition: transform 0.2s;
}

.clickable-card:hover {
  transform: translateY(-2px);
}

.card-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}

.month-stats {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #ebeef5;
}

.stat-item:last-child {
  border-bottom: none;
}

.stat-item .label {
  color: #909399;
}

.stat-item .value {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
}
</style>
