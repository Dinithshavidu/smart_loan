import React, { useState, useEffect } from "react";
import { 
  Users, 
  LayoutDashboard, 
  CreditCard, 
  History, 
  Bell, 
  Search, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  TrendingUp,
  User as UserIcon,
  ChevronRight,
  Sparkles,
  Command,
  ArrowUpRight,
  Wallet,
  Settings,
  LogOut,
  X,
  Trash2,
  AlertTriangle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  QueryClient, 
  QueryClientProvider, 
  useQuery, 
  useMutation, 
  useQueryClient 
} from "@tanstack/react-query";
import axios from "axios";

const queryClient = new QueryClient();

// --- Types ---
type Role = "SUPER_ADMIN" | "LOAN_PROVIDER" | "COLLECTOR" | "USER";

interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

interface Loan {
  id: string;
  customerId: string;
  customer?: { name: string; nic_number: string };
  provider?: { name: string };
  collector?: { name: string };
  loanType?: { name: string };
  loanTypeId?: string;
  amount: number;
  balance: number;
  interestRate: number;
  duration: number;
  durationType: 'DAY' | 'MONTH';
  status: string;
  installments?: any[];
  rescheduleDate?: string;
  rescheduledBy?: string;
  rescheduledByUser?: { name: string };
  rescheduledToId?: string;
  createdAt: string;
}

// --- Components ---

const Sidebar = ({ activeTab, setActiveTab, onLogout, userRole }: { activeTab: string; setActiveTab: (tab: string) => void; onLogout: () => void; userRole: string }) => {
  const menuItems = [
    { id: "dashboard", icon: LayoutDashboard, label: "Overview" },
    ...(userRole !== 'USER' ? [{ id: "loans", icon: CreditCard, label: "Loans" }] : []),
    ...(userRole === 'SUPER_ADMIN' || userRole === 'LOAN_PROVIDER' ? [{ id: "users", icon: Users, label: "Users" }] : []),
    ...(userRole === 'SUPER_ADMIN' ? [{ id: "loan-types", icon: Settings, label: "Loan Types" }] : []),
    ...(userRole === 'SUPER_ADMIN' ? [{ id: "audit", icon: History, label: "Audit Logs" }] : []),
  ];

  return (
    <aside className="w-16 border-r border-slate-200 bg-white flex flex-col items-center py-6 h-full transition-all">
      <div className="mb-10 w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center font-bold text-white shadow-lg shadow-slate-200">
        SD
      </div>
      <nav className="flex-1 flex flex-col gap-6">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`sidebar-item ${activeTab === item.id ? "active" : ""}`}
            title={item.label}
          >
            <item.icon size={22} />
          </button>
        ))}
      </nav>
      <div className="mt-auto flex flex-col gap-4 mb-4">
        <button onClick={onLogout} className="sidebar-item text-rose-500 hover:bg-rose-50 hover:text-rose-600"><LogOut size={22} /></button>
      </div>
    </aside>
  );
};

