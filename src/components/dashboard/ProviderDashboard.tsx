import * as React from 'react';
import { 
  Users, 
  FileText, 
  UserPlus, 
  Search, 
  CheckCircle2, 
  XCircle,
  AlertCircle
} from 'lucide-react';
import { cn, formatCurrency } from '@/src/lib/utils';

import { useNavigate } from 'react-router-dom';

export function ProviderDashboard() {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <div>
            <h2 className="text-xl font-bold tracking-tight">Loan Provider</h2>
            <p className="text-xs text-slate-500 font-medium">Dashboard Overview</p>
          </div>
          <div className="flex space-x-2 border-l pl-6 border-slate-200">
            <button onClick={() => navigate('/')} className="text-[10px] font-bold bg-white border px-3 py-1 rounded shadow-sm hover:bg-slate-50 uppercase tracking-wider">ADMIN VIEW</button>
            <button onClick={() => navigate('/provider')} className="text-[10px] font-bold bg-white border px-3 py-1 rounded shadow-sm hover:bg-slate-50 uppercase tracking-wider">PROVIDER VIEW</button>
          </div>
        </div>
        <button className="flex items-center space-x-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all">
          <UserPlus size={16} />
          <span>Register Customer</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          {/* Quick Actions */}
          <div className="grid grid-cols-3 gap-4">
            <ActionCard 
              icon={<FileText className="text-indigo-600" />} 
              label="New Loan Application" 
              count="5 New"
            />
            <ActionCard 
              icon={<Users className="text-emerald-600" />} 
              label="Manage Collectors" 
              count="8 Assigned"
            />
            <ActionCard 
              icon={<AlertCircle className="text-amber-600" />} 
              label="Pending Reschedules" 
              count="3 Pending"
            />
          </div>

          {/* Pending Approvals Table */}
          <div className="rounded-xl bg-white border border-slate-200 overflow-hidden shadow-sm">
            <div className="border-b border-slate-100 px-4 py-3 bg-slate-50/50">
              <h4 className="text-xs font-bold uppercase tracking-wider">Awaiting My Approval</h4>
            </div>
            <div className="divide-y divide-slate-100">
              <ApprovalItem 
                type="Payment" 
                amount={450} 
                customer="Kasun Priyantha" 
                collector="Nuwan S." 
                date="2h ago" 
              />
              <ApprovalItem 
                type="Loan Setup" 
                amount={15000} 
                customer="Dilini Silva" 
                collector="System" 
                date="5h ago" 
              />
              <ApprovalItem 
                type="Reschedule" 
                amount={0} 
                customer="Sunil Perera" 
                collector="Self" 
                date="Yesterday" 
              />
            </div>
            <button className="w-full py-2 text-[10px] font-bold text-slate-400 hover:text-indigo-600 transition-colors bg-slate-50/30 border-t border-slate-100">
              VIEW HISTORY
            </button>
          </div>
        </div>

        <div className="space-y-6">
          {/* Collectors Performance */}
          <div className="rounded-xl bg-white border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="px-4 py-3 border-b border-slate-100">
              <h4 className="text-xs font-bold uppercase tracking-wider">Collector Efficiency</h4>
            </div>
            <div className="p-4 space-y-4">
              <CollectorRank name="Nuwan S." rate={98} color="emerald" />
              <CollectorRank name="Rohini P." rate={85} color="indigo" />
              <CollectorRank name="Sameera D." rate={72} color="amber" />
              <CollectorRank name="Kamal W." rate={45} color="rose" />
            </div>
          </div>

          {/* Notifications Placeholder */}
          <div className="rounded-xl bg-white border border-slate-200 shadow-sm p-4">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-xs font-bold uppercase tracking-wider">Recent Alerts</h4>
              <span className="h-2 w-2 rounded-full bg-red-500"></span>
            </div>
            <div className="space-y-3">
              <p className="text-[10px] text-slate-600 leading-tight">
                <span className="font-bold">WhatsApp notification</span> failed for Dilini Silva (Invalid number).
              </p>
              <div className="h-px bg-slate-100 w-full"></div>
              <p className="text-[10px] text-slate-600 leading-tight">
                <span className="font-bold">Overdue Alert:</span> 12 customers in Gampaha region are 3+ days late.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ActionCard({ icon, label, count }: { icon: React.ReactNode; label: string; count: string }) {
  return (
    <div className="rounded-xl bg-white p-4 border border-slate-200 shadow-sm hover:border-indigo-200 transition-all cursor-pointer group">
      <div className="mb-3 p-2 bg-slate-50 w-fit rounded-lg group-hover:bg-indigo-50 transition-colors">
        {icon}
      </div>
      <p className="text-xs font-bold text-slate-800 leading-tight">{label}</p>
      <p className="mt-1 text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{count}</p>
    </div>
  );
}

function ApprovalItem({ type, amount, customer, collector, date }: { type: string; amount: number; customer: string; collector: string; date: string }) {
  return (
    <div className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors">
      <div className="flex flex-col">
        <div className="flex items-center space-x-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{type}</span>
          <span className="text-[10px] text-slate-300">•</span>
          <span className="text-[10px] font-bold text-indigo-600">{date}</span>
        </div>
        <p className="text-xs font-bold text-slate-800 mt-1">{customer}</p>
        <p className="text-[9px] text-slate-500">Submitted by: {collector}</p>
      </div>
      <div className="flex items-center space-x-4">
        {amount > 0 && <span className="text-sm font-mono font-bold text-slate-700">{formatCurrency(amount)}</span>}
        <div className="flex space-x-1">
          <button className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors">
            <CheckCircle2 size={18} />
          </button>
          <button className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors">
            <XCircle size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

function CollectorRank({ name, rate, color }: { name: string; rate: number; color: 'emerald' | 'indigo' | 'amber' | 'rose' }) {
  const colorMap = {
    emerald: 'bg-emerald-500',
    indigo: 'bg-indigo-500',
    amber: 'bg-amber-500',
    rose: 'bg-rose-500'
  };
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold text-slate-600">{name}</span>
        <span className="text-[10px] font-bold text-slate-400">{rate}%</span>
      </div>
      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
        <div className={cn("h-full rounded-full transition-all duration-1000", colorMap[color])} style={{ width: `${rate}%` }}></div>
      </div>
    </div>
  );
}
