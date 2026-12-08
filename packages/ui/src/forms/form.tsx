import { createFormHook, createFormHookContexts } from "@tanstack/react-form"
import * as Schema from "effect/Schema"
import type { ComponentProps, FormEvent, ReactNode } from "react"
import { Button, type ButtonProps } from "../components/ui/button.tsx"
import { Checkbox } from "../components/ui/checkbox.tsx"
import { Field, FieldDescription, FieldError, FieldLabel } from "../components/ui/field.tsx"
import { Input, type InputProps } from "../components/ui/input.tsx"
import { NumberInput, type NumberInputProps } from "../components/ui/number-input.tsx"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select.tsx"
import { Slider, type SliderProps } from "../components/ui/slider.tsx"
import { Switch, type SwitchProps } from "../components/ui/switch.tsx"
import { Textarea, type TextareaProps } from "../components/ui/textarea.tsx"
import { cn } from "../lib/cn.ts"

export const { fieldContext, formContext, useFieldContext, useFormContext } = createFormHookContexts()

/** What every field component takes besides its control's own props. */
export interface FieldChromeProps {
  readonly label: ReactNode
  readonly description?: ReactNode
  readonly className?: string | undefined
}

// Standard Schema issues carry a `message`; a field-level validator may return a plain string.
const messageOf = (error: unknown): string | undefined => {
  if (typeof error === "string") return error
  if (typeof error === "object" && error !== null && "message" in error && typeof error.message === "string") {
    return error.message
  }
  return undefined
}

/** The field's first error, once the field is touched (a submit touches every field). */
function useFieldError(): string | undefined {
  const field = useFieldContext<unknown>()
  if (!field.state.meta.isTouched) return undefined
  return field.state.meta.errors.map(messageOf).find((message) => message !== undefined)
}

function FieldFrame(
  { label, description, className, error, children, inline = false }: FieldChromeProps & {
    readonly error: string | undefined
    readonly children: ReactNode
    readonly inline?: boolean
  }
) {
  const field = useFieldContext<unknown>()
  return (
    <Field name={field.name} invalid={error !== undefined} className={className}>
      {inline && children}
      <FieldLabel>{label}</FieldLabel>
      {!inline && children}
      {description !== undefined && <FieldDescription>{description}</FieldDescription>}
      {error !== undefined && <FieldError match>{error}</FieldError>}
    </Field>
  )
}

type ControlProps<P> = FieldChromeProps & Omit<P, "value" | "defaultValue" | "onValueChange" | "className" | "name">

export function TextField({ label, description, className, ...props }: ControlProps<InputProps>) {
  const field = useFieldContext<string>()
  const error = useFieldError()
  return (
    <FieldFrame label={label} description={description} className={className} error={error}>
      <Input {...props} value={field.state.value} onValueChange={field.handleChange} onBlur={field.handleBlur} />
    </FieldFrame>
  )
}

export function TextareaField({ label, description, className, ...props }: ControlProps<TextareaProps>) {
  const field = useFieldContext<string>()
  const error = useFieldError()
  return (
    <FieldFrame label={label} description={description} className={className} error={error}>
      <Textarea {...props} value={field.state.value} onValueChange={field.handleChange} onBlur={field.handleBlur} />
    </FieldFrame>
  )
}

/** A number, or `null` while empty. */
export function NumberField({ label, description, className, ...props }: ControlProps<NumberInputProps>) {
  const field = useFieldContext<number | null>()
  const error = useFieldError()
  return (
    <FieldFrame label={label} description={description} className={className} error={error}>
      <NumberInput
        {...props}
        value={field.state.value}
        onValueChange={(value) => field.handleChange(value)}
        onBlur={field.handleBlur}
      />
    </FieldFrame>
  )
}

export interface SelectOption {
  readonly value: string
  readonly label: string
}

export interface SelectFieldProps extends FieldChromeProps {
  readonly options: ReadonlyArray<SelectOption>
  readonly placeholder?: string
  /** Several values: the field holds a `string[]`. */
  readonly multiple?: boolean
  readonly size?: "sm" | "md" | "lg"
  readonly disabled?: boolean
}

