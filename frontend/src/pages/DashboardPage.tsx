import { ArrowRight, Bot, Clock, MessageSquare, Workflow, Zap } from 'lucide-react'
import { Link } from 'react-router'

import { Card, CardBody, CardHeader, PageHeader, StatCard } from '@/components/ui'

const quickActions = [
  {
    title: 'Chat with the assistant',
    description: 'Ask questions, draft content or plan an automation.',
    path: '/chat',
    icon: MessageSquare,
  },
  {
    title: 'Run a workflow',
    description: 'Chain AI steps to process documents end to end.',
    path: '/workflows',
    icon: Workflow,
  },
]

export function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Overview of your AI automations. Replace these placeholders with real metrics."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Automations run" value="128" icon={Zap} hint="+12% this week" />
        <StatCard label="Active workflows" value="4" icon={Workflow} />
        <StatCard label="AI requests" value="1,024" icon={Bot} />
        <StatCard label="Hours saved" value="36h" icon={Clock} hint="Estimated" />
      </div>

      <Card className="mt-6">
        <CardHeader title="Quick actions" description="Jump straight into the main features." />
        <CardBody className="grid gap-3 md:grid-cols-2">
          {quickActions.map(({ title, description, path, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              className="group flex items-center gap-4 rounded-lg border border-border p-4 transition-colors hover:border-primary/50 hover:bg-surface-muted"
            >
              <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                <Icon className="size-5" />
              </div>
              <div className="flex-1">
                <p className="font-medium">{title}</p>
                <p className="text-sm text-muted">{description}</p>
              </div>
              <ArrowRight className="size-4 text-muted transition-transform group-hover:translate-x-1" />
            </Link>
          ))}
        </CardBody>
      </Card>
    </>
  )
}
