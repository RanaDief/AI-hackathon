import { Play, Workflow } from 'lucide-react'
import { useState } from 'react'
import Markdown from 'react-markdown'

import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  PageHeader,
  Spinner,
  Textarea,
} from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { workflowService } from '@/services/workflowService'
import type { WorkflowRunResponse, WorkflowSummary } from '@/types/api'

export function WorkflowsPage() {
  const { data: workflows, error, isLoading } = useAsync(workflowService.listWorkflows)
  const [selected, setSelected] = useState<WorkflowSummary>()

  const activeWorkflow = selected ?? workflows?.[0]

  return (
    <>
      <PageHeader
        title="Workflows"
        description="Multi-step automations defined in backend/app/automation/registry.py."
      />

      {isLoading && <Spinner />}
      {error && (
        <Alert tone="danger" title="Could not load workflows">
          {error.message}
        </Alert>
      )}
      {workflows?.length === 0 && (
        <EmptyState
          icon={Workflow}
          title="No workflows yet"
          description="Register one in the backend."
        />
      )}

      {workflows && activeWorkflow && (
        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <div className="space-y-3">
            {workflows.map((workflow) => (
              <button
                key={workflow.id}
                onClick={() => setSelected(workflow)}
                className={`w-full rounded-xl border p-4 text-left transition-colors ${
                  workflow.id === activeWorkflow.id
                    ? 'border-primary bg-primary/5'
                    : 'border-border bg-surface hover:bg-surface-muted'
                }`}
              >
                <p className="font-medium">{workflow.name}</p>
                <p className="mt-1 text-sm text-muted">{workflow.description}</p>
                <p className="mt-2 text-xs text-muted">{workflow.steps.length} steps</p>
              </button>
            ))}
          </div>
          <WorkflowRunner key={activeWorkflow.id} workflow={activeWorkflow} />
        </div>
      )}
    </>
  )
}

function WorkflowRunner({ workflow }: { workflow: WorkflowSummary }) {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<WorkflowRunResponse>()
  const [error, setError] = useState<string>()
  const [isRunning, setIsRunning] = useState(false)

  const runWorkflow = async () => {
    setIsRunning(true)
    setError(undefined)
    try {
      setResult(await workflowService.runWorkflow(workflow.id, input))
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setIsRunning(false)
    }
  }

  return (
    <Card>
      <CardHeader
        title={workflow.name}
        description={
          <span className="mt-1 flex flex-wrap gap-1.5">
            {workflow.steps.map((step, index) => (
              <Badge key={step.id} tone={step.type === 'prompt' ? 'primary' : 'neutral'}>
                {index + 1}. {step.id}
              </Badge>
            ))}
          </span>
        }
      />
      <CardBody className="space-y-4">
        <Textarea
          label="Input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Paste the text this workflow should process…"
          className="min-h-40"
        />
        <Button onClick={runWorkflow} isLoading={isRunning} disabled={!input.trim()}>
          {!isRunning && <Play className="size-4" />} Run workflow
        </Button>

        {error && (
          <Alert tone="danger" title="Run failed">
            {error}
          </Alert>
        )}

        {result && (
          <div className="space-y-3">
            <h4 className="text-sm font-semibold">Output</h4>
            <div className="markdown rounded-lg border border-border bg-surface-muted p-4 text-sm">
              <Markdown>{result.output}</Markdown>
            </div>
            <details className="text-sm">
              <summary className="cursor-pointer text-muted">Intermediate steps</summary>
              <ol className="mt-2 space-y-2">
                {result.steps.map((step) => (
                  <li key={step.step_id} className="rounded-lg border border-border p-3">
                    <p className="mb-1 font-medium">{step.step_id}</p>
                    <p className="whitespace-pre-wrap text-muted">{step.output}</p>
                  </li>
                ))}
              </ol>
            </details>
          </div>
        )}
      </CardBody>
    </Card>
  )
}
