import { useTranslations } from 'next-intl'
import type { ChangeEvent, ReactNode } from 'react'
import { Field, FieldError, FieldLabel } from '@/shared/ui/field'
import { Input } from '@/shared/ui/input'
import { PasswordInput } from '@/shared/ui/password-input'
import { useFieldContext } from './form-context'

type AuthTranslator = ReturnType<typeof useTranslations<'auth'>>

const authControlClassName = 'h-10 text-base sm:h-9 sm:text-sm'

function authText(t: AuthTranslator, key: string | undefined) {
  switch (key) {
    case 'name-length':
    case 'email-invalid':
    case 'password-required':
    case 'password-length':
    case 'password-uppercase':
    case 'password-lowercase':
    case 'password-number':
      return t(key)
    default:
      return undefined
  }
}

export function AuthInput({
  id,
  label,
  autoComplete,
  placeholder,
  hint,
  action,
}: {
  placeholder?: string
  hint?: ReactNode
  action?: ReactNode
  id: string
  label: 'full-name' | 'email' | 'password'
  autoComplete:
    | 'name'
    | 'email'
    | 'username'
    | 'current-password'
    | 'new-password'
}) {
  const t = useTranslations('auth')
  const field = useFieldContext<string>()
  const error = authText(t, field.state.meta.errors[0]?.message)
  const props = {
    id,
    autoComplete,
    name: field.name,
    className: authControlClassName,
    placeholder: placeholder ?? t(`${label}-placeholder`),
    value: field.state.value,
    onBlur: field.handleBlur,
    onChange: (event: ChangeEvent<HTMLInputElement>) =>
      field.handleChange(event.target.value),
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? `${id}-error` : hint ? `${id}-hint` : undefined,
  }
  return (
    <Field
      className='data-invalid:**:data-[slot=field-label]:text-destructive gap-2'
      invalid={Boolean(error)}
    >
      <div className='flex items-center justify-between gap-2'>
        <FieldLabel htmlFor={id}>{t(label)}</FieldLabel>
        {action}
      </div>
      {label === 'password' ? (
        <PasswordInput
          {...props}
          hideLabel={t('hide-password')}
          showLabel={t('show-password')}
        />
      ) : (
        <Input {...props} type={label === 'email' ? 'email' : 'text'} />
      )}
      {error ? (
        <FieldError id={`${id}-error`}>{error}</FieldError>
      ) : hint ? (
        <div id={`${id}-hint`}>{hint}</div>
      ) : null}
    </Field>
  )
}
