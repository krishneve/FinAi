import { Upload } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function EmptyState({ title = 'No data yet', desc = 'Upload a CSV to get started', showUpload = true }) {
  const navigate = useNavigate()
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center">
      <div className="w-14 h-14 bg-dark-600 rounded-2xl flex items-center justify-center mb-4">
        <Upload size={24} className="text-gray-500" />
      </div>
      <h3 className="font-display font-semibold text-white mb-1">{title}</h3>
      <p className="text-gray-500 text-sm mb-4">{desc}</p>
      {showUpload && (
        <button
          onClick={() => navigate('/transactions')}
          className="text-sm bg-brand-500 hover:bg-brand-600 text-white px-4 py-2 rounded-xl transition">
          Upload Transactions
        </button>
      )}
    </div>
  )
}
