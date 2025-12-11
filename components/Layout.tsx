import React, { useState } from 'react';
import { LayoutDashboard, CheckCircle2, BarChart3, Bot, Menu, X, Plus } from 'lucide-react';

type View = 'dashboard' | 'analytics' | 'coach';

interface LayoutProps {
  currentView: View;
  setCurrentView: (view: View) => void;
  children: React.ReactNode;
  onAddHabit: () => void;
}

const Layout: React.FC<LayoutProps> = ({ currentView, setCurrentView, children, onAddHabit }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'coach', label: 'AI Coach', icon: Bot },
  ];

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 w-full bg-white border-b z-20 px-4 py-3 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-6 h-6 text-primary" />
          <span className="font-bold text-xl text-gray-800">HabitZen</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-gray-600">
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`
        fixed inset-y-0 left-0 z-10 w-64 bg-white border-r transform transition-transform duration-200 ease-in-out lg:relative lg:translate-x-0
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        pt-16 lg:pt-0
      `}>
        <div className="h-full flex flex-col">
          <div className="hidden lg:flex items-center gap-2 px-6 py-6 border-b">
            <CheckCircle2 className="w-8 h-8 text-primary" />
            <span className="font-bold text-2xl text-gray-800 tracking-tight">HabitZen</span>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentView(item.id as View);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${
                    isActive 
                      ? 'bg-primary/10 text-primary shadow-sm' 
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-primary' : 'text-gray-500'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="p-4 border-t">
            <button
              onClick={onAddHabit}
              className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-sky-600 text-white py-3 px-4 rounded-xl shadow-lg shadow-primary/30 transition-all active:scale-95 font-semibold"
            >
              <Plus className="w-5 h-5" />
              New Habit
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto h-full pt-16 lg:pt-0 scroll-smooth">
        <div className="max-w-5xl mx-auto p-4 lg:p-8">
           {children}
        </div>
      </main>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-0 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};

export default Layout;
