import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseProduct, onlineLookup } from '../src/online.ts'
const code = '036632019400'
const product = {
  code: '0' + code,
  product_name: 'Greek Yogurt',
  brands: 'Oikos, Dannon',
  serving_size: '150 g',
  nutriments: { 'energy-kcal_100g': 80, proteins_100g: 8, carbohydrates_100g: 12.7, fat_100g: 0 },
}
test('online labels preserve the scanned UPC, brand, and per-100g basis', () => {
  assert.deepEqual(parseProduct(code, { status: 1, product }), {
    id: 'off-' + code,
    barcode: code,
    name: 'Oikos · Greek Yogurt',
    unit: '100 g',
    kcal: 80,
    protein: 8,
    carbs: 12.7,
    fat: 0,
  })
})
test('missing or mismatched food data never produces made-up calories', () => {
  for (const p of [
    undefined,
    { ...product, code: '1234567890123' },
    { ...product, nutriments: { ...product.nutriments, 'energy-kcal_100g': null } },
    { ...product, nutriments: { ...product.nutriments, proteins_100g: -1 } },
  ])
    assert.equal(parseProduct(code, { status: 1, product: p }), undefined)
})
test('liquid nutrition can use kJ and string quantities', () => {
  const p = {
    ...product,
    serving_size: '250 ml',
    nutriments: { ...product.nutriments, 'energy-kcal_100g': undefined, 'energy-kj_100g': '418.4' },
  }
  const food = parseProduct(code, { status: 1, product: p })
  assert.equal(food.kcal, 100)
  assert.equal(food.unit, '100 ml')
})
test('only the selected code is requested and missing products return no match', async (t) => {
  const signal = new AbortController().signal
  const network = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.ok(
      url.startsWith('https://world.openfoodfacts.org/api/v2/product/' + code + '.json?fields='),
    )
    assert.equal(options.credentials, 'omit')
    assert.equal(options.signal, signal)
    return new Response('', { status: 404 })
  })
  assert.equal(await onlineLookup(code, signal, true), undefined)
  await assert.rejects(onlineLookup('bad code', signal, true))
  assert.equal(network.mock.callCount(), 1)
})
