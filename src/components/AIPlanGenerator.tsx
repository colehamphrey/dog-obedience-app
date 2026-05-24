import React, { useState } from 'react';
import { DogProfile, AIPersonalPlan } from '../types';
import { 
  BrainCircuit, 
  Award, 
  ShieldAlert, 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  CheckSquare, 
  Square, 
  RefreshCw, 
  AlertCircle,
  Home,
  Activity,
  HeartPulse,
  Info
} from 'lucide-react';

interface Props {
  profile: DogProfile;
  plan: AIPersonalPlan | null;
  onPlanGenerated: (plan: AIPersonalPlan) => void;
}

export default function AIPlanGenerator({ profile, plan, onPlanGenerated }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedDay, setExpandedDay] = useState<number | null>(1);
  const [completedExercises, setCompletedExercises] = useState<Record<string, boolean>>({});

  const generatePlan = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }

      onPlanGenerated(data);
      setExpandedDay(1); // expand Day 1 automatically
    } catch (e: any) {
      console.error('Error generating plan:', e);
      setError(e.message || 'Не удалось связаться с ИИ-сервером. Убедитесь, что GEMINI_API_KEY добавлен.');
    } finally {
      setLoading(false);
    }
  };

  const toggleExercise = (key: string) => {
    setCompletedExercises(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const displayBreed = profile.breed === 'Другое' && profile.customBreed ? profile.customBreed : profile.breed;

  return (
    <div className="bg-[#0A0A0A] rounded-2xl border border-white/5 p-4 md:p-6 shadow-2xl shadow-black/80 text-[#E0E0E0]">
      
      {/* Header Info */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-white/5">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-widest text-[#C5A059] font-sans flex items-center gap-2">
            <BrainCircuit className="w-5 h-5" />
            ИИ-Программа «Персональный Тренер»
          </h2>
          <p className="text-xs text-white/40 mt-1 max-w-xl">
            Искусственный интеллект Gemini разработает специализированный курс и рекомендации по быту, учитывающие индивидуальные особенности породы {displayBreed}, возраст, рацион питания и хронические болячки.
          </p>
        </div>

        <button
          onClick={generatePlan}
          disabled={loading || !profile.name}
          className={`cursor-pointer w-full md:w-auto text-[10px] font-bold tracking-widest uppercase px-5 py-3 rounded-xl transition duration-300 flex items-center justify-center gap-2 select-none shrink-0 ${
            loading
              ? 'bg-white/5 text-white/20 border border-white/5 cursor-not-allowed'
              : !profile.name
              ? 'bg-white/5 text-white/20 border border-white/5 cursor-not-allowed'
              : 'bg-[#C5A059] hover:bg-[#D4B57D] text-black shadow-lg shadow-black/50 font-black'
          }`}
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-black" />
              <span>Создаю программу...</span>
            </>
          ) : plan ? (
            <>
              <Sparkles className="w-4 h-4 text-black" />
              <span>Пересоздать курс!</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-black" />
              <span>Сгенерировать программу (Gemini)</span>
            </>
          )}
        </button>
      </div>

      {profile.name && (
        <div className="mt-4 bg-white/[0.01] border border-white/5 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-white/60">
          <div>
            <span className="block text-[10px] uppercase font-bold text-white/30 tracking-wider">Питомец</span>
            <span className="font-semibold text-white">{profile.name} — {displayBreed}</span>
          </div>
          <div>
            <span className="block text-[10px] uppercase font-bold text-white/30 tracking-wider">Рацион питания</span>
            <span className="text-white/80">{profile.dietNotes || 'Не указан (заполните во вкладке профиля)'}</span>
          </div>
          <div>
            <span className="block text-[10px] uppercase font-bold text-white/30 tracking-wider">Особенности здоровья/болячки</span>
            <span className="text-white/80">{profile.healthIssues || 'Не указаны (заполните во вкладке профиля)'}</span>
          </div>
        </div>
      )}

      {!profile.name && (
        <div className="p-8 md:p-12 text-center text-white/30 max-w-md mx-auto space-y-3">
          <AlertCircle className="w-8 h-8 text-[#C5A059] mx-auto" />
          <h4 className="text-sm font-semibold text-white">Профиль собаки не заполнен</h4>
          <p className="text-xs leading-relaxed">Заполните вкладку «Карточка Собаки» (укажите кличку, выберите точную породу, добавьте рацион питания и известные болячки), чтобы ИИ смог точечно сформировать рекомендации по быту и безопасным нагрузкам.</p>
        </div>
      )}

      {error && (
        <div className="mt-4 p-4 bg-red-950/10 text-red-200 border border-red-900/30 rounded-xl text-xs space-y-1.5 leading-relaxed">
          <strong className="block font-semibold">Упс! Произошла ошибка:</strong>
          <p>{error}</p>
          <p className="text-[10px] text-red-400/80 mt-1">Обычно это связано с отсутствием ключа API в Settings &gt; Secrets.</p>
        </div>
      )}

      {loading && (
        <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 border-4 border-[#C5A059]/10 rounded-full" />
            <div className="absolute inset-0 border-4 border-[#C5A059] border-t-transparent rounded-full animate-spin" />
          </div>
          <div className="space-y-1 px-4">
            <h4 className="text-sm font-semibold text-white">ИИ анализирует повадки и особенности здоровья питомца</h4>
            <p className="text-xs text-white/40 max-w-sm mx-auto leading-relaxed">
              Мы сопоставляем породу {displayBreed}, вес ({profile.weightKg} кг) и возраст ({profile.ageMonths} мес.) для расчета осевой нагрузки на суставы, а также формируем персональные советы по адаптации жилого пространства...
            </p>
          </div>
        </div>
      )}

      {!loading && plan && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
          
          {/* Main 7 Days Curriculum */}
          <div className="lg:col-span-7 space-y-3">
            <h3 className="text-xs font-bold text-[#C5A059] mb-3 uppercase tracking-widest font-sans flex items-center gap-1.5">
              <span>План Тренировок по Дням</span>
              <span className="text-[10px] font-normal text-white/30 lowercase font-mono">({plan.days.length} дней дрессировки)</span>
            </h3>

            {plan.days.map((day) => {
              const isOpen = expandedDay === day.day;
              return (
                <div
                  key={day.day}
                  className={`border rounded-2xl overflow-hidden transition-all duration-200 bg-[#0A0A0A] ${
                    isOpen ? 'border-[#C5A059]/40 bg-[#C5A059]/5 shadow-xl shadow-black/85' : 'border-white/5 hover:border-white/10'
                  }`}
                >
                  {/* Header row */}
                  <button
                    onClick={() => setExpandedDay(isOpen ? null : day.day)}
                    className="w-full text-left px-5 py-4 flex justify-between items-center gap-4 hover:bg-white/[0.01] transition cursor-pointer"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="bg-[#C5A059] text-black text-[9px] font-mono font-black uppercase py-0.5 px-2 rounded-md">
                          День {day.day}
                        </span>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                          {day.title}
                        </h4>
                      </div>
                      <span className="text-[11px] text-white/40 mt-1 block leading-relaxed">
                        <strong className="text-white/60">Фокус:</strong> {day.focus}
                      </span>
                    </div>

                    {isOpen ? <ChevronUp className="w-5 h-5 text-[#C5A059] shrink-0" /> : <ChevronDown className="w-5 h-5 text-white/30" shrink-0 />}
                  </button>

                  {/* Day Content */}
                  {isOpen && (
                    <div className="p-4 md:p-5 border-t border-white/5 bg-black/40 space-y-5">
                      {day.exercises.map((ex, exIdx) => {
                        const checkKey = `${day.day}-${exIdx}`;
                        const isDone = completedExercises[checkKey];
                        return (
                          <div key={exIdx} className="bg-white/[0.01] p-4 rounded-xl border border-white/5 space-y-3">
                            <div className="flex justify-between items-start gap-3">
                              <div>
                                <h5 className="text-xs font-bold text-white flex items-center gap-2 flex-wrap leading-snug">
                                  <span>{ex.name}</span>
                                  <span className="text-[9px] bg-white/5 text-white/50 px-1.5 py-0.5 rounded-md font-mono border border-white/5">
                                    ⏱ {ex.duration}
                                  </span>
                                </h5>
                              </div>

                              <button
                                onClick={() => toggleExercise(checkKey)}
                                className="cursor-pointer text-[#C5A059] hover:text-[#D4B57D] transition shrink-0"
                              >
                                {isDone ? (
                                  <CheckSquare className="w-5 h-5" />
                                ) : (
                                  <Square className="w-5 h-5 text-white/20" />
                                )}
                              </button>
                            </div>

                            {/* Step lists */}
                            <div className="space-y-2">
                              <span className="text-[9px] uppercase font-bold text-white/30 tracking-widest block">Пошаговое руководство:</span>
                              <ul className="space-y-1.5">
                                {ex.steps.map((st, sIdx) => (
                                  <li key={sIdx} className="text-xs text-white/70 flex gap-2 leading-relaxed">
                                    <span className="text-[#C5A059] font-mono text-[10px] font-bold mt-0.5 shrink-0">{sIdx + 1}.</span>
                                    <span>{st}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        );
                      })}

                      {/* Day specific tips */}
                      {day.tips && day.tips.length > 0 && (
                        <div className="bg-amber-950/10 border border-amber-900/20 p-4 rounded-xl space-y-1">
                          <span className="text-[9px] font-bold text-[#C5A059] uppercase tracking-widest block">Советы к сегодняшней прогулке:</span>
                          <ul className="list-disc pl-4 space-y-1 text-white/70">
                            {day.tips.map((tip, tIdx) => (
                              <li key={tIdx} className="text-xs leading-relaxed font-mono">{tip}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Sidebar Advice */}
          <div className="lg:col-span-5 space-y-5">
            
            {/* 1. NEW: Breed Specific Health and Behavior Risks */}
            {plan.breedRisks && plan.breedRisks.length > 0 && (
              <div className="bg-[#0D0D0D] border border-red-500/10 rounded-2xl p-5 shadow-2xl space-y-3">
                <div className="flex items-center gap-2 text-red-400 font-bold text-[10px] uppercase tracking-widest">
                  <Activity className="w-4 h-4 text-red-500" />
                  <span>Потенциальные риски породы ({displayBreed})</span>
                </div>
                
                <p className="text-[11px] text-white/40 leading-relaxed">
                  Особенности конституции тела, генетика и психологические склонности крупных пород, о которых нужно знать:
                </p>

                <ul className="space-y-2.5">
                  {plan.breedRisks.map((risk, idx) => (
                    <li key={idx} className="text-xs text-white/80 leading-relaxed flex gap-2">
                      <span className="text-red-500 font-bold shrink-0">•</span>
                      <span>{risk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 2. NEW: Household/Livelihood Practical Recommendations */}
            {plan.householdTips && plan.householdTips.length > 0 && (
              <div className="bg-[#0D0D0D] border border-[#C5A059]/10 rounded-2xl p-5 shadow-2xl space-y-3">
                <div className="flex items-center gap-2 text-[#C5A059] font-bold text-[10px] uppercase tracking-widest">
                  <Home className="w-4 h-4 text-[#C5A059]" />
                  <span>Рекомендации по бытовой адаптации жилья</span>
                </div>

                <p className="text-[11px] text-white/40 leading-relaxed">
                  Лайфхаки по благоустройству дома и предупреждению триггеров возбуждения для крупных питомцев:
                </p>

                <ul className="space-y-2.5">
                  {plan.householdTips.map((tip, idx) => (
                    <li key={idx} className="text-xs text-white/80 leading-relaxed flex gap-2">
                      <span className="text-[#C5A059] font-bold shrink-0">✓</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 3. Safety Warnings (Physiology & Joints) */}
            <div className="bg-[#0D0D0D] border border-white/5 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-orange-400 font-bold text-[10px] uppercase tracking-widest">
                <ShieldAlert className="w-4 h-4 text-orange-400" />
                <span>Физиология и Нагрузка суставов</span>
              </div>
              
              <ul className="space-y-2.5">
                {plan.safetyWarnings.map((war, idx) => (
                  <li key={idx} className="text-xs text-white/70 leading-relaxed flex gap-2">
                    <span className="text-orange-400 font-bold">•</span>
                    <span>{war}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 4. General Breed Advice */}
            <div className="bg-[#0D0D0D] border border-white/5 rounded-2xl p-5 shadow-2xl space-y-3">
              <div className="flex items-center gap-2 text-white/50 font-bold text-[10px] uppercase tracking-widest">
                <Award className="w-4 h-4 text-[#C5A059]" />
                <span>Особый подход к дрессировке</span>
              </div>

              <ul className="space-y-2.5">
                {plan.generalAdvice.map((adv, idx) => (
                  <li key={idx} className="text-xs text-white/75 leading-relaxed flex gap-2">
                    <span className="text-[#C5A059] font-bold">✓</span>
                    <span>{adv}</span>
                  </li>
                ))}
              </ul>

              <div className="text-[9px] text-white/20 text-center font-mono mt-4 pt-4 border-t border-white/5">
                ПЛАН ГЕНЕРИРОВАН: {new Date(plan.timestamp).toLocaleDateString('ru-RU')}
              </div>
            </div>

          </div>

        </div>
      )}

      {!loading && !plan && profile.name && (
        <div className="py-16 text-center text-white/40 space-y-3 max-w-sm mx-auto">
          <BrainCircuit className="w-10 h-10 text-white/10 mx-auto" />
          <h4 className="text-sm font-semibold text-white">Рекомендации быта и тренировок</h4>
          <p className="text-xs text-white/30 leading-relaxed">Нажмите кнопку в правом верхнем углу, чтобы ИИ-Кинолог Gemini проанализировал карточку питомца и сгенерировал пошаговую программу со всеми рекомендациями.</p>
        </div>
      )}

    </div>
  );
}
