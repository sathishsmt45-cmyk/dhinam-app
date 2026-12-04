import { go } from '../lib/route'
import { useStore } from '../lib/store'
import { Button, PageHeader } from './ui'

export function SubHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  const store = useStore()
  return (
    <PageHeader
      title={title}
      subtitle={subtitle}
      action={
        <Button size="sm" variant="outline" onClick={() => go('#/more')}>
          {store.t('back')}
        </Button>
      }
    />
  )
}
