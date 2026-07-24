<template>
  <div class="services-page">
    <el-tabs v-model="activeTab">
      <!-- 服务分类 -->
      <el-tab-pane label="服务分类" name="categories">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>服务分类</span>
              <el-button type="primary" @click="handleAddCategory">添加分类</el-button>
            </div>
          </template>
          
          <el-table :data="categoryList" stripe v-loading="loading">
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="name" label="分类名称" />
            <el-table-column prop="iconUrl" label="图标" width="100">
              <template #default="{ row }">
                <el-image
                  v-if="row.iconUrl"
                  :src="getFullImageUrl(row.iconUrl)"
                  style="width: 40px; height: 40px"
                  fit="cover"
                />
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column prop="sortOrder" label="排序" width="100" />
            <el-table-column prop="isVisible" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.isVisible === 1 ? 'success' : 'danger'">
                  {{ row.isVisible === 1 ? '显示' : '隐藏' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200">
              <template #default="{ row }">
                <el-button type="primary" size="small" @click="handleEditCategory(row)">编辑</el-button>
                <el-button type="danger" size="small" @click="handleDeleteCategory(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>
      
      <!-- 服务项目 -->
      <el-tab-pane label="服务项目" name="items">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>服务项目</span>
              <div class="search-bar">
                <el-select v-model="itemSearchParams.categoryId" placeholder="选择分类" clearable style="width: 150px">
                  <el-option
                    v-for="cat in categoryList"
                    :key="cat.id"
                    :label="cat.name"
                    :value="cat.id"
                  />
                </el-select>
                <el-input
                  v-model="itemSearchParams.keyword"
                  placeholder="搜索服务名称"
                  style="width: 200px"
                  clearable
                  @clear="handleSearchItems"
                />
                <el-button type="primary" @click="handleSearchItems">搜索</el-button>
                <el-button type="success" @click="handleAddItem">添加服务</el-button>
              </div>
            </div>
          </template>
          
          <el-table :data="serviceItemList" stripe v-loading="itemLoading">
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="name" label="服务名称" />
            <el-table-column prop="categoryId" label="所属分类" width="120">
              <template #default="{ row }">
                {{ getCategoryName(row.categoryId) }}
              </template>
            </el-table-column>
            <el-table-column prop="duration" label="时长(分钟)" width="100" />
            <el-table-column prop="price" label="价格" width="100">
              <template #default="{ row }">
                ¥{{ row.price }}
              </template>
            </el-table-column>
            <el-table-column prop="isVisible" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.isVisible === 1 ? 'success' : 'danger'">
                  {{ row.isVisible === 1 ? '上架' : '下架' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200">
              <template #default="{ row }">
                <el-button type="primary" size="small" @click="handleEditItem(row)">编辑</el-button>
                <el-button type="danger" size="small" @click="handleDeleteItem(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
          
          <el-pagination
            v-model:current-page="itemSearchParams.page"
            v-model:page-size="itemSearchParams.pageSize"
            :page-sizes="[10, 20, 50]"
            :total="itemTotal"
            layout="total, sizes, prev, pager, next, jumper"
            style="margin-top: 20px; justify-content: flex-end;"
            @size-change="handleSearchItems"
            @current-change="handleSearchItems"
          />
        </el-card>
      </el-tab-pane>
    </el-tabs>
    
    <!-- 分类编辑弹窗 -->
    <el-dialog
      v-model="categoryDialogVisible"
      :title="isCategoryEditMode ? '编辑分类' : '添加分类'"
      width="500"
    >
      <el-form
        ref="categoryFormRef"
        :model="categoryForm"
        :rules="categoryRules"
        label-width="100"
      >
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="categoryForm.name" placeholder="请输入分类名称" />
        </el-form-item>
        
        <el-form-item label="分类图标" prop="iconUrl">
          <div class="upload-container">
            <div class="icon-upload-area" @click="triggerFileInput">
              <el-image
                v-if="categoryForm.iconUrl"
                :src="getFullImageUrl(categoryForm.iconUrl)"
                class="icon-preview"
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
              v-model="categoryForm.iconUrl"
              placeholder="或手动输入图标URL"
              style="margin-top: 8px"
            />
          </div>
        </el-form-item>
        
        <el-form-item label="排序" prop="sortOrder">
          <el-input-number v-model="categoryForm.sortOrder" :min="0" :max="999" />
        </el-form-item>
        
        <el-form-item label="状态" prop="isVisible">
          <el-radio-group v-model="categoryForm.isVisible">
            <el-radio :value="1">显示</el-radio>
            <el-radio :value="0">隐藏</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="categoryDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="categorySubmitLoading" @click="handleSubmitCategory">
          确定
        </el-button>
      </template>
    </el-dialog>
    
    <!-- 服务项目编辑弹窗 -->
    <el-dialog
      v-model="itemDialogVisible"
      :title="isItemEditMode ? '编辑服务' : '添加服务'"
      width="600"
    >
      <el-form
        ref="itemFormRef"
        :model="itemForm"
        :rules="itemRules"
        label-width="100"
      >
        <el-form-item label="所属分类" prop="categoryId">
          <el-select v-model="itemForm.categoryId" placeholder="请选择分类" style="width: 100%">
            <el-option
              v-for="cat in categoryList"
              :key="cat.id"
              :label="cat.name"
              :value="cat.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="服务名称" prop="name">
          <el-input v-model="itemForm.name" placeholder="请输入服务名称" />
        </el-form-item>
        
        <el-form-item label="副标题" prop="subtitle">
          <el-input v-model="itemForm.subtitle" placeholder="请输入副标题" />
        </el-form-item>
        
        <el-form-item label="服务时长" prop="duration">
          <el-input-number v-model="itemForm.duration" :min="15" :max="480" :step="15" />
          <span style="margin-left: 10px;">分钟</span>
        </el-form-item>
        
        <el-form-item label="价格" prop="price">
          <el-input-number v-model="itemForm.price" :min="0" :precision="2" :step="10" />
          <span style="margin-left: 10px;">元</span>
        </el-form-item>
        
        <el-form-item label="排序" prop="sortOrder">
          <el-input-number v-model="itemForm.sortOrder" :min="0" :max="999" />
        </el-form-item>
        
        <el-form-item label="状态" prop="isVisible">
          <el-radio-group v-model="itemForm.isVisible">
            <el-radio :value="1">上架</el-radio>
            <el-radio :value="0">下架</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <el-form-item label="服务描述" prop="description">
          <el-input
            v-model="itemForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入服务描述"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="itemDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="itemSubmitLoading" @click="handleSubmitItem">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import type { FormInstance } from 'element-plus'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import {
  getCategoryList,
  createCategory,
  updateCategory,
  deleteCategory,
  getServiceItemList,
  getServiceItemDetail,
  createServiceItem,
  updateServiceItem,
  deleteServiceItem,
  uploadImage
} from '../../api/admin'

const activeTab = ref('categories')

// ========== 分类相关 ==========
const loading = ref(false)
const categoryList = ref<any[]>([])

// 分类弹窗
const categoryDialogVisible = ref(false)
const isCategoryEditMode = ref(false)
const categorySubmitLoading = ref(false)
const categoryFormRef = ref<FormInstance>()
const editingCategoryId = ref<number | null>(null)

const categoryForm = reactive({
  name: '',
  iconUrl: '',
  sortOrder: 0,
  isVisible: 1
})

const categoryRules = {
  name: [{ required: true, message: '请输入分类名称', trigger: 'blur' }]
}

// ========== 服务项目相关 ==========
const itemLoading = ref(false)
const serviceItemList = ref<any[]>([])
const itemTotal = ref(0)

const itemSearchParams = reactive({
  categoryId: undefined as number | undefined,
  keyword: '',
  page: 1,
  pageSize: 10
})

// 服务项目弹窗
const itemDialogVisible = ref(false)
const isItemEditMode = ref(false)
const itemSubmitLoading = ref(false)
const itemFormRef = ref<FormInstance>()
const editingItemId = ref<number | null>(null)

const itemForm = reactive({
  categoryId: undefined as number | undefined,
  name: '',
  subtitle: '',
  duration: 60,
  price: 0,
  sortOrder: 0,
  isVisible: 1,
  description: ''
})

const itemRules = {
  categoryId: [{ required: true, message: '请选择分类', trigger: 'change' }],
  name: [{ required: true, message: '请输入服务名称', trigger: 'blur' }],
  duration: [{ required: true, message: '请输入服务时长', trigger: 'blur' }],
  price: [{ required: true, message: '请输入价格', trigger: 'blur' }]
}

// ========== 生命周期 ==========
onMounted(() => {
  loadCategories()
  handleSearchItems()
})

// ========== 图片上传方法 ==========
const BASE_URL = 'http://localhost:3000'
const fileInputRef = ref<HTMLInputElement>()

const getFullImageUrl = (url: string) => {
  if (!url) return ''
  if (url.startsWith('http')) return url
  return BASE_URL + url
}

const triggerFileInput = () => {
  fileInputRef.value?.click()
}

const handleFileChange = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  // 验证文件类型
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
  if (!allowedTypes.includes(file.type)) {
    ElMessage.error('只支持 jpeg、png、gif、webp 格式的图片')
    return
  }

  // 验证文件大小
  if (file.size / 1024 / 1024 > 5) {
    ElMessage.error('图片大小不能超过 5MB')
    return
  }

  try {
    const res: any = await uploadImage(file)
    categoryForm.iconUrl = res.url
    ElMessage.success('上传成功')
  } catch (error) {
    ElMessage.error('上传失败')
  } finally {
    // 清空input
    input.value = ''
  }
}

// ========== 分类方法 ==========
const loadCategories = async () => {
  loading.value = true
  try {
    const res: any = await getCategoryList()
    categoryList.value = res
  } catch (error) {
    console.error('获取分类列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 打开添加分类弹窗
const handleAddCategory = () => {
  isCategoryEditMode.value = false
  editingCategoryId.value = null
  resetCategoryForm()
  categoryDialogVisible.value = true
}

// 打开编辑分类弹窗
const handleEditCategory = (row: any) => {
  isCategoryEditMode.value = true
  editingCategoryId.value = row.id
  Object.assign(categoryForm, {
    name: row.name,
    iconUrl: row.iconUrl || '',
    sortOrder: row.sortOrder,
    isVisible: row.isVisible
  })
  categoryDialogVisible.value = true
}

// 重置分类表单
const resetCategoryForm = () => {
  Object.assign(categoryForm, {
    name: '',
    iconUrl: '',
    sortOrder: 0,
    isVisible: 1
  })
}

// 提交分类表单
const handleSubmitCategory = async () => {
  try {
    await categoryFormRef.value?.validate()
    
    categorySubmitLoading.value = true
    
    if (isCategoryEditMode.value && editingCategoryId.value) {
      await updateCategory(editingCategoryId.value, categoryForm)
      ElMessage.success('更新成功')
    } else {
      await createCategory(categoryForm)
      ElMessage.success('添加成功')
    }
    
    categoryDialogVisible.value = false
    loadCategories()
  } catch (error) {
    console.error('提交失败:', error)
  } finally {
    categorySubmitLoading.value = false
  }
}

// 删除分类
const handleDeleteCategory = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要删除该分类吗？', '提示', { type: 'warning' })
    await deleteCategory(row.id)
    ElMessage.success('删除成功')
    loadCategories()
  } catch (error) {
    console.error('删除失败:', error)
  }
}

// ========== 服务项目方法 ==========
const handleSearchItems = async () => {
  itemLoading.value = true
  try {
    const res: any = await getServiceItemList(itemSearchParams)
    serviceItemList.value = res.list
    itemTotal.value = res.total
  } catch (error) {
    console.error('获取服务列表失败:', error)
  } finally {
    itemLoading.value = false
  }
}

const getCategoryName = (categoryId: number) => {
  const cat = categoryList.value.find(c => c.id === categoryId)
  return cat ? cat.name : '未知'
}

// 打开添加服务弹窗
const handleAddItem = () => {
  isItemEditMode.value = false
  editingItemId.value = null
  resetItemForm()
  itemDialogVisible.value = true
}

// 打开编辑服务弹窗
const handleEditItem = async (row: any) => {
  isItemEditMode.value = true
  editingItemId.value = row.id
  
  try {
    const res: any = await getServiceItemDetail(row.id)
    Object.assign(itemForm, {
      categoryId: res.categoryId,
      name: res.name,
      subtitle: res.subtitle || '',
      duration: res.duration,
      price: Number(res.price),
      sortOrder: res.sortOrder,
      isVisible: res.isVisible,
      description: res.description || ''
    })
    itemDialogVisible.value = true
  } catch (error) {
    console.error('获取服务详情失败:', error)
  }
}

// 重置服务表单
const resetItemForm = () => {
  Object.assign(itemForm, {
    categoryId: undefined,
    name: '',
    subtitle: '',
    duration: 60,
    price: 0,
    sortOrder: 0,
    isVisible: 1,
    description: ''
  })
}

// 提交服务表单
const handleSubmitItem = async () => {
  try {
    await itemFormRef.value?.validate()
    
    itemSubmitLoading.value = true
    
    if (isItemEditMode.value && editingItemId.value) {
      await updateServiceItem(editingItemId.value, itemForm)
      ElMessage.success('更新成功')
    } else {
      await createServiceItem(itemForm)
      ElMessage.success('添加成功')
    }
    
    itemDialogVisible.value = false
    handleSearchItems()
  } catch (error) {
    console.error('提交失败:', error)
  } finally {
    itemSubmitLoading.value = false
  }
}

// 删除服务
const handleDeleteItem = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要删除该服务吗？', '提示', { type: 'warning' })
    await deleteServiceItem(row.id)
    ElMessage.success('删除成功')
    handleSearchItems()
  } catch (error) {
    console.error('删除失败:', error)
  }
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

.upload-container {
  width: 100%;
}

.icon-upload-area {
  width: 120px;
  height: 120px;
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  overflow: hidden;
  transition: border-color 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-upload-area:hover {
  border-color: #409eff;
}

.icon-preview {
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