/** One value (`string | null`), or several with `multiple` (`string[]`). */
export function SelectField(
  { label, description, className, options, placeholder, multiple = false, size, disabled }: SelectFieldProps
) {
  const field = useFieldContext<string | null | ReadonlyArray<string>>()
  const error = useFieldError()
  return (
    <FieldFrame label={label} description={description} className={className} error={error}>
      <Select
        items={options.map((option) => ({ value: option.value, label: option.label }))}
        multiple={multiple}
        value={field.state.value as never}
        onValueChange={(value: unknown) => {
          field.handleChange(value as string | null | ReadonlyArray<string>)
          field.handleBlur()
        }}
        {...(placeholder === undefined ? {} : { placeholder })}
        {...(disabled === undefined ? {} : { disabled })}
      >
        <SelectTrigger {...(size === undefined ? {} : { size })} onBlur={field.handleBlur}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} label={option.label}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FieldFrame>
  )
}

export function SwitchField({ label, description, className, ...props }: ControlProps<SwitchProps>) {
  const field = useFieldContext<boolean>()
  const error = useFieldError()
  return (
    <FieldFrame label={label} description={description} className={className} error={error} inline>
      <Switch
        {...props}
        checked={field.state.value}
        onCheckedChange={(checked) => {
          field.handleChange(checked)
          field.handleBlur()
        }}
      />
    </FieldFrame>
  )
}

export function CheckboxField(
  { label, description, className, ...props }: ControlProps<ComponentProps<typeof Checkbox>>
) {
  const field = useFieldContext<boolean>()
  const error = useFieldError()
  return (
    <FieldFrame label={label} description={description} className={className} error={error} inline>
      <Checkbox
        {...props}
        checked={field.state.value}
        onCheckedChange={(checked) => {
          field.handleChange(checked === true)
          field.handleBlur()
        }}
      />
    </FieldFrame>
  )
}

export function SliderField({ label, description, className, ...props }: ControlProps<SliderProps>) {
  const field = useFieldContext<number>()
  const error = useFieldError()
  return (
    <FieldFrame label={label} description={description} className={className} error={error}>
      <Slider
        {...props}
        value={field.state.value}
        onValueChange={(value) => {
          if (typeof value === "number") field.handleChange(value)
        }}
        onValueCommit={field.handleBlur}
      />
    </FieldFrame>
  )
}

/** The form element: submits through the form, never natively. Render it inside `form.AppForm`. */
export function Form({ className, ...props }: Omit<ComponentProps<"form">, "onSubmit">) {
  const form = useFormContext()
  return (
    <form
      noValidate
      {...props}
      className={cn("grid gap-[18px]", className)}
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    />
  )
}

/**
 * Submits the form, pending (bar loader) while the submit handler runs. Invalid values block the submit and touch
 * every field, so their errors show.
 */
export function SubmitButton({ variant = "primary", ...props }: Omit<ButtonProps, "type" | "onClick">) {
  const form = useFormContext()
  return (
    <Button
      {...props}
      variant={variant}
      type="submit"
      onClick={(event) => {
        event.preventDefault()
        return form.handleSubmit()
      }}
    />
  )
}

/**
 * TanStack Form with Namera's fields. `form.AppField` renders `field.TextField`, `field.NumberField`, … with label,
 * description and error; `form.AppForm` provides `form.Form` and `form.SubmitButton`. Validate with an Effect Schema
 * through {@link schemaValidator}, and decode on submit with {@link decodeSubmit}.
 */
export const { useAppForm, withForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: { TextField, TextareaField, NumberField, SelectField, SwitchField, CheckboxField, SliderField },
  formComponents: { Form, SubmitButton }
})

/**
 * An Effect Schema as a Standard Schema validator for TanStack Form. Each issue lands on the field at its path,
 * with the schema's own messages.
 */
export const schemaValidator = <S extends Schema.ConstraintDecoder<unknown>>(schema: S) =>
  Schema.toStandardSchemaV1(schema)

/**
 * Wraps a submit handler so it receives the schema's decoded value (trimmed strings, brands, transformations)
 * rather than the raw form values. The form only submits once the schema validates, so decoding can't fail here.
 */
export const decodeSubmit = <S extends Schema.ConstraintDecoder<unknown>, R>(
  schema: S,
  onSubmit: (value: S["Type"]) => R
) => {
  const decode = Schema.decodeUnknownSync(schema)
  return ({ value }: { readonly value: unknown }): R => onSubmit(decode(value))
}