const Header = ({ onSearch, user }: { onSearch: (val: string) => void; user: any }) => {
  const [search, setSearch] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);

  useEffect(() => {
    if (search.length > 0) {
      const delay = setTimeout(async () => {
        try {
          const res = await axios.get(`/api/users/search?q=${search}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
          });
          setSuggestions(res.data);
        } catch (e) {
          setSuggestions([]);
        }
      }, 200);
      return () => clearTimeout(delay);
    } else {
      setSuggestions([]);
    }
  }, [search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (suggestions.length > 0) {
      onSearch(suggestions[0].nic_number);
    } else {
      onSearch(search);
    }
    setSuggestions([]);
  };

  return (
    <header className="h-14 border-b border-slate-200 bg-white flex items-center justify-between px-6 shrink-0 relative z-50">
      <div className="flex items-center flex-1 max-w-xl">
        <form onSubmit={handleSubmit} className="relative w-full group">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-2 pointer-events-none">
            <Search size={16} className="text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-9 pl-10 pr-4 rounded-lg bg-slate-50 border border-slate-200 focus:outline-none focus:ring-4 focus:ring-slate-100 focus:bg-white focus:border-slate-400 text-sm transition-all placeholder:text-slate-400"
            placeholder="NIC or Name..."
          />
          <AnimatePresence>
            {suggestions.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 5, scale: 0.98 }} 
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 5, scale: 0.98 }}
                className="absolute top-11 left-0 right-0 bg-white border border-slate-200 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-1 overflow-hidden"
              >
                <div className="max-h-[300px] overflow-auto">
                  {suggestions.map(u => (
                    <button 
                      key={u.id}
                      type="button"
                      onClick={() => { onSearch(u.nic_number); setSearch(""); setSuggestions([]); }}
                      className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-indigo-50 group/item transition-colors text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500 group-hover/item:bg-indigo-100 group-hover/item:text-indigo-600">
                          {u.name.substring(0, 1)}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800 group-hover/item:text-indigo-900">{u.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono group-hover/item:text-indigo-400">{u.nic_number}</p>
                        </div>
                      </div>
                      <ArrowUpRight size={12} className="text-slate-300 group-hover/item:text-indigo-300" />
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
        </button>
        <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-slate-900 leading-none">{user?.name || "User"}</p>
            <p className="text-[10px] font-medium text-slate-400 mt-1 uppercase tracking-wider">{user?.role?.replace('_', ' ') || "Guest"} • {user?.nic_number}</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center font-bold text-slate-700 text-xs shadow-sm shadow-slate-100 uppercase">
            {user?.name?.substring(0, 2) || "U"}
          </div>
        </div>
      </div>
    </header>
  );
};

const DashboardHome = ({ user, onSelectLoan }: { user: any; onSelectLoan: (id: string) => void }) => {
  const { data: stats } = useQuery({
    queryKey: ['stats', user?.id],
    queryFn: async () => {
      const res = await axios.get("/api/dashboard/stats", {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return res.data;
    },
    initialData: { activePortfolio: 0, overdueCount: 0, pendingApprovals: 0, collectionRate: 0 }
  });

  const { data: loans = [], isLoading: loansLoading } = useQuery({
    queryKey: ['loans', 'recent'],
    queryFn: async () => {
      const res = await axios.get("/api/loans", {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return Array.isArray(res.data) ? res.data : [];
    }
  });

  const loansArray = Array.isArray(loans) ? loans : [];

  if (loansLoading) {
    return (
      <div className="p-20 flex flex-col items-center justify-center text-slate-400">
        <div className="animate-spin mb-4"><Clock size={32} /></div>
        <p className="text-[10px] font-bold uppercase tracking-widest">Loading Dashboard...</p>
      </div>
    );
  }

  if (user?.role === 'USER') {
    return (
      <div className="p-6 space-y-6 overflow-auto">
        <h2 className="text-xl font-bold text-slate-800 tracking-tight leading-none mb-2">My Portfolios</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <div className="md:col-span-2 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <div className="dashboard-card bg-slate-900 text-white">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Total Outstanding</p>
                    <p className="text-2xl font-bold font-mono tracking-tight">Rs. {loansArray.reduce((acc: number, l: any) => acc + Number(l.balance), 0).toLocaleString()}</p>
                 </div>
                 <div className="dashboard-card border-indigo-100 bg-indigo-50/30">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Active Contracts</p>
                    <p className="text-2xl font-bold text-slate-900">{loansArray.filter((l: any) => l.status === 'ACTIVE').length}</p>
                 </div>
              </div>

              <div className="dashboard-card !p-0 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                   <h3 className="text-sm font-bold text-slate-800">Recent Installments</h3>
                   <Clock size={16} className="text-slate-300" />
                </div>
                <table className="w-full text-xs">
                  <tbody className="divide-y divide-slate-50">
                    {loansArray.length === 0 ? (
                      <tr>
                        <td colSpan={2} className="px-5 py-12 text-center text-slate-400 font-bold uppercase tracking-widest italic">
                          No active portfolios found
                        </td>
                      </tr>
                    ) : loansArray.map((l: any) => (
                      <tr 
                        key={l.id} 
                        className="hover:bg-slate-50/50 cursor-pointer"
                        onClick={() => onSelectLoan(l.id)}
                      >
                        <td className="px-5 py-4">
                           <p className="font-bold text-slate-700">{l.loanType?.name || 'Standard Loan'}</p>
                           <p className="text-[10px] text-slate-400 font-mono tracking-tighter">REF: #{l.id.substring(0,8)}</p>
                        </td>
                        <td className="px-5 py-4 text-right">
                           <p className="font-bold text-indigo-600 font-mono">Rs. {Number(l.balance).toLocaleString()}</p>
                           <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">{l.status}</p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
           </div>
           
           <div className="space-y-6">
              <div className="dashboard-card border-slate-200">
                 <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Support & Assistance</h4>
                 <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <p className="text-xs font-medium text-slate-600 leading-relaxed mb-3">Facing issues with payments? Connect with your assigned officer jagath.</p>
                    <button className="w-full py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-800 shadow-sm">Contact Provider</button>
                 </div>
              </div>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 overflow-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          label="Active Portfolio" 
          value={`Rs. ${stats.activePortfolio.toLocaleString()}`} 
          trend="+12.5%" 
          trendType="up"
        />
        <StatCard 
          label="Collection Rate" 
          value={`${stats.collectionRate}%`} 
          trend="Above Target" 
          trendType="up"
        />
        <StatCard 
          label="Overdue Count" 
          value={stats.overdueCount} 
          trend="3 Critical" 
          trendType="down"
        />
        <StatCard 
          label="Pending Approvals" 
          value={stats.pendingApprovals} 
          trend="Awaiting Review" 
          trendType="warn"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 dashboard-card !p-0 overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800">{user?.role === 'COLLECTOR' ? 'Assigned Recoveries' : 'Recent Loan Network Activity'}</h3>
            <button className="text-xs font-semibold text-indigo-600 hover:underline inline-center gap-1">
              View All <ChevronRight size={14} />
            </button>
          </div>
          <div className="overflow-auto">
            <table className="w-full text-xs text-left">
              <thead className="sticky top-0 bg-slate-50 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                <tr className="border-b border-slate-100 uppercase text-[10px] text-slate-400 font-bold tracking-wider">
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3 text-right">Balance</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loansArray.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400 italic">
                      No recent activity recorded
                    </td>
                  </tr>
                ) : loansArray.slice(0, 5).map((loan: any, i: number) => (
                  <tr 
                    key={i} 
                    className="hover:bg-slate-50/50 transition-colors cursor-pointer"
                    onClick={() => onSelectLoan(loan.id)}
                  >
                    <td className="px-4 py-3 text-slate-700">
                       <p className="font-bold leading-none">{loan.customer?.name}</p>
                       <p className="text-[9px] text-slate-400 mt-1 font-mono uppercase">{loan.customer?.nic_number}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-500 uppercase text-[10px] font-bold">{loan.loanType?.name || 'Standard'}</td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-slate-800">Rs. {Number(loan.balance).toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                        loan.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                      }`}>
                        {loan.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button className="text-slate-900 font-bold hover:underline">Manage</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="dashboard-card flex-1 flex flex-col !p-0 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100">
              <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400">Recovery Status Log</h4>
            </div>
            <div className="flex-1 overflow-auto p-4 space-y-4">
              <LogItem title="Installment Received" meta="Kasun P. (NIC: 82...)" time="10:42 AM Today" status="indigo" />
              <LogItem title="New Loan Issued" meta="Dilini Silva (NIC: 75...)" time="09:15 AM Today" status="slate" />
              <LogItem title="Overdue Warning" meta="Sunil Perera (LN-402)" time="Yesterday" status="amber" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, trend, trendType }: { label: string; value: string | number; trend: string; trendType: 'up' | 'down' | 'warn' }) => (
  <div className="dashboard-card group">
    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">{label}</p>
    <h3 className="text-2xl font-bold font-mono tracking-tight text-slate-800 group-hover:text-indigo-600 transition-colors uppercase">{value}</h3>
    <div className={`mt-2 flex items-center gap-1 text-[10px] font-bold ${
      trendType === 'up' ? 'text-emerald-500' : trendType === 'down' ? 'text-rose-500' : 'text-amber-500'
    }`}>
      {trendType === 'up' ? <TrendingUp size={12} /> : trendType === 'down' ? <AlertCircle size={12} /> : <Clock size={12} />}
      {trend}
    </div>
  </div>
);

const InsightItem = ({ type, message, color }: { type: string; message: string; color: string }) => (
  <div className="bg-white/10 p-3 rounded-lg border border-white/5 backdrop-blur-sm">
    <p className="text-[10px] leading-relaxed">
      <span className={`font-bold italic ${color}`}>{type}:</span> {message}
    </p>
  </div>
);

const LogItem = ({ title, meta, time, status }: { title: string; meta: string; time: string; status: string }) => (
  <div className={`border-l-2 pl-3 py-0.5 ${
    status === 'indigo' ? 'border-indigo-500' : status === 'amber' ? 'border-amber-500' : 'border-slate-200'
  }`}>
    <p className="text-xs font-bold text-slate-800">{title}</p>
    <p className="text-[10px] text-slate-500 mt-0.5">{meta}</p>
    <p className="text-[9px] text-slate-400 font-mono mt-1 uppercase">{time}</p>
  </div>
);

const LandingPage = ({ onLogin, isLoading, loginError }: { onLogin: (credentials: any) => void; isLoading: boolean; loginError: string | null }) => {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    setError("");
    if (!identifier || !password) {
      setError("Please enter your credentials");
      return;
    }
    const credentials: any = { password };
    if (identifier.includes("@")) {
      credentials.email = identifier;
    } else {
      credentials.nic_number = identifier;
    }
    onLogin(credentials);
  };

  const handleDemoLogin = (email: string) => {
    setIdentifier(email);
    setPassword("password123");
    onLogin({ email, password: "password123" });
  };

  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-50 p-6 overflow-auto">
      <div className="max-w-md w-full dashboard-card !p-10 flex flex-col items-center">
        <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center font-bold text-2xl text-white shadow-2xl shadow-slate-200 mb-6 font-mono">
          SD
        </div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight mb-2 text-center leading-none">Serendix Systems</h1>
        <p className="text-slate-500 text-sm mb-10 text-center leading-relaxed">Secure Enterprise Loan Management Platform</p>
        
        <form onSubmit={handleSubmit} className="w-full space-y-4">
          {(error || loginError) && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-100 text-rose-600 text-[10px] font-bold uppercase tracking-widest text-center">
              {error || loginError}
            </div>
          )}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 pl-1">Email or NIC Number</label>
            <input 
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full h-11 px-4 rounded-xl border-2 border-slate-100 focus:border-slate-900 focus:outline-none transition-all text-sm font-medium"
              placeholder="e.g. admin@serendix.lk"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 pl-1">Password</label>
            <input 
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-11 px-4 rounded-xl border-2 border-slate-100 focus:border-slate-900 focus:outline-none transition-all text-sm font-medium"
              placeholder="••••••••"
            />
          </div>
          <button 
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl bg-slate-900 text-white font-bold text-sm shadow-xl shadow-slate-200 hover:bg-black transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50"
          >
            {isLoading ? "Authenticating..." : "Authenticate Access"}
          </button>
        </form>

        <div className="mt-10 w-full text-center">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-4">Quick Demo Access</p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Admin', id: 'admin@serendix.lk' },
              { label: 'Provider', id: 'provider@serendix.lk' },
              { label: 'Collector', id: 'collector@serendix.lk' },
              { label: 'Customer', id: 'customer@serendix.lk' }
            ].map(item => (
              <button 
                key={item.id}
                type="button"
                onClick={() => handleDemoLogin(item.id)}
                className="flex flex-col items-center justify-center p-3 rounded-lg border border-slate-100 hover:border-slate-900 hover:bg-slate-900 hover:text-white transition-all group"
              >
                <span className="text-[10px] font-bold uppercase tracking-tight mb-1">{item.label}</span>
                <span className="text-[8px] font-mono opacity-50 group-hover:opacity-100">{item.id}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const UserHistoryView = ({ nic, onClose, onAddPayment, onSelectLoan }: { nic: string; onClose: () => void; onAddPayment: (loan: any) => void; onSelectLoan: (id: string) => void }) => {
  const { data: user, isLoading } = useQuery({
    queryKey: ['user-history', nic],
    queryFn: async () => {
      const res = await axios.get(`/api/users/nic/${nic}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return res.data;
    }
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors">
          <History className="rotate-180" size={20} />
        </button>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Customer Portfolio History</h2>
          <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Comprehensive record for NIC: <span className="text-indigo-600">{nic}</span></p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
           <div className="animate-spin mb-4"><Clock size={32} /></div>
           <p className="text-[10px] font-bold uppercase tracking-widest">Retrieving Secure Records...</p>
        </div>
      ) : user ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="dashboard-card space-y-6 self-start">
            <div className="flex items-center gap-4">
               <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-2xl font-bold text-indigo-600">
                 {user.name?.substring(0, 2)}
               </div>
               <div>
                  <h3 className="font-bold text-slate-900 leading-none">{user.name}</h3>
                  <p className="text-xs text-slate-400 mt-2">{user.email || 'No Email Verified'}</p>
                  <p className="text-[10px] font-mono text-slate-500 mt-1">{user.phone_number}</p>
               </div>
            </div>
            <div className="space-y-4 pt-4 border-t border-slate-50">
               <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Permanent Address</p>
                  <p className="text-xs text-slate-600 mt-1 font-medium">{user.address}</p>
               </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="dashboard-card border-emerald-100 bg-emerald-50/20">
                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Active Exposure</p>
                   <p className="text-2xl font-bold text-slate-900 font-mono">Rs. {user.customerLoans?.reduce((acc: number, l: any) => l.status === 'ACTIVE' ? acc + Number(l.balance) : acc, 0).toLocaleString()}</p>
                </div>
                <div className="dashboard-card border-indigo-100 bg-indigo-50/20">
                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Lifetime Borrowed</p>
                   <p className="text-2xl font-bold text-slate-900 font-mono">Rs. {user.customerLoans?.reduce((acc: number, l: any) => acc + Number(l.amount), 0).toLocaleString()}</p>
                </div>
             </div>

             <div className="dashboard-card !p-0 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/50">
                   <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Detailed Loan Records</h4>
                </div>
                <table className="w-full text-xs text-left">
                  <thead className="bg-white text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    <tr className="border-b border-slate-50">
                      <th className="px-5 py-3">Loan ID</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Balance</th>
                      <th className="px-5 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 bg-white">
                    {user.customerLoans?.map((loan: any) => (
                      <tr key={loan.id} className="hover:bg-slate-50/50">
                        <td className="px-5 py-3">
                           <p className="font-bold text-slate-700">#{loan.id.substring(0, 8)}</p>
                           <p className="text-[9px] text-slate-400 font-mono">{new Date(loan.createdAt).toLocaleDateString()}</p>
                        </td>
                        <td className="px-5 py-3">
                           <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                             loan.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                           }`}>{loan.status}</span>
                        </td>
                        <td className="px-5 py-3 text-right font-bold font-mono text-slate-800">
                           Rs. {Number(loan.balance).toLocaleString()}
                        </td>
                        <td className="px-5 py-3 text-right">
                           <div className="flex items-center justify-end gap-2">
                             <button 
                              onClick={() => onSelectLoan(loan.id)}
                              className="px-3 py-1 rounded bg-slate-100 text-slate-600 hover:bg-slate-200 text-[10px] font-bold uppercase transition-colors"
                             >
                               Ledger
                             </button>
                             {loan.status === 'ACTIVE' && (
                               <button 
                                onClick={() => onAddPayment(loan)}
                                className="bg-slate-900 text-white px-3 py-1 rounded text-[10px] font-bold uppercase tracking-tighter hover:bg-black transition-all"
                               >
                                 Collect
                               </button>
                             )}
                           </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
             </div>
          </div>
        </div>
      ) : (
        <div className="p-20 text-center space-y-4">
           <AlertCircle size={48} className="mx-auto text-slate-200" />
           <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No customer found for this identification</p>
           <button onClick={onClose} className="px-6 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold shadow-lg shadow-slate-100">Try New Search</button>
        </div>
      )}
    </div>
  );
};

const AddPaymentModal = ({ isOpen, loan, onClose }: { isOpen: boolean; loan: any; onClose: () => void }) => {
  const [formData, setFormData] = useState({ amount: "", type: "CASH" });
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      return axios.post("/api/payments", { ...data, loanId: loan.id }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-history'] });
      queryClient.invalidateQueries({ queryKey: ['loans'] });
      onClose();
    }
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
       <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
       <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm relative">
          <h3 className="text-lg font-bold text-slate-900 mb-2">Record Installment</h3>
          <p className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-6">Loan Ref: #{loan.id.substring(0, 8)}</p>
          
          <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(formData); }} className="space-y-4">
             <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Collection Amount (Rs.)</label>
                <input 
                  type="number" required
                  className="w-full h-11 px-4 rounded-xl border-2 border-slate-100 focus:border-slate-900 outline-none font-mono font-bold"
                  value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})}
                  placeholder="0.00"
                />
             </div>
             <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Payment Method</label>
                <select 
                  className="w-full h-11 px-4 rounded-xl border-2 border-slate-100 focus:border-slate-900 outline-none text-sm font-bold"
                  value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}
                >
                  <option value="CASH">CASH RECOVERY</option>
                  <option value="CHECK">CHEQUE DEPOSIT</option>
                </select>
             </div>
             <div className="pt-4 flex gap-3">
                <button type="button" onClick={onClose} className="flex-1 py-3 text-xs font-bold text-slate-400 hover:text-slate-600">Cancel</button>
                <button type="submit" disabled={mutation.isPending} className="flex-1 py-3 rounded-xl bg-indigo-600 text-white font-bold text-sm shadow-xl shadow-indigo-100 hover:bg-indigo-700 disabled:opacity-50 transition-all">
                  {mutation.isPending ? "Syncing..." : "Post Payment"}
                </button>
             </div>
          </form>
       </motion.div>
    </div>
  );
};

