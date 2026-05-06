'use client'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'

const COLORS = ['#16a34a','#d97706','#dc2626','#9ca3af']

export default function VitalityChart({ dist }: { dist: Record<string, number> }) {
  const data = [
    { name: 'Active',  value: dist.active  },
    { name: 'Dormant', value: dist.dormant },
    { name: 'Closed',  value: dist.closed  },
    { name: 'Unknown', value: dist.unknown },
  ].filter(d => d.value > 0)

  return (
    <div className="mt-4 h-48">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={2} dataKey="value">
            {data.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
          </Pie>
          <Tooltip formatter={(v) => (v as number).toLocaleString()} contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: 8, fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
