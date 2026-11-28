import { serverMode } from './api'

export type PhotoKind = 'package' | 'scene'

export const PHOTO_KINDS: PhotoKind[] = ['package', 'scene']
export const PHOTO_LABELS: Record<PhotoKind, string> = { package: 'Упаковка', scene: 'Обстановка' }

/** A new file, or null to remove the stored photo. A kind that is absent stays as it is. */
export type PhotoChanges = Partial<Record<PhotoKind, Blob | null>>

/** Longest side of a stored photo. The demo keeps photos in browser storage, which is small. */
export const photoSide = () => (serverMode() ? 1280 : 800)

/** Re-encodes a picked picture as a JPEG whose long side is at most `side` pixels. */
export async function shrink(file: Blob, side: number): Promise<Blob> {
  const image = await createImageBitmap(file)
  const scale = Math.min(1, side / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height)
  image.close()
  return new Promise((resolve, reject) => canvas.toBlob((jpeg) => (jpeg ? resolve(jpeg) : reject(new Error('The picture was not encoded'))), 'image/jpeg', 0.82))
}

/** A file as a data URL, the form browser storage can keep. */
export const dataUrlOf = (file: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
