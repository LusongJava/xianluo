<template>
  <div class="technicians-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>技师管理</span>
          <div class="search-bar">
            <el-input
              v-model="searchParams.keyword"
              placeholder="搜索姓名/手机号"
              style="width: 200px"
              clearable
              @clear="handleSearch"
            />
            <el-select v-model="searchParams.status" placeholder="状态筛选" clearable style="width: 120px">
              <el-option label="待审核" :value="0" />
              <el-option label="正常" :value="1" />
              <el-option label="禁用" :value="3" />
            </el-select>
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button type="success" @click="openAddDialog">新增技师</el-button>
            <el-upload
              :show-file-list="false"
              :http-request="handleImportExcel"
              accept=".xlsx,.xls"
              style="display: inline-block"
            >
              <el-button type="warning">批量导入</el-button>
            </el-upload>
            <el-button @click="handleDownloadTemplate">下载模板</el-button>
            <el-button
              type="danger"
              :disabled="selectedIds.length === 0"
              @click="handleBatchDisable"
            >
              批量下架{{ selectedIds.length > 0 ? `(${selectedIds.length})` : '' }}
            </el-button>
          </div>
        </div>
      </template>
      
      <el-table :data="technicianList" stripe v-loading="loading" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="50" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="姓名" />
        <el-table-column label="头像" width="80">
          <template #default="{ row }">
            <el-avatar :size="40" :src="row.avatarUrl" class="tech-avatar">
              {{ (row.name || '?').charAt(0) }}
            </el-avatar>
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="手机号" />
        <el-table-column prop="gender" label="性别" width="80">
          <template #default="{ row }">
            {{ row.gender === 1 ? '女' : '男' }}
          </template>
        </el-table-column>
        <el-table-column prop="age" label="年龄" width="80" />
        <el-table-column prop="rating" label="评分" width="100">
          <template #default="{ row }">
            <el-rate v-model="row.rating" disabled show-score />
          </template>
        </el-table-column>
        <el-table-column prop="orderCount" label="完成订单" width="100" />
        <el-table-column prop="basePrice" label="基础价格" width="100">
          <template #default="{ row }">
            ¥{{ row.basePrice }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 0"
              type="success"
              size="small"
              @click="handleAudit(row, 1)"
            >
              通过
            </el-button>
            <el-button
              v-if="row.status === 0"
              type="danger"
              size="small"
              @click="handleAudit(row, 2)"
            >
              拒绝
            </el-button>
            <el-button
              type="primary"
              size="small"
              @click="openEditDialog(row)"
            >
              编辑
            </el-button>
            <el-button
              v-if="row.status === 3"
              type="success"
              size="small"
              @click="handleToggleStatus(row)"
            >
              启用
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

    <!-- 新增/编辑技师弹窗 -->
    <el-dialog v-model="addVisible" :title="editingId ? '编辑技师' : '新增技师'" width="560">
      <el-form ref="addFormRef" :model="addForm" :rules="addRules" label-width="90px">
        <el-form-item label="姓名" prop="name">
          <el-input v-model="addForm.name" placeholder="请输入技师姓名" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="addForm.phone" placeholder="请输入手机号" maxlength="11" />
        </el-form-item>
        <el-form-item label="性别" prop="gender">
          <el-radio-group v-model="addForm.gender">
            <el-radio :value="1">女</el-radio>
            <el-radio :value="2">男</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="年龄" prop="age">
          <el-input-number v-model="addForm.age" :min="18" :max="65" placeholder="年龄" />
        </el-form-item>
        <el-form-item v-if="editingId" label="状态" prop="status">
          <el-select v-model="addForm.status" placeholder="请选择状态" style="width: 100%">
            <el-option :value="0" label="待审核" />
            <el-option :value="1" label="正常" />
            <el-option :value="2" label="已拒绝" />
            <el-option :value="3" label="已禁用" />
          </el-select>
        </el-form-item>
        <el-form-item label="基础价格" prop="basePrice">
          <el-input-number v-model="addForm.basePrice" :min="0" :precision="2" :step="10" />
        </el-form-item>
        <el-form-item label="服务区域" prop="serviceArea">
          <el-input v-model="addForm.serviceArea" placeholder="如：北京市朝阳区" />
        </el-form-item>
        <el-form-item label="擅长项目" prop="skillTagsStr">
          <el-input v-model="addForm.skillTagsStr" placeholder="多个用逗号分隔，如：精油SPA,泰式按摩" />
        </el-form-item>
        <el-form-item label="头像" prop="avatarUrl">
          <el-upload
            class="avatar-uploader"
            :show-file-list="false"
            :http-request="handleAvatarUpload"
            accept="image/*"
          >
            <img v-if="addForm.avatarUrl" :src="addForm.avatarUrl" class="avatar-preview" />
            <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
          </el-upload>
        </el-form-item>
        <el-form-item label="简介" prop="introduction">
          <el-input v-model="addForm.introduction" type="textarea" :rows="3" placeholder="技师简介（可选）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addVisible = false">取消</el-button>
        <el-button type="primary" :loading="addLoading" @click="handleSave">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules, UploadRequestOptions } from 'element-plus'
