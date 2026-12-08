import { useEffect } from 'react'
import { useGarden, gardenStore } from '../lib/store.js'

export default function Toast() {
  const toast = useGarden((s) => s.toast)
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => gardenStore.set({ toast: null }), 2600)
    return () => clearTimeout(t)
  }, [toast])
  return toast ? (
    <div className="toast" role="status" key={toast}>
      {toast}
    </div>
  ) : null
}
