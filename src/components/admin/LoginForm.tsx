'use client'

import {
  EmailField,
  FieldError,
  FieldLabel,
  Form,
  FormSubmit,
  Link,
  useAuth,
  useConfig,
  useField,
  useTranslation,
} from '@payloadcms/ui'
import type { FormState } from 'payload'
import { email, formatAdminURL, getSafeRedirect, password } from 'payload/shared'
import React, { useCallback, useState } from 'react'

const baseClass = 'login__form'

function EyeIcon({ visible }: { visible: boolean }) {
  if (visible) {
    return (
      <svg aria-hidden="true" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
        <line x1="1" x2="23" y1="1" y2="23" />
      </svg>
    )
  }

  return (
    <svg aria-hidden="true" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function PasswordWithToggle({ label }: { label: string }) {
  const { config } = useConfig()
  const { t } = useTranslation()
  const [showPassword, setShowPassword] = useState(false)

  const validatePassword = useCallback(
    (value: string | null | undefined) =>
      password(value, {
        name: 'password',
        type: 'text',
        blockData: {},
        data: {},
        event: 'onChange',
        path: ['password'],
        preferences: { fields: {} },
        req: { payload: { config }, t } as never,
        required: true,
        siblingData: {},
      }),
    [config, t],
  )

  const { disabled, setValue, showError, value } = useField<string>({
    path: 'password',
    validate: validatePassword,
  })

  const classes = ['field-type', 'password', showError && 'error', disabled && 'read-only']
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes}>
      <FieldLabel label={label} path="password" required />
      <div className="field-type__wrap">
        <FieldError path="password" showError={showError} />
        <div className="sse-password-wrap">
          <input
            aria-label={label}
            autoComplete="current-password"
            disabled={disabled}
            id="field-password"
            name="password"
            onChange={(e) => setValue(e.target.value)}
            type={showPassword ? 'text' : 'password'}
            value={value || ''}
          />
          <button
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            className="sse-password-toggle"
            disabled={disabled}
            onClick={() => setShowPassword((prev) => !prev)}
            title={showPassword ? 'Hide password' : 'Show password'}
            type="button"
          >
            <EyeIcon visible={showPassword} />
          </button>
        </div>
      </div>
    </div>
  )
}

type LoginFormProps = {
  prefillEmail?: string
  prefillPassword?: string
  redirectTo?: string
}

export function LoginForm({ prefillEmail, prefillPassword, redirectTo }: LoginFormProps) {
  const { config } = useConfig()
  const { t } = useTranslation()
  const { setUser } = useAuth()

  const {
    admin: {
      routes: { forgot: forgotRoute },
      user: userSlug,
    },
    routes: { admin: adminRoute, api: apiRoute },
  } = config

  const initialState: FormState = {
    email: {
      initialValue: prefillEmail,
      valid: true,
      value: prefillEmail,
    },
    password: {
      initialValue: prefillPassword,
      valid: true,
      value: prefillPassword,
    },
  }

  return (
    <Form
      action={formatAdminURL({ apiRoute, path: `/${userSlug}/login` })}
      className={baseClass}
      disableSuccessStatus
      initialState={initialState}
      method="POST"
      onSuccess={(data) => {
        setUser(data as never)
      }}
      redirect={getSafeRedirect({ fallbackTo: adminRoute, redirectTo: redirectTo || adminRoute })}
      waitForAutocomplete
    >
      <div className={`${baseClass}__inputWrap`}>
        <EmailField
          field={{
            name: 'email',
            admin: { autoComplete: 'email' },
            label: t('general:email'),
            required: true,
          }}
          path="email"
          validate={email}
        />
        <PasswordWithToggle label={t('general:password')} />
      </div>
      <Link href={formatAdminURL({ adminRoute, path: forgotRoute })} prefetch={false}>
        {t('authentication:forgotPasswordQuestion')}
      </Link>
      <FormSubmit size="large">{t('authentication:login')}</FormSubmit>
    </Form>
  )
}
