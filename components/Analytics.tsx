import React, { useMemo } from 'react';
import { Habit, HabitLog } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import { Trophy, CalendarCheck, TrendingUp, AlertCircle } from 'lucide-react';

interface AnalyticsProps {
  habits: Habit[];
  logs: HabitLog[];
}

const Analytics: React.FC<AnalyticsProps> = ({ habits, logs }) => {
  
  // Calculate completion by day of week
  const weeklyData = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const data = days.map(day => ({ name: day, completed: 0, total: 0 }));
    
    // Look at last 28 days
    const now = new Date();
    for (let i = 0; i < 28; i++) {
        const d = new Date();
        d.setDate(now.getDate() - i);
        const dayName = days[d.getDay()];
        const dateStr = d.toISOString().split('T')[0];
        
        // Find logs for this date
        const dayLogs = logs.filter(l => l.date === dateStr && l.completed);
        const dayIndex = d.getDay();
        
        data[dayIndex].completed += dayLogs.length;
        // Total possible is active habits count (simplified)
        data[dayIndex].total += habits.length;
    }
    return data;
  }, [logs, habits]);

  // Category breakdown
  const categoryData = useMemo(() => {
    const counts: {[key: string]: number} = {};
    logs.forEach(log => {
        if (!log.completed) return;
        const habit = habits.find(h => h.id === log.habitId);
        if (habit) {
            counts[habit.category] = (counts[habit.category] || 0) + 1;
        }
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [logs, habits]);

  const COLORS = ['#0ea5e9', '#6366f1', '#14b8a6', '#f59e0b', '#ec4899', '#8b5cf6'];

  const totalCompletions = logs.filter(l => l.completed).length;
  const currentStreak = Math.max(0, ...habits.map(h => h.streak));
  
  const bestDay = [...weeklyData].sort((a, b) => b.completed - a.completed)[0]?.name || 'N/A';

  if (habits.length === 0) {
      return (
          <div className="flex flex-col items-center justify-center h-96 text-gray-400">
              <TrendingUp className="w-16 h-16 mb-4 opacity-20" />
              <p>Add habits to see your analytics</p>
          </div>
      )
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                <CheckCircleIcon />
            </div>
            <div>
                <p className="text-sm text-gray-500 font-medium">Total Completions</p>
                <p className="text-3xl font-bold text-gray-900">{totalCompletions}</p>
            </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="p-3 bg-orange-50 rounded-xl text-orange-600">
                <Trophy className="w-6 h-6" />
            </div>
            <div>
                <p className="text-sm text-gray-500 font-medium">Best Streak</p>
                <p className="text-3xl font-bold text-gray-900">{currentStreak} <span className="text-sm text-gray-400 font-normal">days</span></p>
            </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="p-3 bg-teal-50 rounded-xl text-teal-600">
                <CalendarCheck className="w-6 h-6" />
            </div>
            <div>
                <p className="text-sm text-gray-500 font-medium">Most Productive Day</p>
                <p className="text-3xl font-bold text-gray-900">{bestDay}</p>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Activity Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-6">Weekly Performance</h3>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyData}>
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                        <YAxis hide />
                        <Tooltip 
                            cursor={{fill: '#f1f5f9', radius: 8}}
                            contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                        />
                        <Bar dataKey="completed" fill="#0ea5e9" radius={[6, 6, 6, 6]} barSize={32}>
                            {weeklyData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.completed > 5 ? '#0ea5e9' : '#bae6fd'} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Category Distribution */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-6">Focus Areas</h3>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={categoryData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {categoryData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>
    </div>
  );
};

const CheckCircleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
)

export default Analytics;
