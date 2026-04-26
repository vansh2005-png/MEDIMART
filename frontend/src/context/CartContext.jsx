import { createContext, useContext, useReducer, useEffect } from 'react'

const CartContext = createContext(null)

const STORAGE_KEY = 'medimart_cart'

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const existing = state.find(i => i.product_id === action.product.id)
      if (existing) {
        return state.map(i =>
          i.product_id === action.product.id
            ? { ...i, quantity: i.quantity + 1 }
            : i
        )
      }
      return [...state, {
        product_id: action.product.id,
        name: action.product.name,
        brand: action.product.brand,
        price: action.product.price,
        quantity: 1,
      }]
    }
    case 'REMOVE':
      return state.filter(i => i.product_id !== action.product_id)
    case 'UPDATE_QTY':
      if (action.quantity <= 0) return state.filter(i => i.product_id !== action.product_id)
      return state.map(i =>
        i.product_id === action.product_id ? { ...i, quantity: action.quantity } : i
      )
    case 'CLEAR':
      return []
    default:
      return state
  }
}

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(
    cartReducer,
    [],
    () => {
      try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [] }
      catch { return [] }
    }
  )

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart))
  }, [cart])

  const itemCount  = cart.reduce((s, i) => s + i.quantity, 0)
  const subtotal   = cart.reduce((s, i) => s + i.price * i.quantity, 0)
  const deliveryFee = cart.length ? 40 : 0
  const total      = subtotal + deliveryFee

  return (
    <CartContext.Provider value={{ cart, dispatch, itemCount, subtotal, deliveryFee, total }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be inside CartProvider')
  return ctx
}