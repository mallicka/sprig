import foods from './foods.json'
import offsets from './offsets.json'
import { gunzipSync, strFromU8 } from 'fflate'
import { findBarcode, normalize, parseFood, type Food } from './model'
import { productBytes } from './local'

const popular = [
  'Banana\t1 medium\t105\t1.3\t27\t0.4',
  'Egg, boiled\t1 large\t78\t6.3\t0.6\t5.3',
  'Greek yogurt, plain nonfat\t170 g\t100\t17\t6\t0.7',
  'Avocado\t½ fruit (75 g)\t120\t1.5\t6.4\t11',
  'Chicken breast, roasted\t100 g\t165\t31\t0\t3.6',
  'Oatmeal, cooked\t1 cup\t166\t6\t28\t3.6',
  'Apple\t1 medium\t95\t0.5\t25\t0.3',
  'White rice, cooked\t1 cup\t205\t4.3\t44.5\t0.4',
  'Coffee, black\t1 cup\t2\t0.3\t0\t0',
  'Whole wheat toast\t1 slice\t81\t4\t14\t1',
  'Salmon, baked\t100 g\t206\t22\t0\t12',
  'Peanut butter\t2 tbsp\t188\t8\t6\t16',
  'Blueberries\t1 cup\t84\t1\t21\t0.5',
  'Milk, whole\t1 cup\t149\t7.7\t12\t8',
].map((row, i) => {
  const [name, unit, k, p, c, f] = row.split('\t')
  return { id: 'common' + i, name, unit, kcal: +k, protein: +p, carbs: +c, fat: +f }
})
const catalog: Food[] = [
  ...popular,
  ...foods.map((row) => parseFood(row)).sort((a, b) => a.name.localeCompare(b.name)),
]
export function search(q: string, custom: Food[], savedOnly = false) {
  const words = q.trim().toLowerCase().split(/\s+/)
  const all = savedOnly ? custom : [...custom, ...catalog]
  const matches = all.filter((f) =>
    words.every((w) => f.name.toLowerCase().includes(w) || f.barcode?.includes(w)),
  )
  if (q.trim())
    matches.sort(
      (a, b) =>
        Number(b.name.toLowerCase().startsWith(words[0])) -
        Number(a.name.toLowerCase().startsWith(words[0])),
    )
  return matches
}
export async function lookup(code: string, saved: Food[]) {
  const key = normalize(code)
  const match = saved.find((f) => f.barcode && normalize(f.barcode) === key)
  if (match) return match
  const bucket = Number(key.slice(-2))
  const chunk = await productBytes(offsets[bucket], offsets[bucket + 1])
  return findBarcode(strFromU8(gunzipSync(chunk)), code)
}
