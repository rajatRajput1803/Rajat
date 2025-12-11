import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import HabitList from './components/HabitList';
import Analytics from './components/Analytics';
import AICoach from './components/AICoach';
import { Habit, HabitLog, Category, Frequency } from './types';
import { X } from 'lucide-react';

const STORAGE_KEY_HABITS = 'habitzen_habits';
const STORAGE_KEY_LOGS = 'habitzen_logs';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'dashboard' | 'analytics' | 'coach'>('dashboard');
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // New Habit Form State
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newHabitCategory, setNewHabitCategory] = useState<Category>(Category.HEALTH);
  const [newHabitFrequency, setNewHabitFrequency] = useState<Frequency>(Frequency.DAILY);

  // Load data on mount
  useEffect(() => {
    const storedHabits = localStorage.getItem(STORAGE_KEY_HABITS);
    const storedLogs = localStorage.getItem(STORAGE_KEY_LOGS);
    if (storedHabits) setHabits(JSON.parse(storedHabits));
    if (storedLogs) setLogs(JSON.parse(storedLogs));
  }, []);

  // Save data on change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_HABITS, JSON.stringify(habits));
    localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(logs));
  }, [habits, logs]);

  const addHabit = (title: string, category: Category = Category.OTHER, frequency: Frequency = Frequency.DAILY) => {
    const newHabit: Habit = {
      id: crypto.randomUUID(),
      title,
      category,
      frequency,
      createdAt: new Date().toISOString(),
      archived: false,
      streak: 0,
    };
    setHabits(prev => [...prev, newHabit]);
    setIsModalOpen(false);
    setNewHabitTitle('');
  };

  const deleteHabit = (id: string) => {
    setHabits(prev => prev.filter(h => h.id !== id));
    setLogs(prev => prev.filter(l => l.habitId !== id));
  };

  const toggleHabit = (habitId: string) => {
    const today = new Date().toISOString().split('T')[0];
    const existingLogIndex = logs.findIndex(l => l.habitId === habitId && l.date === today);

    let newLogs = [...logs];
    let isCompleted = false;

    if (existingLogIndex >= 0) {
      // Toggle off
      const log = newLogs[existingLogIndex];
      log.completed = !log.completed;
      isCompleted = log.completed;
    } else {
      // Create new log
      newLogs.push({
        id: crypto.randomUUID(),
        habitId,
        date: today,
        completed: true,
        timestamp: Date.now(),
      });
      isCompleted = true;
    }
    
    setLogs(newLogs);
    updateStreak(habitId, newLogs);
  };

  const updateStreak = (habitId: string, currentLogs: HabitLog[]) => {
    // Simplified streak calculation: count consecutive days backwards from today
    // Note: A robust implementation requires handling gaps based on frequency
    // This is a basic daily streak implementation for demo purposes
    let streak = 0;
    const date = new Date();
    
    // Check if completed today to start counting, otherwise start from yesterday
    const todayStr = date.toISOString().split('T')[0];
    const completedToday = currentLogs.some(l => l.habitId === habitId && l.date === todayStr && l.completed);
    
    if (!completedToday) {
         date.setDate(date.getDate() - 1); // Start checking from yesterday
    }

    while (true) {
        const dateStr = date.toISOString().split('T')[0];
        const hasLog = currentLogs.some(l => l.habitId === habitId && l.date === dateStr && l.completed);
        
        if (hasLog) {
            streak++;
            date.setDate(date.getDate() - 1);
        } else {
            break;
        }
    }

    setHabits(prev => prev.map(h => h.id === habitId ? { ...h, streak } : h));
  };

  return (
    <Layout 
      currentView={currentView} 
      setCurrentView={setCurrentView}
      onAddHabit={() => setIsModalOpen(true)}
    >
      <div className="animate-in fade-in duration-500">
        <header className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 capitalize tracking-tight">
                {currentView === 'dashboard' && 'My Habits'}
                {currentView === 'analytics' && 'Progress Analytics'}
                {currentView === 'coach' && 'AI Coach'}
            </h1>
            <p className="text-gray-500 mt-1">
                {currentView === 'dashboard' && `Today is ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`}
                {currentView === 'analytics' && 'Track your consistency over time'}
                {currentView === 'coach' && 'Get personalized advice and motivation'}
            </p>
        </header>

        {currentView === 'dashboard' && (
            <HabitList 
                habits={habits} 
                logs={logs} 
                onToggleHabit={toggleHabit} 
                onDeleteHabit={deleteHabit}
            />
        )}
        
        {currentView === 'analytics' && (
            <Analytics habits={habits} logs={logs} />
        )}

        {currentView === 'coach' && (
            <AICoach 
                habits={habits} 
                logs={logs} 
                onAddSuggestedHabit={(title) => {
                    addHabit(title, Category.OTHER, Frequency.DAILY);
                    setCurrentView('dashboard');
                }}
            />
        )}
      </div>

      {/* Add Habit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-lg text-gray-800">Create New Habit</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={(e) => {
                e.preventDefault();
                if(newHabitTitle.trim()) addHabit(newHabitTitle, newHabitCategory, newHabitFrequency);
            }} className="p-6 space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Habit Title</label>
                    <input 
                        autoFocus
                        type="text" 
                        value={newHabitTitle}
                        onChange={e => setNewHabitTitle(e.target.value)}
                        placeholder="e.g. Read 15 minutes"
                        className="w-full px-4 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none transition-all"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                        <select 
                            value={newHabitCategory}
                            onChange={e => setNewHabitCategory(e.target.value as Category)}
                            className="w-full px-4 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none bg-white"
                        >
                            {Object.values(Category).map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Frequency</label>
                        <select 
                            value={newHabitFrequency}
                            onChange={e => setNewHabitFrequency(e.target.value as Frequency)}
                            className="w-full px-4 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none bg-white"
                        >
                            {Object.values(Frequency).map(f => <option key={f} value={f}>{f}</option>)}
                        </select>
                    </div>
                </div>

                <div className="pt-2">
                    <button 
                        type="submit" 
                        disabled={!newHabitTitle.trim()}
                        className="w-full bg-primary hover:bg-sky-600 text-white font-bold py-3 rounded-xl shadow-lg shadow-primary/20 transition-all disabled:opacity-50 disabled:shadow-none"
                    >
                        Start Habit
                    </button>
                </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default App;
