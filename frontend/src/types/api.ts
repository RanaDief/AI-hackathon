/** Mirrors the backend Pydantic schemas in backend/app/schemas. */

export type ChatRole = 'user' | 'assistant'

export interface ChatMessage {
  role: ChatRole
  content: string
}

export interface ChatRequest {
  messages: ChatMessage[]
  system_prompt?: string
}

export interface ChatResponse {
  message: ChatMessage
  model: string
  input_tokens: number
  output_tokens: number
}

export type ChatStreamEvent =
  | { type: 'delta'; text: string }
  | { type: 'done' }
  | { type: 'error'; code: string; message: string }

export interface HealthResponse {
  status: string
  app_name: string
  version: string
  environment: string
}

export interface WorkflowStepSummary {
  id: string
  type: 'prompt' | 'transform'
}

export interface WorkflowSummary {
  id: string
  name: string
  description: string
  steps: WorkflowStepSummary[]
}

export interface WorkflowStepResult {
  step_id: string
  output: string
}

export interface WorkflowRunResponse {
  workflow_id: string
  output: string
  steps: WorkflowStepResult[]
}

export interface ApiErrorBody {
  error?: { code: string; message: string }
  detail?: unknown
}
