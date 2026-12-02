import { useMemo, useState } from 'react'
import { CalorieBars } from '../components/Charts'
import { Ring } from '../components/Ring'
import { ConfirmDialog, Sheet } from '../components/Sheet'
import { Button, Card, DatePager, Empty, FieldError, PageHeader, SectionLabel, Segmented, TextField } from '../components/ui'
import { calorieWeek, sumMeals } from '../lib/calc'
import { addDays, todayISO } from '../lib/dates'
import { relativeDay, shortWeekday, waterText } from '../lib/format'
import { parseNonNegative, parsePositive, round1 } from '../lib/numbers'
import { useStore, waterOn } from '../lib/store'
import type { Food, Meal, MealSlot } from '../types'

const SLOTS: MealSlot[] = ['breakfast', 'lunch', 'snacks', 'dinner']

export function FoodPage() {
  const store = useStore()
  const [date, setDate] = useState(todayISO())
  const [editor, setEditor] = useState<null | { meal?: Meal; slot: MealSlot }>(null)
  const [foodEditor, setFoodEditor] = useState<Food | 'new' | null>(null)
  const [pending, setPending] = useState<null | { kind: 'meal' | 'food'; id: string }>(null)
  const meals = store.meals.filter((meal) => meal.date === date)
  const totals = sumMeals(meals)
  const goal = store.settings.calorieGoal
  const left = Math.round(goal - totals.calories)
  const water = waterOn(store.water, date)
  const week = calorieWeek(todayISO(), store.meals).map((row) => ({
    ...row,
    label: shortWeekday(row.date, store.settings.lang),
  }))
  const hasChart = week.some((row) => row.calories > 0)
  const lang = store.settings.lang

  return (
    <div>
      <PageHeader title={store.t('food')} subtitle={store.t('foodLead')} settingsLabel={store.t('settings')} />
      <DatePager
        label={relativeDay(date, todayISO(), lang, { today: store.t('today'), yesterday: store.t('yesterday') })}
        prevLabel={store.t('prev')}
        nextLabel={store.t('next')}
        onPrev={() => setDate(addDays(date, -1))}
        onNext={() => setDate(addDays(date, 1))}
      />

      <Card className="mt-4">
        <div className="flex items-center gap-4">
          <Ring
            value={totals.calories}
            max={goal}
            label={store.t('calories')}
            size={108}
          >
            <span className="font-display text-2xl nums leading-none">{Math.round(totals.calories)}</span>
            <span className="text-[11px] text-muted">{store.t('kcal')}</span>
          </Ring>
          <div>
            <p className="text-sm text-muted">{store.tf('ofGoal', { value: Math.round(totals.calories), goal })}</p>
            <p className="mt-1 font-medium">{left >= 0 ? store.tf('remainingKcal', { n: left }) : store.tf('overGoal', { n: Math.abs(left) })}</p>
            <p className="mt-2 text-sm text-muted">
              {store.t('proteinShort')} {roundish(totals.protein)} · {store.t('carbsShort')} {roundish(totals.carbs)} · {store.t('fatShort')} {roundish(totals.fat)}
            </p>
          </div>
        </div>
      </Card>

      <Card className="mt-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium">{store.t('water')}</p>
            <p className="text-sm text-muted">{waterText(water)} / {waterText(store.settings.waterGoalMl)}</p>
          </div>
          <Button size="sm" variant="teal" onClick={() => void store.addWaterMl(date, 250)}>
            {store.t('add250')}
          </Button>
        </div>
        <p className="mt-2 text-xs text-muted">{store.t('waterShared')}</p>
      </Card>

      <div className="mt-4 flex flex-col gap-4">
        {SLOTS.map((slot) => {
          const rows = meals.filter((meal) => meal.slot === slot)
          return (
            <section key={slot}>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-semibold">{store.t(slot)}</h2>
                <Button size="sm" variant="outline" onClick={() => setEditor({ slot })}>
                  {store.t('add')}
                </Button>
              </div>
              {rows.length === 0 ? (
                <p className="text-sm text-muted">{store.t('emptyMeals')}</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {rows.map((meal) => (
                    <button key={meal.id} type="button" onClick={() => setEditor({ meal, slot: meal.slot })} className="flex items-center justify-between rounded-2xl border border-line bg-card px-3 py-3 text-left">
                      <div>
                        <p className="font-medium">{meal.name}</p>
                        <p className="text-xs text-muted">
                          {meal.servings} {meal.servings === 1 ? store.t('servingOne') : store.t('servings')} · {store.t('proteinShort')} {roundish(meal.protein)} · {store.t('carbsShort')} {roundish(meal.carbs)} · {store.t('fatShort')} {roundish(meal.fat)}
                        </p>
                      </div>
                      <p className="nums font-medium">{Math.round(meal.calories)}</p>
                    </button>
                  ))}
                </div>
              )}
            </section>
          )
        })}
      </div>

      <div className="mt-5">
        <SectionLabel>{store.t('thisWeek')}</SectionLabel>
        <Card>
          {hasChart ? (
            <CalorieBars data={week} goal={goal} dark={store.resolvedDark} goalLabel={store.t('goalLine')} />
          ) : (
            <p className="text-sm text-muted">{store.t('noChartFood')}</p>
          )}
          <p className="mt-2 text-xs text-muted">{store.t('commonIndian')}</p>
        </Card>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between">
          <SectionLabel>{store.t('yourFoods')}</SectionLabel>
          <Button size="sm" variant="outline" onClick={() => setFoodEditor('new')}>{store.t('add')}</Button>
        </div>
        {store.customFoods.length === 0 && <Empty title={store.t('noCustom')} />}
        <div className="flex flex-col gap-2">
          {store.customFoods.map((food) => (
            <button key={food.id} type="button" onClick={() => setFoodEditor(food)} className="flex items-center justify-between rounded-2xl border border-line bg-card px-3 py-3 text-left">
              <span>{food.name}</span>
              <span className="text-sm text-muted nums">{Math.round(food.calories)} {store.t('kcal')}</span>
            </button>
          ))}
        </div>
      </div>

      <Sheet open={editor !== null} title={editor?.meal ? store.t('edit') : store.t('addMeal')} onClose={() => setEditor(null)}>
        {editor && (
          <MealForm
            date={date}
            slot={editor.slot}
            meal={editor.meal ?? null}
            onClose={() => setEditor(null)}
            onDelete={(id) => {
              setEditor(null)
              setPending({ kind: 'meal', id })
            }}
          />
        )}
      </Sheet>
      <Sheet open={foodEditor !== null} title={foodEditor && foodEditor !== 'new' ? store.t('editFood') : store.t('newFood')} onClose={() => setFoodEditor(null)}>
        {foodEditor && (
          <FoodForm
            food={foodEditor === 'new' ? null : foodEditor}
            onClose={() => setFoodEditor(null)}
            onDelete={(id) => {
              setFoodEditor(null)
              setPending({ kind: 'food', id })
            }}
          />
        )}
      </Sheet>
      <ConfirmDialog
        open={pending !== null}
        title={store.t('deleteTitle')}
        body={store.t('deleteBody')}
        confirmLabel={store.t('yesDelete')}
        cancelLabel={store.t('keep')}
        danger
        onClose={() => setPending(null)}
        onConfirm={() => {
          if (!pending) return
          if (pending.kind === 'meal') void store.deleteMeal(pending.id)
          else void store.deleteFood(pending.id)
          setPending(null)
        }}
      />
    </div>
  )
}

