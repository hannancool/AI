import React, { useState, useEffect } from 'react';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import LoadingScreen from './components/LoadingScreen';
import { UserProfile, HealthPlan, HistoryItem, WeightEntry, WorkoutLog } from './types';
import { generateHealthPlan } from './services/geminiService';

const HISTORY_KEY = 'zenithfit_history';
const WEIGHT_KEY = 'zenithfit_weights';
const WORKOUT_KEY = 'zenithfit_workouts';

const App: React.FC = () => {
  const [view, setView] = useState<'onboarding' | 'loading' | 'dashboard'>('onboarding');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [healthPlan, setHealthPlan] = useState<HealthPlan | null>(null);
  
  // Persistence States
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [weightLog, setWeightLog] = useState<WeightEntry[]>([]);
  const [workoutLogs, setWorkoutLogs] = useState<WorkoutLog[]>([]);

  // Load data from LocalStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem(HISTORY_KEY);
    const savedWeights = localStorage.getItem(WEIGHT_KEY);
    const savedWorkouts = localStorage.getItem(WORKOUT_KEY);

    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }

    if (savedWeights) {
      try {
        setWeightLog(JSON.parse(savedWeights));
      } catch (e) {
        console.error("Failed to parse weights", e);
      }
    }

    if (savedWorkouts) {
      try {
        setWorkoutLogs(JSON.parse(savedWorkouts));
      } catch (e) {
        console.error("Failed to parse workouts", e);
      }
    }
  }, []);

  const handleOnboardingComplete = async (profile: UserProfile) => {
    setUserProfile(profile);
    setView('loading');
    
    try {
      const planPromise = generateHealthPlan(profile);
      const minDelayPromise = new Promise(resolve => setTimeout(resolve, 2000));
      
      const [plan] = await Promise.all([planPromise, minDelayPromise]);
      
      setHealthPlan(plan);

      // Save to History
      const newHistoryItem: HistoryItem = {
        timestamp: Date.now(),
        profile: profile,
        plan: plan
      };

      const updatedHistory = [newHistoryItem, ...history].slice(0, 5); // Keep last 5
      setHistory(updatedHistory);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));

      // Auto-log initial weight if it's the first entry for today
      const today = new Date().toISOString().split('T')[0];
      const hasEntryForToday = weightLog.some(w => w.date === today);
      if (!hasEntryForToday) {
        const newLog = [...weightLog, { date: today, weight: profile.weight }];
        newLog.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        setWeightLog(newLog);
        localStorage.setItem(WEIGHT_KEY, JSON.stringify(newLog));
      }

      setView('dashboard');
    } catch (error) {
      console.error("Failed to generate plan", error);
      alert("AI分析服务暂时不可用，请稍后重试。");
      setView('onboarding');
    }
  };

  const handleReset = () => {
    setHealthPlan(null);
    setUserProfile(null);
    setView('onboarding');
  };

  const handleAddWeight = (weight: number) => {
    const today = new Date().toISOString().split('T')[0];
    const otherEntries = weightLog.filter(w => w.date !== today);
    const newLog = [...otherEntries, { date: today, weight }];
    newLog.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    setWeightLog(newLog);
    localStorage.setItem(WEIGHT_KEY, JSON.stringify(newLog));
  };

  const handleAddWorkout = (log: WorkoutLog) => {
    const newLogs = [...workoutLogs, log];
    setWorkoutLogs(newLogs);
    localStorage.setItem(WORKOUT_KEY, JSON.stringify(newLogs));
  };

  const handleDeleteWorkout = (id: string) => {
    const newLogs = workoutLogs.filter(log => log.id !== id);
    setWorkoutLogs(newLogs);
    localStorage.setItem(WORKOUT_KEY, JSON.stringify(newLogs));
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-50 selection:bg-primary/30">
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#020617] to-[#020617] -z-10" />
      
      <main className="flex flex-col items-center min-h-screen pt-4">
        {view === 'onboarding' && (
          <div className="w-full flex-1 flex flex-col justify-center">
            <Onboarding onComplete={handleOnboardingComplete} />
          </div>
        )}
        
        {view === 'loading' && <LoadingScreen />}
        
        {view === 'dashboard' && userProfile && healthPlan && (
          <Dashboard 
            plan={healthPlan} 
            user={userProfile} 
            onReset={handleReset}
            history={history}
            weightLog={weightLog}
            workoutLogs={workoutLogs}
            onAddWeight={handleAddWeight}
            onAddWorkout={handleAddWorkout}
            onDeleteWorkout={handleDeleteWorkout}
          />
        )}
      </main>
    </div>
  );
};

export default App;