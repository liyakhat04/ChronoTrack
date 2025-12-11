import { useDropzone, type Accept } from 'react-dropzone'
import { Upload, X } from 'lucide-react'
import { cn, formatNumber } from '@/lib/utils'
import { Button } from '../ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'

export type DisplayFile = { name: string; size: number; preview?: string }

type UploaderProps = {
  title: string
  description?: string
  accept: Accept
  maxFiles?: number
  multiple?: boolean
  files?: DisplayFile[]
  onDrop: (files: File[]) => void
  onRemove?: (idx: number) => void
}

export function Uploader({
  title,
  description,
  accept,
  maxFiles = 1,
  multiple = false,
  files = [],
  onDrop,
  onRemove,
}: UploaderProps) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxFiles,
    multiple,
  })

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="space-y-3">
        <div
          {...getRootProps()}
          className={cn(
            'flex cursor-pointer flex-col items-center justify-center gap-3 rounded-md border-2 border-dashed border-border/70 px-4 py-6 text-center transition hover:border-primary focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
            isDragActive && 'border-primary bg-primary/5'
          )}
        >
          <input {...getInputProps()} aria-label={title} />
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Upload className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-semibold">Drag & drop or click to upload</p>
            <p className="text-xs text-muted-foreground">
              {multiple ? `Up to ${maxFiles} files` : 'Single file'} · Accepted: {Object.keys(accept).join(', ')}
            </p>
          </div>
        </div>

        {!!files.length && (
          <div className="grid gap-2">
            {files.map((file, idx) => (
              <div
                key={file.name + idx}
                className="flex items-center justify-between rounded-md border bg-muted/30 px-3 py-2 text-sm"
              >
                <div className="flex items-center gap-3">
                  {file.preview && (
                    <img
                      src={file.preview}
                      alt={file.name}
                      className="h-12 w-12 rounded-md object-cover"
                    />
                  )}
                  <div>
                    <div className="font-medium">{file.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {formatNumber(file.size / 1024)} KB
                    </div>
                  </div>
                </div>
                {onRemove && (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${file.name}`}
                    onClick={() => onRemove(idx)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

