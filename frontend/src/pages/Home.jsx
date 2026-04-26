import { useEffect, useState } from 'react'
import { useProducts } from '../hooks/useProducts'
import ProductCard from '../components/ProductCard'
import styles from './Home.module.css'

export default function Home() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState(null)
  const [query, setQuery] = useState({ search: null, category: null })

  const { products, categories, loading, error } = useProducts(query)

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery((prev) => ({ ...prev, search: search.trim() || null }))
    }, 300)
    return () => clearTimeout(timer)
  }, [search])

  function handleCategory(cat) {
    const next = cat === category ? null : cat
    setCategory(next)
    setQuery((prev) => ({ ...prev, category: next }))
  }

  function clearFilters() {
    setSearch('')
    setCategory(null)
    setQuery({ search: null, category: null })
  }

  return (
    <main className={styles.page}>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>Your trusted<br /><em>online pharmacy</em></h1>
          <p className={styles.heroSub}>Genuine medicines, fast delivery across Mumbai</p>
          <div className={styles.searchWrap}>
            <SearchIcon />
            <input
              className={styles.searchInput}
              type="text"
              placeholder="Search medicines or brands…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Content */}
      <section className={styles.content}>
        {/* Category pills */}
        <div className={styles.filters}>
          <button
            className={`${styles.catPill} ${!category ? styles.catActive : ''}`}
            onClick={clearFilters}
          >
            All
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              className={`${styles.catPill} ${category === cat ? styles.catActive : ''}`}
              onClick={() => handleCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Result header */}
        <div className={styles.resultHeader}>
          <span className={styles.resultLabel}>
            {category || (query.search ? `Results for "${query.search}"` : 'All Products')}
          </span>
          {!loading && <span className={styles.resultCount}>{products.length} medicines</span>}
        </div>

        {/* Grid */}
        {error ? (
          <div className={styles.errorBox}>
            <p>⚠️ Could not connect to the server.</p>
            <p>Make sure the backend is running on <code>localhost:8000</code></p>
          </div>
        ) : loading ? (
          <div className={styles.grid}>
            {Array(8).fill(0).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : products.length === 0 ? (
          <div className={styles.empty}>No medicines found.</div>
        ) : (
          <div className={styles.grid}>
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>
    </main>
  )
}

function SkeletonCard() {
  return (
    <div className={styles.skeleton}>
      <div className={`${styles.skEl} ${styles.skImg}`} />
      <div className={styles.skBody}>
        <div className={`${styles.skEl} ${styles.skLine} ${styles.skShort}`} />
        <div className={`${styles.skEl} ${styles.skLine}`} />
        <div className={`${styles.skEl} ${styles.skLine} ${styles.skMid}`} />
      </div>
    </div>
  )
}

function SearchIcon() {
  return (
    <svg className={styles.searchIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
    </svg>
  )
}