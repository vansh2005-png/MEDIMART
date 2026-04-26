import { useCart } from '../context/CartContext'
import styles from './ProductCard.module.css'

const CATEGORY_EMOJI = {
  'Pain Relief': '💊',
  'Allergy':     '🌿',
  'Antibiotics': '🔬',
  'Gastric':     '🫃',
  'Diabetes':    '💉',
  'Cardiac':     '❤️',
  'Vitamins':    '✨',
  'First Aid':   '🩹',
  'Cold & Cough':'🤧',
}

export default function ProductCard({ product }) {
  const { cart, dispatch } = useCart()
  const inCart = cart.find(i => i.product_id === product.id)

  function handleAdd() {
    dispatch({ type: 'ADD', product })
  }

  return (
    <div className={styles.card}>
      <div className={styles.imgWrap}>
        <span className={styles.emoji}>{CATEGORY_EMOJI[product.category] || '💊'}</span>
        {product.requires_rx && (
          <span className={styles.rxBadge}>Rx</span>
        )}
      </div>

      <div className={styles.body}>
        <span className={styles.category}>{product.category}</span>
        <h3 className={styles.name}>{product.name}</h3>
        <p className={styles.brand}>{product.brand}</p>
        <p className={styles.desc}>{product.description}</p>

        <div className={styles.footer}>
          <span className={styles.price}>₹{product.price.toFixed(2)}</span>

          {product.stock === 0 ? (
            <span className={styles.outOfStock}>Out of stock</span>
          ) : inCart ? (
            <div className={styles.qtyCtrl}>
              <button onClick={() => dispatch({ type: 'UPDATE_QTY', product_id: product.id, quantity: inCart.quantity - 1 })}>−</button>
              <span>{inCart.quantity}</span>
              <button onClick={() => dispatch({ type: 'UPDATE_QTY', product_id: product.id, quantity: inCart.quantity + 1 })}>+</button>
            </div>
          ) : (
            <button className={styles.addBtn} onClick={handleAdd}>+ Add</button>
          )}
        </div>
      </div>
    </div>
  )
}