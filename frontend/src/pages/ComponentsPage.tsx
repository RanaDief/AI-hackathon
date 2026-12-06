import { Inbox, Plus } from 'lucide-react'
import { useState } from 'react'

import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  Input,
  Modal,
  PageHeader,
  Spinner,
  Textarea,
} from '@/components/ui'

/** Living style guide: every reusable component in one place. */
export function ComponentsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <>
      <PageHeader
        title="UI Components"
        description="Reusable building blocks from src/components/ui. Import them from '@/components/ui'."
      />

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Buttons" />
          <CardBody className="flex flex-wrap items-center gap-2">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button isLoading>Loading</Button>
            <Button size="sm">
              <Plus className="size-4" /> Small
            </Button>
            <Button size="lg">Large</Button>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Badges & spinners" />
          <CardBody className="flex flex-wrap items-center gap-2">
            <Badge>Neutral</Badge>
            <Badge tone="primary">Primary</Badge>
            <Badge tone="success">Success</Badge>
            <Badge tone="warning">Warning</Badge>
            <Badge tone="danger">Danger</Badge>
            <Spinner size="sm" />
            <Spinner />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Form fields" />
          <CardBody className="space-y-4">
            <Input
              label="Workflow name"
              placeholder="e.g. Invoice processor"
              hint="Shown in the sidebar"
            />
            <Input label="Webhook URL" defaultValue="not-a-url" error="Enter a valid URL" />
            <Textarea label="Instructions" placeholder="Describe what the automation should do…" />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Feedback" />
          <CardBody className="space-y-3">
            <Alert title="Heads up">Informational message.</Alert>
            <Alert tone="success" title="Saved">
              Your workflow was saved.
            </Alert>
            <Alert tone="danger" title="Failed">
              The AI provider is unreachable.
            </Alert>
            <Button variant="secondary" onClick={() => setIsModalOpen(true)}>
              Open modal
            </Button>
          </CardBody>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader title="Empty state" />
          <EmptyState
            icon={Inbox}
            title="No automations yet"
            description="Create your first automation to see it here."
            action={<Button size="sm">Create automation</Button>}
          />
        </Card>
      </div>

      <Modal
        isOpen={isModalOpen}
        title="Example modal"
        onClose={() => setIsModalOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setIsModalOpen(false)}>Confirm</Button>
          </>
        }
      >
        <p className="text-sm text-muted">Modals close with Escape or a click on the backdrop.</p>
      </Modal>
    </>
  )
}
