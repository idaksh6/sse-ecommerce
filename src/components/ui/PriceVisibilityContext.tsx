'use client'

import React, { createContext, useContext } from 'react'

const PriceVisibilityContext = createContext<boolean>(true)

export function PriceVisibilityProvider({
  showPriceTag,
  children,
}: {
  showPriceTag: boolean
  children: React.ReactNode
}) {
  return (
    <PriceVisibilityContext.Provider value={showPriceTag}>
      {children}
    </PriceVisibilityContext.Provider>
  )
}

export function useShowPriceTag(): boolean {
  return useContext(PriceVisibilityContext)
}
