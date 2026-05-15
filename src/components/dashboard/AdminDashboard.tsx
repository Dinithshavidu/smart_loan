import * as React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertCircle, 
  Clock, 
  CheckCircle2,
  MoreVertical,
  ArrowUpRight,
  ShieldAlert
} from 'lucide-react';
import { cn, formatCurrency } from '@/src/lib/utils';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

const chartData = [
  { name: 'Mon', amount: 12000 },
  { name: 'Tue', amount: 19000 },
  { name: 'Wed', amount: 15000 },
  { name: 'Thu', amount: 22000 },
  { name: 'Fri', amount: 30000 },
  { name: 'Sat', amount: 25000 },
  { name: 'Sun', amount: 28000 },
];

import { useNavigate } from 'react-router-dom';

export function AdminDashboard() {
  const navigate = useNavigate();
  return (
    <div className="flex space-x-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-1 flex-col space-y-6">
        {/* Dash Switcher for Demo */}
        <div className="flex space-x-4 mb-2">
          <button onClick={() => navigate('/')} className="text-[10px] font-bold bg-white border px-3 py-1 rounded shadow-sm hover:bg-slate-50">ADMIN VIEW</button>
          <button onClick={() => navigate('/provider')} className="text-[10px] font-bold bg-white border px-3 py-1 rounded shadow-sm hover:bg-slate-50">PROVIDER VIEW</button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-4">
          <StatCard 
            title="Active Portfolio" 
            value={formatCurrency(482900)} 
            trend="+12.5% from last month" 
            trendType="up" 
          />
          <StatCard 
            title="Collection Rate" 
            value="94.2%" 
            trend="Above target" 
            trendType="neutral" 
          />
          <StatCard 
            title="Overdue Count" 
            value="18" 
            trend="3 Critical" 
            trendType="down" 
          />
          <StatCard 
            title="Pending Approvals" 
            value="12" 
            trend="Awaiting Provider" 
            trendType="neutral" 
          />
        </div>

        {/* Charts & Tables */}
        <div className="flex-1 min-h-[400px] rounded-xl bg-white border border-slate-200 flex flex-col shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <h4 className="text-sm font-bold flex items-center">
              <TrendingUp className="mr-2 h-4 w-4 text-emerald-500" />
              Recent Loan Requests
            </h4>
            <div className="flex space-x-2">
              <button className="text-[10px] bg-slate-100 px-2 py-1 rounded font-bold text-slate-600">Filters</button>
              <button className="text-[10px] bg-indigo-600 px-2 py-1 rounded font-bold text-white">View All</button>
            </div>
          </div>
          
          <div className="p-4 border-b border-slate-100 bg-slate-50/30">
            <h5 className="text-[10px] uppercase font-bold text-slate-400 mb-4 tracking-widest">Portfolio Growth</h5>
            <div className="h-32 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="amount" stroke="#4f46e5" fillOpacity={1} fill="url(#colorAmount)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex-1 overflow-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-slate-50/80 backdrop-blur-sm text-slate-500 uppercase text-[10px] tracking-tighter font-bold">
                <tr className="border-b border-slate-100">
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Risk</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                <TableRow 
                  name="Kasun Priyantha" 
                  type="Long-Term" 
                  amount={12500} 
                  status="pending" 
                  risk={15} 
                />
                <TableRow 
                  name="Sunil Perera" 
                  type="Fixed Rate" 
                  amount={3200} 
                  status="active" 
                  risk={65} 
                />
                <TableRow 
                  name="Dilini Silva" 
                  type="Long-Term" 
                  amount={25000} 
                  status="overdue" 
                  risk={90} 
                />
                <TableRow 
                  name="Amara De Silva" 
                  type="Fixed Rate" 
                  amount={850} 
                  status="active" 
                  risk={10} 
                />
                <TableRow 
                  name="Nuwan Siriwardena" 
                  type="Long-Term" 
                  amount={4500} 
                  status="pending" 
                  risk={30} 
                />
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Right Sidebar Widgets */}
      <div className="flex w-72 flex-col space-y-6">
        {/* AI Insight Card */}
        <div className="rounded-xl bg-indigo-900 p-4 text-white shadow-lg overflow-hidden relative group">
          <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-indigo-500/20 blur-2xl group-hover:bg-indigo-500/30 transition-all duration-500"></div>
          <div className="flex items-center justify-between mb-4 relative z-10">
            <h4 className="text-xs font-bold flex items-center">
              <Sparkles className="mr-2 h-3.5 w-3.5 text-indigo-300" />
              AI Risk Insights
            </h4>
            <ArrowUpRight className="h-4 w-4 opacity-50" />
          </div>
          <div className="space-y-4 relative z-10">
            <div className="rounded-lg bg-white/10 p-2.5 border border-white/10">
              <p className="text-[10px] leading-relaxed">
                <span className="font-bold text-amber-400 italic">Warning:</span> Kasun Priyantha's risk score increased by <span className="font-bold text-white">12%</span> based on 3-month external trends.
              </p>
            </div>
            <div className="rounded-lg bg-white/10 p-2.5 border border-white/10">
              <p className="text-[10px] leading-relaxed">
                <span className="font-bold text-indigo-300 italic">Insight:</span> Collection efficiency in <span className="font-bold text-white">Negombo</span> is currently the highest (98.2%).
              </p>
            </div>
            <button className="w-full rounded bg-white py-2 text-[10px] font-bold text-indigo-900 hover:bg-slate-100 transition-colors">
              Run Predictive Audit
            </button>
          </div>
        </div>

        {/* Audit Log Widget */}
        <div className="flex-1 overflow-hidden rounded-xl bg-white border border-slate-200 flex flex-col shadow-sm">
          <div className="border-b border-slate-100 px-4 py-3 flex items-center justify-between">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">System Audit Log</h4>
            <Clock className="h-3.5 w-3.5 text-slate-300" />
          </div>
          <div className="flex-1 overflow-auto p-4 space-y-5">
            <LogItem 
              title="Payment Verified" 
              subtitle="Collector: Nuwan S." 
              time="10:42 AM Today" 
              color="indigo" 
            />
            <LogItem 
              title="Loan Initialized" 
              subtitle="User: Dilini Silva" 
              time="09:15 AM Today" 
              color="slate" 
            />
            <LogItem 
              title="Reschedule Req." 
              subtitle="Sunil Perera (LN-402)" 
              time="Yesterday" 
              color="amber" 
            />
            <LogItem 
              title="Admin Login" 
              subtitle="Super Admin (ID: 01)" 
              time="Yesterday" 
              color="slate" 
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, trend, trendType }: { title: string; value: string; trend: string; trendType: 'up' | 'down' | 'neutral' }) {
  return (
    <div className="rounded-xl bg-white p-4 border border-slate-200 shadow-sm hover:border-indigo-200 transition-colors group">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{title}</p>
      <h3 className="mt-1 text-xl font-bold font-mono tracking-tight group-hover:text-indigo-600 transition-colors">{value}</h3>
      <div className={cn(
        "mt-2 flex items-center text-[10px] font-semibold",
        trendType === 'up' ? "text-emerald-600" : trendType === 'down' ? "text-rose-600" : "text-amber-500"
      )}>
        {trendType === 'up' ? <TrendingUp className="mr-1 h-3 w-3" /> : trendType === 'down' ? <TrendingDown className="mr-1 h-3 w-3" /> : <Clock className="mr-1 h-3 w-3" />}
        {trend}
      </div>
    </div>
  );
}

