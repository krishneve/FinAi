import { useEffect, useState } from 'react'
import { mlApi } from '../services/api'
import { TrendingUp, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import toast from 'react-hot-toast'

const fmt = (n) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n || 0)

const METHOD_LABEL = {
  prophet:          'Facebook Prophet ML',
  weighted_average: 'Weighted Average',
  average:          'Statistical Average',
}

export default function ForecastPage() {
  const [forecast, setForecast] = useState(null)
  const [loading,  setLoading]  = useState(true)

  const load = () => {
    setLoading(true)
    mlApi.forecast()
      .then(r => setForecast(r.data))
      .catch(() => toast.error('Failed to load forecast'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  if (loading) return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center">
        <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-gray-400 text-sm">Running forecast model...</p>
      </div>
    </div>
  )

  if (!forecast || forecast.method === 'no_data' || !forecast.predicted_amount) return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center glass rounded-2xl p-10 max-w-sm">
        <TrendingUp size={40} className="text-brand-500 mx-auto mb-4" />
        <h2 className="font-display text-xl font-bold text-white mb-2">No forecast yet</h2>
        <p className="text-gray-400 text-sm mb-4">Upload your transactions CSV first, then come back here.</p>
        <button onClick={load} className="flex items-center gap-2 bg-brand-500 text-white px-4 py-2 rounded-xl text-sm mx-auto transition hover:bg-brand-600">
          <RefreshCw size={14} /> Try Again
        </button>
      </div>
    </div>
  )

  const { predicted_amount, upper_bound, lower_bound, method } = forecast
  const savingTarget = predicted_amount * 0.15
  const barData = [
    { label: 'Low',       value: lower_bound,     fill: '#22c55e' },
    { label: 'Predicted', value: predicted_amount, fill: '#3b82f6' },
    { label: 'High',      value: upper_bound,      fill: '#f59e0b' },
  ]

  return (
    <div className="flex-1 p-6 overflow-y-auto space-y-6">
      <div className="flex items-center justify-between fade-up">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Spending Forecast</h1>
          <p className="text-gray-400 text-sm mt-1">
            Powered by {METHOD_LABEL[method] || 'ML Model'}
          </p>
        </div>
        <button onClick={load} className="flex items-center gap-2 bg-dark-700 hover:bg-dark-600 border border-white/10 text-gray-400 hover:text-white text-sm px-4 py-2.5 rounded-xl transition">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Main Forecast Card */}
      <div className="glass rounded-2xl p-8 text-center glow-green fade-up">
        <p className="text-gray-400 text-sm mb-2">Predicted Next Month Spending</p>
        <p className="font-display text-5xl font-bold text-white mb-4">
          ₹{fmt(predicted_amount)}
        </p>
        <div className="flex items-center justify-center gap-8 text-xs text-gray-400">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />
            Low: ₹{fmt(lower_bound)}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" />
            High: ₹{fmt(upper_bound)}
          </span>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="glass rounded-2xl p-5 fade-up">
        <h3 className="font-display font-semibold text-white mb-4">Forecast Range</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={barData} barSize={60}>
            <XAxis dataKey="label" tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
            <Tooltip
              contentStyle={{ background: '#1a1a24', border: '1px solid #2e2e42', borderRadius: 12, color: '#fff' }}
              formatter={v => [`₹${fmt(v)}`]}
            />
            <Bar dataKey="value" radius={[8, 8, 0, 0]}>
              {barData.map((d, i) => <Cell key={i} fill={d.fill} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Saving Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 fade-up">
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle size={18} className="text-brand-400" />
            <h3 className="font-semibold text-white text-sm">Saving Target</h3>
          </div>
          <p className="font-display text-2xl font-bold text-brand-400 mb-1">₹{fmt(savingTarget)}</p>
          <p className="text-gray-400 text-xs">Save 15% of predicted spending next month</p>
        </div>
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={18} className="text-yellow-400" />
            <h3 className="font-semibold text-white text-sm">Budget Alert</h3>
          </div>
          <p className="font-display text-2xl font-bold text-yellow-400 mb-1">₹{fmt(upper_bound)}</p>
          <p className="text-gray-400 text-xs">Set this as your monthly spending limit</p>
        </div>
      </div>
    </div>
  )
}
