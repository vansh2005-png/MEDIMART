import { useState } from 'react'
import { useCart } from '../context/CartContext'
import Cart from './Cart'
import styles from './Navbar.module.css'

export default function Navbar() {
  const { itemCount } = useCart()
  const [cartOpen, setCartOpen] = useState(false)

  return (
    <>
      <nav className={styles.nav}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>✚</span>
          <span className={styles.logoText}>Medi<em>Mart</em></span>
        </div>
        <div className={styles.right}>
          <button className={styles.cartBtn} onClick={() => setCartOpen(true)}>
            <CartIcon />
            <span>Cart</span>
            {itemCount > 0 && (
              <span className={styles.badge}>{itemCount}</span>
            )}
          </button>
        </div>
      </nav>
      <Cart open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  )
}

function CartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
    </svg>
  )
}