import { useState } from 'react'
import { Dialog, DialogContent } from '../ui/dialog'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'

type ImageReviewProps = {
  images: string[]
}

const placeholders = [
  'Surface pitting visible',
  'Minor rust near fasteners',
  'Good alignment, check ballast',
  'Hairline cracks on gauge corner',
]

export function ImageReview({ images }: ImageReviewProps) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<string | null>(null)

  if (!images.length) return null

  return (
    <>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Image review</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-3">
            {images.map((src, idx) => (
              <button
                key={src + idx}
                onClick={() => {
                  setActive(src)
                  setOpen(true)
                }}
                className="group relative overflow-hidden rounded-md border focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              >
                <img
                  src={src}
                  alt={`Uploaded track ${idx + 1}`}
                  className="h-28 w-full object-cover transition-transform duration-200 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                <p className="absolute bottom-2 left-2 right-2 text-left text-xs text-white drop-shadow">
                  {placeholders[idx % placeholders.length]}
                </p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-4xl">
          {active && (
            <img src={active} alt="Track detail" className="max-h-[70vh] w-full object-contain" />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

