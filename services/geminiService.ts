import { GoogleGenAI } from "@google/genai";
import { Habit, HabitLog, AIInsight } from "../types";

const apiKey = process.env.API_KEY || '';

// Initialize Gemini client only if key exists (handled gracefully in UI if not)
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const generateHabitInsight = async (
  habits: Habit[],
  logs: HabitLog[]
): Promise<AIInsight> => {
  if (!ai) {
    throw new Error("API Key is missing. Please configure your environment.");
  }

  // Prepare data context
  const activeHabits = habits.filter(h => !h.archived);
  const recentLogs = logs.filter(l => {
    const logDate = new Date(l.date);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return logDate >= weekAgo;
  });

  const completionRate = activeHabits.length > 0 
    ? (recentLogs.length / (activeHabits.length * 7)) * 100 
    : 0;

  const prompt = `
    You are an encouraging and analytical Habit Coach named "ZenBot".
    
    Here is the user's current habit data:
    - Total Active Habits: ${activeHabits.length}
    - Habits List: ${activeHabits.map(h => `${h.title} (${h.frequency})`).join(', ')}
    - Completions in last 7 days: ${recentLogs.length}
    - Approximate Weekly Completion Rate: ${completionRate.toFixed(1)}%
    
    Task: Provide a short, specific, and motivating insight.
    If the completion rate is low, offer a gentle strategy to improve (e.g., "start small").
    If high, celebrate the consistency.
    Keep it under 3 sentences.
    Do not use markdown formatting like bold or italics, just plain text.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return {
      type: completionRate > 70 ? 'motivation' : 'analysis',
      content: response.text || "Keep going! Every small step counts.",
      createdAt: Date.now(),
    };
  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      type: 'motivation',
      content: "I'm having trouble connecting to my thought center, but remember: consistency is key!",
      createdAt: Date.now(),
    };
  }
};

export const generateNewHabitSuggestions = async (
  currentHabits: Habit[],
  goal: string
): Promise<string[]> => {
  if (!ai) return ["Drink more water", "Read 10 pages", "Meditate for 5 mins"];

  const prompt = `
    The user wants to start new habits related to this goal: "${goal}".
    Current habits: ${currentHabits.map(h => h.title).join(', ')}.
    
    Suggest 3 specific, actionable, and atomic habits that fit this goal.
    Return ONLY a JSON array of strings. Example: ["Walk 10 mins", "Eat an apple", "Journal 1 line"]
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const text = response.text;
    if (text) {
      return JSON.parse(text) as string[];
    }
    return [];
  } catch (e) {
    console.error("Error generating suggestions", e);
    return ["Take a deep breath", "Stretch for 2 minutes", "Write down one goal"];
  }
};
