import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Dog,
  BookOpen,
  Sparkles,
  MessageSquare,
  ClipboardList,
  Compass,
  Star,
  Award,
  Clock,
  Shield,
  HelpCircle,
  Lightbulb,
  Info,
  CheckCircle2,
  Lock,
  ChevronRight,
  Smile,
  Zap,
  ListRestart
} from 'lucide-react';

// Import Types
import { DogProfile, TrainingLog, AIPersonalPlan, ChatMessage } from './types';

// Import curriculum static data
import { TRAINING_MODULES } from './data/lessons';

// Import Modular Components
import DogProfileCard from './components/DogProfileCard';
import InteractivePlayer from './components/InteractivePlayer';
import TrainingDiary from './components/TrainingDiary';
import AIPlanGenerator from './components/AIPlanGenerator';
import AIConsultation from './components/AIConsultation';

const DEFAULT_PROFILE: DogProfile = {
  name: '',
  breed: 'Немецкая овчарка',
  ageMonths: 12,
  weightKg: 35,
  challenges: []
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'lessons' | 'ai-plan' | 'ai-chat' | 'profile'>('dashboard');
  const [profile, setProfile] = useState<DogProfile>(DEFAULT_PROFILE);
  const [logs, setLogs] = useState<TrainingLog[]>([]);
  const [aiPlan, setAiPlan] = useState<AIPersonalPlan | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [selectedLessonId, setSelectedLessonId] = useState<string>('l1-1');
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);
  const [adviceIndex, setAdviceIndex] = useState(0);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem('obedient_giant_profile');
      if (savedProfile) setProfile(JSON.parse(savedProfile));

      const savedLogs = localStorage.getItem('obedient_giant_logs');
      if (savedLogs) setLogs(JSON.parse(savedLogs));

      const savedPlan = localStorage.getItem('obedient_giant_ai_plan');
      if (savedPlan) setAiPlan(JSON.parse(savedPlan));

      const savedChat = localStorage.getItem('obedient_giant_chat_history');
      if (savedChat) setChatHistory(JSON.parse(savedChat));

      const savedCompleted = localStorage.getItem('obedient_giant_completed_lessons');
      if (savedCompleted) setCompletedLessonIds(JSON.parse(savedCompleted));
    } catch (e) {
      console.error('Error parsing localStorage assets:', e);
    }
  }, []);

  const saveProfile = (newProfile: DogProfile) => {
    setProfile(newProfile);
    localStorage.setItem('obedient_giant_profile', JSON.stringify(newProfile));
  };

  const addLog = (newLog: Omit<TrainingLog, 'id'>) => {
    const logItem: TrainingLog = {
      ...newLog,
      id: Math.random().toString(36).substring(7)
    };
    const updated = [...logs, logItem];
    setLogs(updated);
    localStorage.setItem('obedient_giant_logs', JSON.stringify(updated));

    // Persist daily completions streak triggers
  };

  const deleteLog = (id: string) => {
    const updated = logs.filter(log => log.id !== id);
    setLogs(updated);
    localStorage.setItem('obedient_giant_logs', JSON.stringify(updated));
  };

  const clearLogs = () => {
    if (window.confirm('Очистить всю историю тренировок и дневник?')) {
      setLogs([]);
      localStorage.removeItem('obedient_giant_logs');
    }
  };

  const saveAIPlan = (newPlan: AIPersonalPlan) => {
    setAiPlan(newPlan);
    localStorage.setItem('obedient_giant_ai_plan', JSON.stringify(newPlan));
  };

  const handleCompleteLesson = (lessonId: string) => {
    if (!completedLessonIds.includes(lessonId)) {
      const updated = [...completedLessonIds, lessonId];
      setCompletedLessonIds(updated);
      localStorage.setItem('obedient_giant_completed_lessons', JSON.stringify(updated));

      // Also auto-add to log history!
      const matchedLesson = TRAINING_MODULES.flatMap(m => m.lessons).find(l => l.id === lessonId);
      if (matchedLesson) {
        addLog({
          date: new Date().toISOString().split('T')[0],
          lessonId: matchedLesson.id,
          lessonTitle: `Пройден видеоурок: ${matchedLesson.title}`,
          durationMinutes: matchedLesson.estimatedMinutes,
          successRate: 5,
          dogMood: 'focused',
          notes: 'Успешно изучили теорию урока и выполнили пошаговые упражнения!'
        });
      }
    }
  };

  const resetAllProgress = () => {
    if (window.confirm('Внимание! Это полностью сбросит все профили, дневники и ИИ-планы. Продолжить?')) {
      localStorage.clear();
      setProfile(DEFAULT_PROFILE);
      setLogs([]);
      setAiPlan(null);
      setChatHistory([]);
      setCompletedLessonIds([]);
      setActiveTab('dashboard');
    }
  };

  const addChatMessage = (msg: ChatMessage) => {
    const updated = [...chatHistory, msg];
    setChatHistory(updated);
    localStorage.setItem('obedient_giant_chat_history', JSON.stringify(updated));
  };

  const clearChatHistory = () => {
    setChatHistory([]);
    localStorage.removeItem('obedient_giant_chat_history');
  };

  // Find currently active lesson object
  const allLessons = TRAINING_MODULES.flatMap((m) => m.lessons);
  const activeLesson = allLessons.find((l) => l.id === selectedLessonId) || allLessons[0];

  // Calculated Progress stats
  const totalCourseLessons = allLessons.length;
  const watchedLessonsCount = completedLessonIds.length;
  const courseCompletionPercent = totalCourseLessons > 0 
    ? Math.round((watchedLessonsCount / totalCourseLessons) * 100) 
    : 0;

  // Static wisdom notes for dog training carousels
  const CANINE_ADVICES = [
    'Физические наказания (рывки строгачом, крики) блокируют обучение и вызывают оборонительную агрессию у крупных собак.',
    'Выдержка выстраивается постепенно — начинайте с 2 секунд и шагайте назад на полшага. Терпение окупается послушным мастифом.',
    'Маркер внимания «Да!» работает эффективнее, когда у вас лакомство высокой ценности: сыр, отварное сердечко или сушеное легкое.',
    'Уставшая крупная собака — золотая собака. Но помните, что умственные игры нагружают мозг сильнее, чем обычный бег за мячом.',
    'Всегда отпускайте собаку командой «Гуляй!» перед тем, как она сорвется с выдержки самостоятельно.'
  ];

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-[#E0E0E0] font-sans flex flex-col">
      
      {/* Top Banner & Header */}
      <header className="bg-[#0A0A0A] border-b border-white/5 shrink-0 shadow-lg shadow-black/80">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 border border-[#C5A059]/30 rounded-xl flex items-center justify-center text-[#C5A059] bg-[#C5A059]/5 shadow-[0_0_15px_rgba(197,160,89,0.1)]">
              <Dog className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-serif italic text-[#C5A059] tracking-tighter">Послушный Великан</h1>
              <p className="text-[9px] uppercase tracking-[0.25em] text-white/45 font-sans font-medium">МАСТЕР-КУРС: СИЛА И БАЛАНС</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {profile.name ? (
              <div className="bg-white/[0.03] px-3.5 py-1.5 rounded-xl border border-white/10 text-xs flex items-center gap-2 font-mono text-white/80">
                <span className="w-2 h-2 rounded-full bg-[#C5A059] animate-pulse" />
                <span className="text-white/60">Питомец: <b className="text-[#C5A059]">{profile.name}</b> ({profile.breed})</span>
              </div>
            ) : (
              <button
                onClick={() => setActiveTab('profile')}
                className="cursor-pointer text-xs bg-[#C5A059]/10 text-[#C5A059] border border-[#C5A059]/30 px-3.5 py-2 rounded-xl font-mono tracking-wide flex items-center gap-1.5 hover:bg-[#C5A059]/20 transition-all duration-300"
              >
                <Dog className="w-3.5 h-3.5" />
                <span>Настроить питомца</span>
              </button>
            )}

            <button
              onClick={resetAllProgress}
              title="Сбросить прогресс"
              className="cursor-pointer p-2 rounded-xl text-white/40 hover:text-[#C5A059] transition-all hover:bg-white/5"
            >
              <ListRestart className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Global Tab Navigation */}
        <div className="border-t border-white/5">
          <div className="max-w-7xl mx-auto px-4 md:px-6 flex overflow-x-auto gap-1">
            {[
              { id: 'dashboard', label: 'Обзор платформы', icon: Compass },
              { id: 'lessons', label: 'Видеокурсы & Инструкции', icon: BookOpen },
              { id: 'ai-plan', label: 'ИИ Персональный план', icon: Sparkles },
              { id: 'ai-chat', label: 'Чат-Кинолог', icon: MessageSquare },
              { id: 'profile', label: 'Карточка Собаки', icon: ClipboardList }
            ].map((tab) => {
              const Icon = tab.icon;
              const matches = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`cursor-pointer px-4 py-4 text-xs font-semibold flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
                    matches
                      ? 'border-[#C5A059] text-[#C5A059] bg-[#C5A059]/[0.02]'
                      : 'border-transparent text-white/45 hover:text-white transition-all hover:bg-white/[0.01]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: DASHBOARD OVERVIEW */}
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              {/* Cover Banner Mockup (Fallback picsum with dog gradient overlay) */}
              <div className="bg-black/40 rounded-3xl overflow-hidden shadow-2xl shadow-black relative min-h-[220px] p-6 md:p-8 flex items-center text-white border border-white/5">
                <div 
                  className="absolute inset-0 opacity-20 bg-cover bg-center mix-blend-luminosity"
                  style={{ backgroundImage: `url('https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?q=80&w=1200&auto=format&fit=crop')` }}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black via-black/85 to-transparent" />
                
                <div className="relative z-10 space-y-3.5 max-w-xl">
                  <span className="bg-[#C5A059]/15 text-[#C5A059] border border-[#C5A059]/20 text-[9px] font-mono uppercase px-2.5 py-1 rounded-md font-bold tracking-[0.2em] inline-block">
                    PRO Школа Большого Пса
                  </span>
                  <h2 className="text-xl md:text-3xl font-serif italic text-white tracking-tight leading-tight">
                    Научите вашего великана безупречному послушанию
                  </h2>
                  <p className="text-xs text-white/60 leading-relaxed">
                    Крупным собакам нужен авторитет без силы. Наша пошаговая система тренировок на расслабленном поводке, основанная на маркерном методе, сделает совместную жизнь комфортной и безопасной.
                  </p>
                  <div className="flex gap-2.5 pt-2">
                    <button
                      onClick={() => setActiveTab('lessons')}
                      className="cursor-pointer bg-[#C5A059] hover:bg-[#D4B57D] text-black text-[10px] font-bold uppercase tracking-[0.2em] px-4.5 py-2.5 rounded-xl transition-all duration-300 shadow-md shadow-black"
                    >
                      Начать видеоурок 🎬
                    </button>
                    <button
                      onClick={() => setActiveTab('ai-plan')}
                      className="cursor-pointer bg-[#0A0A0A] hover:bg-white/5 text-white/80 text-[10px] uppercase tracking-[0.2em] font-semibold border border-white/10 px-4.5 py-2.5 rounded-xl transition-all duration-300"
                    >
                      ИИ Анализ 🤖
                    </button>
                  </div>
                </div>
              </div>

              {/* Stats & Current Module */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Left Progress Widgets */}
                <div className="lg:col-span-2 space-y-6">
                  
                  {/* Course list progress */}
                  <div className="bg-[#0A0A0A] p-6 rounded-2xl border border-white/5 shadow-2xl shadow-black/80 space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="text-sm font-bold text-white font-sans uppercase tracking-wider text-xs">Ваш общий прогресс курса</h3>
                        <p className="text-xs text-white/40">Пройденные уроки с чек-листом практики</p>
                      </div>
                      <span className="text-base font-black text-[#C5A059] font-mono">{courseCompletionPercent}%</span>
                    </div>

                    <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#8A6D3B] to-[#C5A059] rounded-full transition-all duration-300 shadow-[0_0_8px_rgba(197,160,89,0.3)]" style={{ width: `${courseCompletionPercent}%` }} />
                    </div>

                    {/* Fast links to curriculums */}
                    <div className="pt-2 grid grid-cols-1 md:grid-cols-2 gap-3">
                      {TRAINING_MODULES.slice(0, 2).map((mod) => {
                        const allModLessons = mod.lessons;
                        const watchedModCount = allModLessons.filter(l => completedLessonIds.includes(l.id)).length;
                        return (
                          <div key={mod.id} className="p-3.5 bg-white/[0.02] border border-white/5 rounded-xl flex items-center justify-between gap-3">
                            <div className="space-y-0.5">
                              <span className="text-[9px] text-[#C5A059] font-mono uppercase tracking-wider">{mod.title.split(':')[0]}</span>
                              <p className="text-xs font-bold text-white/80 truncate max-w-[180px]">{mod.title.split(':')[1] || mod.title}</p>
                            </div>
                            <span className="text-[10px] font-bold text-white/60 bg-white/5 px-2 py-1 rounded-md border border-white/10 font-mono">
                              {watchedModCount}/{allModLessons.length}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Curated Advice widget */}
                  <div className="bg-[#C5A059]/5 p-6 rounded-2xl border border-[#C5A059]/10 flex gap-4">
                    <div className="w-10 h-10 bg-[#C5A059]/10 border border-[#C5A059]/20 rounded-xl flex items-center justify-center text-[#C5A059] shrink-0 mt-0.5 shadow-md shadow-black">
                      <Lightbulb className="w-5 h-5" />
                    </div>
                    <div className="space-y-2 flex-1">
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-bold text-[#C5A059] uppercase tracking-[0.25em] font-mono">Мудрость кинолога</span>
                        <button
                          onClick={() => setAdviceIndex((adviceIndex + 1) % CANINE_ADVICES.length)}
                          className="cursor-pointer text-[9px] uppercase font-bold text-[#C5A059] hover:text-[#D4B57D] font-mono tracking-wider transition-colors"
                        >
                          След. совет →
                        </button>
                      </div>
                      <p className="text-xs text-white/80 font-medium leading-relaxed">
                        {CANINE_ADVICES[adviceIndex]}
                      </p>
                    </div>
                  </div>

                  {/* Interactive timeline diary widget */}
                  <div className="bg-[#0A0A0A] p-6 rounded-2xl border border-white/5 shadow-2xl shadow-black/85 space-y-4">
                    <h3 className="text-xs font-bold text-white font-sans uppercase tracking-widest text-[#C5A059]">Журнал Дневника</h3>
                    <TrainingDiary
                      logs={logs}
                      lessons={allLessons}
                      onAddLog={addLog}
                      onClearLogs={clearLogs}
                      onDeleteLog={deleteLog}
                    />
                  </div>

                </div>

                {/* Right Current setup card / Quick Start */}
                <div className="space-y-6">
                  
                  {/* Current Active lesson controller */}
                  <div className="bg-[#0A0A0A] text-white p-5 rounded-2xl border border-white/10 shadow-2xl shadow-black/90 space-y-4 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-[#C5A059]/[0.02] rounded-full blur-2xl pointer-events-none" />
                    <div className="flex justify-between items-center">
                      <span className="bg-[#C5A059] text-black text-[9px] font-mono tracking-widest uppercase font-black px-2 py-0.5 rounded-sm">
                        АКТИВНЫЙ КУРС
                      </span>
                      <span className="text-[10px] text-white/30 font-mono">ЭПИЗОД {activeLesson.id}</span>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-sm font-bold leading-snug font-serif italic text-white">{activeLesson.title}</h4>
                      <p className="text-xs text-white/50 leading-relaxed truncate">{activeLesson.shortDescription}</p>
                    </div>

                    <button
                      onClick={() => setActiveTab('lessons')}
                      className="cursor-pointer bg-white/5 hover:bg-[#C5A059] hover:text-black py-3 rounded-xl transition-all duration-300 flex items-center justify-center gap-1.5 w-full text-white text-[10px] uppercase font-bold tracking-wider border border-white/10"
                    >
                      <span>Открыть в плеере</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Dog status parameters info */}
                  <div className="bg-[#0A0A0A] p-5 rounded-2xl border border-white/5 shadow-2xl shadow-black/80 space-y-4">
                    <h3 className="text-xs font-bold text-[#C5A059] uppercase tracking-widest">Информация о великане</h3>
                    
                    {profile.name ? (
                      <div className="space-y-3.5">
                        <div className="flex justify-between text-xs pb-2.5 border-b border-white/5">
                          <span className="text-white/40">Кличка / Порода</span>
                          <span className="font-bold text-white font-serif italic">{profile.name} ({profile.breed})</span>
                        </div>
                        <div className="flex justify-between text-xs pb-2.5 border-b border-white/5">
                          <span className="text-white/40">Возраст / Вес</span>
                          <span className="font-bold text-white font-mono">{profile.ageMonths} мес. / {profile.weightKg} кг</span>
                        </div>
                        <div className="space-y-1">
                          <span className="text-[9px] font-bold text-white/40 uppercase tracking-widest block">Проблемные зоны:</span>
                          <div className="flex flex-wrap gap-1">
                            {profile.challenges.length > 0 ? (
                              profile.challenges.map((cId) => (
                                <span key={cId} className="bg-red-950/20 text-[#C5A059] text-[9px] px-2 py-0.5 rounded-md border border-[#C5A059]/20 font-medium">
                                  {cId === 'pull' ? 'Тянет поводок' : cId === 'jump' ? 'Прыгает на людей' : cId === 'grab' ? 'Подбирает' : cId === 'recall' ? 'Убегает' : 'Непослушание'}
                                </span>
                              ))
                            ) : (
                              <span className="text-[10px] text-white/30 italic">Проблем не отмечено. Все ровно.</span>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={() => setActiveTab('profile')}
                          className="cursor-pointer text-xs text-[#C5A059] hover:text-[#D4B57D] font-bold block pt-2 transition-colors font-mono"
                        >
                          Изменить карточку собаковода →
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3 text-center py-4">
                        <Dog className="w-8 h-8 text-white/20 mx-auto" />
                        <p className="text-xs text-white/40">Вы пока не зарегистрировали питомца.</p>
                        <button
                          onClick={() => setActiveTab('profile')}
                          className="cursor-pointer bg-[#C5A059] hover:bg-[#D4B57D] text-black text-[10px] uppercase tracking-wider font-bold px-4 py-2 rounded-xl transition"
                        >
                          Создать карту
                        </button>
                      </div>
                    )}
                  </div>

                </div>

              </div>
            </motion.div>
          )}

          {/* TAB 2: LESSONS & EXERCISES CURRICULUM */}
          {activeTab === 'lessons' && (
            <motion.div
              key="lessons"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left Sidebar Menu of Lessons */}
                <div className="lg:col-span-4 bg-[#0A0A0A] p-5 rounded-2xl border border-white/5 shadow-2xl shadow-black/80 space-y-6 max-h-[640px] overflow-y-auto">
                  <div>
                    <h2 className="text-xs font-bold text-white font-sans uppercase tracking-[0.2em] text-[#C5A059]">
                      Программа курса
                    </h2>
                    <p className="text-[11px] text-white/40 mt-1">Выберите необходимый урок для воспроизведения в симуляторе:</p>
                  </div>

                  <div className="space-y-4">
                    {TRAINING_MODULES.map((mod) => (
                      <div key={mod.id} className="space-y-2">
                        <span className="text-[10px] font-black text-white/30 tracking-[0.25em] uppercase block border-b border-white/5 pb-1.5 mt-2">
                          {mod.title}
                        </span>

                        <div className="space-y-1.5">
                          {mod.lessons.map((les) => {
                            const isSel = les.id === selectedLessonId;
                            const isDone = completedLessonIds.includes(les.id);
                            return (
                              <button
                                key={les.id}
                                onClick={() => setSelectedLessonId(les.id)}
                                className={`w-full text-left p-3.5 rounded-xl border transition-all text-xs flex gap-2.5 items-start shrink-0 ${
                                  isSel
                                    ? 'border-[#C5A059] bg-[#C5A059]/10 font-bold text-white shadow-md'
                                    : 'border-white/5 hover:bg-white/5 bg-transparent text-white/70'
                                }`}
                              >
                                <span className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1 ${
                                  isDone ? 'bg-[#C5A059]' : 'bg-white/10'
                                }`} />
                                <div>
                                  <span className="block leading-snug font-serif italic text-white text-xs">{les.title}</span>
                                  <span className="text-[10px] text-white/40 mt-1 block font-sans font-normal leading-normal">{les.shortDescription}</span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Interactive Simulator Player Panel */}
                <div className="lg:col-span-8">
                  <InteractivePlayer
                    lesson={activeLesson}
                    onComplete={handleCompleteLesson}
                    isCompleted={completedLessonIds.includes(activeLesson.id)}
                  />
                </div>

              </div>
            </motion.div>
          )}

          {/* TAB 3: CUSTOM AI PLAN GENERATOR */}
          {activeTab === 'ai-plan' && (
            <motion.div
              key="ai-plan"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              <AIPlanGenerator
                profile={profile}
                plan={aiPlan}
                onPlanGenerated={saveAIPlan}
              />
            </motion.div>
          )}

          {/* TAB 4: CHAT SYSTEM PRACTICE */}
          {activeTab === 'ai-chat' && (
            <motion.div
              key="ai-chat"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              <AIConsultation
                profile={profile}
                chatHistory={chatHistory}
                onAddMessage={addChatMessage}
                onClearHistory={clearChatHistory}
              />
            </motion.div>
          )}

          {/* TAB 5: DOG PROFILE CARD */}
          {activeTab === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              <DogProfileCard
                profile={profile}
                onSave={saveProfile}
              />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Elegant minimalist footer */}
      <footer className="bg-black border-t border-white/5 text-white/20 py-8 shrink-0 mt-12">
        <div className="max-w-7xl mx-auto px-10 flex flex-wrap justify-between items-center gap-4 text-[10px] uppercase tracking-[0.25em]">
          <div>
            <span>© 2026 ALPHADOG CANINE MASTERY</span>
            <span className="text-[8px] text-white/10 tracking-widest block mt-1.5 normal-case font-mono">Обучение бесконфликтным методом по стандартам гуманной кинологии.</span>
          </div>
          <div className="flex items-center gap-3 text-white/30 tracking-[0.1em]">
            <span>ENGINE: <b className="text-[#C5A059]">Gemini 1.5 Flash</b></span>
            <span>•</span>
            <span>Sophisticated Systems</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
