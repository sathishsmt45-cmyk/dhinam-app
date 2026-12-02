import { Check, Flame } from 'lucide-react'
import { useState } from 'react'
import { ConfirmDialog, Sheet } from '../components/Sheet'
import { Button, Empty, FieldError, PageHeader, Segmented, SwitchField, TextArea, TextField } from '../components/ui'
import { habitStreak, taskInToday } from '../lib/calc'
import { todayISO } from '../lib/dates'
import { formatDay } from '../lib/format'
import { priorityKey } from '../lib/labels'
import { useStore } from '../lib/store'
import type { Priority, Task } from '../types'
import { cn } from '../lib/cn'

type View = 'today' | 'upcoming' | 'done'

export function Tasks() {
  const store = useStore()
  const today = todayISO()
  const [view, setView] = useState<View>('today')
  const [editor, setEditor] = useState<Task | 'new' | null>(null)
  const [pendingDelete, setPendingDelete] = useState<string | null>(null)

  const todayList = store.tasks
    .filter((task) => taskInToday(task, today))
    .sort((a, b) => compareToday(a, b, store.habitLogs, today))
  const upcoming = store.tasks
    .filter((task) => !task.recurring && !task.completed && task.dueDate && task.dueDate > today)
    .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''))
  const done = store.tasks
    .filter((task) => !task.recurring && task.completed)
    .sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''))
  const list = view === 'today' ? todayList : view === 'upcoming' ? upcoming : done
  const habits = store.tasks.filter((task) => task.recurring)

  return (
    <div>
      <PageHeader
        title={store.t('tasks')}
        subtitle={store.t('tasksLead')}
        settingsLabel={store.t('settings')}
        action={
          <Button size="sm" onClick={() => setEditor('new')}>
            {store.t('add')}
          </Button>
        }
      />
      <Segmented
        label={store.t('tasks')}
        value={view}
        onChange={setView}
        options={[
          { value: 'today', label: store.t('today') },
          { value: 'upcoming', label: store.t('upcoming') },
          { value: 'done', label: store.t('completed') },
        ]}
      />

      {view === 'today' && habits.length > 0 && (
        <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4">
          {habits.map((habit) => {
            const streak = habitStreak(
              today,
              store.habitLogs.filter((log) => log.taskId === habit.id).map((log) => log.date),
            )
            return (
              <div key={habit.id} className="shrink-0 rounded-full border border-line bg-card px-3 py-1.5 text-xs font-medium">
                <span className="inline-flex items-center gap-1">
                  <Flame className="h-3.5 w-3.5 text-warn" />
                  {habit.title} · {streak}
                </span>
              </div>
            )
          })}
        </div>
      )}

      <div className="mt-4 flex flex-col gap-2">
        {list.length === 0 && (
          <Empty
            title={view === 'today' ? store.t('emptyTasks') : view === 'upcoming' ? store.t('emptyUpcoming') : store.t('emptyDone')}
            body={view === 'today' ? store.t('taskEmptyToday') : view === 'upcoming' ? store.t('taskEmptyUpcoming') : store.t('taskEmptyDone')}
            action={view !== 'done' ? <Button onClick={() => setEditor('new')}>{store.t('addTask')}</Button> : undefined}
          />
        )}
        {list.map((task) => {
          const checked = task.recurring
            ? store.habitLogs.some((log) => log.taskId === task.id && log.date === today)
            : view === 'done' || task.completed
          const streak = task.recurring
            ? habitStreak(today, store.habitLogs.filter((log) => log.taskId === task.id).map((log) => log.date))
            : 0
          return (
            <div key={task.id} className="flex items-start gap-3 rounded-2xl border border-line bg-card p-3">
              {view !== 'done' && (
                <button
                  type="button"
                  aria-label={checked ? store.t('markUndone') : store.t('markDone')}
                  onClick={() => void store.toggleTask(task.id)}
                  className={cn(
                    'mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border',
                    checked ? 'border-teal bg-teal text-teal-fg' : 'border-line bg-paper',
                  )}
                >
                  {checked && <Check className="h-4 w-4" />}
                </button>
              )}
              <button type="button" onClick={() => setEditor(task)} className="min-w-0 flex-1 text-left">
                <p className={cn('font-medium', checked && view === 'today' && 'text-muted line-through')}>{task.title}</p>
                <p className="mt-1 text-xs text-muted">
                  {task.recurring ? store.t('habit') : store.t(priorityKey(task.priority))}
                  {task.dueDate && task.dueDate < today && !task.completed ? ` · ${store.t('overdue')}` : ''}
                  {task.dueDate ? ` · ${formatDay(task.dueDate, store.settings.lang)}` : task.recurring ? '' : ` · ${store.t('anytime')}`}
                  {streak > 0 ? ` · ${store.tf('streakDays', { n: streak })}` : ''}
                </p>
              </button>
            </div>
          )
        })}
      </div>

      <Sheet
        open={editor !== null}
        title={editor && editor !== 'new' ? store.t('editTask') : store.t('newTask')}
        onClose={() => setEditor(null)}
      >
        {editor && (
          <TaskForm
            task={editor === 'new' ? null : editor}
            onClose={() => setEditor(null)}
            onDelete={(id) => {
              setEditor(null)
              setPendingDelete(id)
            }}
          />
        )}
      </Sheet>
      <ConfirmDialog
        open={pendingDelete !== null}
        title={store.t('deleteTitle')}
        body={store.t('deleteBody')}
        confirmLabel={store.t('yesDelete')}
        cancelLabel={store.t('keep')}
        danger
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) void store.deleteTask(pendingDelete)
          setPendingDelete(null)
        }}
      />
    </div>
  )
}

