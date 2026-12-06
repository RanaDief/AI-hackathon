import { Moon, Sun } from 'lucide-react'

import { Badge, Button, Card, CardBody, CardHeader, PageHeader, Spinner } from '@/components/ui'
import { env } from '@/config/env'
import { useAsync } from '@/hooks/useAsync'
import { useTheme } from '@/hooks/useTheme'
import { healthService } from '@/services/healthService'

export function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const { data: health, error, isLoading, reload } = useAsync(healthService.getHealth)

  return (
    <>
      <PageHeader title="Settings" description="Appearance and connection details." />

      <div className="grid max-w-3xl gap-6">
        <Card>
          <CardHeader title="Appearance" />
          <CardBody className="flex gap-2">
            <Button
              variant={theme === 'light' ? 'primary' : 'secondary'}
              onClick={() => setTheme('light')}
            >
              <Sun className="size-4" /> Light
            </Button>
            <Button
              variant={theme === 'dark' ? 'primary' : 'secondary'}
              onClick={() => setTheme('dark')}
            >
              <Moon className="size-4" /> Dark
            </Button>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Backend connection"
            actions={
              <Button variant="secondary" size="sm" onClick={reload}>
                Re-check
              </Button>
            }
          />
          <CardBody>
            <dl className="grid grid-cols-[160px_1fr] gap-y-2 text-sm">
              <dt className="text-muted">API base URL</dt>
              <dd className="font-mono">{env.apiBaseUrl}</dd>
              <dt className="text-muted">Status</dt>
              <dd>
                {isLoading && <Spinner size="sm" />}
                {!isLoading && health && <Badge tone="success">{health.status}</Badge>}
                {!isLoading && error && <Badge tone="danger">{error.message}</Badge>}
              </dd>
              {health && (
                <>
                  <dt className="text-muted">Environment</dt>
                  <dd>{health.environment}</dd>
                  <dt className="text-muted">Version</dt>
                  <dd>{health.version}</dd>
                </>
              )}
            </dl>
          </CardBody>
        </Card>
      </div>
    </>
  )
}