function TableRow({ name, type, amount, status, risk }: { name: string; type: string; amount: number; status: string; risk: number }) {
  const riskColor = risk < 30 ? 'bg-emerald-500' : risk < 70 ? 'bg-amber-500' : 'bg-rose-500';
  const statusColor = status === 'active' ? 'bg-emerald-100 text-emerald-700' : status === 'overdue' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700';

  return (
    <tr className="hover:bg-slate-50/80 transition-colors group cursor-pointer">
      <td className="px-4 py-3 font-semibold text-slate-800">{name}</td>
      <td className="px-4 py-3 text-slate-500 font-medium">{type}</td>
      <td className="px-4 py-3 font-mono font-bold text-slate-700">{formatCurrency(amount)}</td>
      <td className="px-4 py-3">
        <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider", statusColor)}>
          {status}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center">
          <div className="w-16 bg-slate-100 h-1.5 rounded-full mr-2 overflow-hidden border border-slate-200">
            <div className={cn("h-full rounded-full transition-all duration-1000", riskColor)} style={{ width: `${risk}%` }}></div>
          </div>
          <span className="text-[10px] font-bold text-slate-500">{risk < 30 ? 'Low' : risk < 70 ? 'Med' : 'High'}</span>
        </div>
      </td>
      <td className="px-4 py-3">
        <button className="text-indigo-600 font-bold hover:underline text-[10px] uppercase tracking-wider">Action</button>
      </td>
    </tr>
  );
}

function LogItem({ title, subtitle, time, color }: { title: string; subtitle: string; time: string; color: string }) {
  const colorMap: any = {
    indigo: 'border-indigo-500',
    slate: 'border-slate-200',
    amber: 'border-amber-500',
    rose: 'border-rose-500'
  };
  return (
    <div className={cn("border-l-2 pl-3 py-0.5", colorMap[color] || 'border-slate-200')}>
      <p className="text-[10px] font-bold text-slate-800">{title}</p>
      <p className="text-[10px] text-slate-500">{subtitle}</p>
      <p className="text-[9px] text-slate-400 font-mono mt-1 uppercase">{time}</p>
    </div>
  );
}

const Sparkles = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path d="M12 3L14.5 8.5L20 11L14.5 13.5L12 19L9.5 13.5L4 11L9.5 8.5L12 3Z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
  </svg>
);
