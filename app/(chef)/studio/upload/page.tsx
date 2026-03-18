import { requireChef } from '@/lib/auth/utils'
import { getChefVideosForLinking } from '@/lib/data/studio'
import { UploadTabs } from '@/components/studio/upload-tabs'

export const metadata = { title: 'Upload — ChefHub Studio' }

export default async function UploadPage() {
  const user = await requireChef()
  const videos = await getChefVideosForLinking(user.chef!.id)

  return (
    <main className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-serif font-bold text-ice">Upload</h1>
        <p className="text-mid text-sm mt-1">Upload a video, recipe, class, or merch product</p>
      </div>
      <UploadTabs videos={videos} />
    </main>
  )
}