function MealForm({
  date,
  slot,
  meal,
  onClose,
  onDelete,
}: {
  date: string
  slot: MealSlot
  meal: Meal | null
  onClose: () => void
  onDelete: (id: string) => void
}) {
  const store = useStore()
  const [when, setWhen] = useState(meal?.date ?? date)
  const [which, setWhich] = useState<MealSlot>(meal?.slot ?? slot)
  const [query, setQuery] = useState('')
  const [name, setName] = useState(meal?.name ?? '')
  const [servings, setServings] = useState(meal ? String(meal.servings) : '1')
  const [calories, setCalories] = useState(meal ? String(meal.calories) : '')
  const [protein, setProtein] = useState(meal ? String(meal.protein) : '')
  const [carbs, setCarbs] = useState(meal ? String(meal.carbs) : '')
  const [fat, setFat] = useState(meal ? String(meal.fat) : '')
  const [remember, setRemember] = useState(false)
  const [base, setBase] = useState<Food | null>(null)
  const [error, setError] = useState('')
  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return store.foods.slice(0, 8)
    return store.foods.filter((food) => `${food.name} ${food.nameTa}`.toLowerCase().includes(q)).slice(0, 8)
  }, [query, store.foods])

  function applyFood(food: Food, countRaw: string) {
    const count = parsePositive(countRaw) ?? 1
    setBase(food)
    setName(store.settings.lang === 'ta' ? food.nameTa : food.name)
    setCalories(String(Math.round(food.calories * count)))
    setProtein(String(round1(food.protein * count)))
    setCarbs(String(round1(food.carbs * count)))
    setFat(String(round1(food.fat * count)))
  }

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        const caloriesN = parseNonNegative(calories)
        if (!name.trim() || caloriesN === null) {
          setError(store.t('needTitle'))
          return
        }
        const count = parsePositive(servings) ?? 1
        void (async () => {
          if (remember) {
            await store.saveFood({
              id: '',
              name: name.trim(),
              nameTa: name.trim(),
              serving: '1',
              servingTa: '1',
              calories: round1(caloriesN / count),
              protein: round1((parseNonNegative(protein) ?? 0) / count),
              carbs: round1((parseNonNegative(carbs) ?? 0) / count),
              fat: round1((parseNonNegative(fat) ?? 0) / count),
            })
          }
          await store.saveMeal(
            {
              date: when,
              slot: which,
              name,
              servings: count,
              calories: caloriesN,
              protein: parseNonNegative(protein) ?? 0,
              carbs: parseNonNegative(carbs) ?? 0,
              fat: parseNonNegative(fat) ?? 0,
            },
            meal?.id,
          )
          onClose()
        })()
      }}
    >
      <Segmented
        label={store.t('slot')}
        value={which}
        onChange={setWhich}
        options={SLOTS.map((item) => ({ value: item, label: store.t(item) }))}
      />
      <TextField label={store.t('searchFoods')} value={query} onChange={setQuery} placeholder="idli, rice, egg" />
      <div className="flex max-h-40 flex-col gap-1 overflow-y-auto">
        {results.map((food) => (
          <button
            key={food.id}
            type="button"
            className="rounded-xl border border-line px-3 py-2 text-left text-sm"
            onClick={() => applyFood(food, servings)}
          >
            <span className="font-medium">{store.settings.lang === 'ta' ? food.nameTa : food.name}</span>
            <span className="text-muted"> · {store.settings.lang === 'ta' ? food.servingTa : food.serving} · {Math.round(food.calories)} {store.t('kcal')}</span>
          </button>
        ))}
      </div>
      <TextField label={store.t('foodName')} value={name} onChange={setName} />
      <TextField
        label={store.t('servings')}
        value={servings}
        onChange={(value) => {
          setServings(value)
          if (base) applyFood(base, value)
        }}
        inputMode="decimal"
      />
      {error && <FieldError>{error}</FieldError>}
      <TextField label={store.t('calories')} value={calories} onChange={setCalories} inputMode="decimal" />
      <div className="grid grid-cols-3 gap-2">
        <TextField label={store.t('protein')} value={protein} onChange={setProtein} inputMode="decimal" />
        <TextField label={store.t('carbs')} value={carbs} onChange={setCarbs} inputMode="decimal" />
        <TextField label={store.t('fat')} value={fat} onChange={setFat} inputMode="decimal" />
      </div>
      <p className="text-xs text-muted">{store.t('macrosOptional')}</p>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
        {store.t('rememberFood')}
      </label>
      <TextField label={store.t('date')} type="date" value={when} onChange={setWhen} />
      <Button type="submit" className="w-full">{store.t('save')}</Button>
      {meal && (
        <Button variant="danger" className="w-full" onClick={() => onDelete(meal.id)}>
          {store.t('deleteMeal')}
        </Button>
      )}
    </form>
  )
}