import { getTechnicianList, auditTechnician, toggleTechnicianStatus, createTechnician, updateTechnician, uploadImage, importTechniciansExcel, batchDisableTechnicians, downloadTechnicianTemplate } from '../../api/admin'

const loading = ref(false)
const technicianList = ref<any[]>([])
const total = ref(0)
const selectedIds = ref<number[]>([])

const handleSelectionChange = (rows: any[]) => {
  selectedIds.value = rows.map((r) => r.id)
}

const searchParams = reactive({
  keyword: '',
  status: undefined as number | undefined,
  page: 1,
  pageSize: 10
})

onMounted(() => {
  handleSearch()
})

const handleSearch = async () => {
  loading.value = true
  try {
    const res: any = await getTechnicianList(searchParams)
    technicianList.value = res.list
    total.value = res.total
  } catch (error) {
    console.error('获取技师列表失败:', error)
  } finally {
    loading.value = false
  }
}

const handleAudit = async (row: any, status: number) => {
  try {
    const action = status === 1 ? '通过' : '拒绝'
    await ElMessageBox.confirm(`确定要${action}该技师的审核吗？`, '提示', { type: 'warning' })
    
    await auditTechnician(row.id, { status })
    ElMessage.success('操作成功')
    handleSearch()
  } catch (error) {
    console.error('操作失败:', error)
  }
}

const handleToggleStatus = async (row: any) => {
  try {
    const action = row.status === 1 ? '禁用' : '启用'
    await ElMessageBox.confirm(`确定要${action}该技师吗？`, '提示', { type: 'warning' })
    
    await toggleTechnicianStatus(row.id)
    ElMessage.success('操作成功')
    handleSearch()
  } catch (error) {
    console.error('操作失败:', error)
  }
}

// 新增/编辑技师
const addVisible = ref(false)
const addLoading = ref(false)
const addFormRef = ref<FormInstance>()
const editingId = ref<number | null>(null)
const addForm = reactive({
  name: '',
  phone: '',
  gender: 1,
  age: undefined as number | undefined,
  basePrice: 0,
  serviceArea: '',
  skillTagsStr: '',
  avatarUrl: '',
  introduction: '',
  status: 1
})

