import { TimeInput as UITimeInput, TimeInputSegment as UITimeInputSegment } from "@ui-sdk/react/time-input"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"
import { segmentClass, segmentedBoxClass } from "./date-input.tsx"
import type { InputSize } from "./input.tsx"

type Styled<P> = Omit<P, "className"> & { readonly className?: string | undefined }

export interface TimeInputProps extends Styled<ComponentProps<typeof UITimeInput>> {
  readonly size?: InputSize
}

/** A time typed segment by segment, on ui-sdk's Time Input. `hourCycle` picks a 12 or 24 hour clock. */
export function TimeInput({ className, size = "md", ...props }: TimeInputProps) {
  return (
    <UITimeInput {...props} data-size={size} className={cn(segmentedBoxClass(size), className)}>
      {props.children ??
        (({ segments }) => segments.map((segment) => <TimeInputSegment key={segment.key} segment={segment} />))}
    </UITimeInput>
  )
}

export function TimeInputSegment({ className, ...props }: Styled<ComponentProps<typeof UITimeInputSegment>>) {
  return <UITimeInputSegment {...props} className={cn(segmentClass, className)} />
}
