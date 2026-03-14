import { useState } from 'react'
import useAuthStore from '../store/authStore'
import { txApi } from '../services/api'
import { User, Mail, Shield, Trash2, Download, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { user, logout } = useAuthStore()
  const navigate         = useNavigate()
  const [tab, setTab]    = useState('profile')

  const handleExport = async () => {
    try {
      const res = await txApi.getAll()
      const txs = res.data
      if (!txs.length) { toast.error('No transactions to export'); return }
      const csv = [
        'date,description,amount,type,category',
        ...txs.map(t => `${t.date},"${t.description}",${t.amount},${t.type},${t.category}`)
      ].join('\n')
      const blob = new Blob([csv], { type: 'text/csv' })
      const url  = URL.createObjectURL(blob)
      const a    = document.createElement('a')
      a.href = url; a.download = 'my_transactions.csv'; a.click()
      URL.revokeObjectURL(url)
      toast.success('Exported successfully!')
    } catch {
      toast.error('Export failed')
    }
  }

  const handleDeleteAll = async () => {
    if (!confirm('Delete ALL transactions? This cannot be undone.')) return
    try {
      await txApi.deleteAll()
      toast.success('All transactions deleted')
    } catch {
      toast.error('Failed to delete')
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
    toast.success('Logged out')
  }

  return (
    <div className="flex-1 p-6 overflow-y-auto">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="fade-up">
          <h1 className="font-display text-2xl font-bold text-white">Profile & Settings</h1>
          <p className="text-gray-400 text-sm mt-1">Manage your account</p>
        </div>

        {/* Avatar Card */}
        <div className="glass rounded-2xl p-6 flex items-center gap-5 fade-up">
          <div className="w-16 h-16 bg-gradient-to-br from-brand-500 to-blue-600 rounded-2xl flex items-center justify-center flex-shrink-0">
            <span className="text-white text-2xl font-bold font-display">
              {user?.name?.[0]?.toUpperCase()}
            </span>
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-white">{user?.name}</h2>
            <p className="text-gray-400 text-sm">{user?.email}</p>
            <span className="inline-block mt-1 text-xs bg-brand-500/15 text-brand-400 px-2.5 py-0.5 rounded-full">Free Plan</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-dark-800 rounded-xl fade-up">
          {['profile', 'data', 'security'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium capitalize transition ${tab === t ? 'bg-dark-600 text-white' : 'text-gray-400 hover:text-white'}`}>
              {t}
            </button>
          ))}
        </div>

        {tab === 'profile' && (
          <div className="glass rounded-2xl p-6 space-y-3 fade-up">
            <h3 className="font-semibold text-white">Account Info</h3>
            <div className="flex items-center gap-3 p-3 bg-dark-700 rounded-xl">
              <User size={16} className="text-gray-400" />
              <div>
                <p className="text-xs text-gray-500">Full Name</p>
                <p className="text-white text-sm">{user?.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-dark-700 rounded-xl">
              <Mail size={16} className="text-gray-400" />
              <div>
                <p className="text-xs text-gray-500">Email</p>
                <p className="text-white text-sm">{user?.email}</p>
              </div>
            </div>
          </div>
        )}

        {tab === 'data' && (
          <div className="glass rounded-2xl p-6 space-y-3 fade-up">
            <h3 className="font-semibold text-white">Your Data</h3>
            <button onClick={handleExport}
              className="w-full flex items-center gap-3 p-4 bg-dark-700 hover:bg-dark-600 rounded-xl transition group">
              <div className="w-9 h-9 bg-brand-500/10 rounded-lg flex items-center justify-center">
                <Download size={16} className="text-brand-400" />
              </div>
              <div className="text-left">
                <p className="text-white text-sm font-medium">Export Transactions</p>
                <p className="text-gray-500 text-xs">Download all transactions as CSV</p>
              </div>
            </button>
            <div className="p-4 border border-red-500/20 rounded-xl bg-red-500/5">
              <p className="text-red-400 text-sm font-medium mb-1">Danger Zone</p>
              <p className="text-gray-500 text-xs mb-3">Permanently delete all your transaction data. This cannot be undone.</p>
              <button onClick={handleDeleteAll}
                className="text-xs bg-red-500/20 hover:bg-red-500/30 text-red-400 px-3 py-1.5 rounded-lg transition">
                Delete All Transactions
              </button>
            </div>
          </div>
        )}

        {tab === 'security' && (
          <div className="glass rounded-2xl p-6 space-y-3 fade-up">
            <h3 className="font-semibold text-white">Security</h3>
            <div className="flex items-center gap-3 p-3 bg-dark-700 rounded-xl">
              <Shield size={16} className="text-green-400" />
              <div>
                <p className="text-white text-sm">JWT Authentication</p>
                <p className="text-gray-500 text-xs">Your session is secured with JWT tokens</p>
              </div>
              <span className="ml-auto text-xs text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full">Active</span>
            </div>
            <button onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-sm font-medium transition">
              <LogOut size={15} /> Sign Out
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
