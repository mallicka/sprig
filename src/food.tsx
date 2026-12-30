import { useState } from 'react'
import { Linking, View } from 'react-native'
import {
  Plus,
  Pencil,
  ScanBarcode,
  ChefHat,
  Bookmark,
  Check,
  Minus,
  Apple,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react-native'
import { useDiary } from './state'
import {
  type Food,
  type Log,
  type Meal,
  type Nutrition,
  id,
  meals,
  pretty,
  shift,
  total,
  names,
  nutrients,
  fmt,
  num,
  valid,
  normalize,
  zero,
} from './model'
import { search } from './catalog'
import {
  Card,
  Row,
  Frame,
  Tap,
  Round,
  T,
  Button,
  green,
  dim,
  ink,
  ErrorLine,
  Field,
  PhotoField,
  FoodRow,
  Delete,
  Menu,
  colors,
} from './ui'

function Choices({
  options,
  chosen,
  select,
}: {
  options: readonly string[]
  chosen: string
  select: (m: string) => void
}) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {options.map((m) => (
        <Tap
          key={m}
          run={() => select(m)}
          style={{
            backgroundColor: m === chosen ? green : '#eceee5',
            paddingVertical: 11,
            paddingHorizontal: 12,
            borderRadius: 30,
          }}
        >
          <T size={14} tone={chosen === m ? 'white' : ink} weight="bold">
            {m}
          </T>
        </Tap>
      ))}
    </View>
  )
}
function Results({
  choose,
  saved = false,
  ingredient = false,
}: {
  choose: (f: Food) => void
  saved?: boolean
  ingredient?: boolean
}) {
  const { data, go } = useDiary()
  const [q, set] = useState(''),
    [limit, more] = useState(ingredient ? 6 : 20)
  const matches = search(q, data.foods, saved)
  return (
    <View className="gap-3">
      <Field
        label=""
        value={q}
        set={(s) => {
          set(s)
          more(ingredient ? 6 : 20)
        }}
        placeholder={
          saved
            ? 'Search your library'
            : ingredient
              ? 'Find an ingredient'
              : 'Search foods and recipes'
        }
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
      {!q && !saved && !ingredient && (
        <T weight="bold" tone={dim}>
          Saved and popular foods
        </T>
      )}
      {!matches.length && (
        <T tone={dim}>
          {saved && !q
            ? 'Foods and recipes you save will appear here.'
            : 'No matches. Try a different search or add your own food.'}
        </T>
      )}
      <View>
        {matches.slice(0, limit).map((f) => (
          <Row key={f.id}>
            <View className="flex-1">
              <FoodRow
                food={f}
                run={() => choose(f)}
                right={ingredient ? <Plus size={19} color={green} /> : undefined}
              />
            </View>
            {saved && (
              <Round
                icon={Pencil}
                label={'Edit ' + f.name}
                run={() => go({ kind: 'create', recipe: !!f.ingredients, food: f })}
              />
            )}
          </Row>
        ))}
      </View>
      {matches.length > limit && (
        <Tap run={() => more(limit + 20)}>
          <T weight="bold" tone={green} style={{ textAlign: 'center', paddingVertical: 12 }}>
            Show more results
          </T>
        </Tap>
      )}
    </View>
  )
}
export function Library() {
  const { go } = useDiary()
  return (
    <>
      <T weight="heavy" size={34}>
        My library
      </T>
      <Card style={{ gap: 22 }}>
        <Menu
          title="Create recipe"
          detail="Build a meal from ingredients"
          icon={ChefHat}
          run={() => go({ kind: 'create', recipe: true })}
        />
        <Menu
          title="Create food"
          detail="Enter nutrition from a label"
          icon={Apple}
          bg="#ffe3ce"
          run={() => go({ kind: 'create' })}
        />
        <Menu
          title="Scan barcode"
          detail="Find a packaged food"
          icon={ScanBarcode}
          bg="#e3e7fd"
          run={() => go({ kind: 'scan', meal: 'Lunch' })}
        />
      </Card>
      <T weight="heavy" size={21}>
        Saved foods & recipes
      </T>
      <Results saved choose={(food) => go({ kind: 'log', food, meal: 'Lunch' })} />
    </>
  )
}
export function SearchPage({ meal }: { meal: Meal }) {
  const { go, date } = useDiary()
  const [saved, set] = useState('All foods')
  return (
    <Frame
      title={meal}
      right={
        <Round icon={ScanBarcode} run={() => go({ kind: 'scan', meal })} label="Scan barcode" />
      }
    >
      <Row>
        <T tone={dim}>{pretty(date)}</T>
        <Tap run={() => go({ kind: 'create', meal })}>
          <Row style={{ gap: 4 }}>
            <Plus color={green} size={18} />
            <T tone={green} weight="bold">
              New food
            </T>
          </Row>
        </Tap>
      </Row>
      <Choices options={['All foods', 'My library']} chosen={saved} select={set} />
      {saved === 'My library' && (
        <Button
          light
          icon={ChefHat}
          title="New recipe"
          onPress={() => go({ kind: 'create', recipe: true, meal })}
        />
      )}
      <Results saved={saved === 'My library'} choose={(food) => go({ kind: 'log', food, meal })} />
    </Frame>
  )
}
function Facts({ n }: { n: Nutrition }) {
  return (
    <View className="gap-4">
      <T weight="heavy" size={33} tone={green}>
        {fmt(n.kcal)} kcal
      </T>
      <Row>
        {nutrients.slice(1).map((k, i) => (
          <View className="flex-1 gap-1" key={k}>
            <View style={{ height: 5, backgroundColor: colors[i], borderRadius: 10 }} />
            <T tone={dim} size={13}>
              {names[k]}
            </T>
            <T weight="bold" size={17}>
              {+n[k].toFixed(1)} g
            </T>
          </View>
        ))}
      </Row>
    </View>
  )
}
function Amount({
  value,
  set,
  label = 'Servings',
}: {
  value: string
  set: (s: string) => void
  label?: string
}) {
  const current = num(value) || 0
  return (
    <View className="gap-2">
      <T weight="bold">{label}</T>
      <Row>
        <Round
          icon={Minus}
          label="Decrease servings"
          run={() => set(String(Math.max(0.25, current - 0.5)))}
        />
        <View className="flex-1">
          <Field label="" accessibilityLabel={label} number value={value} set={set} />
        </View>
        <Round icon={Plus} label="Increase servings" run={() => set(String(current + 0.5))} />
      </Row>
    </View>
  )
}
export function LogPage({ food, entry, meal: initial }: { food: Food; entry?: Log; meal: Meal }) {
  const { data, update, date: current, setDate, today, home } = useDiary()
  const [date, move] = useState(current)
  const [amount, change] = useState(String(entry?.qty ?? 1)),
    [meal, set] = useState(initial),
    [photo, choose] = useState(entry ? entry.photo : food.photo)
  const [mass, setMass] = useState<string>()
  const qty = num(amount),
    ok = valid(qty, 1000)
  const isSaved = data.foods.some(
    (f) =>
      f.id === food.id ||
      !!(f.barcode && food.barcode && normalize(f.barcode) === normalize(food.barcode)),
  )
  const others = data.logs.filter((l) => l.id !== entry?.id)
  const saveLog = () => {
    if (!ok) return
    setDate(date)
    update({ logs: [...others, { id: entry?.id || id(), date, meal, qty, food, photo }] })
    home('Diary')
  }
  const byMass = food.unit === '100 g' || food.unit === '100 ml'
  return (
    <Frame title={entry ? 'Edit entry' : 'Log food'}>
      <Card>
        <Row>
          <View className="flex-1 gap-1">
            <T weight="heavy" size={23}>
              {food.name}
            </T>
            <T tone={dim}>1 serving · {food.unit}</T>
          </View>
          <Round
            label={isSaved ? 'Saved in library' : 'Save to library'}
            icon={isSaved ? Check : Bookmark}
            disabled={isSaved}
            run={() => update({ foods: [food, ...data.foods] })}
          />
        </Row>
        <Facts n={total([{ food, qty: ok ? qty : 0 }])} />
        {food.barcode && (
          <T tone={dim} size={13}>
            Barcode {food.barcode} · Verify values on the label.
          </T>
        )}
        {food.id.startsWith('off-') && food.barcode && (
          <Tap
            run={() =>
              void Linking.openURL('https://world.openfoodfacts.org/product/' + food.barcode).catch(
                () => {},
              )
            }
          >
            <T size={13} tone={green}>
              Open Food Facts contributors · ODbL ↗
            </T>
          </Tap>
        )}
        {food.barcode && !isSaved && !entry && (
          <Button
            title="Save for future scans"
            icon={Bookmark}
            light
            onPress={() => update({ foods: [food, ...data.foods] })}
          />
        )}
        {food.ingredients && (
          <View className="gap-1">
            <T weight="bold">Recipe · {food.yield} servings</T>
            {food.ingredients.map((f, i) => (
              <T key={i} size={13} tone={dim}>
                {f.qty} × {f.unit} · {f.name}
              </T>
            ))}
          </View>
        )}
      </Card>
      <Amount
        value={amount}
        set={(s) => {
          setMass(undefined)
          change(s)
        }}
      />
      {byMass && (
        <Field
          label={food.unit === '100 g' ? 'Or enter grams' : 'Or enter milliliters'}
          number
          value={mass ?? (ok ? String(+(qty * 100).toFixed(3)) : '')}
          set={(s) => {
            setMass(s)
            change(s && Number.isFinite(num(s)) ? String(num(s) / 100) : '')
          }}
        />
      )}
      {!ok && <ErrorLine message="Enter a serving size above 0 and up to 1,000." />}
      <Row>
        <T weight="bold">{pretty(date)}</T>
        <Row>
          <Round
            label="Move to previous day"
            icon={ChevronLeft}
            run={() => move(shift(date, -1))}
          />
          <Round
            label="Move to next day"
            disabled={date >= today}
            icon={ChevronRight}
            run={() => move(shift(date, 1))}
          />
        </Row>
      </Row>
      <Choices options={meals} chosen={meal} select={(m) => set(m as Meal)} />
      <Card>
        <PhotoField value={photo} set={choose} />
      </Card>
      <Button
        title={entry ? 'Save changes' : 'Add to ' + meal}
        icon={entry ? Check : Plus}
        disabled={!ok}
        onPress={saveLog}
      />
      {entry && (
        <Delete
          title="Delete entry"
          run={() => {
            update({ logs: others })
            home('Diary')
          }}
        />
      )}
    </Frame>
  )
}

