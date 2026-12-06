import { Badge } from "@namera-ai/ui/components/ui/badge"
import {
  FileInput,
  FileInputDropzone,
  FileInputItem,
  FileInputItemRemove,
  FileInputList,
  FileInputTrigger,
  formatFileSize
} from "@namera-ai/ui/components/ui/file-input"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CodeIcon, UploadIcon } from "@namera-ai/ui/icons/set"
import { useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "Choose, drop or paste files. The well lights blue for a good drop, red for a bad one."
}

const policy = new File([JSON.stringify({ spend: { token: "USDC", daily: 250 } })], "trader-policy.json", {
  type: "application/json"
})

export default function FileInputDemo() {
  const [rejected, setRejected] = useState<string | null>(null)
  return (
    <div className="grid gap-6">
      <Preview>
        <FileInput
          multiple
          accept={[".json", "application/json"]}
          maxSize={64_000}
          defaultValue={[policy]}
          onValueChange={() => setRejected(null)}
          onReject={(files) =>
            setRejected(`${files.length} file${files.length === 1 ? "" : "s"} rejected: JSON under 64 KB only.`)}
        >
          <FileInputDropzone>
            <Icon icon={UploadIcon} />
            <p className="text-sm font-medium text-fg-1">Drop policy files</p>
            <p>JSON exported by Policy.toJSON, up to 64 KB.</p>
            <FileInputTrigger>Browse files</FileInputTrigger>
          </FileInputDropzone>
          {rejected !== null && <p className="m-0 text-[12.5px] text-deny">{rejected}</p>}
          <FileInputList aria-label="Policy files">
            <FileInputItem>
              {({ file }) => (
                <>
                  <Icon icon={CodeIcon} />
                  <span className="min-w-0 truncate">{file.name}</span>
                  <Badge size="sm" mono>{formatFileSize(file.size)}</Badge>
                  <FileInputItemRemove />
                </>
              )}
            </FileInputItem>
          </FileInputList>
        </FileInput>
      </Preview>
      <Preview label="Disabled">
        <FileInput disabled>
          <FileInputDropzone>
            <Icon icon={UploadIcon} />
            <p className="text-sm font-medium text-fg-1">Uploads are off</p>
            <FileInputTrigger>Browse files</FileInputTrigger>
          </FileInputDropzone>
        </FileInput>
      </Preview>
    </div>
  )
}
