import { redirect } from 'next/navigation'
import { DevPanel } from '@/components/dev/dev-panel'

export default function DevPage() {
  if (process.env.NODE_ENV === 'production') {
    redirect('/')
  }

  return <DevPanel />
}
