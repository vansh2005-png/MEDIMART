const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '')

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })

  if (!res.ok) {
    const errorBody = await res.json().catch(() => null)
    const message =
      errorBody?.detail ||
      errorBody?.message ||
      `Request failed with status ${res.status}`
    throw new Error(message)
  }

  return res.json()
}

export const api = {
  products: {
    list: (params = {}) => {
      const q = new URLSearchParams()
      if (params.category) q.set('category', params.category)
      if (params.search)   q.set('search', params.search)
      return request(`/products${q.toString() ? '?' + q : ''}`)
    },
    get: (id) => request(`/products/${id}`),
    categories: () => request('/products/categories'),
  },
  orders: {
    create: (body) => request('/orders', { method: 'POST', body: JSON.stringify(body) }),
    get: (id) => request(`/orders/${id}`),
  },
}