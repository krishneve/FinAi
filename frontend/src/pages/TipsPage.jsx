import { useState } from 'react'
import { mlApi } from '../services/api'
import { Lightbulb, RefreshCw, Sparkles, TrendingDown } from 'lucide-react'
import toast from 'react-hot-toast'

const categoryIcons = {
  Food:              '🍕',
  Shopping:          '🛍️',
  Entertainment:     '🎬',
  Transport:         '🚗',
  Health:            '💊',
  'Bills & Utilities':'💡',
  'EMI & Finance':   '💳',
  Travel:            '✈️',
  Investment:        '📈',
  Savings:           '🏦',
  General:           '💡',
}

const fmt = (n) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n || 0)

export default function TipsPage() {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(false)
  const [fetched, setFetched] = useState(false)

  const loadTips = async () => {
    setLoading(true)
    try {
      const res = await mlApi.tips()
      setData(res.data)
      setFetched(true)
      toast.success('AI tips generated! ✨')
    } catch {
      toast.error('Failed to generate tips. Check your Grok API key.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex-1 p-6 overflow-y-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between fade-up">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">AI Saving Tips</h1>
          <p className="text-gray-400 text-sm mt-1">Personalized advice powered by Grok AI</p>
        </div>
        <button
          onClick={loadTips}
          disabled={loading}
          className="flex items-center gap-2 bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white text-sm px-4 py-2.5 rounded-xl transition glow-green"
        >
          {loading ? (
            <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Analyzing...</>
          ) : (
            <><Sparkles size={15} /> {fetched ? 'Regenerate' : 'Generate Tips'}</>
          )}
        </button>
      </div>

      {/* Empty state */}
      {!fetched && !loading && (
        <div className="glass rounded-2xl p-12 text-center fade-up">
          <div className="w-16 h-16 bg-brand-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Lightbulb size={32} className="text-brand-400" />
          </div>
          <h2 className="font-display text-xl font-bold text-white mb-2">Get AI-Powered Tips</h2>
          <p className="text-gray-400 text-sm mb-6 max-w-sm mx-auto">
            Grok AI will analyze your spending patterns and give you 5 personalized, actionable saving tips.
          </p>
          <button
            onClick={loadTips}
            className="inline-flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white px-6 py-3 rounded-xl transition"
          >
            <Sparkles size={16} /> Generate My Tips
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="glass rounded-2xl p-12 text-center fade-up">
          <div className="w-12 h-12 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white font-medium mb-1">Grok is analyzing your finances...</p>
          <p className="text-gray-400 text-sm">This may take a few seconds</p>
        </div>
      )}

      {/* Tips */}
      {fetched && data && !loading && (
        <>
          {/* Summary Bar */}
          <div className="grid grid-cols-3 gap-4 fade-up">
            <div className="glass rounded-xl p-4 text-center">
              <p className="text-xs text-gray-400 mb-1">Total Income</p>
              <p className="font-display text-lg font-bold text-green-400">₹{fmt(data.summary?.income)}</p>
            </div>
            <div className="glass rounded-xl p-4 text-center">
              <p className="text-xs text-gray-400 mb-1">Total Expense</p>
              <p className="font-display text-lg font-bold text-red-400">₹{fmt(data.summary?.expense)}</p>
            </div>
            <div className="glass rounded-xl p-4 text-center">
              <p className="text-xs text-gray-400 mb-1">Savings Rate</p>
              <p className={`font-display text-lg font-bold ${data.summary?.savings_rate >= 20 ? 'text-brand-400' : 'text-yellow-400'}`}>
                {data.summary?.savings_rate?.toFixed(1)}%
              </p>
            </div>
          </div>

          {/* Tips Grid */}
          <div className="space-y-4 fade-up">
            <h2 className="font-display font-semibold text-white">Your Personalized Tips</h2>
            {data.tips?.map((tip, i) => (
              <div key={i} className="glass rounded-2xl p-5 hover:border-brand-500/30 border border-transparent transition">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-dark-600 rounded-xl flex items-center justify-center text-xl flex-shrink-0">
                    {categoryIcons[tip.category] || '💡'}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-xs bg-brand-500/15 text-brand-400 px-2.5 py-0.5 rounded-full font-medium">
                        {tip.category}
                      </span>
                      <span className="text-xs text-gray-600">Tip #{i + 1}</span>
                    </div>
                    <p className="text-gray-200 text-sm leading-relaxed">{tip.tip}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Disclaimer */}
          <p className="text-xs text-gray-600 text-center fade-up">
            Tips are AI-generated based on your spending data. Always consult a financial advisor for major decisions.
          </p>
        </>
      )}
    </div>
  )
}
