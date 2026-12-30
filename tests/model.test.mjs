import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { total, rewards, nextTimes, shift, findBarcode, parseFood } from '../src/model.ts'

test('calendar uses local days across month and leap-year boundaries', () => {
  assert.equal(shift('2024-03-01', -1), '2024-02-29')
  assert.equal(shift('2026-12-31', 1), '2027-01-01')
})
test('points, independent streaks, yesterday grace period and deletions', () => {
  const data = {
    logs: ['2026-01-01', '2026-01-02', '2026-01-02'].map((date) => ({ date })),
    checks: [{ date: '2026-01-03', weight: 65, photo: 'a' }],
  }
  assert.deepEqual(rewards(data, '2026-01-03'), { food: 2, progress: 1, points: 60 })
  data.logs.pop()
  assert.deepEqual(rewards(data, '2026-01-04'), { food: 0, progress: 1, points: 50 })
})
test('recipe portions and fractional servings retain precision', () => {
  const food = { kcal: 90, protein: 7, carbs: 13, fat: 1 }
  const recipe = total(
    [
      { food, qty: 1.5 },
      { food, qty: 1 },
    ],
    4,
  )
  assert.equal(recipe.kcal, 56.25)
  assert.deepEqual(total([{ food: recipe, qty: 4 }]), {
    kcal: 225,
    protein: 17.5,
    carbs: 32.5,
    fat: 2.5,
  })
})
test('reminders use valid ordered local times without duplicates', () => {
  assert.deepEqual(nextTimes(['18:30'], '8', '0'), ['08:00', '18:30'])
  assert.deepEqual(nextTimes(['08:00'], '08', '00'), ['08:00'])
  assert.equal(nextTimes([], '24', '00'), undefined)
  assert.equal(nextTimes([], '00', '60'), undefined)
})
test('bundled UPCs survive compression and UPC-A / EAN-13 padding', () => {
  const data = readFileSync('assets/products.bin'),
    offsets = JSON.parse(readFileSync('src/offsets.json'))
  let count = 0
  for (let i = 0; i < 100; i++) {
    const chunk = gunzipSync(data.subarray(offsets[i], offsets[i + 1])).toString()
    for (const row of chunk.split('\n')) {
      const food = parseFood(row, true)
      assert.equal(+food.barcode.slice(-2), i)
      assert.ok(food.name && Number.isFinite(food.kcal))
      count++
    }
    if (i === 63) assert.equal(findBarcode(chunk, '0016000275263').kcal, 366.7)
    if (i === 23) assert.equal(findBarcode(chunk, '1234567890123'), undefined)
  }
  assert.equal(count, 434260)
})
