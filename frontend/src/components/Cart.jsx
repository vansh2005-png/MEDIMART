import { useState } from 'react'
import { useCart } from '../context/CartContext'
import Checkout from './Checkout'
import styles from './Cart.module.css'

export default function Cart({ open, onClose }) {
  const { cart, dispatch, itemCount, subtotal, deliveryFee, total } = useCart()
  const [checkoutOpen, setCheckoutOpen] = useState(false)

  function handleCheckout() {
    onClose()
    setCheckoutOpen(true)
  }

  return (
    <>
      {/* Backdrop */}
      {open && <div className={styles.backdrop} onClick={onClose} />}

      {/* Drawer */}
      <aside className={`${styles.drawer} ${open ? styles.open : ''}`}>
        <div className={styles.header}>
          <h2>Cart {itemCount > 0 && <span className={styles.count}>{itemCount}</span>}</h2>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div className={styles.body}>
          {cart.length === 0 ? (
            <div className={styles.empty}>
              <span className={styles.emptyIcon}>🛒</span>
              <p>Your cart is empty</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.product_id} className={styles.item}>
                <div className={styles.itemInfo}>
                  <p className={styles.itemName}>{item.name}</p>
                  <p className={styles.itemBrand}>{item.brand}</p>
                  <p className={styles.itemPrice}>₹{item.price.toFixed(2)} each</p>
                </div>
                <div className={styles.itemRight}>
                  <div className={styles.qtyCtrl}>
                    <button onClick={() => dispatch({ type: 'UPDATE_QTY', product_id: item.product_id, quantity: item.quantity - 1 })}>−</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => dispatch({ type: 'UPDATE_QTY', product_id: item.product_id, quantity: item.quantity + 1 })}>+</button>
                  </div>
                  <p className={styles.lineTotal}>₹{(item.price * item.quantity).toFixed(2)}</p>
                  <button className={styles.removeBtn} onClick={() => dispatch({ type: 'REMOVE', product_id: item.product_id })}>🗑</button>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className={styles.footer}>
            <div className={styles.summaryRow}><span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
            <div className={styles.summaryRow}><span>Delivery</span><span>₹{deliveryFee.toFixed(2)}</span></div>
            <div className={styles.totalRow}><span>Total</span><span>₹{total.toFixed(2)}</span></div>
            <button className={styles.checkoutBtn} onClick={handleCheckout}>
              Proceed to Checkout →
            </button>
          </div>
        )}
      </aside>

      <Checkout open={checkoutOpen} onClose={() => setCheckoutOpen(false)} />
    </>
  )
}