export function CreatePage({
  food,
  recipe,
  barcode,
  meal,
}: {
  food?: Food
  recipe?: boolean
  barcode?: string
  meal?: Meal
}) {
  const { data, update, home, go } = useDiary()
  const [name, setName] = useState(food?.name || ''),
    [unit, setUnit] = useState(food?.unit || '1 serving'),
    [photo, choose] = useState(food?.photo)
  const [code, setCode] = useState(barcode || food?.barcode || '')
  const [values, set] = useState({
    kcal: food ? String(food.kcal) : '',
    protein: String(food?.protein ?? 0),
    carbs: String(food?.carbs ?? 0),
    fat: String(food?.fat ?? 0),
  })
  const [ingredients, edit] = useState(
    (food?.ingredients || []).map((f) => ({ ...f, draft: String(f.qty) })),
  )
  const [count, change] = useState(String(food?.yield || 1)),
    [adding, show] = useState(false),
    [error, fail] = useState('')
  const portions = num(count)
  const facts = recipe
    ? total(
        ingredients.map((f) => ({ food: f, qty: f.qty })),
        valid(portions) ? portions : 1,
      )
    : {
        kcal: num(values.kcal),
        protein: num(values.protein),
        carbs: num(values.carbs),
        fat: num(values.fat),
      }
  const others = data.foods.filter((f) => f.id !== food?.id)
  function saveFood() {
    if (!name.trim() || (!recipe && !unit.trim()))
      return fail('Give your food a name and serving size.')
    if (
      recipe &&
      (!valid(portions, 1000) ||
        !ingredients.length ||
        ingredients.some((i) => !valid(i.qty, 1000)))
    )
      return fail('Add ingredients and check that all amounts are positive.')
    if (!nutrients.every((k) => facts[k] >= 0 && facts[k] <= 99999))
      return fail('Enter calories and macros as nonnegative numbers.')
    if (code && (!/^\d{8,14}$/.test(code) || !normalize(code)))
      return fail('Enter a barcode with 8 to 14 digits.')
    if (code && others.some((f) => f.barcode && normalize(f.barcode) === normalize(code)))
      return fail('This barcode is already saved. Edit the original food in your library.')
    const item: Food = {
      id: food?.id || id(),
      name: name.trim(),
      unit: recipe ? '1 portion' : unit.trim(),
      ...facts,
      photo,
      barcode: code || undefined,
      ...(recipe
        ? { ingredients: ingredients.map(({ draft: _, ...f }) => f), yield: portions }
        : {}),
    }
    update({ foods: [item, ...others] })
    if (meal) {
      home('Library')
      go({ kind: 'log', food: item, meal })
    } else home('Library')
  }
  const label = recipe ? 'recipe' : 'food'
  return (
    <Frame title={(food ? 'Edit ' : 'Create ') + label}>
      <Field
        label={recipe ? 'Recipe name' : 'Food name'}
        value={name}
        set={setName}
        placeholder={recipe ? 'My breakfast bowl' : 'Name on the package'}
        maxLength={160}
      />
      <Card>
        <PhotoField value={photo} set={choose} />
      </Card>
      {recipe ? (
        <>
          <Field label="How many portions does it make?" number value={count} set={change} />
          <Row>
            <T weight="heavy" size={21}>
              Ingredients
            </T>
            <Round label="Add ingredient" run={() => show(true)} icon={Plus} />
          </Row>
          {ingredients.map((f, i) => (
            <Card key={i}>
              <Row>
                <View className="flex-1">
                  <T weight="bold">{f.name}</T>
                  <T tone={dim}>{f.unit}</T>
                </View>
                <Round
                  label="Remove ingredient"
                  run={() => edit(ingredients.filter((_, j) => i !== j))}
                  icon={X}
                />
              </Row>
              <Amount
                label={'Servings of ' + f.name}
                value={f.draft}
                set={(s) =>
                  edit(ingredients.map((v, j) => (i === j ? { ...v, draft: s, qty: num(s) } : v)))
                }
              />
            </Card>
          ))}
          {adding ? (
            <Card>
              <Row>
                <T weight="bold">Choose an ingredient</T>
                <Round icon={X} run={() => show(false)} label="Close search" />
              </Row>
              <Results
                ingredient
                choose={(f) => {
                  const { name, unit, kcal, protein, carbs, fat } = f
                  edit([
                    ...ingredients,
                    { name, unit, kcal, protein, carbs, fat, qty: 1, draft: '1' },
                  ])
                  show(false)
                }}
              />
            </Card>
          ) : (
            <Button light icon={Plus} title="Add ingredient" onPress={() => show(true)} />
          )}
          <Card>
            <T weight="bold">Per portion</T>
            <Facts n={ingredients.every((i) => valid(i.qty)) ? facts : zero} />
          </Card>
        </>
      ) : (
        <>
          <Field label="Serving size" value={unit} set={setUnit} placeholder="e.g. 1 bar (45 g)" />
          <Card>
            <T weight="bold" size={19}>
              Nutrition per serving
            </T>
            {nutrients.map((k) => (
              <Field
                key={k}
                label={names[k] + (k === 'kcal' ? ' (kcal)' : ' (g)')}
                number
                value={values[k]}
                set={(v) => set({ ...values, [k]: v })}
              />
            ))}
          </Card>
          <Field label="Barcode (optional)" number value={code} set={setCode} maxLength={14} />
        </>
      )}
      <ErrorLine message={error} />
      <Button icon={Check} title={meal ? 'Save & continue' : 'Save ' + label} onPress={saveFood} />
      {food && (
        <Delete
          title={'Delete ' + label}
          run={() => {
            update({ foods: others })
            home('Library')
          }}
        />
      )}
    </Frame>
  )
}
