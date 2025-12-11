import React from 'react';
import { Habit, HabitLog, Category, Frequency } from '../types';
import { Check, Flame, Trash2, CalendarDays, MoreVertical } from 'lucide-react';

interface HabitListProps {
  habits: Habit[];
  logs: HabitLog[];
  onToggleHabit: (habitId: string) => void;
  onDeleteHabit: (habitId: string) => void;
}

const HabitList: React.FC<HabitListProps> = ({ habits, logs, onToggleHabit, onDeleteHabit }) => {
  const today = new Date().toISOString().split('T')[0];

  const getCategoryColor = (cat: Category) => {
    switch (cat) {
      case Category.HEALTH: return 'bg-rose-100 text-rose-700 border-rose-200';
      case Category.PRODUCTIVITY: return 'bg-blue-100 text-blue-700 border-blue-200';
      case Category.MINDFULNESS: return 'bg-teal-100 text-teal-700 border-teal-200';
      case Category.FINANCE: return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case Category.LEARNING: return 'bg-violet-100 text-violet-700 border-violet-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const isCompletedToday = (habitId: string) => {
    return logs.some(log => log.habitId === habitId && log.date === today && log.completed);
  };

  const sortedHabits = [...habits].sort((a, b) => {
    const aDone = isCompletedToday(a.id);
    const bDone = isCompletedToday(b.id);
    if (aDone === bDone) return 0;
    return aDone ? 1 : -1; // Move completed to bottom
  });

  if (habits.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="bg-white p-6 rounded-full shadow-sm mb-4">
            <CalendarDays className="w-12 h-12 text-gray-300" />
        </div>
        <h3 className="text-xl font-semibold text-gray-800">No habits yet</h3>
        <p className="text-gray-500 mt-2 max-w-sm">Start your journey by adding a new habit. Small steps lead to big changes.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
      {sortedHabits.map((habit) => {
        const completed = isCompletedToday(habit.id);
        
        return (
          <div 
            key={habit.id} 
            className={`
              group relative bg-white rounded-2xl p-5 border transition-all duration-300
              ${completed ? 'border-primary/30 shadow-sm bg-slate-50' : 'border-gray-100 shadow-md hover:shadow-lg hover:-translate-y-1'}
            `}
          >
            <div className="flex justify-between items-start mb-3">
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${getCategoryColor(habit.category)}`}>
                {habit.category}
              </span>
              <button 
                onClick={(e) => {
                    e.stopPropagation();
                    if(confirm("Delete this habit?")) onDeleteHabit(habit.id);
                }}
                className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-lg"
                title="Delete Habit"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <h3 className={`font-bold text-lg mb-1 ${completed ? 'text-gray-500 line-through decoration-2 decoration-gray-300' : 'text-gray-800'}`}>
              {habit.title}
            </h3>
            <p className="text-sm text-gray-500 mb-6 flex items-center gap-1">
               {habit.frequency === Frequency.DAILY ? 'Daily' : habit.frequency}
               <span className="mx-1">•</span>
               <Flame className={`w-4 h-4 ${habit.streak > 0 ? 'text-orange-500 fill-orange-500' : 'text-gray-300'}`} />
               <span className="font-medium">{habit.streak} day streak</span>
            </p>

            <button
              onClick={() => onToggleHabit(habit.id)}
              className={`
                w-full py-3 rounded-xl flex items-center justify-center gap-2 font-semibold transition-all duration-300
                ${completed 
                  ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                  : 'bg-gray-900 text-white hover:bg-gray-800 active:scale-95 shadow-lg shadow-gray-900/20'
                }
              `}
            >
              {completed ? (
                <>
                  <Check className="w-5 h-5" />
                  Done for today
                </>
              ) : (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 rounded-full" />
                  Mark Complete
                </>
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default HabitList;
