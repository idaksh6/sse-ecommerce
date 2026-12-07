'use client'

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

import {
  CART_STORAGE_KEY,
  type CartItem,
  clearCartStorage,
  readCartFromStorage,
  removeCartItem,
  setCartItemQty,
  upsertCartItem,
  writeCartToStorage,
} from '@/lib/cart'

type CartContextValue = {
  items: CartItem[]
  totalItems: number
  hydrated: boolean
  addItem: (incoming: Omit<CartItem, 'qty'> & { qty?: number }) => void
  updateQty: (productId: number, size: string, qty: number) => string | null
  removeItem: (productId: number, size: string) => void
  replaceItems: (next: CartItem[]) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setItems(readCartFromStorage())
    setHydrated(true)

    const onStorage = (e: StorageEvent) => {
      if (e.key === CART_STORAGE_KEY) {
        setItems(readCartFromStorage())
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const persist = useCallback((next: CartItem[]) => {
    setItems(next)
    writeCartToStorage(next)
  }, [])

  const addItem = useCallback(
    (incoming: Omit<CartItem, 'qty'> & { qty?: number }) => {
      setItems((prev) => {
        const next = upsertCartItem(prev, incoming)
        writeCartToStorage(next)
        return next
      })
    },
    [],
  )

  const updateQty = useCallback((productId: number, size: string, qty: number): string | null => {
    let errorMessage: string | null = null
    setItems((prev) => {
      const res = setCartItemQty(prev, productId, size, qty)
      if (res.error) {
        errorMessage = res.error
        return prev
      }
      writeCartToStorage(res.items)
      return res.items
    })
    return errorMessage
  }, [])

  const removeItem = useCallback((productId: number, size: string) => {
    setItems((prev) => {
      const next = removeCartItem(prev, productId, size)
      writeCartToStorage(next)
      return next
    })
  }, [])

  const replaceItems = useCallback(
    (next: CartItem[]) => {
      persist(next)
    },
    [persist],
  )

  const clearCart = useCallback(() => {
    setItems([])
    clearCartStorage()
  }, [])

  const totalItems = useMemo(() => items.reduce((sum, item) => sum + item.qty, 0), [items])

  const value = useMemo(
    () => ({
      items,
      totalItems,
      hydrated,
      addItem,
      updateQty,
      removeItem,
      replaceItems,
      clearCart,
    }),
    [items, totalItems, hydrated, addItem, updateQty, removeItem, replaceItems, clearCart],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error('useCart must be used inside CartProvider')
  }
  return ctx
}
