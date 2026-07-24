<template>
  <div class="banners-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>Banner管理</span>
          <div class="header-actions">
            <el-upload
              ref="uploadRef"
              :auto-upload="false"
              :show-file-list="false"
              accept=".xlsx,.xls,.csv"
              :on-change="handleExcelChange"
            >
              <el-button type="success">导入Excel</el-button>
            </el-upload>
            <el-button type="danger" @click="handleClearAll">清空所有</el-button>
            <el-button type="primary" @click="handleAdd">添加Banner</el-button>
          </div>
        </div>
      </template>

      <el-table :data="bannerList" stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="图片" width="150">
          <template #default="{ row }">
            <el-image
              v-if="row.imageUrl"
              :src="getFullImageUrl(row.imageUrl)"
              style="width: 120px; height: 60px"
              fit="cover"
              :preview-src-list="[getFullImageUrl(row.imageUrl)]"
            />
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" min-width="120" />
        <el-table-column prop="linkType" label="链接类型" width="100">
          <template #default="{ row }">
            {{ getLinkTypeText(row.linkType) }}
          </template>
        </el-table-column>
        <el-table-column label="链接值" min-width="150" show-overflow-tooltip>
          <template #default="{ row }">
            <span v-if="row.linkType === 2">{{ getCategoryName(row.linkValue) }}</span>
            <span v-else>{{ row.linkValue || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="sortOrder" label="排序" width="80" />
        <el-table-column prop="isVisible" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.isVisible === 1 ? 'success' : 'danger'">
              {{ row.isVisible === 1 ? '显示' : '隐藏' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="有效期" width="180">
          <template #default="{ row }">
            <div v-if="row.startTime || row.endTime">
              <div v-if="row.startTime">{{ formatDate(row.startTime) }}</div>
              <div v-if="row.endTime">至 {{ formatDate(row.endTime) }}</div>
            </div>
            <span v-else>永久</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button
              :type="row.isVisible === 1 ? 'warning' : 'success'"
              size="small"
              @click="handleToggleVisibility(row)"
            >
              {{ row.isVisible === 1 ? '隐藏' : '显示' }}
            </el-button>
            <el-button type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEditMode ? '编辑Banner' : '添加Banner'"
      width="600"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100"
      >
        <el-form-item label="Banner图片" prop="imageUrl">
          <div class="upload-container">
            <div class="image-upload-area" @click="triggerFileInput">
              <el-image
                v-if="formData.imageUrl"
                :src="getFullImageUrl(formData.imageUrl)"
                class="image-preview"
                fit="cover"
              />
              <div v-else class="upload-placeholder">
                <el-icon class="upload-icon"><Plus /></el-icon>
                <div class="upload-text">点击上传图片</div>
              </div>
            </div>
            <input
              ref="fileInputRef"
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              style="display: none"
              @change="handleFileChange"
            />
            <el-input
              v-model="formData.imageUrl"
              placeholder="或手动输入图片URL"
              style="margin-top: 8px"
            />
          </div>
        </el-form-item>

        <el-form-item label="标题" prop="title">
          <el-input v-model="formData.title" placeholder="请输入Banner标题" />
        </el-form-item>

        <el-form-item label="链接类型" prop="linkType">
          <el-select v-model="formData.linkType" placeholder="请选择链接类型" style="width: 100%">
            <el-option label="无链接" :value="0" />
            <el-option label="页面跳转" :value="1" />
            <el-option label="服务详情" :value="2" />
            <el-option label="外链" :value="3" />
          </el-select>
        </el-form-item>

        <el-form-item v-if="formData.linkType !== 0" label="链接值" prop="linkValue">
          <el-select
            v-if="formData.linkType === 2"
            v-model="formData.linkValue"
            placeholder="请选择服务分类"
            style="width: 100%"
          >
            <el-option
              v-for="cat in categoryList"
              :key="cat.id"
              :label="cat.name"
              :value="String(cat.id)"
            />
          </el-select>
          <el-input v-else v-model="formData.linkValue" placeholder="请输入链接地址或ID" />
        </el-form-item>

        <el-form-item label="排序" prop="sortOrder">
          <el-input-number v-model="formData.sortOrder" :min="0" :max="999" />
        </el-form-item>

        <el-form-item label="状态" prop="isVisible">
          <el-radio-group v-model="formData.isVisible">
            <el-radio :value="1">显示</el-radio>
            <el-radio :value="0">隐藏</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="开始时间">
          <el-date-picker
            v-model="formData.startTime"
            type="datetime"
            placeholder="选择开始时间（可选）"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="结束时间">
          <el-date-picker
            v-model="formData.endTime"
            type="datetime"
            placeholder="选择结束时间（可选）"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import type { FormInstance, UploadFile } from 'element-plus'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import {
  getBannerList,
  getBannerDetail,
  createBanner,
  updateBanner,
  deleteBanner,
  toggleBannerVisibility,
  clearAllBanners,
  importBannersFromExcel,
  uploadImage,
  getCategoryList
} from '../../api/admin'

const BASE_URL = 'http://localhost:3000'

// 列表相关
const loading = ref(false)
const bannerList = ref<any[]>([])
const categoryList = ref<any[]>([])

// 弹窗相关
const dialogVisible = ref(false)
const isEditMode = ref(false)
const submitLoading = ref(false)
const formRef = ref<FormInstance>()
const editingId = ref<number | null>(null)

const formData = reactive({
  title: '',
  imageUrl: '',
  linkType: 0,
  linkValue: '',
  sortOrder: 0,
  isVisible: 1,
  startTime: null as Date | null,
  endTime: null as Date | null
})

const formRules = {
  imageUrl: [{ required: true, message: '请上传或输入Banner图片', trigger: 'blur' }]
}

// 图片上传
const fileInputRef = ref<HTMLInputElement>()

const getFullImageUrl = (url: string) => {
  if (!url) return ''
  if (url.startsWith('http')) return url
  return BASE_URL + url
}

const getLinkTypeText = (type: number) => {
  const types: Record<number, string> = {
    0: '无链接',
    1: '页面跳转',
    2: '服务详情',
    3: '外链'
  }
  return types[type] || '未知'
}

const getCategoryName = (categoryId: string) => {
  const cat = categoryList.value.find(c => String(c.id) === categoryId)
  return cat ? cat.name : categoryId || '-'
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const triggerFileInput = () => {
  fileInputRef.value?.click()
}

const handleFileChange = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
  if (!allowedTypes.includes(file.type)) {
    ElMessage.error('只支持 jpeg、png、gif、webp 格式的图片')
    return
  }

  if (file.size / 1024 / 1024 > 5) {
    ElMessage.error('图片大小不能超过 5MB')
    return
  }

  try {
    const res: any = await uploadImage(file)
    formData.imageUrl = res.url
    ElMessage.success('上传成功')
  } catch (error) {
    ElMessage.error('上传失败')
  } finally {
    input.value = ''
  }
}

// 加载列表
const loadBannerList = async () => {
  loading.value = true
  try {
    const res: any = await getBannerList()
    bannerList.value = res.list || res
  } catch (error) {
    console.error('获取Banner列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 添加
const handleAdd = () => {
  isEditMode.value = false
  editingId.value = null
  resetForm()
  dialogVisible.value = true
}

// 编辑
const handleEdit = async (row: any) => {
  isEditMode.value = true
  editingId.value = row.id
  
  try {
    const res: any = await getBannerDetail(row.id)
    Object.assign(formData, {
      title: res.title || '',
      imageUrl: res.imageUrl || '',
      linkType: res.linkType || 0,
      linkValue: res.linkValue || '',
      sortOrder: res.sortOrder || 0,
      isVisible: res.isVisible ?? 1,
      startTime: res.startTime ? new Date(res.startTime) : null,
      endTime: res.endTime ? new Date(res.endTime) : null
    })
    dialogVisible.value = true
  } catch (error) {
    console.error('获取Banner详情失败:', error)
  }
}

// 重置表单
const resetForm = () => {
  Object.assign(formData, {
    title: '',
    imageUrl: '',
    linkType: 0,
    linkValue: '',
    sortOrder: 0,
    isVisible: 1,
    startTime: null,
    endTime: null
  })
}

// 提交
const handleSubmit = async () => {
  try {
    await formRef.value?.validate()
  } catch {
    return
  }
  
  submitLoading.value = true
  try {
    const submitData = {
      ...formData,
      startTime: formData.startTime?.toISOString() || undefined,
      endTime: formData.endTime?.toISOString() || undefined
    }
    
    if (isEditMode.value && editingId.value) {
      await updateBanner(editingId.value, submitData)
      ElMessage.success('更新成功')
    } else {
      await createBanner(submitData)
      ElMessage.success('添加成功')
    }
    
    dialogVisible.value = false
    loadBannerList()
  } catch (error) {
    console.error('提交失败:', error)
  } finally {
    submitLoading.value = false
  }
}

// 删除
const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要删除该Banner吗？', '提示', { type: 'warning' })
    await deleteBanner(row.id)
    ElMessage.success('删除成功')
    loadBannerList()
  } catch (error) {
    console.error('删除失败:', error)
  }
}

// 切换显示状态
const handleToggleVisibility = async (row: any) => {
  try {
    await toggleBannerVisibility(row.id)
    ElMessage.success('状态已更新')
    loadBannerList()
  } catch (error) {
    console.error('切换状态失败:', error)
  }
}

// 清空所有
const handleClearAll = async () => {
  try {
    await ElMessageBox.confirm('确定要清空所有Banner吗？此操作不可恢复！', '警告', {
      type: 'error',
      confirmButtonText: '确定清空',
      cancelButtonText: '取消'
    })
    await clearAllBanners()
    ElMessage.success('已清空所有Banner')
    loadBannerList()
  } catch (error) {
    console.error('清空失败:', error)
  }
}

// Excel导入
const handleExcelChange = async (uploadFile: UploadFile) => {
  if (!uploadFile.raw) return
  
  try {
    await importBannersFromExcel(uploadFile.raw)
    ElMessage.success('导入成功')
    loadBannerList()
  } catch (error) {
    ElMessage.error('导入失败')
  }
}

// 加载分类列表
const loadCategoryList = async () => {
  try {
    const res: any = await getCategoryList()
    categoryList.value = res
  } catch (error) {
    console.error('获取分类列表失败:', error)
  }
}

onMounted(() => {
  loadBannerList()
  loadCategoryList()
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.upload-container {
  width: 100%;
}

.image-upload-area {
  width: 300px;
  height: 150px;
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  overflow: hidden;
  transition: border-color 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-upload-area:hover {
  border-color: #409eff;
}

.image-preview {
  width: 100%;
  height: 100%;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.upload-icon {
  font-size: 28px;
  color: #8c939d;
}

.upload-text {
  font-size: 12px;
  color: #8c939d;
  margin-top: 8px;
}
</style>
