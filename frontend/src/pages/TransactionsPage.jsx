import { useEffect, useState, useRef } from 'react'
import { txApi } from '../services/api'
import { Upload, Plus, Trash2, ArrowUpRight, ArrowDownRight, Search } from 'lucide-react'
import toast from 'react-hot-toast'

const fmt = (n) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n)

const CATEGORIES = ['All','Food','Transport','Shopping','Entertainment','Bills & Utilities','EMI & Finance','Health','Education','Travel','Investment','Income','Cash','Other']

export default function TransactionsPage() {
  const [txs,      setTxs]      = useState([])
  const [loading,  setLoading]  = useState(true)
  const [uploading,setUploading]= useState(false)
  const [search,   setSearch]   = useState('')
  const [catFilter,setCatFilter]= useState('All')
  const [showAdd,  setShowAdd]  = useState(false)
  const [form,     setForm]     = useState({ date: '', description: '', amount: '', type: 'expense', category: '' })
  const fileRef = useRef()

  const load = () => {
    setLoading(true)
    txApi.getAll().then(r => setTxs(r.data)).catch(() => toast.error('Failed to load')).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    try {
      const res = await txApi.upload(file)
      toast.success(res.data.message)
      load()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Upload failed')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this transaction?')) return
    await txApi.delete(id)
    setTxs(txs.filter(t => t.id !== id))
    toast.success('Deleted')
  }

  const handleAdd = async (e) => {
    e.preventDefault()
    try {
      await txApi.add(form)
      toast.success('Transaction added')
      setShowAdd(false)
      setForm({ date: '', description: '', amount: '', type: 'expense', category: '' })
      load()
    } catch { toast.error('Failed to add') }
  }

  const filtered = txs.filter(t => {
    const matchSearch = t.description.toLowerCase().includes(search.toLowerCase())
    const matchCat    = catFilter === 'All' || t.category === catFilter
    return matchSearch && matchCat
  })

  return (
    <div className="flex-1 p-6 overflow-y-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between fade-up">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Transactions</h1>
          <p className="text-gray-400 text-sm mt-1">{txs.length} total transactions</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => fileRef.current.click()}
            disabled={uploading}
            className="flex items-center gap-2 bg-dark-700 hover:bg-dark-600 border border-white/10 text-white text-sm px-4 py-2.5 rounded-xl transition"
          >
            <Upload size={15} />
            {uploading ? 'Uploading...' : 'Upload CSV'}
          </button>
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white text-sm px-4 py-2.5 rounded-xl transition"
          >
            <Plus size={15} /> Add
          </button>
        </div>
        <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleUpload} />
      </div>

      {/* CSV Format Hint */}
      <div className="glass rounded-xl p-3 text-xs text-gray-400 fade-up">
        📋 CSV format: <span className="text-brand-400 font-mono">date, description, amount</span> — positive amounts = income, negative = expense
      </div>

      {/* Add Form */}
      {showAdd && (
        <div className="glass rounded-2xl p-5 fade-up">
          <h3 className="font-semibold text-white mb-4">Add Transaction</h3>
          <form onSubmit={handleAdd} className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <input required type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})}
              className="bg-dark-700 border border-dark-500 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-500" />
            <input required type="text" placeholder="Description" value={form.description} onChange={e => setForm({...form, description: e.target.value})}
              className="bg-dark-700 border border-dark-500 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-500 col-span-2 md:col-span-1" />
            <input required type="number" placeholder="Amount" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})}
              className="bg-dark-700 border border-dark-500 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-500" />
            <select value={form.type} onChange={e => setForm({...form, type: e.target.value})}
              className="bg-dark-700 border border-dark-500 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-500">
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
            <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}
              className="bg-dark-700 border border-dark-500 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-500">
              <option value="">Auto-categorize (AI)</option>
              {CATEGORIES.filter(c => c !== 'All').map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <div className="flex gap-2">
              <button type="submit" className="flex-1 bg-brand-500 hover:bg-brand-600 text-white text-sm rounded-xl py-2 transition">Save</button>
              <button type="button" onClick={() => setShowAdd(false)} className="flex-1 bg-dark-700 text-gray-400 text-sm rounded-xl py-2 transition">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-3 fade-up flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search transactions..."
            className="w-full bg-dark-700 border border-dark-500 rounded-xl pl-9 pr-4 py-2.5 text-white text-sm focus:outline-none focus:border-brand-500"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['All', 'Food', 'Shopping', 'Entertainment', 'Transport', 'Income'].map(c => (
            <button
              key={c}
              onClick={() => setCatFilter(c)}
              className={`px-3 py-2 rounded-xl text-xs font-medium transition ${catFilter === c ? 'bg-brand-500 text-white' : 'bg-dark-700 text-gray-400 hover:text-white'}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="glass rounded-2xl overflow-hidden fade-up">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-500 text-sm">
            {txs.length === 0 ? 'No transactions yet. Upload a CSV to start!' : 'No transactions match your filter.'}
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                {['Date', 'Description', 'Category', 'Type', 'Amount', ''].map(h => (
                  <th key={h} className="text-left text-xs text-gray-500 font-medium px-5 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(tx => (
                <tr key={tx.id} className="border-b border-white/5 last:border-0 hover:bg-white/2 transition">
                  <td className="px-5 py-3.5 text-gray-400 text-xs">{tx.date}</td>
                  <td className="px-5 py-3.5 text-white text-sm max-w-xs truncate">{tx.description}</td>
                  <td className="px-5 py-3.5">
                    <span className="text-xs bg-dark-600 text-gray-300 px-2.5 py-1 rounded-lg">{tx.category}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`flex items-center gap-1 text-xs w-fit ${tx.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                      {tx.type === 'income' ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                      {tx.type}
                    </span>
                  </td>
                  <td className={`px-5 py-3.5 text-sm font-semibold ${tx.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                    {tx.type === 'income' ? '+' : '-'}₹{fmt(tx.amount)}
                  </td>
                  <td className="px-5 py-3.5">
                    <button onClick={() => handleDelete(tx.id)} className="text-gray-600 hover:text-red-400 transition">
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
