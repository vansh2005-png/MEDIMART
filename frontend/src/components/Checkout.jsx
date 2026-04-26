import { useState } from 'react'
import { useCart } from '../context/CartContext'
import { api } from '../services/api'
import styles from './Checkout.module.css'

export default function Checkout({ open, onClose }) {
  const { cart, subtotal, deliveryFee, total, dispatch } = useCart()
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [orderId, setOrderId] = useState(null)

  if (!open) return null

  function validate() {
    const e = {}
    if (!form.name.trim())    e.name    = 'Required'
    if (!form.email.trim())   e.email   = 'Required'
    if (!form.phone.trim())   e.phone   = 'Required'
    if (!form.address.trim()) e.address = 'Required'
    return e
  }

  async function handleSubmit() {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    setLoading(true)
    try {
      const data = await api.orders.create({
        customer_name:  form.name.trim(),
        customer_email: form.email.trim(),
        customer_phone: form.phone.trim(),
        address:        form.address.trim(),
        items: cart,
      })
      setOrderId(data.id)
      dispatch({ type: 'CLEAR' })
    } catch (err) {
      setErrors({ submit: err.message })
    } finally {
      setLoading(false)
    }
  }

  function handleClose() {
    setOrderId(null)
    setForm({ name: '', email: '', phone: '', address: '' })
    setErrors({})
    onClose()
  }

  function field(label, key, type = 'text', placeholder = '') {
    return (
      <div className={styles.field}>
        <label>{label}</label>
        <input
          type={type}
          placeholder={placeholder}
          value={form[key]}
          onChange={e => { setForm(f => ({ ...f, [key]: e.target.value })); setErrors(ev => ({ ...ev, [key]: '' })) }}
          className={errors[key] ? styles.inputError : ''}
        />
        {errors[key] && <span className={styles.errMsg}>{errors[key]}</span>}
      </div>
    )
  }

  return (
    <div className={styles.overlay} onClick={e => e.target === e.currentTarget && handleClose()}>
      <div className={styles.modal}>
        <button className={styles.closeBtn} onClick={handleClose}>✕</button>

        {orderId ? (
          <div className={styles.success}>
            <div className={styles.successIcon}>✅</div>
            <h2>Order Confirmed!</h2>
            <p>Thank you for your order.</p>
            <div className={styles.orderPill}>Order #{orderId}</div>
            <p className={styles.successNote}>Your medicines will be delivered within 2–4 hours.</p>
            <button className={styles.submitBtn} onClick={handleClose}>Continue Shopping</button>
          </div>
        ) : (
          <>
            <h2 className={styles.title}>Checkout</h2>

            {/* Order summary */}
            <div className={styles.summary}>
              <p className={styles.summaryTitle}>Order Summary</p>
              {cart.map(i => (
                <div key={i.product_id} className={styles.summaryRow}>
                  <span>{i.name} × {i.quantity}</span>
                  <span>₹{(i.price * i.quantity).toFixed(2)}</span>
                </div>
              ))}
              <div className={styles.summaryRow}>
                <span>Delivery</span>
                <span>₹{deliveryFee.toFixed(2)}</span>
              </div>
              <div className={styles.totalRow}>
                <span>Total</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
            </div>

            {/* Form */}
            <div className={styles.form}>
              {field('Full Name',       'name',    'text',  'Rahul Sharma')}
              {field('Email',           'email',   'email', 'rahul@email.com')}
              {field('Phone',           'phone',   'tel',   '+91 98765 43210')}
              <div className={styles.field}>
                <label>Delivery Address</label>
                <textarea
                  rows={3}
                  placeholder="Flat no, Building, Street, City, PIN"
                  value={form.address}
                  onChange={e => { setForm(f => ({ ...f, address: e.target.value })); setErrors(ev => ({ ...ev, address: '' })) }}
                  className={errors.address ? styles.inputError : ''}
                />
                {errors.address && <span className={styles.errMsg}>{errors.address}</span>}
              </div>
            </div>

            {errors.submit && <p className={styles.submitErr}>{errors.submit}</p>}

            <button className={styles.submitBtn} onClick={handleSubmit} disabled={loading}>
              {loading ? 'Placing Order…' : `Place Order · ₹${total.toFixed(2)}`}
            </button>
          </>
        )}
      </div>
    </div>
  )
}