function FoodForm({ food, onClose, onDelete }: { food: Food | null; onClose: () => void; onDelete: (id: string) => void }) {
  const store = useStore()
  const [name, setName] = useState(food?.name ?? '')
  const [serving, setServing] = useState(food?.serving ?? '1 serving')
  const [calories, setCalories] = useState(food ? String(food.calories) : '')
  const [protein, setProtein] = useState(food ? String(food.protein) : '')
  const [carbs, setCarbs] = useState(food ? String(food.carbs) : '')
  const [fat, setFat] = useState(food ? String(food.fat) : '')
  const [error, setError] = useState('')
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        const caloriesN = parseNonNegative(calories)
        if (!name.trim() || caloriesN === null) {
          setError(store.t('needTitle'))
          return
        }
        void store.saveFood(
          {
            id: food?.id ?? '',
            name,
            nameTa: name,
            serving,
            servingTa: serving,
            calories: caloriesN,
            protein: parseNonNegative(protein) ?? 0,
            carbs: parseNonNegative(carbs) ?? 0,
            fat: parseNonNegative(fat) ?? 0,
          },
          food?.id,
        )
        onClose()
      }}
    >
      <TextField label={store.t('foodName')} value={name} onChange={setName} />
      <TextField label={store.t('servingName')} value={serving} onChange={setServing} />
      {error && <FieldError>{error}</FieldError>}
      <TextField label={store.t('baseKcal')} value={calories} onChange={setCalories} inputMode="decimal" />
      <TextField label={store.t('proteinG')} value={protein} onChange={setProtein} inputMode="decimal" />
      <TextField label={store.t('carbsG')} value={carbs} onChange={setCarbs} inputMode="decimal" />
      <TextField label={store.t('fatG')} value={fat} onChange={setFat} inputMode="decimal" />
      <Button type="submit" className="w-full">{store.t('save')}</Button>
      {food?.custom && (
        <Button variant="danger" className="w-full" onClick={() => onDelete(food.id)}>
          {store.t('deleteFood')}
        </Button>
      )}
    </form>
  )
}

function roundish(n: number): string {
  return String(Math.round(n))
}
