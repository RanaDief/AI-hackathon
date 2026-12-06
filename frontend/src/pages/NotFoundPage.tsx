import { Compass } from 'lucide-react'
import { useNavigate } from 'react-router'

import { Button, EmptyState } from '@/components/ui'

export function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <EmptyState
      icon={Compass}
      title="Page not found"
      description="The page you are looking for does not exist."
      action={
        <Button variant="secondary" onClick={() => navigate('/')}>
          Back to dashboard
        </Button>
      }
    />
  )
}
