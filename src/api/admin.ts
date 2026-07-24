import request from './request'

// 管理员登录
export function login(data: { username: string; password: string }) {
  return request.post('/admin/login', data)
}

// 获取管理员信息
export function getAdminInfo() {
  return request.get('/admin/info')
}

// 获取仪表盘数据
export function getDashboard() {
  return request.get('/admin/dashboard')
}

// 用户管理
export function getUserList(params: any) {
  return request.get('/admin/users', { params })
}

export function getUserDetail(id: number) {
  return request.get(`/admin/users/${id}`)
}

export function toggleUserStatus(id: number) {
  return request.put(`/admin/users/${id}/toggle-status`)
}

// 技师管理
export function getTechnicianList(params: any) {
  return request.get('/admin/technicians', { params })
}

export function createTechnician(data: any) {
  return request.post('/admin/technicians', data)
}

export function updateTechnician(id: number, data: any) {
  return request.put(`/admin/technicians/${id}`, data)
}

export function importTechniciansExcel(file: File) {
  const formData = new FormData()
  formData.append('file', file)
  return request.post('/admin/technicians/import-excel', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export function downloadTechnicianTemplate() {
  return request.get('/admin/technicians/template', { responseType: 'blob' })
}

export function batchDisableTechnicians(ids: number[]) {
  return request.put('/admin/technicians/batch-disable', { ids })
}

export function getTechnicianDetail(id: number) {
  return request.get(`/admin/technicians/${id}`)
}

export function auditTechnician(id: number, data: any) {
  return request.put(`/admin/technicians/${id}/audit`, data)
}

export function toggleTechnicianStatus(id: number) {
  return request.put(`/admin/technicians/${id}/toggle-status`)
}

// 订单管理
export function getOrderList(params: any) {
  return request.get('/admin/orders', { params })
}

export function getOrderDetail(orderNo: string) {
  return request.get(`/admin/orders/${orderNo}`)
}

export function getOrderStats() {
  return request.get('/admin/orders/stats')
}

export function getPendingOrders() {
  return request.get('/admin/orders/pending')
}

export function assignOrderTechnician(orderNo: string, technicianId: number) {
  return request.put(`/admin/orders/${orderNo}/assign`, { technicianId })
}

export function updateOrderStatus(orderNo: string, status: number, adminRemark?: string) {
  return request.put(`/admin/orders/${orderNo}/status`, { status, adminRemark })
}

export function cancelOrder(orderNo: string, reason?: string) {
  return request.put(`/admin/orders/${orderNo}/cancel`, { reason })
}

export function refundOrder(orderNo: string, data: { reason?: string; refundAmount?: number }) {
  return request.put(`/admin/orders/${orderNo}/refund`, data)
}

// 服务管理
export function getCategoryList() {
  return request.get('/admin/services/categories')
}

export function createCategory(data: any) {
  return request.post('/admin/services/categories', data)
}

export function updateCategory(id: number, data: any) {
  return request.put(`/admin/services/categories/${id}`, data)
}

export function deleteCategory(id: number) {
  return request.delete(`/admin/services/categories/${id}`)
}

export function getServiceItemList(params: any) {
  return request.get('/admin/services/items', { params })
}

export function getServiceItemDetail(id: number) {
  return request.get(`/admin/services/items/${id}`)
}

export function createServiceItem(data: any) {
  return request.post('/admin/services/items', data)
}

export function updateServiceItem(id: number, data: any) {
  return request.put(`/admin/services/items/${id}`, data)
}

export function deleteServiceItem(id: number) {
  return request.delete(`/admin/services/items/${id}`)
}

// 文件上传
export function uploadImage(file: File) {
  const formData = new FormData()
  formData.append('file', file)
  return request.post('/upload/image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// Banner管理
export function getBannerList() {
  return request.get('/admin/banners')
}

export function getBannerDetail(id: number) {
  return request.get(`/admin/banners/${id}`)
}

export function createBanner(data: any) {
  return request.post('/admin/banners', data)
}

export function updateBanner(id: number, data: any) {
  return request.put(`/admin/banners/${id}`, data)
}

export function deleteBanner(id: number) {
  return request.delete(`/admin/banners/${id}`)
}

export function toggleBannerVisibility(id: number) {
  return request.put(`/admin/banners/${id}/toggle-visibility`)
}

export function updateBannerSort(id: number, sortOrder: number) {
  return request.put(`/admin/banners/${id}/sort`, { sortOrder })
}

export function clearAllBanners() {
  return request.delete('/admin/banners/clear-all')
}

export function importBannersFromExcel(file: File) {
  const formData = new FormData()
  formData.append('file', file)
  return request.post('/admin/banners/import-excel', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}
