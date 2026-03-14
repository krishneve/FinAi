import { useEffect, useState } from 'react'
import { dashApi } from '../services/api'
import { TrendingUp, TrendingDown, Wallet, PiggyBank, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import {
  AreaChart, Area, PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import toast from 'react-hot-toast'

const COLORS = ['#22c55e','#3b82f6','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#ec4899','#14b8a6']

const fmt = (n) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n)

export default function DashboardPage() {
  const [stats,   setStats]   = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashApi.stats()
      .then(r => setStats(r.data))
      .catch(() => toast.error('Failed to load stats'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center">
        <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-gray-400 text-sm">Loading your dashboard...</p>
      </div>
    </div>
  )

  if (!stats) return null

  const statCards = [
    { label: 'Total Balance',  value: `₹${fmt(stats.balance)}`,       icon: Wallet,      color: 'brand', change: null },
    { label: 'Total Income',   value: `₹${fmt(stats.total_income)}`,  icon: TrendingUp,  color: 'green', change: null },
    { label: 'Total Expenses', value: `₹${fmt(stats.total_expense)}`, icon: TrendingDown,color: 'red',   change: null },
    { label: 'Savings Rate',   value: `${stats.savings_rate}%`,        icon: PiggyBank,   color: 'blue',  change: null },
  ]

  const pieData = Object.entries(stats.category_breakdown || {}).map(([name, value]) => ({ name, value }))

  const trendData = Object.entries(stats.monthly_trend || {}).map(([month, d]) => ({
    month: month.slice(5) + '/' + month.slice(2, 4),
    Income: d.income,
    Expenses: d.expense
  }))

  const colorMap = { brand: 'text-brand-400 bg-brand-500/10', green: 'text-green-400 bg-green-500/10', red: 'text-red-400 bg-red-500/10', blue: 'text-blue-400 bg-blue-500/10' }

  return (
    <div className="flex-1 p-6 overflow-y-auto space-y-6">
      {/* Header */}
      <div className="fade-up">
        <h1 className="font-display text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-400 text-sm mt-1">{stats.total_transactions} transactions tracked</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 fade-up">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-gray-400 text-xs font-medium">{label}</span>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colorMap[color]}`}>
                <Icon size={16} />
              </div>
            </div>
            <p className="font-display text-xl font-bold text-white">{value}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Area Chart - Monthly Trend */}
        <div className="glass rounded-2xl p-5">
          <h3 className="font-display font-semibold text-white mb-4">Monthly Trend</h3>
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="incG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#22c55e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v/1000}k`} />
                <Tooltip
                  contentStyle={{ background: '#1a1a24', border: '1px solid #2e2e42', borderRadius: 12, color: '#fff' }}
                  formatter={v => [`₹${fmt(v)}`]}
                />
                <Area type="monotone" dataKey="Income"   stroke="#22c55e" fill="url(#incG)" strokeWidth={2} />
                <Area type="monotone" dataKey="Expenses" stroke="#ef4444" fill="url(#expG)" strokeWidth={2} />
                <Legend wrapperStyle={{ color: '#9ca3af', fontSize: 12 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex items-center justify-center text-gray-500 text-sm">
              No data yet — upload a CSV to get started
            </div>
          )}
        </div>

        {/* Pie Chart - Categories */}
        <div className="glass rounded-2xl p-5">
          <h3 className="font-display font-semibold text-white mb-4">Spending by Category</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#1a1a24', border: '1px solid #2e2e42', borderRadius: 12, color: '#fff' }}
                  formatter={v => [`₹${fmt(v)}`]}
                />
                <Legend wrapperStyle={{ color: '#9ca3af', fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex items-center justify-center text-gray-500 text-sm">
              No expense data yet
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="glass rounded-2xl p-5">
        <h3 className="font-display font-semibold text-white mb-4">Recent Transactions</h3>
        {stats.recent_transactions?.length > 0 ? (
          <div className="space-y-3">
            {stats.recent_transactions.map(tx => (
              <div key={tx.id} className="flex items-center gap-4 py-2 border-b border-white/5 last:border-0">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${tx.type === 'income' ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                  {tx.type === 'income' ? <ArrowUpRight size={16} className="text-green-400" /> : <ArrowDownRight size={16} className="text-red-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{tx.description}</p>
                  <p className="text-gray-500 text-xs">{tx.date} · {tx.category}</p>
                </div>
                <span className={`text-sm font-semibold ${tx.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                  {tx.type === 'income' ? '+' : '-'}₹{fmt(tx.amount)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-sm text-center py-6">No transactions yet. Upload a CSV to get started!</p>
        )}
      </div>
    </div>
  )
}