const addRules: FormRules = {
  name: [{ required: true, message: '请输入技师姓名', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1\d{10}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ]
}

const resetForm = () => {
  addForm.name = ''
  addForm.phone = ''
  addForm.gender = 1
  addForm.age = undefined
  addForm.basePrice = 0
  addForm.serviceArea = ''
  addForm.skillTagsStr = ''
  addForm.avatarUrl = ''
  addForm.introduction = ''
  addForm.status = 1
}

const openAddDialog = () => {
  editingId.value = null
  resetForm()
  addVisible.value = true
}

const openEditDialog = (row: any) => {
  editingId.value = row.id
  addForm.name = row.name || ''
  addForm.phone = row.phone || ''
  addForm.gender = row.gender ?? 1
  addForm.age = row.age ?? undefined
  addForm.basePrice = Number(row.basePrice) || 0
  addForm.serviceArea = row.serviceArea || ''
  addForm.skillTagsStr = Array.isArray(row.skillTags) ? row.skillTags.join(',') : (row.skillTags || '')
  addForm.avatarUrl = row.avatarUrl || ''
  addForm.introduction = row.introduction || ''
  addForm.status = row.status ?? 1
  addVisible.value = true
}

const handleAvatarUpload = async (options: UploadRequestOptions) => {
  try {
    const res: any = await uploadImage(options.file)
    addForm.avatarUrl = res.url || res
    ElMessage.success('头像上传成功')
  } catch (error) {
    ElMessage.error('头像上传失败')
  }
}

const handleSave = async () => {
  if (!addFormRef.value) return
  const valid = await addFormRef.value.validate().catch(() => false)
  if (!valid) return

  addLoading.value = true
  const payload: any = {
    name: addForm.name,
    phone: addForm.phone,
    gender: addForm.gender,
    age: addForm.age,
    basePrice: addForm.basePrice,
    serviceArea: addForm.serviceArea || undefined,
    skillTags: addForm.skillTagsStr
      ? addForm.skillTagsStr.split(/[,，]/).map((s: string) => s.trim()).filter(Boolean)
      : undefined,
    avatarUrl: addForm.avatarUrl || undefined,
    introduction: addForm.introduction || undefined
  }
  if (editingId.value) {
    payload.status = addForm.status
  }
  try {
    if (editingId.value) {
      await updateTechnician(editingId.value, payload)
      ElMessage.success('编辑技师成功')
    } else {
      await createTechnician(payload)
      ElMessage.success('新增技师成功')
    }
    addVisible.value = false
    handleSearch()
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || '操作失败')
  } finally {
    addLoading.value = false
  }
}

// 下载导入模板
const handleDownloadTemplate = async () => {
  try {
    const res: any = await downloadTechnicianTemplate()
    const blob = new Blob([res], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = '技师导入模板.xlsx'
    a.click()
    window.URL.revokeObjectURL(url)
  } catch (error) {
    ElMessage.error('模板下载失败')
  }
}

// 批量导入 Excel
const handleImportExcel = async (options: UploadRequestOptions) => {
  try {
    const res: any = await importTechniciansExcel(options.file as File)
    const { success = 0, failed = 0, errors = [] } = res || {}
    if (failed > 0) {
      ElMessage.warning(`导入完成：成功 ${success} 条，失败 ${failed} 条${errors.length ? '（' + errors[0] + '）' : ''}`)
    } else {
      ElMessage.success(`成功导入 ${success} 名技师`)
    }
    handleSearch()
  } catch (error: any) {
    ElMessage.error(error?.response?.data?.message || '导入失败')
  }
}

// 批量下架
const handleBatchDisable = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要下架选中的 ${selectedIds.value.length} 名技师吗？下架后技师将不可接单。`,
      '批量下架',
      { type: 'warning' }
    )
    await batchDisableTechnicians(selectedIds.value)
    ElMessage.success('批量下架成功')
    handleSearch()
  } catch (error: any) {
    if (error !== 'cancel' && error?.toString() !== 'cancel') {
      ElMessage.error(error?.response?.data?.message || '批量下架失败')
    }
  }
}

const getStatusType = (status: number) => {
  const types: Record<number, string> = {
    0: 'warning',
    1: 'success',
    2: 'danger',
    3: 'info'
  }
  return types[status] || 'info'
}

const getStatusText = (status: number) => {
  const texts: Record<number, string> = {
    0: '待审核',
    1: '正常',
    2: '已拒绝',
    3: '已禁用'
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

.avatar-uploader {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  overflow: hidden;
  transition: border-color 0.2s;
}

.avatar-uploader:hover {
  border-color: #409eff;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 100px;
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-preview {
  width: 100px;
  height: 100px;
  object-fit: cover;
  display: block;
}

.tech-avatar {
  cursor: pointer;
}
</style>
