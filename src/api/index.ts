import { get, post } from '@/config/request'

export const healthData = (p?: any) => post('/api/health-data', p)

export const login = (p?: any) => get('/user/login', p)
