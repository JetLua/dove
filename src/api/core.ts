import axios from 'axios'

const n = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
  // withCredentials: true,
})

n.interceptors.request.use(async r => {
  let shop = ''
  let authorization = ''

  if (typeof _relax_ !== 'undefined') {
    shop = _relax_.shop
    authorization = _relax_.authorization
  }

  r.headers.set('shop', shop)
  r.headers.set('authorization', authorization)

  return r
})

n.interceptors.response.use(r => {
  return r.data
}, async ({response, message}) => {
  if (response?.data) return Promise.reject(new Error(response.data || message))
  return Promise.reject(new Error(message))
})

export default n
