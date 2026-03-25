import axios from 'axios'
import { useAuthStore } from '../store/authStore'

const BASE_URL = 'http://localhost:8080/api/v1'

const API = axios.create({ baseURL: BASE_URL })

// Attach token from store on every request
API.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

//  AUTH 
export const register = (data) => API.post('/auth/register', data)
export const login    = (data) => API.post('/auth/login', data)

//  USER 
export const getUser           = ()     => API.get('/user/getUser')
export const updateUser        = (data) => API.put('/user/updateUser', data)
export const updatePassword    = (data) => API.put('/user/updatePassword', data)
export const resetPassword     = (data) => API.put('/user/resetPassword', data)
export const deleteUser        = (id)   => API.delete(`/user/deleteUser/${id}`)

//  RESTAURANTS 
export const getAllRestaurants  = ()     => API.get('/resturants/getAll')
export const getRestaurantById  = (id)  => API.get(`/resturants/get/${id}`)
export const createRestaurant   = (data)=> API.post('/resturants/create', data)
export const updateRestaurant   = (id, data) => API.put(`/resturants/update/${id}`, data)
export const deleteRestaurant   = (id)  => API.delete(`/resturants/delete/${id}`)

//  FOOD 
export const getAllFood          = ()     => API.get('/food/getAll')
export const getFoodById         = (id)  => API.get(`/food/get/${id}`)
export const getFoodByRestaurant = (id)  => API.get(`/food/getByResturant/${id}`)
export const createFood          = (data)=> API.post('/food/create', data)
export const updateFood          = (id, data) => API.put(`/food/update/${id}`, data)
export const deleteFood          = (id)  => API.delete(`/food/delete/${id}`)
export const placeOrder          = (data)=> API.post('/food/placeorder', data)
export const getAllOrders        = () => API.get('/food/orders/all')
export const getMyOrders         = () => API.get('/food/myorders')
export const updateOrderStatus   = (id, data) => API.post(`/food/orderStatus/${id}`, data)

//  CATEGORY 
export const getAllCategories    = ()     => API.get('/category/getAll')
export const createCategory      = (data)=> API.post('/category/create', data)
export const updateCategory      = (id, data) => API.put(`/category/update/${id}`, data)
export const deleteCategory      = (id)  => API.delete(`/category/delete/${id}`)