const LoanDetailsView = ({ loanId, onClose, onReschedule }: { loanId: string; onClose: () => void; onReschedule: (loan: any) => void }) => {
  const queryClient = useQueryClient();
  const { data: loan, isLoading } = useQuery({
    queryKey: ['loan-details', loanId],
    queryFn: async () => {
      const res = await axios.get(`/api/loans/${loanId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return res.data;
    }
  });

  const settleMutation = useMutation({
    mutationFn: async () => {
      if (!confirm("Execute full early settlement? This will pay off the entire remaining balance and close the contract.")) return;
      return axios.post(`/api/loans/${loanId}/settle`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['loan-details', 'loans'] })
  });

  const updateStatusMutation = useMutation({
    mutationFn: async (status: string) => {
      return axios.patch(`/api/loans/${loanId}`, { status }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['loan-details', 'loans'] })
  });

  const deletePaymentMutation = useMutation({
    mutationFn: async (paymentId: string) => {
      if (!confirm("Are you sure you want to rollback this payment? This will restore the loan balance.")) return;
      return axios.delete(`/api/payments/${paymentId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['loan-details', 'loans'] })
  });

  const adjustBalanceMutation = useMutation({
    mutationFn: async (adjustment: number) => {
      const newBalance = Number(loan.balance) + adjustment;
      return axios.patch(`/api/loans/${loanId}`, { balance: newBalance }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['loan-details', 'loans'] })
  });

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center h-full text-slate-400">
      <div className="animate-spin mb-4"><Clock size={32} /></div>
      <p className="text-[10px] font-bold uppercase tracking-widest">Compiling Full Ledger...</p>
    </div>
  );

  if (!loan) return <div className="p-20 text-center text-slate-400">Portfolio record not found in central registry</div>;

  const expireDate = loan.installments && loan.installments.length > 0 
    ? new Date(loan.installments[loan.installments.length - 1].dueDate).toLocaleDateString()
    : 'N/A';

  const userRole = JSON.parse(localStorage.getItem('user') || '{}').role;
  const isAdmin = userRole === 'SUPER_ADMIN' || userRole === 'LOAN_PROVIDER';
  
  const totalObligation = Number(loan.amount) * (1 + Number(loan.interestRate)/100);
  const totalInterest = totalObligation - Number(loan.amount);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors">
            <History className="rotate-180" size={20} />
          </button>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Contract Analysis</h2>
            <div className="flex items-center gap-2">
              <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Ref: <span className="text-indigo-600">#{loan.id.substring(0, 8)}</span></p>
              <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-bold uppercase">{loan.loanType?.name || 'Standard Portfolio'}</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
           {isAdmin && loan.status === 'ACTIVE' && (
             <>
               <button 
                onClick={() => onReschedule(loan)}
                className="px-4 py-2 bg-amber-50 border border-amber-200 text-amber-700 rounded-xl text-xs font-bold hover:bg-amber-100 transition-all flex items-center gap-2"
               >
                 <Settings size={14} /> Reschedule Portfolio
               </button>
               <button 
                onClick={() => settleMutation.mutate()}
                disabled={settleMutation.isPending}
                className="px-4 py-2 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-xs font-bold hover:bg-emerald-100 transition-all flex items-center gap-2"
               >
                 <CreditCard size={14} /> Settle Full
               </button>
             </>
           )}
           <button className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-100 flex items-center gap-2">
             <ArrowUpRight size={14} /> Print Statement
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-6">
          {loan.status === 'RESCHEDULED' && (
            <div className="dashboard-card bg-amber-50 border-amber-200 border-2 space-y-3 relative overflow-hidden">
               <div className="flex items-center gap-2 text-amber-800">
                  <AlertTriangle size={18} />
                  <h3 className="text-xs font-bold uppercase tracking-wider">Restructuring Event</h3>
               </div>
               <div className="space-y-2 text-[11px] text-amber-700">
                  <div className="flex justify-between">
                     <span>Restructured On</span>
                     <span className="font-bold">{new Date(loan.rescheduleDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                     <span>Restructured By</span>
                     <span className="font-bold">{loan.rescheduledByUser?.name || 'Admin'}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-amber-100">
                     <span>Converted To</span>
                     <button className="font-bold underline text-amber-900">#{loan.rescheduledToId?.substring(0,8)}</button>
                  </div>
               </div>
            </div>
          )}

          <div className="dashboard-card space-y-4">
            <div className="flex items-center justify-between border-b border-slate-50 pb-2">
               <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Client Identification</h3>
               <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                 loan.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 
                 loan.status === 'RESCHEDULED' ? 'bg-amber-100 text-amber-700' :
                 loan.status === 'PAID' ? 'bg-indigo-100 text-indigo-700' :
                 'bg-slate-100 text-slate-600'
               }`}>{loan.status}</span>
            </div>
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500">
                 {loan.customer?.name?.[0]}
               </div>
               <div>
                  <p className="text-sm font-bold text-slate-800">{loan.customer?.name}</p>
                  <p className="text-[10px] text-slate-400 font-mono">{loan.customer?.nic_number}</p>
               </div>
            </div>
            <div className="pt-2 text-xs text-slate-500 leading-relaxed">
              {loan.customer?.address}
            </div>

            {isAdmin && (
              <div className="pt-4 mt-4 border-t border-slate-50">
                 <p className="text-[9px] font-bold text-slate-400 uppercase mb-2">Override Status</p>
                 <div className="flex flex-wrap gap-2">
                    {['ACTIVE', 'PAID', 'CANCELLED', 'RESCHEDULED'].map(s => (
                      <button 
                        key={s}
                        onClick={() => updateStatusMutation.mutate(s)}
                        disabled={loan.status === s || updateStatusMutation.isPending}
                        className={`px-2 py-1 rounded text-[9px] font-bold transition-all ${
                          loan.status === s ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                 </div>
              </div>
            )}
          </div>

          <div className="dashboard-card space-y-4">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-2">Tenure Status</h3>
            <div className="grid grid-cols-2 gap-4">
               <div>
                  <p className="text-[9px] font-bold text-slate-400 uppercase">Commencement</p>
                  <p className="text-xs font-bold text-slate-700">{new Date(loan.createdAt).toLocaleDateString()}</p>
               </div>
               <div>
                  <p className="text-[9px] font-bold text-slate-400 uppercase font-mono">Liability Expiry</p>
                  <p className="text-xs font-bold text-rose-600">{expireDate}</p>
               </div>
            </div>
          </div>

          <div className="dashboard-card bg-slate-900 border-none text-white relative overflow-hidden">
             <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/5 rounded-full blur-2xl" />
             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Capital Exposure</p>
             <div className="space-y-4">
               <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] text-slate-400 block mb-0.5">Disbursed Capital</span>
                    <span className="text-md font-bold font-mono">Rs. {Number(loan.amount).toLocaleString()}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block mb-0.5">Total Interest</span>
                    <span className="text-md font-bold font-mono text-indigo-300">Rs. {totalInterest.toLocaleString()}</span>
                  </div>
               </div>
               
               <div className="pt-3 border-t border-slate-800">
                  <span className="text-[10px] text-rose-400 font-bold block mb-1">Now Balance to Pay (Arrears)</span>
                  <span className="text-xl font-bold font-mono text-rose-400">Rs. {
                    loan.installments?.length > 0 ?
                    loan.installments?.reduce((acc: number, inst: any) => {
                      const isDueOrOverdue = inst.status === 'PENDING' && new Date(inst.dueDate) <= new Date();
                      return isDueOrOverdue ? acc + Number(inst.amount) : acc;
                    }, 0).toLocaleString() :
                    (new Date() > new Date(loan.installments?.[0]?.dueDate) ? Number(loan.balance).toLocaleString() : "0")
                  }</span>
               </div>
               <div className="pt-2 border-t border-slate-800">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] text-indigo-400 font-bold">Net Remaining Ledger</span>
                    {isAdmin && loan.status !== 'PAID' && (
                      <button 
                        onClick={() => {
                          const adj = prompt("Enter adjustment amount (e.g., -500 to decrease, 500 to increase):");
                          if (adj && !isNaN(Number(adj))) adjustBalanceMutation.mutate(Number(adj));
                        }}
                        className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded hover:bg-slate-700 transition-colors uppercase font-bold"
                      >
                        Adjust
                      </button>
                    )}
                  </div>
                  <span className="text-2xl font-bold font-mono text-indigo-400">Rs. {Number(loan.balance).toLocaleString()}</span>
               </div>
             </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
           {loan.installments?.length > 0 ? (
             <div className="dashboard-card !p-0 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                   <h3 className="text-sm font-bold text-slate-800">Repayment Trajectory</h3>
                   <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-rose-500" />
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Calculated in Real-time</span>
                   </div>
                </div>
                <div className="max-h-[400px] overflow-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50/50 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100 sticky top-0">
                      <tr>
                        <th className="px-5 py-3">Due Date</th>
                        <th className="px-5 py-3">Installment</th>
                        <th className="px-5 py-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {loan.installments?.map((inst: any, idx: number) => {
                        const isOverdue = inst.status === 'PENDING' && new Date(inst.dueDate) < new Date();
                        return (
                          <tr key={idx} className="hover:bg-slate-50/50">
                            <td className="px-5 py-4 font-mono font-medium">{new Date(inst.dueDate).toLocaleDateString()}</td>
                            <td className="px-5 py-4 font-bold text-slate-700">Rs. {Number(inst.amount).toLocaleString()}</td>
                            <td className="px-5 py-4 text-right">
                               <span className={`inline-block w-1.5 h-1.5 rounded-full mr-2 ${
                                 inst.status === 'PAID' ? 'bg-emerald-500' : isOverdue ? 'bg-rose-500 animate-pulse' : 'bg-slate-200'
                               }`} />
                               <span className={`font-bold uppercase text-[9px] ${
                                 inst.status === 'PAID' ? 'text-emerald-600' : isOverdue ? 'text-rose-600' : 'text-slate-400'
                               }`}>{inst.status === 'PAID' ? 'SETTLED' : isOverdue ? 'OVERDUE' : 'PENDING'}</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
             </div>
           ) : (
             <div className="dashboard-card bg-indigo-50/50 border-indigo-100 flex flex-col items-center justify-center py-20 text-center">
                <div className="p-4 bg-white rounded-full shadow-sm mb-4 text-indigo-500">
                   <Clock size={32} />
                </div>
                <h3 className="text-lg font-bold text-slate-800">Fixed-Term Portfolio</h3>
                <p className="text-xs text-slate-500 max-w-sm mt-1">This contract follows a single-settlement structure. The full obligation of <span className="font-bold text-slate-900">Rs. {totalObligation.toLocaleString()}</span> is due before the termination date.</p>
             </div>
           )}

           <div className="dashboard-card !p-0 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                 <h3 className="text-sm font-bold text-slate-800">Collection Audit Log</h3>
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Master Recovery Ledger</p>
              </div>
              <div className="max-h-[300px] overflow-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50/50 text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100 sticky top-0">
                    <tr>
                      <th className="px-5 py-3">Date</th>
                      <th className="px-5 py-3">Recovered By</th>
                      <th className="px-5 py-3">Method</th>
                      <th className="px-5 py-3 text-right">Credit</th>
                      {isAdmin && <th className="px-5 py-3 text-right">Ops</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {loan.payments?.filter((p: any) => p.status === 'APPROVED').map((p: any) => (
                      <tr key={p.id} className="group/payment">
                        <td className="px-5 py-4 font-mono">{new Date(p.createdAt).toLocaleString()}</td>
                        <td className="px-5 py-4 font-bold text-slate-700">{p.collector?.name}</td>
                        <td className="px-5 py-4 uppercase text-[10px] font-bold text-slate-400">{p.type}</td>
                        <td className="px-5 py-4 text-right font-bold text-emerald-600 font-mono">Rs. {Number(p.amount).toLocaleString()}</td>
                        {isAdmin && (
                          <td className="px-6 py-4 text-right">
                             <button 
                              onClick={(e) => { e.stopPropagation(); deletePaymentMutation.mutate(p.id); }}
                              className="p-1.5 bg-rose-50 text-rose-400 rounded hover:bg-rose-100 transition-colors opacity-0 group-hover/payment:opacity-100"
                             >
                               <Trash2 size={12} />
                             </button>
                          </td>
                        )}
                      </tr>
                    ))}
                    {(!loan.payments || loan.payments.length === 0) && (
                      <tr><td colSpan={isAdmin ? 5 : 4} className="p-10 text-center text-slate-300 font-bold uppercase tracking-widest text-[9px] spacing-widest">No recovery history recorded</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

const RescheduleModal = ({ isOpen, loan, onClose }: { isOpen: boolean; loan: any; onClose: () => void }) => {
  const [formData, setFormData] = useState({
    loanTypeId: "",
    duration: "",
    durationType: "MONTH" as "MONTH" | "DAY",
    interestRate: ""
  });
  const queryClient = useQueryClient();

  const { data: loanTypes } = useQuery({
    queryKey: ['loan-types'],
    queryFn: async () => {
      const res = await axios.get("/api/loan-types", {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return res.data;
    }
  });

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      return axios.post(`/api/loans/${loan.id}/reschedule`, data, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['loans'] });
      queryClient.invalidateQueries({ queryKey: ['loan-details'] });
      onClose();
    }
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
       <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={onClose} />
       <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md relative border border-slate-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-amber-50 rounded-2xl text-amber-600">
               <Settings size={24} />
            </div>
            <div>
               <h3 className="text-xl font-bold text-slate-900">Portfolio Rescheduling</h3>
               <p className="text-xs text-slate-400 font-medium">Re-calculating liability for current exposure</p>
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 mb-6 border border-slate-100">
             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Current Capital Exposure</p>
             <p className="text-2xl font-bold text-slate-900 font-mono">Rs. {Number(loan.balance).toLocaleString()}</p>
          </div>
          
          <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(formData); }} className="space-y-4">
             <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">New Loan Type</label>
                <select 
                  className="w-full h-12 px-4 rounded-xl border-2 border-slate-100 focus:border-slate-900 outline-none text-sm font-bold"
                  value={formData.loanTypeId}
                  required
                  onChange={e => {
                    const type = loanTypes?.find((t: any) => t.id === e.target.value);
                    setFormData({...formData, loanTypeId: e.target.value, interestRate: type?.interestRate || "", duration: type?.defaultDuration || "", durationType: type?.durationType || "MONTH"});
                  }}
                >
                  <option value="">Select Reschedule Schema...</option>
                  {loanTypes?.map((t: any) => (
                    <option key={t.id} value={t.id}>{t.name} ({t.interestRate}%)</option>
                  ))}
                </select>
             </div>

             <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">New Tenure</label>
                  <input 
                    type="number" required
                    className="w-full h-12 px-4 rounded-xl border-2 border-slate-100 focus:border-slate-900 outline-none text-sm font-bold"
                    value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Tenure Unit</label>
                  <select 
                    className="w-full h-12 px-4 rounded-xl border-2 border-slate-100 focus:border-slate-900 outline-none text-sm font-bold"
                    value={formData.durationType} onChange={e => setFormData({...formData, durationType: e.target.value as "MONTH" | "DAY"})}
                  >
                    <option value="MONTH">MONTHS</option>
                    <option value="DAY">DAYS</option>
                  </select>
                </div>
             </div>

             <div className="pt-6 flex gap-4">
                <button type="button" onClick={onClose} className="flex-1 py-3 text-sm font-bold text-slate-400 hover:text-slate-600">Cancel Action</button>
                <button type="submit" disabled={mutation.isPending} className="flex-1 py-3 rounded-xl bg-slate-900 text-white font-bold text-sm shadow-xl shadow-slate-200 hover:bg-black disabled:opacity-50 transition-all uppercase tracking-widest">
                  {mutation.isPending ? "Restructuring..." : "Execute Reschedule"}
                </button>
             </div>
          </form>
       </motion.div>
    </div>
  );
};

const CreateLoanModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [formData, setFormData] = useState({
    customerId: "",
    loanTypeId: "",
    amount: "",
    interestRate: "",
    duration: "",
    durationType: "MONTH" as "MONTH" | "DAY"
  });
  const [customerSearch, setCustomerSearch] = useState("");
  const [customerSuggestions, setCustomerSuggestions] = useState<any[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (customerSearch.length > 0 && !selectedCustomer) {
      const delay = setTimeout(async () => {
        try {
          const res = await axios.get(`/api/users/search?q=${customerSearch}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
          });
          setCustomerSuggestions(res.data);
        } catch (e) {
          setCustomerSuggestions([]);
        }
      }, 200);
      return () => clearTimeout(delay);
    } else {
      setCustomerSuggestions([]);
    }
  }, [customerSearch, selectedCustomer]);

  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await axios.get("/api/users", {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return res.data;
    }
  });

  const { data: loanTypes } = useQuery({
    queryKey: ['loan-types'],
    queryFn: async () => {
      const res = await axios.get("/api/loan-types", {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return res.data;
    }
  });

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      return axios.post("/api/loans", data, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['loans'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
      onClose();
    }
  });

  const handleTypeChange = (typeId: string) => {
    const type = loanTypes?.find((t: any) => t.id === typeId);
    if (type) {
      setFormData({
        ...formData,
        loanTypeId: typeId,
        interestRate: type.interestRate,
        duration: type.defaultDuration,
        durationType: type.durationType
      });
    } else {
      setFormData({ ...formData, loanTypeId: typeId });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative overflow-hidden flex flex-col"
      >
        <div className="p-6 border-b border-slate-100 bg-slate-50">
          <h3 className="text-lg font-bold text-slate-900">Issue New Loan</h3>
          <p className="text-xs text-slate-500 mt-1">Select customer and configured loan type</p>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(formData); }} className="p-6 space-y-4">
          <div className="relative">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Customer (Search by Name/NIC)</label>
            {selectedCustomer ? (
              <div className="flex items-center justify-between p-3 rounded-xl border-2 border-indigo-100 bg-indigo-50/30">
                <div>
                   <p className="text-xs font-bold text-indigo-900">{selectedCustomer.name}</p>
                   <p className="text-[10px] font-mono text-indigo-400">{selectedCustomer.nic_number}</p>
                </div>
                <button 
                  type="button" 
                  onClick={() => { setSelectedCustomer(null); setCustomerSearch(""); setFormData({...formData, customerId: ""}); }}
                  className="p-1 hover:bg-indigo-100 rounded text-indigo-400 transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <>
                <input 
                  type="text"
                  required={!formData.customerId}
                  className="w-full h-11 px-4 rounded-xl border-2 border-slate-100 focus:border-slate-900 outline-none text-sm transition-all"
                  value={customerSearch}
                  onChange={e => setCustomerSearch(e.target.value)}
                  placeholder="Enter NIC or Name..."
                  autoComplete="off"
                />
                <AnimatePresence>
                  {customerSuggestions.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 5 }}
                      className="absolute top-[72px] left-0 right-0 bg-white border border-slate-200 rounded-xl shadow-xl z-10 p-1"
                    >
                      {customerSuggestions.map(u => (
                        <button 
                          key={u.id}
                          type="button"
                          onClick={() => {
                            setSelectedCustomer(u);
                            setFormData({ ...formData, customerId: u.id });
                            setCustomerSuggestions([]);
                          }}
                          className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-slate-50 text-left transition-colors"
                        >
                          <div>
                             <p className="text-xs font-bold text-slate-800">{u.name}</p>
                             <p className="text-[10px] text-slate-400 font-mono">{u.nic_number}</p>
                          </div>
                          <ChevronRight size={14} className="text-slate-300" />
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Loan Configuration Type</label>
            <select 
              className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:ring-4 focus:ring-slate-100 outline-none"
              value={formData.loanTypeId}
              onChange={e => handleTypeChange(e.target.value)}
              required
            >
              <option value="">Select Type...</option>
              {loanTypes?.map((t: any) => (
                <option key={t.id} value={t.id}>{t.name} ({t.interestRate}%)</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Principal Amount (Rs.)</label>
            <input 
              type="number" 
              className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:ring-4 focus:ring-slate-100 outline-none font-mono"
              value={formData.amount}
              onChange={e => setFormData({...formData, amount: e.target.value})}
              placeholder="0.00"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Interest (%)</label>
              <input 
                type="number" 
                className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:ring-4 focus:ring-slate-100 outline-none"
                value={formData.interestRate}
                onChange={e => setFormData({...formData, interestRate: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Duration</label>
              <div className="flex gap-2">
                 <input 
                  type="number" 
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:ring-4 focus:ring-slate-100 outline-none shrink-0 w-20"
                  value={formData.duration}
                  onChange={e => setFormData({...formData, duration: e.target.value})}
                />
                <select 
                   className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:ring-4 focus:ring-slate-100 outline-none"
                   value={formData.durationType}
                   onChange={e => setFormData({...formData, durationType: e.target.value as any})}
                >
                  <option value="MONTH">Months</option>
                  <option value="DAY">Days</option>
                </select>
              </div>
            </div>
          </div>
          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-lg border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50">Cancel</button>
            <button type="submit" disabled={mutation.isPending} className="flex-1 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-bold shadow-lg shadow-slate-100 hover:bg-black disabled:opacity-50">
              {mutation.isPending ? "Processing..." : "Issue Loan"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

const CreateUserModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [nicSearch, setNicSearch] = useState("");
  const [foundUser, setFoundUser] = useState<any>(null);
  const [showRegForm, setShowRegForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "password123",
    role: "USER",
    phone_number: "",
    address: "",
    nic_number: ""
  });
  const queryClient = useQueryClient();

  const searchMutation = useMutation({
    mutationFn: async (nic: string) => {
      const res = await axios.get(`/api/users/nic/${nic}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return res.data;
    },
    onSuccess: (data) => {
      setFoundUser(data);
      setShowRegForm(false);
    },
    onError: () => {
      setFoundUser(null);
      setShowRegForm(true);
      setFormData({...formData, nic_number: nicSearch});
    }
  });

  const regMutation = useMutation({
    mutationFn: async (data: any) => {
      return axios.post("/api/auth/register", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      reset();
      onClose();
    }
  });

  const reset = () => {
    setNicSearch("");
    setFoundUser(null);
    setShowRegForm(false);
    setFormData({
      name: "",
      email: "",
      password: "password123",
      role: "USER",
      phone_number: "",
      address: "",
      nic_number: ""
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={() => { reset(); onClose(); }}
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg relative overflow-hidden flex flex-col"
      >
        <div className="p-6 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">User Identification</h3>
            <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest font-bold">Search by NIC Number</p>
          </div>
          <button onClick={() => { reset(); onClose(); }} className="text-slate-400 hover:text-slate-600">
            <History size={20} className="rotate-45" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-900" size={18} />
            <input 
              type="text"
              placeholder="Enter NIC Number (e.g. 751234567V or 199512345678)"
              className="w-full h-12 pl-10 pr-24 rounded-xl border-2 border-slate-100 focus:border-slate-900 focus:outline-none transition-all text-sm font-bold uppercase tracking-wider"
              value={nicSearch}
              onChange={e => setNicSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && searchMutation.mutate(nicSearch)}
            />
            <button 
              onClick={() => searchMutation.mutate(nicSearch)}
              disabled={searchMutation.isPending || !nicSearch}
              className="absolute right-2 top-2 bottom-2 px-4 rounded-lg bg-slate-900 text-white text-[10px] font-bold uppercase tracking-widest hover:bg-black disabled:opacity-40 transition-all"
            >
              Check Identity
            </button>
          </div>

          <AnimatePresence mode="wait">
            {foundUser && (
              <motion.div 
                 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                 className="dashboard-card border-emerald-100 bg-emerald-50/30"
              >
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-100 flex items-center justify-center font-bold text-emerald-700 text-xl">
                    {foundUser.name.substring(0, 2)}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-slate-900 text-lg leading-none">{foundUser.name}</h4>
                    <p className="text-xs text-slate-500 mt-2 font-mono">{foundUser.nic_number}</p>
                    <p className="text-xs text-slate-500 mt-1">{foundUser.address}</p>
                    <div className="mt-4 pt-4 border-t border-emerald-100/50 flex gap-4">
                      <div className="flex-1">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Loans</p>
                        <p className="text-lg font-bold text-slate-800">{foundUser.customerLoans?.length || 0}</p>
                      </div>
                      <div className="flex-1">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Reliability</p>
                        <p className="text-lg font-bold text-emerald-600">GOOD</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {showRegForm && (
              <motion.form 
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                onSubmit={(e) => { e.preventDefault(); regMutation.mutate(formData); }}
                className="space-y-4 pt-4 border-t border-slate-100"
              >
                <div className="bg-amber-50 border border-amber-100 p-3 rounded-lg mb-4">
                   <p className="text-[10px] font-bold text-amber-700 uppercase tracking-widest leading-relaxed">Identity not found in system. Please proceed with NEW user registration.</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Full Name</label>
                    <input 
                      type="text" required
                      className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:ring-4 focus:ring-slate-100 outline-none"
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">NIC Number</label>
                    <input 
                      type="text" readOnly
                      className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-slate-50 text-sm font-mono font-bold"
                      value={formData.nic_number}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Phone Number</label>
                    <input 
                      type="tel" required
                      className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:ring-4 focus:ring-slate-100 outline-none"
                      value={formData.phone_number}
                      onChange={e => setFormData({...formData, phone_number: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Email (Optional)</label>
                    <input 
                      type="email" 
                      className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:ring-4 focus:ring-slate-100 outline-none"
                      value={formData.email}
                      onChange={e => setFormData({...formData, email: e.target.value})}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Permanent Address</label>
                  <textarea 
                    className="w-full p-3 rounded-lg border border-slate-200 text-sm focus:ring-4 focus:ring-slate-100 outline-none min-h-[80px]"
                    required
                    value={formData.address}
                    onChange={e => setFormData({...formData, address: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Profile Photo (Optional)</label>
                    <div className="h-20 border-2 border-dashed border-slate-200 rounded-lg flex items-center justify-center relative bg-slate-50">
                      <Search size={14} className="text-slate-300" />
                      <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">NIC Photo (Optional)</label>
                    <div className="h-20 border-2 border-dashed border-slate-200 rounded-lg flex items-center justify-center relative bg-slate-50">
                      <Search size={14} className="text-slate-300" />
                      <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" />
                    </div>
                  </div>
                </div>
                <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => setShowRegForm(false)} className="flex-1 py-2.5 rounded-lg border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50">Back</button>
                  <button type="submit" disabled={regMutation.isPending} className="flex-1 py-2.5 rounded-lg bg-black text-white text-sm font-bold shadow-lg shadow-slate-100 hover:bg-slate-800 disabled:opacity-50 uppercase tracking-widest">
                    {regMutation.isPending ? "Saving..." : "Register User"}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

const LoansView = ({ onOpenCreate, onSelectLoan }: { onOpenCreate: () => void; onSelectLoan: (id: string) => void }) => {
  const { data: loans = [], isLoading } = useQuery({
    queryKey: ['loans', 'all'],
    queryFn: async () => {
      const res = await axios.get("/api/loans", {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return Array.isArray(res.data) ? res.data : [];
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Portfolio Management</h2>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest font-semibold opacity-70">Manage active and pending loan contracts</p>
        </div>
        <button onClick={onOpenCreate} className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 flex items-center gap-2">
          <CreditCard size={18} /> Create New Loan
        </button>
      </div>

      <div className="dashboard-card !p-0 overflow-hidden">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
            <tr className="border-b border-slate-100">
              <th className="px-6 py-4">Customer</th>
              <th className="px-6 py-4">Type</th>
              <th className="px-6 py-4">Amount</th>
              <th className="px-6 py-4">Balance</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {isLoading ? (
              <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400 font-bold uppercase tracking-widest">Loading records...</td></tr>
            ) : loans?.length === 0 ? (
              <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400 font-bold uppercase tracking-widest">No active loans found</td></tr>
            ) : loans?.map((loan: Loan) => (
              <tr 
                key={loan.id} 
                className="hover:bg-slate-50/50 transition-colors cursor-pointer"
                onClick={() => onSelectLoan(loan.id)}
              >
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-700">{loan.customer?.name || loan.id.substring(0, 8)}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{loan.customer?.nic_number}</span>
                  </div>
                </td>
                <td className="px-6 py-4 font-medium uppercase text-slate-500">{loan.loanType?.name || 'Standard'}</td>
                <td className="px-6 py-4 font-mono font-bold text-slate-800">Rs. {Number(loan.amount).toLocaleString()}</td>
                <td className="px-6 py-4 font-mono font-bold text-indigo-600">Rs. {Number(loan.balance).toLocaleString()}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    loan.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 
                    loan.status === 'RESCHEDULED' ? 'bg-amber-100 text-amber-700' :
                    loan.status === 'PAID' ? 'bg-indigo-100 text-indigo-700' :
                    'bg-slate-100 text-slate-600'
                  }`}>
                    {loan.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-400 font-mono">{new Date(loan.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const UsersView = ({ onOpenCreate }: { onOpenCreate: () => void }) => {
  const { data: users, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await axios.get("/api/users", {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return res.data;
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800">User Directory</h2>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest font-semibold opacity-70">Manage employees and customer profiles</p>
        </div>
        <button onClick={onOpenCreate} className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold shadow-lg shadow-slate-100 hover:bg-slate-800 flex items-center gap-2">
          <UserIcon size={18} /> Add New User
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full py-12 text-center text-slate-400 font-bold uppercase tracking-widest">Scanning Directory...</div>
        ) : users?.map((user: any) => (
          <div key={user.id} className="dashboard-card group">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-slate-600 text-lg uppercase group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                {user.name.substring(0, 2)}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-slate-800 truncate">{user.name}</h4>
                <p className="text-xs text-slate-400 truncate">{user.email}</p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between pt-4 border-t border-slate-50">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 tracking-wider uppercase">
                {user.role?.replace('_', ' ')}
              </span>
              <button className="text-[10px] font-bold text-slate-400 hover:text-indigo-600 uppercase tracking-widest">
                Edit Profile
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const LoanTypesView = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", description: "", interestRate: "", durationType: "MONTH", defaultDuration: "" });
  const queryClient = useQueryClient();

  const { data: types, isLoading } = useQuery({
    queryKey: ['loan-types'],
    queryFn: async () => {
      const res = await axios.get("/api/loan-types", {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      return res.data;
    }
  });

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      return axios.post("/api/loan-types", data, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['loan-types'] });
      setIsModalOpen(false);
      setFormData({ name: "", description: "", interestRate: "", durationType: "MONTH", defaultDuration: "" });
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Loan Configurations</h2>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest font-semibold opacity-70">Define rules for daily and monthly loan products</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold shadow-lg shadow-slate-100 hover:bg-black flex items-center gap-2">
          <Settings size={18} /> Create Loan Type
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full py-12 text-center text-slate-400 font-bold uppercase tracking-widest italic">Fetching Configurations...</div>
        ) : types?.map((type: any) => (
          <div key={type.id} className="dashboard-card border-slate-100">
            <h4 className="font-bold text-slate-900">{type.name}</h4>
            <p className="text-xs text-slate-500 mt-2 line-clamp-2">{type.description}</p>
            <div className="mt-4 pt-4 border-t border-slate-50 grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Rate</p>
                <p className="text-sm font-bold text-slate-800">{type.interestRate}%</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Type</p>
                <p className="text-sm font-bold text-slate-800 uppercase tracking-wide">{type.durationType}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-sm relative overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-slate-100">
                <h3 className="text-lg font-bold text-slate-900">Define Loan Type</h3>
              </div>
              <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(formData); }} className="p-6 space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Product Name</label>
                  <input 
                    type="text" required
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:ring-4 focus:ring-slate-100 outline-none"
                    value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Interest Rate (%)</label>
                  <input 
                    type="number" required
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:ring-4 focus:ring-slate-100 outline-none"
                    value={formData.interestRate} onChange={e => setFormData({...formData, interestRate: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Cycle Type</label>
                    <select 
                      className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:ring-4 focus:ring-slate-100 outline-none"
                      value={formData.durationType} onChange={e => setFormData({...formData, durationType: e.target.value})}
                    >
                      <option value="MONTH">Monthly</option>
                      <option value="DAY">Daily</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Def. Duration</label>
                    <input 
                      type="number" required
                      className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:ring-4 focus:ring-slate-100 outline-none"
                      value={formData.defaultDuration} onChange={e => setFormData({...formData, defaultDuration: e.target.value})}
                    />
                  </div>
                </div>
                <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2.5 rounded-lg border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50">Cancel</button>
                  <button type="submit" disabled={mutation.isPending} className="flex-1 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-bold shadow-lg shadow-slate-100 hover:bg-black disabled:opacity-50">
                    {mutation.isPending ? "Defining..." : "Save Product"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Main App Component ---

const MainApp = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authData, setAuthData] = useState<any>(null);
  const [isLoanModalOpen, setIsLoanModalOpen] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [searchNic, setSearchNic] = useState<string | null>(null);
  const [paymentLoan, setPaymentLoan] = useState<any>(null);
  const [selectedLoanId, setSelectedLoanId] = useState<string | null>(null);
  const [rescheduleLoan, setRescheduleLoan] = useState<any>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (token && user && user !== "undefined") {
      try {
        setAuthData(JSON.parse(user));
        setIsLoggedIn(true);
      } catch (e) {
        console.error("Failed to parse user data:", e);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }
  }, []);

  const [loginError, setLoginError] = useState<string | null>(null);

  const loginMutation = useMutation({
    mutationFn: async (credentials: any) => {
      setLoginError(null);
      const res = await axios.post("/api/auth/login", credentials);
      return res.data;
    },
    onSuccess: (data) => {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setAuthData(data.user);
      setIsLoggedIn(true);
      queryClient.invalidateQueries();
    },
    onError: (error: any) => {
      console.error("Login Error:", error);
      setLoginError(error.response?.data?.error || "Authentication failed");
    }
  });

  const logout = () => {
    localStorage.clear();
    setIsLoggedIn(false);
    setAuthData(null);
    setLoginError(null);
  };

  if (!isLoggedIn) {
    return <LandingPage onLogin={(creds) => loginMutation.mutate(creds)} isLoading={loginMutation.isPending} loginError={loginError} />;
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={logout} userRole={authData?.role} />
      
      <div className="flex-1 flex flex-col min-w-0">
        <Header onSearch={(nic) => { setSearchNic(nic); setActiveTab("search-history"); }} user={authData} />
        
        <main className="flex-1 overflow-hidden flex flex-col relative">
          <AnimatePresence mode="wait">
            {activeTab === "dashboard" && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex-1 overflow-auto"
              >
                <DashboardHome user={authData} onSelectLoan={(id) => { setSelectedLoanId(id); setActiveTab("loans"); }} />
              </motion.div>
            )}
            {activeTab === "search-history" && searchNic && (
               <motion.div 
                key="search-history"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1 overflow-auto"
              >
                <UserHistoryView 
                  nic={searchNic} 
                  onClose={() => { setSearchNic(null); setActiveTab("dashboard"); }} 
                  onAddPayment={(loan) => setPaymentLoan(loan)}
                  onSelectLoan={(id) => { setSelectedLoanId(id); setActiveTab("loans"); }}
                />
              </motion.div>
            )}
            {activeTab === "loans" && !selectedLoanId && (
              <motion.div 
                key="loans"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1 overflow-auto p-6"
              >
                <LoansView onOpenCreate={() => setIsLoanModalOpen(true)} onSelectLoan={(id) => setSelectedLoanId(id)} />
              </motion.div>
            )}
            {activeTab === "loans" && selectedLoanId && (
              <motion.div 
                key="loan-details"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1 overflow-auto"
              >
                <LoanDetailsView 
                  loanId={selectedLoanId} 
                  onClose={() => setSelectedLoanId(null)} 
                  onReschedule={(loan) => setRescheduleLoan(loan)}
                />
              </motion.div>
            )}
            {activeTab === "users" && (
              <motion.div 
                key="users"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1 overflow-auto p-6"
              >
                <UsersView onOpenCreate={() => setIsUserModalOpen(true)} />
              </motion.div>
            )}
            {activeTab === "loan-types" && (
              <motion.div 
                key="loan-types"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1 overflow-auto p-6"
              >
                <LoanTypesView />
              </motion.div>
            )}
            {activeTab === "audit" && (
              <motion.div 
                key="audit"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1 overflow-auto p-6"
              >
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-bold text-slate-800">System Audit Logs</h2>
                      <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest font-semibold opacity-70">Immutable record of all system operations</p>
                    </div>
                  </div>
                  <div className="dashboard-card !p-0 overflow-hidden">
                    <div className="p-8 flex flex-col items-center justify-center text-center opacity-50">
                      <History size={48} className="mb-4 text-slate-300" />
                      <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Audit logs are automatically generated by system activity</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <CreateLoanModal isOpen={isLoanModalOpen} onClose={() => setIsLoanModalOpen(false)} />
          <CreateUserModal isOpen={isUserModalOpen} onClose={() => setIsUserModalOpen(false)} />
          <AddPaymentModal isOpen={!!paymentLoan} loan={paymentLoan} onClose={() => setPaymentLoan(null)} />
          <RescheduleModal isOpen={!!rescheduleLoan} loan={rescheduleLoan} onClose={() => setRescheduleLoan(null)} />
        </main>

        <footer className="h-8 border-t border-slate-200 bg-white flex items-center justify-between px-6 shrink-0 text-[10px] font-bold text-slate-400 uppercase tracking-widest whitespace-nowrap overflow-hidden">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div> Node: COLOMBO-01 (ACTIVE)</span>
            <span className="hidden sm:inline">Uptime: 99.98%</span>
          </div>
          <div className="flex items-center gap-6">
            <span className="hidden md:inline">API Latency: 12ms</span>
            <span className="hidden lg:inline">© 2024 Serendix</span>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MainApp />
    </QueryClientProvider>
  );
}
