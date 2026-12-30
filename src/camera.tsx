import { useEffect } from 'react'
import { CameraView, useCameraPermissions } from 'expo-camera'
import { Button } from './ui'
export type Props = { found: (code: string) => void; failed: () => void }
export function Camera({ found, failed }: Props) {
  const [permission, request] = useCameraPermissions()
  useEffect(() => {
    if (permission && !permission.granted && !permission.canAskAgain) failed()
  }, [permission])
  if (!permission) return null
  if (!permission.granted)
    return <Button title="Allow camera access" onPress={() => request().catch(failed)} />
  return (
    <CameraView
      style={{ height: 260 }}
      facing="back"
      onMountError={failed}
      barcodeScannerSettings={{
        barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'itf14', 'code128'],
      }}
      onBarcodeScanned={(r) => found(r.data)}
    />
  )
}
