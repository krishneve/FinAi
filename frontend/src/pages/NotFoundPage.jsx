import { useNavigate } from 'react-router-dom'

export default function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center glass rounded-2xl p-12 max-w-sm mx-4">
        <p className="font-display text-7xl font-bold text-brand-500 mb-4">404</p>
        <h1 className="font-display text-xl font-bold text-white mb-2">Page not found</h1>
        <p className="text-gray-400 text-sm mb-6">The page you're looking for doesn't exist.</p>
        <button
          onClick={() => navigate('/dashboard')}
          className="bg-brand-500 hover:bg-brand-600 text-white px-6 py-2.5 rounded-xl text-sm transition">
          Go to Dashboard
        </button>
      </div>
    </div>
  )
}