function TaskForm({ task, onClose, onDelete }: { task: Task | null; onClose: () => void; onDelete: (id: string) => void }) {
  const store = useStore()
  const [title, setTitle] = useState(task?.title ?? '')
  const [notes, setNotes] = useState(task?.notes ?? '')
  const [priority, setPriority] = useState<Priority>(task?.priority ?? 'medium')
  const [dueDate, setDueDate] = useState(task?.dueDate ?? '')
  const [recurring, setRecurring] = useState(task?.recurring ?? false)
  const [error, setError] = useState('')

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        if (!title.trim()) {
          setError(store.t('needTitle'))
          return
        }
        void store.saveTask(
          {
            title,
            notes,
            priority,
            dueDate: dueDate || null,
            recurring,
          },
          task?.id,
        )
        onClose()
      }}
    >
      <TextField label={store.t('title')} value={title} onChange={setTitle} placeholder={store.t('taskPlaceholder')} />
      {error && <FieldError>{error}</FieldError>}
      <div>
        <p className="mb-1.5 text-sm font-medium">{store.t('priorityLabel')}</p>
        <Segmented
          label={store.t('priority')}
          value={priority}
          onChange={setPriority}
          options={[
            { value: 'high', label: store.t('high') },
            { value: 'medium', label: store.t('medium') },
            { value: 'low', label: store.t('low') },
          ]}
        />
      </div>
      <TextField label={store.t('dueOptional')} type="date" value={dueDate} onChange={setDueDate} />
      <SwitchField label={store.t('makeHabit')} hint={store.t('habitExplain')} checked={recurring} onCheckedChange={setRecurring} />
      <TextArea label={store.t('notes')} value={notes} onChange={setNotes} />
      <Button type="submit" className="w-full">
        {store.t('save')}
      </Button>
      {task && (
        <Button variant="danger" className="w-full" onClick={() => onDelete(task.id)}>
          {store.t('deleteTask')}
        </Button>
      )}
    </form>
  )
}

function compareToday(a: Task, b: Task, logs: { taskId: string; date: string }[], today: string) {
  const done = (task: Task) =>
    task.recurring ? logs.some((log) => log.taskId === task.id && log.date === today) : task.completed
  const ad = done(a) ? 1 : 0
  const bd = done(b) ? 1 : 0
  if (ad !== bd) return ad - bd
  const rank = { high: 0, medium: 1, low: 2 }
  if (rank[a.priority] !== rank[b.priority]) return rank[a.priority] - rank[b.priority]
  return (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999')
}
