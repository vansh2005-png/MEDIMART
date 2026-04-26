import { useState, useEffect, useCallback } from 'react'
import { api } from '../services/api'

export function useProducts({ category, search } = {}) {
  const [products, setProducts]   = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState(null)

  const fetchCategories = useCallback(async () => {
    try {
      const data = await api.products.categories()
      setCategories(data)
    } catch (e) {
      console.error('categories error', e)
    }
  }, [])

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await api.products.list({ category, search })
      setProducts(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [category, search])

  useEffect(() => { fetchCategories() }, [fetchCategories])
  useEffect(() => { fetchProducts() },  [fetchProducts])

  return { products, categories, loading, error, refetch: fetchProducts }
}