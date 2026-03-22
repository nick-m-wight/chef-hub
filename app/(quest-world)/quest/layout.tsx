import { DevPanel } from '@/components/quest/DevPanel'

export default function QuestLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      {process.env.NODE_ENV === 'development' && <DevPanel />}
    </>
  )
}
