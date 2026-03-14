export default function StatCard({ label, value, icon: Icon, color = 'brand', sub = '' }) {
  const colorMap = {
    brand: 'text-brand-400 bg-brand-500/10',
    green: 'text-green-400 bg-green-500/10',
    red:   'text-red-400   bg-red-500/10',
    blue:  'text-blue-400  bg-blue-500/10',
    yellow:'text-yellow-400 bg-yellow-500/10',
  }
  return (
    <div className="glass rounded-2xl p-5 hover:border-white/10 border border-transparent transition">
      <div className="flex items-center justify-between mb-3">
        <span className="text-gray-400 text-xs font-medium">{label}</span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colorMap[color]}`}>
          <Icon size={16} />
        </div>
      </div>
      <p className="font-display text-xl font-bold text-white">{value}</p>
      {sub && <p className="text-gray-500 text-xs mt-1">{sub}</p>}
    </div>
  )
}
