import { RenderServerComponent } from '@payloadcms/ui/elements/RenderServerComponent'
import { PayloadLogo } from '@payloadcms/ui/shared'
import { redirect } from 'next/navigation.js'
import type { AdminViewServerProps } from 'payload'
import { getSafeRedirect } from 'payload/shared'
import React from 'react'

import { LoginForm } from './LoginForm'

export function LoginView({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { locale, permissions, req } = initPageResult
  const {
    i18n,
    payload,
    payload: { config },
    user,
  } = req

  const {
    admin: {
      autoLogin,
      components: { afterLogin, beforeLogin, graphics: { Logo: CustomLogo } = {} } = {},
      user: userSlug,
    },
    routes: { admin },
  } = config

  const redirectParam = typeof searchParams?.redirect === 'string' ? searchParams.redirect : undefined
  const redirectUrl = getSafeRedirect({ fallbackTo: admin, redirectTo: redirectParam || admin })

  if (user) {
    redirect(redirectUrl)
  }

  const collectionConfig = payload?.collections?.[userSlug as keyof typeof payload.collections]?.config
  const prefillAutoLogin = typeof autoLogin === 'object' && autoLogin.prefillOnly
  const prefillEmail = prefillAutoLogin && typeof autoLogin === 'object' ? autoLogin.email : undefined
  const prefillPassword = prefillAutoLogin && typeof autoLogin === 'object' ? autoLogin.password : undefined

  const serverProps = { i18n, locale, params, payload, permissions, searchParams, user }

  return (
    <>
      <div className="login__brand">
        {RenderServerComponent({
          Component: CustomLogo,
          Fallback: PayloadLogo,
          importMap: payload.importMap,
          serverProps,
        })}
      </div>
      <h1 className="sse-login__title">Sign in to the SSE admin</h1>
      {RenderServerComponent({
        Component: beforeLogin,
        importMap: payload.importMap,
        serverProps,
      })}
      {!collectionConfig?.auth?.disableLocalStrategy && (
        <LoginForm
          prefillEmail={prefillEmail}
          prefillPassword={prefillPassword}
          redirectTo={redirectParam}
        />
      )}
      {RenderServerComponent({
        Component: afterLogin,
        importMap: payload.importMap,
        serverProps,
      })}
    </>
  )
}
