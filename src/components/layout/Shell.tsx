import * as React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Banknote, 
  ClipboardList, 
  Bell, 
  Search, 
  Command,
  ChevronRight,
  TrendingUp,
  AlertCircle,
  Clock,
  Sparkles
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { UserProfile } from '@/src/types';
import { AIService } from '@/src/services/AIService';

interface ShellProps {
  children: React.ReactNode;
  user?: UserProfile;
}

export function Shell({ children, user }: ShellProps) {
  const [aiCommand, setAiCommand] = React.useState('');
  const [isProcessing, setIsProcessing] = React.useState(false);

  const handleCommand = async (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && aiCommand.trim()) {
      setIsProcessing(true);
      try {
        const result = await AIService.processCommand(aiCommand, { role: user?.role });
        alert(`AI Intent: ${result.intent}\nMessage: ${result.message}`);
        setAiCommand('');
      } catch (error) {
        console.error("AI Error:", error);
      } finally {
        setIsProcessing(false);
      }
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F1F5F9] font-sans text-slate-900">
      {/* Sidebar */}
      <aside className="flex w-16 flex-col items-center border-r border-slate-200 bg-white py-4 shadow-sm z-20">
        <div className="mb-8 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white font-bold shadow-lg shadow-indigo-200">
          L
        </div>
        <nav className="flex flex-1 flex-col space-y-6">
          <NavItem icon={<LayoutDashboard size={20} />} active />
          <NavItem icon={<Users size={20} />} />
          <NavItem icon={<Banknote size={20} />} />
          <NavItem icon={<ClipboardList size={20} />} />
        </nav>
        <div className="mt-auto p-2">
          <div className="h-8 w-8 rounded-full bg-slate-200 overflow-hidden ring-2 ring-slate-100 cursor-pointer">
            <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.displayName || 'default'}`} alt="avatar" />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex flex-1 flex-col relative overflow-hidden">
        {/* Header */}
        <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-6 shrink-0">
          <div className="flex flex-1 items-center">
            <div className={cn(
              "mr-4 flex items-center rounded-lg bg-slate-100 px-3 py-1.5 ring-1 ring-slate-200 w-full max-w-md focus-within:ring-indigo-500 focus-within:bg-white transition-all duration-200",
              isProcessing && "opacity-50 pointer-events-none"
            )}>
              <Sparkles className={cn("mr-2 h-4 w-4 text-indigo-500", isProcessing && "animate-spin")} />
              <input 
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400" 
                placeholder="Ask AI: 'Show overdue loans for Kasun'" 
                type="text" 
                value={aiCommand}
                onChange={(e) => setAiCommand(e.target.value)}
                onKeyDown={handleCommand}
              />
              <div className="ml-2 flex items-center space-x-1">
                <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">CMD</span>
                <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">K</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="relative cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
              <div className="h-2 w-2 absolute top-1.5 right-1.5 bg-red-500 rounded-full border border-white"></div>
              <Bell className="h-5 w-5 text-slate-500" />
            </div>
            <div className="flex items-center space-x-3 border-l pl-4 border-slate-200 ml-2">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-slate-800 leading-tight">{user?.displayName || 'Guest User'}</p>
                <p className="text-[10px] font-medium text-slate-400 uppercase tracking-tighter">{user?.role?.replace('_', ' ') || 'Role'}</p>
              </div>
              <div className="h-8 w-8 rounded bg-indigo-100 flex items-center justify-center font-bold text-indigo-700 text-xs ring-1 ring-indigo-200">
                {user?.displayName?.[0] || 'G'}
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-auto p-6">
          {children}
        </div>

        {/* Footer */}
        <footer className="flex h-8 items-center justify-between border-t border-slate-200 bg-white px-6 text-[9px] font-medium text-slate-400 uppercase tracking-widest shrink-0">
          <div className="flex items-center">
            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 mr-2 animate-pulse"></div>
            System Node: SG-01 (Active)
          </div>
          <div className="flex space-x-6">
            <span>API Latency: 12ms</span>
            <span>Uptime: 99.98%</span>
            <span>© 2024 LENDIFY AI CORE</span>
          </div>
        </footer>
      </main>
    </div>
  );
}

function NavItem({ icon, active = false }: { icon: React.ReactNode; active?: boolean }) {
  return (
    <div className={cn(
      "p-2.5 rounded-xl cursor-pointer transition-all duration-200",
      active 
        ? "text-indigo-600 bg-indigo-50 border-l-2 border-indigo-600 rounded-l-none" 
        : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
    )}>
      {icon}
    </div>
  );
}
