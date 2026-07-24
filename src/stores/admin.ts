import { defineStore } from 'pinia'
import { ref } from 'vue'
import { login as loginApi, getAdminInfo } from '../api/admin'

export const useAdminStore = defineStore('admin', () => {
  const token = ref(localStorage.getItem('admin_token') || '')
  const userInfo = ref<any>(null)

  async function login(username: string, password: string) {
    const res: any = await loginApi({ username, password })
    token.value = res.token
    userInfo.value = res.userInfo
    localStorage.setItem('admin_token', res.token)
    return res
  }

  async function fetchUserInfo() {
    const res: any = await getAdminInfo()
    userInfo.value = res
    return res
  }

  function logout() {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('admin_token')
  }

  return {
    token,
    userInfo,
    login,
    fetchUserInfo,
    logout
  }
})
