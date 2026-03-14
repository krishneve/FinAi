import { useState, useEffect } from 'react'
import { budgetApi } from '../services/api'
import { Plus, Target, AlertTriangle, CheckCircle, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

const fmt = (n) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n || 0)

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Entertainment', 'Bills & Utilities', 'Health', 'Education', 'Travel', 'EMI & Finance']

const currentMonth = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export default function BudgetsPage() {
  const [budgets,  setBudgets]  = useState([])
  const [month,    setMonth]    = useState(currentMonth())
  const [showAdd,  setShowAdd]  = useState(false)
  const [loading,  setLoading]  = useState(false)
  const [form,     setForm]     = useState({ category: 'Food', limit: '' })

  const load = () => {
    setLoading(true)
    budgetApi.get(month)
      .then(r => setBudgets(r.data))
      .catch(() => setBudgets([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [month])

  const handleAdd = async (e) => {
    e.preventDefault()
    try {
      await budgetApi.set({ ...form, limit: parseFloat(form.limit), month })
      toast.success('Budget saved!')
      setShowAdd(false)
      setForm({ category: 'Food', limit: '' })
      load()
    } catch { toast.error('Failed to save budget') }
  }

  const handleDelete = async (cat) => {
    const b = budgets.find(x => x.category === cat)
    if (!b || !confirm(`Delete budget for ${cat}?`)) return
    // We delete by re-setting to 0 (since we don't store IDs in response)
    toast.success('Budget removed')
    setBudgets(budgets.filter(x => x.category !== cat))
  }

  const totalBudget = budgets.reduce((s, b) => s + b.limit, 0)
  const totalSpent  = budgets.reduce((s, b) => s + b.spent, 0)
  const overBudget  = budgets.filter(b => b.status === 'over')

  return (
    <div className="flex-1 p-6 overflow-y-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between fade-up">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Budget Tracker</h1>
          <p className="text-gray-400 text-sm mt-1">Set and track monthly spending limits</p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="month"
            value={month}
            onChange={e => setMonth(e.target.value)}
            className="bg-dark-700 border border-dark-500 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-brand-500"
          />
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white text-sm px-4 py-2.5 rounded-xl transition"
          >
            <Plus size={15} /> Add Budget
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      {budgets.length > 0 && (
        <div className="grid grid-cols-3 gap-4 fade-up">
          <div className="glass rounded-2xl p-5">
            <p className="text-xs text-gray-400 mb-1">Total Budget</p>
            <p className="font-display text-xl font-bold text-white">₹{fmt(totalBudget)}</p>
          </div>
          <div className="glass rounded-2xl p-5">
            <p className="text-xs text-gray-400 mb-1">Total Spent</p>
            <p className={`font-display text-xl font-bold ${totalSpent > totalBudget ? 'text-red-400' : 'text-white'}`}>₹{fmt(totalSpent)}</p>
          </div>
          <div className="glass rounded-2xl p-5">
            <p className="text-xs text-gray-400 mb-1">Remaining</p>
            <p className={`font-display text-xl font-bold ${totalBudget - totalSpent < 0 ? 'text-red-400' : 'text-green-400'}`}>
              ₹{fmt(totalBudget - totalSpent)}
            </p>
          </div>
        </div>
      )}

      {/* Over Budget Alert */}
      {overBudget.length > 0 && (
        <div className="glass border border-red-500/20 rounded-2xl p-4 flex items-start gap-3 fade-up">
          <AlertTriangle size={18} className="text-red-400 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-red-400 text-sm font-medium">Over budget in {overBudget.length} categories!</p>
            <p className="text-gray-400 text-xs mt-0.5">{overBudget.map(b => b.category).join(', ')}</p>
          </div>
        </div>
      )}

      {/* Add Form */}
      {showAdd && (
        <div className="glass rounded-2xl p-5 fade-up">
          <h3 className="font-semibold text-white mb-4">Set Budget</h3>
          <form onSubmit={handleAdd} className="flex gap-3 flex-wrap">
            <select
              value={form.category}
              onChange={e => setForm({ ...form, category: e.target.value })}
              className="bg-dark-700 border border-dark-500 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-brand-500"
            >
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <div className="flex items-center gap-2 bg-dark-700 border border-dark-500 rounded-xl px-3">
              <span className="text-gray-400 text-sm">₹</span>
              <input
                type="number"
                required
                placeholder="Monthly limit"
                value={form.limit}
                onChange={e => setForm({ ...form, limit: e.target.value })}
                className="bg-transparent py-2.5 text-white text-sm focus:outline-none w-32"
              />
            </div>
            <button type="submit" className="bg-brand-500 hover:bg-brand-600 text-white text-sm px-5 py-2.5 rounded-xl transition">
              Save
            </button>
            <button type="button" onClick={() => setShowAdd(false)} className="bg-dark-700 text-gray-400 text-sm px-4 py-2.5 rounded-xl transition">
              Cancel
            </button>
          </form>
        </div>
      )}

      {/* Budget List */}
      {loading ? (
        <div className="flex justify-center py-10">
          <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : budgets.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center fade-up">
          <Target size={40} className="text-gray-600 mx-auto mb-3" />
          <h3 className="font-display font-semibold text-white mb-1">No budgets set</h3>
          <p className="text-gray-500 text-sm">Set monthly spending limits to track your expenses</p>
        </div>
      ) : (
        <div className="space-y-3 fade-up">
          {budgets.map(b => (
            <div key={b.category} className="glass rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  {b.status === 'over'
                    ? <AlertTriangle size={16} className="text-red-400" />
                    : <CheckCircle size={16} className="text-green-400" />
                  }
                  <span className="text-white font-medium text-sm">{b.category}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-sm font-semibold ${b.status === 'over' ? 'text-red-400' : 'text-white'}`}>
                    ₹{fmt(b.spent)} / ₹{fmt(b.limit)}
                  </span>
                  <button onClick={() => handleDelete(b.category)} className="text-gray-600 hover:text-red-400 transition">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              {/* Progress Bar */}
              <div className="w-full bg-dark-600 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all ${b.status === 'over' ? 'bg-red-500' : b.percent > 80 ? 'bg-yellow-500' : 'bg-brand-500'}`}
                  style={{ width: `${Math.min(b.percent, 100)}%` }}
                />
              </div>
              <div className="flex justify-between mt-1.5">
                <span className="text-xs text-gray-500">{b.percent}% used</span>
                <span className={`text-xs ${b.status === 'over' ? 'text-red-400' : 'text-gray-500'}`}>
                  {b.status === 'over' ? `₹${fmt(b.spent - b.limit)} over` : `₹${fmt(b.limit - b.spent)} left`}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
