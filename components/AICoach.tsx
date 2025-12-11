import React, { useState } from 'react';
import { Habit, HabitLog } from '../types';
import { generateHabitInsight, generateNewHabitSuggestions } from '../services/geminiService';
import { Bot, Sparkles, Lightbulb, ArrowRight, Loader2 } from 'lucide-react';

interface AICoachProps {
  habits: Habit[];
  logs: HabitLog[];
  onAddSuggestedHabit: (title: string) => void;
}

const AICoach: React.FC<AICoachProps> = ({ habits, logs, onAddSuggestedHabit }) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoadingInsight, setIsLoadingInsight] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [goalInput, setGoalInput] = useState('');

  const handleGetInsight = async () => {
    setIsLoadingInsight(true);
    try {
      const result = await generateHabitInsight(habits, logs);
      setInsight(result.content);
    } catch (e) {
      console.error(e);
      setInsight("I couldn't reach the cloud today, but keep pushing forward!");
    } finally {
      setIsLoadingInsight(false);
    }
  };

  const handleGetSuggestions = async () => {
    if (!goalInput.trim()) return;
    setIsLoadingSuggestions(true);
    try {
      const result = await generateNewHabitSuggestions(habits, goalInput);
      setSuggestions(result);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingSuggestions(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-2 mb-8">
        <div className="inline-flex items-center justify-center p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg mb-2">
            <Bot className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-gray-800">Zen Coach</h2>
        <p className="text-gray-500">AI-powered insights to optimize your routine</p>
      </div>

      {/* Insight Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-indigo-50 overflow-hidden">
        <div className="p-6 md:p-8">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-indigo-500" />
                    <h3 className="text-lg font-bold text-gray-800">Daily Analysis</h3>
                </div>
                {!insight && (
                    <button 
                        onClick={handleGetInsight}
                        disabled={isLoadingInsight}
                        className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 disabled:opacity-50"
                    >
                        {isLoadingInsight ? 'Analyzing...' : 'Generate Insight'}
                    </button>
                )}
            </div>

            {isLoadingInsight ? (
                <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                </div>
            ) : insight ? (
                <div className="bg-indigo-50 rounded-xl p-5 border border-indigo-100">
                    <p className="text-indigo-900 leading-relaxed font-medium">"{insight}"</p>
                    <div className="mt-4 flex justify-end">
                        <button 
                            onClick={handleGetInsight} 
                            className="text-xs text-indigo-500 hover:text-indigo-700 font-medium"
                        >
                            Refresh Analysis
                        </button>
                    </div>
                </div>
            ) : (
                <div className="text-center py-8 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                    <p className="text-gray-500 mb-2">Ready to review your progress?</p>
                    <button 
                        onClick={handleGetInsight}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-full text-sm font-medium transition-colors shadow-md shadow-indigo-200"
                    >
                        Analyze My Habits
                    </button>
                </div>
            )}
        </div>
      </div>

      {/* Suggestion Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
        <div className="flex items-center gap-2 mb-6">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            <h3 className="text-lg font-bold text-gray-800">Habit Discovery</h3>
        </div>

        <div className="space-y-4">
            <label className="block text-sm font-medium text-gray-700">What is your current goal?</label>
            <div className="flex gap-2">
                <input 
                    type="text" 
                    value={goalInput}
                    onChange={(e) => setGoalInput(e.target.value)}
                    placeholder="e.g., Become a morning person, Learn Spanish..."
                    className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    onKeyDown={(e) => e.key === 'Enter' && handleGetSuggestions()}
                />
                <button 
                    onClick={handleGetSuggestions}
                    disabled={isLoadingSuggestions || !goalInput.trim()}
                    className="bg-gray-900 text-white px-6 rounded-xl font-medium hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                    {isLoadingSuggestions ? <Loader2 className="w-5 h-5 animate-spin"/> : <ArrowRight className="w-5 h-5"/>}
                </button>
            </div>
        </div>

        {suggestions.length > 0 && (
            <div className="mt-8 space-y-3 animate-fade-in">
                <p className="text-sm font-medium text-gray-500 mb-2">Suggested Habits (Click to add):</p>
                {suggestions.map((suggestion, idx) => (
                    <button
                        key={idx}
                        onClick={() => onAddSuggestedHabit(suggestion)}
                        className="w-full text-left p-4 rounded-xl border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 group transition-all duration-200 flex justify-between items-center"
                    >
                        <span className="font-medium text-gray-700 group-hover:text-indigo-900">{suggestion}</span>
                        <div className="bg-white p-1 rounded-full border border-gray-200 text-gray-400 group-hover:text-indigo-600 group-hover:border-indigo-200">
                             <PlusIcon className="w-4 h-4" />
                        </div>
                    </button>
                ))}
            </div>
        )}
      </div>
    </div>
  );
};

const PlusIcon = ({ className }: {className?: string}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
)

export default AICoach;
