import type { Food } from './model'

type Product = {
  code?: string
  product_name?: string
  brands?: string
  serving_size?: string
  nutrition_data_per?: string
  nutriments?: Record<string, unknown>
}
type ResponseData = { status?: number; product?: Product }

function amount(value: unknown, max: number) {
  if (typeof value !== 'number' && !(typeof value === 'string' && value.trim())) return
  const n = Number(value)
  return n >= 0 && n <= max ? n : undefined
}

export function parseProduct(code: string, data: ResponseData): Food | undefined {
  const p = data?.product
  if (data?.status !== 1 || !p || String(p.code).replace(/^0+/, '') !== code.replace(/^0+/, ''))
    return
  const name = p.product_name?.trim()
  const n = p.nutriments
  if (!name || !n) return
  const kj = amount(n['energy-kj_100g'] ?? n.energy_100g, 4184)
  const kcal =
    amount(n['energy-kcal_100g'], 1000) ??
    (kj === undefined ? undefined : Math.round((kj / 4.184) * 10) / 10)
  const protein = amount(n.proteins_100g, 100),
    carbs = amount(n.carbohydrates_100g, 100),
    fat = amount(n.fat_100g, 100)
  if (kcal === undefined || protein === undefined || carbs === undefined || fat === undefined)
    return
  const brand = p.brands?.split(',')[0].trim()
  const label =
    brand && !name.toLowerCase().includes(brand.toLowerCase()) ? brand + ' · ' + name : name
  const liquid = p.nutrition_data_per === '100ml' || /\d\s*ml\b/i.test(p.serving_size ?? '')
  return {
    id: 'off-' + code,
    barcode: code,
    name: label.slice(0, 160),
    unit: liquid ? '100 ml' : '100 g',
    kcal,
    protein,
    carbs,
    fat,
  }
}

// Only called after a tap. Never include a photo, diary data, or account identifier.
export async function onlineLookup(code: string, signal: AbortSignal, web: boolean) {
  if (!/^\d{8,14}$/.test(code) || !Number(code)) throw new Error('Invalid barcode')
  const fields = 'code,product_name,brands,nutriments,serving_size,nutrition_data_per'
  const url = 'https://world.openfoodfacts.org/api/v2/product/' + code + '.json?fields=' + fields
  const response = await fetch(url, {
    signal,
    credentials: 'omit',
    headers: {
      [web ? 'X-User-Agent' : 'User-Agent']: 'Sprig/1.0 (https://github.com/mallicka/sprig)',
    },
  })
  if (response.status === 404) return
  if (!response.ok) throw new Error('Product service unavailable')
  return parseProduct(code, await response.json())
}
