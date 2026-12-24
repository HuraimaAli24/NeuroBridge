import axios from 'axios'
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  withCredentials: true,
  headers: { 'X-NeuroBridge': '1' },
  timeout: 15000
})
export const request = async (method, path, data) => (await api.request({method,url:path,data})).data?.data
export function errorMessage(error) {
  const data=error?.response?.data
  const details=data?.errors?.map(e=>e.field+': '+e.message).join('; ')
  return data?.message ? data.message+(details?' — '+details:'') : error?.message || 'Something went wrong. Try again.'
}
export default api
