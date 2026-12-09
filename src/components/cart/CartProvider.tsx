'use client'

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from 'react'

import {
  CART_STORAGE_KEY,
  type CartItem,
  clearCartStorage,
  parseStoredCart,
  removeCartItem,
  setCartItemQty,
  upsertCartItem,
  writeCartToStorage,
} from '@/lib/cart'

const CART_CHANGE_EVENT = 'sse-cart-change'
const EMPTY_CART: CartItem[] = []

let cachedRaw: string | null = null
let cachedItems: CartItem[] = EMPTY_CART

function getCartSnapshot(): CartItem[] {
  if (typeof window === 'undefined') return EMPTY_CART
  const raw = window.localStorage.getItem(CART_STORAGE_KEY)
  if (raw !== cachedRaw) {
    cachedRaw = raw
    cachedItems = parseStoredCart(raw)
  }
  return cachedItems
}

function getServerCartSnapshot(): CartItem[] {
  return EMPTY_CART
}

function subscribeCart(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  const onStorage = (e: StorageEvent) => {
    if (e.key === CART_STORAGE_KEY) callback()
  }
  const onLocalChange = () => callback()
  window.addEventListener('storage', onStorage)
  window.addEventListener(CART_CHANGE_EVENT, onLocalChange)
  return () => {
    window.removeEventListener('storage', onStorage)
    window.removeEventListener(CART_CHANGE_EVENT, onLocalChange)
  }
}

function subscribeHydrated(): () => void {
  return () => {}
}

function emitCartChange(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(CART_CHANGE_EVENT))
  }
}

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
  const items = useSyncExternalStore(subscribeCart, getCartSnapshot, getServerCartSnapshot)
  const hydrated = useSyncExternalStore(
    subscribeHydrated,
    () => true,
    () => false,
  )

  const addItem = useCallback((incoming: Omit<CartItem, 'qty'> & { qty?: number }) => {
    const next = upsertCartItem(getCartSnapshot(), incoming)
    writeCartToStorage(next)
    emitCartChange()
  }, [])

  const updateQty = useCallback((productId: number, size: string, qty: number): string | null => {
    const res = setCartItemQty(getCartSnapshot(), productId, size, qty)
    if (res.error) return res.error
    writeCartToStorage(res.items)
    emitCartChange()
    return null
  }, [])

  const removeItem = useCallback((productId: number, size: string) => {
    const next = removeCartItem(getCartSnapshot(), productId, size)
    writeCartToStorage(next)
    emitCartChange()
  }, [])

  const replaceItems = useCallback((next: CartItem[]) => {
    writeCartToStorage(next)
    emitCartChange()
  }, [])

  const clearCart = useCallback(() => {
    clearCartStorage()
    emitCartChange()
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

export function useOptionalCart(): CartContextValue | null {
  return useContext(CartContext)
}
