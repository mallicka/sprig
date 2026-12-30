import { get, set, del } from 'idb-keyval'
import { Asset } from 'expo-asset'
import { id } from './model'
export const load = () => get<string>('sprig-v1')
export const save = (data: string) => set('sprig-v1', data)
export const photoUri = (name: string) => get<string>(name)
export const release = (name: string) => del(name)
export async function pick() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  const file = await new Promise<File | undefined>((resolve) => {
    input.onchange = () => resolve(input.files?.[0])
    input.oncancel = () => resolve(undefined)
    input.click()
  })
  if (!file) return
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = bitmap.width * scale
  canvas.height = bitmap.height * scale
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const name = 'sprig-' + id()
  await set(name, canvas.toDataURL('image/jpeg', 0.8))
  return name
}
let index: Uint8Array | undefined
export async function productBytes(start: number, end: number) {
  if (!index) {
    const uri = Asset.fromModule(require('../assets/products.bin')).uri
    const response = await fetch(uri)
    if (!response.ok) throw new Error('Catalog unavailable')
    index = new Uint8Array(await response.arrayBuffer())
  }
  return index.subarray(start, end)
}
export async function schedule(times: string[]) {
  if (
    times.length &&
    (!('Notification' in window) || (await Notification.requestPermission()) !== 'granted')
  )
    throw new Error('Allow notifications in this browser or use the mobile app.')
}
export function watch(times: string[]) {
  let sent = ''
  const timer = setInterval(() => {
    const d = new Date(),
      time = d.toTimeString().slice(0, 5),
      key = d.toDateString() + time
    if (
      sent !== key &&
      times.includes(time) &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      sent = key
      new Notification('Sprig', { body: 'Take a moment to log your food.' })
    }
  }, 10000)
  return () => clearInterval(timer)
}
