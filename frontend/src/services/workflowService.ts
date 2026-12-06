import { apiClient } from '@/lib/apiClient'
import type { WorkflowRunResponse, WorkflowSummary } from '@/types/api'

export const workflowService = {
  listWorkflows: () => apiClient.get<WorkflowSummary[]>('/workflows'),
  runWorkflow: (workflowId: string, input: string) =>
    apiClient.post<WorkflowRunResponse>(`/workflows/${encodeURIComponent(workflowId)}/runs`, {
      input,
    }),
}
