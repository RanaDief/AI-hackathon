import { apiClient } from '@/lib/apiClient'
import type { HealthResponse } from '@/types/api'

export const healthService = {
  getHealth: () => apiClient.get<HealthResponse>('/health'),
}
