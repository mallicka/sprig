import Storage from 'expo-sqlite/kv-store'
import { Asset } from 'expo-asset'
import { File, FileMode, Paths } from 'expo-file-system'
import * as Notifications from 'expo-notifications'
import { Platform } from 'react-native'
import { id } from './model'
import * as Picker from 'expo-image-picker'
export const load = () => Storage.getItem('sprig-v1')
export const save = (data: string) => Storage.setItem('sprig-v1', data)
export async function pick() {
  const result = await Picker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.72 })
  if (result.canceled) return
  const file = new File(result.assets[0].uri)
  const dest = new File(Paths.document, 'sprig-' + id() + file.extension)
  await file.copy(dest)
  return dest.name
}
export const photoUri = async (name: string) => new File(Paths.document, name).uri
export function release(name: string) {
  if (name.startsWith('sprig-')) {
    const file = new File(Paths.document, name)
    if (file.exists) file.delete()
  }
}
export async function productBytes(start: number, end: number) {
  const asset = await Asset.fromModule(require('../assets/products.bin')).downloadAsync()
  const file = new File(asset.localUri || asset.uri)
  const handle = file.open(FileMode.ReadOnly)
  try {
    handle.offset = start
    return await handle.readBytes(end - start)
  } finally {
    handle.close()
  }
}
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
})
export async function schedule(times: string[]) {
  if (times.length) {
    if (Platform.OS === 'android')
      await Notifications.setNotificationChannelAsync('diary', {
        name: 'Food diary',
        importance: Notifications.AndroidImportance.DEFAULT,
      })
    if (!(await Notifications.requestPermissionsAsync()).granted)
      throw new Error('Enable notifications for Sprig in your device settings.')
  }
  const old = await Notifications.getAllScheduledNotificationsAsync()
  const planned = old.filter((item) => item.identifier.startsWith('sprig-'))
  for (const time of times) {
    const [hour, minute] = time.split(':').map(Number)
    if (!planned.some((p) => p.identifier === 'sprig-' + time))
      await Notifications.scheduleNotificationAsync({
        identifier: 'sprig-' + time,
        content: {
          title: 'A little check-in',
          body: 'Take a moment to log your food in Sprig.',
          sound: 'default',
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour,
          minute,
          channelId: 'diary',
        },
      })
  }
  for (const p of planned)
    if (!times.includes(p.identifier.slice(6)))
      await Notifications.cancelScheduledNotificationAsync(p.identifier)
}
export function watch(_times: string[]) {
  return () => {}
}
