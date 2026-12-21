import { revalidatePath, revalidateTag } from 'next/cache'

export const CATALOG_TAG = 'mi-fitness-catalog'
export const SETTINGS_TAG = 'mi-fitness-settings'

export function invalidateCatalog(): void {
  revalidateTag(CATALOG_TAG, 'max')
  revalidateTag(SETTINGS_TAG, 'max')
  revalidatePath('/')
}
