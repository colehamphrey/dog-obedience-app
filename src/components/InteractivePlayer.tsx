import React, { useState, useEffect, useRef } from 'react';
import { Lesson, TrainingStep } from '../types';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  CheckCircle, 
  Volume2, 
  ChevronDown, 
  ChevronUp, 
  Clock, 
  AlertCircle,
  Bookmark,
  FileText,
  Sliders,
  Sparkles,
  Info
} from 'lucide-react';

interface Props {
  lesson: Lesson;
  onComplete: (lessonId: string) => void;
  isCompleted: boolean;
}

export default function InteractivePlayer({ lesson, onComplete, isCompleted }: Props) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [stepProgress, setStepProgress] = useState(0); // 0 to 100
  const [activeTab, setActiveTab] = useState<'steps' | 'troubleshooting' | 'notes'>('steps');
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);

  // Expanded Video features: Bookmarking, Pitch Tuning, Playback Speed, and Log Notes
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [soundFrequency, setSoundFrequency] = useState<number>(920); // 600 (soft/low), 920 (medium), 1300 (loud/high)
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0); // 0.5 (slow motion for heavy giant dogs), 1.0, 1.5
  const [personalNotes, setPersonalNotes] = useState<string>('');

  // Practice Timer state
  const [practiceTimeLeft, setPracticeTimeLeft] = useState<number | null>(null);
  const [practiceActive, setPracticeActive] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);

  const currentStep: TrainingStep | undefined = lesson.steps[currentStepIndex];

  // Load persistent notes & bookmark stats on mount or lesson change
  useEffect(() => {
    const storedNotes = localStorage.getItem(`lesson-notes-${lesson.id}`);
    setPersonalNotes(storedNotes || '');

    const bookmarks = JSON.parse(localStorage.getItem('lesson-bookmarks') || '[]');
    setIsBookmarked(bookmarks.includes(lesson.id));

    // Reset controls
    setIsPlaying(false);
    setCurrentStepIndex(0);
    setStepProgress(0);
  }, [lesson.id]);

  // Persist notes
  const saveNotes = (text: string) => {
    setPersonalNotes(text);
    localStorage.setItem(`lesson-notes-${lesson.id}`, text);
  };

  // Toggle bookmark function
  const toggleBookmark = () => {
    const bookmarks = JSON.parse(localStorage.getItem('lesson-bookmarks') || '[]');
    let updated;
    if (bookmarks.includes(lesson.id)) {
      updated = bookmarks.filter((id: string) => id !== lesson.id);
      setIsBookmarked(false);
    } else {
      updated = [...bookmarks, lesson.id];
      setIsBookmarked(true);
    }
    localStorage.setItem('lesson-bookmarks', JSON.stringify(updated));
  };

  // Sound generator for marking beep
  const playBeep = (freq = 800, duration = 0.1) => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + duration);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.log('Audio error:', e);
    }
  };

  // Video playback simulation logic with speeds
  useEffect(() => {
    if (isPlaying && currentStep) {
      const stepDuration = currentStep.durationSeconds || 10;
      const baseIntervalMs = 100;
      const tickSpeedFactor = baseIntervalMs / playbackSpeed;
      const totalTicks = (stepDuration * 1000) / baseIntervalMs;
      let tickCount = (stepProgress / 100) * totalTicks;

      const interval = setInterval(() => {
        tickCount++;
        const newProgress = (tickCount / totalTicks) * 100;

        if (newProgress >= 100) {
          // Play clicker indicator cue beep with tuned frequency
          playBeep(soundFrequency, 0.15);
          setStepProgress(0);
          if (currentStepIndex < lesson.steps.length - 1) {
            setCurrentStepIndex((prev) => prev + 1);
          } else {
            // Finished last step
            setIsPlaying(false);
            onComplete(lesson.id);
          }
        } else {
          setStepProgress(newProgress);
        }
      }, tickSpeedFactor);

      return () => clearInterval(interval);
    }
  }, [isPlaying, currentStepIndex, stepProgress, lesson.steps, isPlaying, playbackSpeed, soundFrequency]);

  // Practice Timer countdown logic
  useEffect(() => {
    if (practiceActive && practiceTimeLeft !== null) {
      if (practiceTimeLeft > 0) {
        const t = setTimeout(() => {
          setPracticeTimeLeft(practiceTimeLeft - 1);
          if (practiceTimeLeft <= 3 && practiceTimeLeft > 1) {
            // Countdown tick
            playBeep(soundFrequency - 200, 0.05);
          } else if (practiceTimeLeft === 1) {
            // Cue/Marker beep
            playBeep(soundFrequency + 200, 0.3);
          }
        }, 1000);
        return () => clearTimeout(t);
      } else {
        setPracticeActive(false);
        setPracticeTimeLeft(null);
      }
    }
  }, [practiceActive, practiceTimeLeft, soundFrequency]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
    setStepProgress(0);
  };

  const startPracticeTimer = (seconds: number) => {
    setPracticeTimeLeft(seconds);
    setPracticeActive(true);
    playBeep(soundFrequency, 0.1);
  };

  const currentDuration = currentStep?.durationSeconds || 10;
  const currentElapsed = Math.round((stepProgress / 100) * currentDuration);

  return (
    <div className="bg-[#0A0A0A] rounded-2xl border border-white/5 shadow-2xl shadow-black overflow-hidden transit-all duration-300">
      
      {/* Visual Header */}
      <div className="bg-black/60 p-4 flex flex-wrap justify-between items-center border-b border-white/5 text-[10px] text-white/40 font-mono gap-3">
        <div className="flex items-center gap-2 text-[#C5A059] font-medium font-sans">
          <span className="inline-block w-2 bg-[#C5A059] h-2 rounded-full animate-pulse" />
          <span className="uppercase tracking-widest font-mono text-[9px]">ИНТЕРАКТИВНЫЙ ТРЕНАЖЕР УРОКА</span>
        </div>
        <div className="flex items-center gap-4 flex-wrap">
          <span>Сложность: <strong className="text-white uppercase font-sans">{lesson.difficulty}</strong></span>
          <span>Длительность: <strong className="text-white">{lesson.estimatedMinutes} мин</strong></span>
          <button 
            type="button" 
            onClick={toggleBookmark}
            className="cursor-pointer flex items-center gap-1.5 px-2 py-1 rounded-md bg-white/5 hover:bg-[#C5A059]/20 text-white hover:text-[#C5A059] transition border border-white/5"
          >
            <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'text-[#C5A059] fill-[#C5A059]' : 'text-white/40'}`} />
            <span className="text-[9px] font-bold uppercase tracking-wider">{isBookmarked ? 'В Избранном' : 'Сохранить'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Column: Video Arena Simulator */}
        <div className="col-span-1 lg:col-span-7 bg-[#0D0D0D] flex flex-col justify-between p-4 md:p-6 relative min-h-[460px]">
          {/* Grid overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(197,160,89,0.012)_1px,transparent_1px),linear-gradient(90deg,rgba(197,160,89,0.012)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

          {/* Top Info Bar */}
          <div className="relative z-10 flex justify-between items-start gap-4">
            <div>
              <span className="bg-white/5 text-white/50 text-[9px] font-mono tracking-widest uppercase px-2.5 py-1 rounded-md border border-white/5">
                Эпизод {currentStepIndex + 1} из {lesson.steps.length}
              </span>
              <h4 className="text-white text-base font-bold mt-2.5 max-w-sm">
                {currentStep?.title}
              </h4>
            </div>
            
            {/* Companion Status Signal */}
            <div className="flex items-center gap-2 bg-black/80 px-3 py-1.5 rounded-xl border border-white/5 shrink-0">
              <Volume2 className="w-3.5 h-3.5 text-[#C5A059]" />
              <span className="text-[9px] text-white/40 font-mono tracking-widest">АУДИО-КЛИКЕР ВЫСОКИЙ</span>
            </div>
          </div>

          {/* Core Simulator Visualization Area */}
          <div className="relative z-10 my-6 flex flex-col items-center justify-center flex-1">
            <div className="border border-white/5 rounded-2xl bg-black/40 p-5 md:p-6 w-full max-w-sm text-center shadow-inner relative overflow-hidden backdrop-blur-md">
              
              {/* Glowing decorative radar circle */}
              <div className="absolute left-1/2 top-11 -translate-x-1/2 w-24 h-24 border border-[#C5A059]/20 rounded-full flex items-center justify-center animate-ping pointer-events-none" style={{ animationDuration: '3s' }} />

              <div className="relative w-14 h-14 mx-auto bg-white/[0.02] rounded-full flex items-center justify-center border border-white/10 mb-3">
                {isPlaying ? (
                  <span className="w-6 h-6 rounded-full bg-[#C5A059]/10 border-2 border-[#C5A059] flex items-center justify-center relative">
                    <span className="w-2 h-2 rounded-full bg-[#C5A059] animate-ping absolute" />
                  </span>
                ) : isCompleted ? (
                   <CheckCircle className="w-7 h-7 text-[#C5A059]" />
                ) : (
                  <div className="w-3 h-3 bg-white/20 rounded-full" />
                )}
              </div>

              {/* Step Action Description */}
              <div className="space-y-2">
                <span className="text-[8px] text-[#C5A059] uppercase tracking-[0.2em] font-mono block">Что делать владельцу</span>
                <p className="text-white text-xs font-semibold leading-relaxed px-1">
                  {currentStep?.description}
                </p>
                <div className="bg-black/80 text-white/50 text-[10px] py-1.5 px-3 rounded-xl border border-white/5 mt-3 font-mono inline-block">
                  🎯 Команда: <strong className="text-white">{currentStep?.actionText}</strong>
                </div>
              </div>

              {/* Play progress runner inside core simulation */}
              <div className="mt-8">
                <div className="flex justify-between items-center text-[10px] text-white/30 font-mono mb-1.5">
                  <span>Тайминг {currentElapsed}с</span>
                  <span>{currentDuration}с</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#C5A059] rounded-full transition-all duration-100 ease-linear shadow-[0_0_8px_#C5A059]"
                    style={{ width: `${stepProgress}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Advanced Player Controls Panel (Speed & Clicker Frequency) */}
          <div className="relative z-10 flex flex-wrap gap-3 items-center justify-between p-3.5 bg-black/70 rounded-2xl border border-white/5 backdrop-blur-md mb-4 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-white/30 text-[9px] uppercase font-bold tracking-wider font-mono">Скорость:</span>
              <div className="flex gap-1">
                {[0.5, 1.0, 1.5].map((speed) => (
                  <button
                    key={speed}
                    onClick={() => setPlaybackSpeed(speed)}
                    className={`cursor-pointer px-2 py-1 text-[9px] font-bold rounded-md font-mono border ${
                      playbackSpeed === speed
                        ? 'bg-[#C5A059]/20 text-[#C5A059] border-[#C5A059]/40'
                        : 'bg-white/5 text-white/40 border-transparent hover:border-white/10'
                    }`}
                  >
                    {speed === 0.5 ? '0.5x (Медляк)' : `${speed}x`}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-white/30 text-[9px] uppercase font-bold tracking-wider font-mono">Тон клика:</span>
              <div className="flex gap-1">
                {[
                  { label: 'Бас', value: 620 },
                  { label: 'Норм', value: 920 },
                  { label: 'Пик', value: 1300 }
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => { setSoundFrequency(item.value); playBeep(item.value, 0.15); }}
                    className={`cursor-pointer px-2 py-1 text-[9px] font-bold rounded-md border ${
                      soundFrequency === item.value
                        ? 'bg-[#C5A059]/20 text-[#C5A059] border-[#C5A059]/40'
                        : 'bg-white/5 text-white/40 border-transparent hover:border-white/10'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Controls Bar */}
          <div className="relative z-10 flex flex-wrap justify-between items-center gap-3 bg-black/60 p-3 rounded-2xl border border-white/5 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <button
                onClick={handlePlayPause}
                className="cursor-pointer bg-[#C5A059] hover:bg-[#D4B57D] text-black p-3 rounded-xl transition duration-150 flex items-center justify-center shadow-md shadow-black"
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-black" /> : <Play className="w-4 h-4 fill-black" />}
              </button>

              <button
                onClick={handleReset}
                title="Сбросить сначала"
                className="cursor-pointer bg-white/5 hover:bg-white/10 text-white/80 p-3 rounded-xl transition border border-white/15"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            <div className="text-xs text-white/40 flex items-center gap-2 font-mono">
              <Clock className="w-4 h-4 text-[#C5A059]" />
              <span>Шаг {currentStepIndex + 1}/{lesson.steps.length}</span>
            </div>
            
            <button
              onClick={() => onComplete(lesson.id)}
              className="cursor-pointer bg-white/5 hover:bg-[#C5A059]/20 hover:text-white text-[10px] uppercase font-bold tracking-widest text-white/70 px-4 py-2 rounded-xl transition border border-white/10 font-mono"
            >
              {isCompleted ? 'Урок Пройден ✓' : 'Завершить Урок'}
            </button>
          </div>
        </div>

        {/* Right Column: Step-by-Step Instructions, Trainer Checklists, and Practice Sandbox */}
        <div className="col-span-1 lg:col-span-5 p-4 md:p-6 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-white/5 bg-black/20">
          <div>
            {/* Tabs */}
            <div className="flex gap-1.5 border-b border-white/5 pb-3 mb-4 flex-wrap">
              <button
                onClick={() => setActiveTab('steps')}
                className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg transition overflow-hidden cursor-pointer ${
                  activeTab === 'steps' ? 'bg-[#C5A059] text-black font-black' : 'text-white/40 hover:bg-white/5'
                }`}
              >
                Шаги ({lesson.steps.length})
              </button>
              
              <button
                onClick={() => setActiveTab('troubleshooting')}
                className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg transition overflow-hidden cursor-pointer ${
                  activeTab === 'troubleshooting' ? 'bg-[#C5A059] text-black font-black' : 'text-white/40 hover:bg-white/5'
                }`}
              >
                Решения ({lesson.troubleshooting.length})
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('notes')}
                className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg transition overflow-hidden cursor-pointer flex items-center gap-1 ${
                  activeTab === 'notes' ? 'bg-[#C5A059] text-black font-black' : 'text-white/40 hover:bg-white/5'
                }`}
              >
                <FileText className="w-3 h-3" />
                <span>Заметки</span>
              </button>
            </div>

            {/* Steps Tab Content */}
            {activeTab === 'steps' && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold uppercase text-white tracking-wider">{lesson.title}</h4>
                  <p className="text-xs text-white/55 leading-relaxed">{lesson.longDescription}</p>
                </div>

                <div className="space-y-3 mt-4">
                  {lesson.steps.map((step, idx) => {
                    const isActive = idx === currentStepIndex;
                    const isUpcoming = idx > currentStepIndex;
                    return (
                      <div
                        key={step.id}
                        className={`p-3 rounded-xl border text-xs transition duration-200 ${
                          isActive
                            ? 'border-[#C5A059] bg-[#C5A059]/5 shadow-lg shadow-black/80'
                            : isUpcoming
                            ? 'border-white/5 bg-transparent opacity-30'
                            : 'border-white/10 bg-white/[0.02]'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 ${
                            isActive
                              ? 'bg-[#C5A059] text-black font-black'
                              : isUpcoming
                              ? 'bg-white/5 text-white/30'
                              : 'bg-[#C5A059]/20 text-[#C5A059]'
                          }`}>
                            {idx < currentStepIndex ? '✓' : idx + 1}
                          </span>
                          <div>
                            <strong className="block text-white mb-0.5">{step.title}</strong>
                            <span className="text-white/70 block leading-relaxed">{step.description}</span>
                            <span className="text-[9px] text-[#C5A059] font-mono tracking-wider mt-1.5 block uppercase">
                              ПОДКРЕПЛЕНИЕ: «{step.actionText}» ({step.durationSeconds}с)
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Troubleshooting Tab Content */}
            {activeTab === 'troubleshooting' && (
              <div className="space-y-3">
                <div className="p-3 bg-amber-955/10 rounded-xl border border-amber-900/30 text-[11px] text-amber-200/90 flex gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-1" />
                  <span>Для крупных собак критически важно СРАЗУ исправлять ошибки! Не применяйте резкие рывки и грубую физическую силу. Уважение важнее давления.</span>
                </div>

                {lesson.troubleshooting.map((faq, idx) => {
                  const isExpanded = expandedFAQ === idx;
                  return (
                    <div key={idx} className="bg-[#0D0D0D] border border-white/5 rounded-xl overflow-hidden shadow-md">
                      <button
                        onClick={() => setExpandedFAQ(isExpanded ? null : idx)}
                        className="w-full text-left px-4 py-3 text-xs font-semibold text-white/80 flex items-center justify-between gap-3 bg-white/[0.01] hover:bg-white/[0.03] transition duration-150 cursor-pointer"
                      >
                        <span className="leading-tight">{faq.question}</span>
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-[#C5A059]" /> : <ChevronDown className="w-4 h-4 text-white/30" />}
                      </button>
                      {isExpanded && (
                        <div className="p-4 text-xs text-white/60 leading-relaxed border-t border-white/5 bg-[#0A0A0A]">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Personal Notes Tab Content */}
            {activeTab === 'notes' && (
              <div className="space-y-3">
                <div className="p-3 bg-white/[2%] rounded-xl border border-white/5 text-[11px] text-white/60 flex gap-2 leading-relaxed">
                  <Info className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                  <span>Запишите сюда особенности выполнения команд вашим питомцем (например: уровень мотивации, отвлечения, в какой момент собака начала тянуть или потеряла концентрацию). Заметки сохраняются локально.</span>
                </div>

                <textarea
                  rows={8}
                  placeholder="Пример: Зевс отлично отработал Шаг 1 и 2, но на Шаге 3 (выдержка) сильно заскучал и попытался уйти. Попробовали использовать вареный рубец вместо сухого корма — внимание выросло в разы..."
                  value={personalNotes}
                  onChange={(e) => saveNotes(e.target.value)}
                  className="w-full bg-white/[0.02] border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-white/20 focus:outline-hidden focus:ring-1 focus:ring-[#C5A059] focus:bg-white/[0.04] transition resize-none leading-relaxed"
                />
                
                <div className="text-[10px] text-white/35 font-mono text-right uppercase">
                  {personalNotes ? 'Изменения сохранены ✓' : 'Ожидание ввода'}
                </div>
              </div>
            )}
          </div>

          {/* Interactive Timing Practice Sandbox */}
          <div className="bg-[#0D0D0D] border border-white/5 rounded-2xl p-4 text-white mt-6 shrink-0">
            <h5 className="text-[10px] font-bold text-[#C5A059] flex items-center gap-1.5 font-sans mb-1.5 uppercase tracking-widest leading-none">
              <span className="inline-block w-2 bg-red-600 h-2 rounded-full animate-pulse shrink-0" />
              Тренажер тайминга кликера
            </h5>
            <p className="text-[10px] text-white/40 leading-normal mb-3">
              Интервал подкрепления должен быть равен мгновению! Нажмите кнопку, дождитесь контакта взгляда с собакой (через 5 секунд), и вовремя зафиксируйте клик.
            </p>

            <div className="flex items-center justify-between gap-3 bg-black/50 p-3 rounded-xl border border-white/5">
              {practiceActive ? (
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 border-2 border-dashed border-[#C5A059] rounded-full flex items-center justify-center text-[10px] font-mono font-bold text-[#C5A059] animate-spin" />
                  <div>
                    <span className="text-[8px] text-white/35 block font-mono">ФИКСИРУЙТЕ ВНИМАНИЕ...</span>
                    <span className="text-[10px] text-[#C5A059] font-bold font-mono">Осталось: {practiceTimeLeft}с</span>
                  </div>
                </div>
              ) : (
                <span className="text-[9px] text-white/20 font-mono uppercase tracking-wider">Ожидание...</span>
              )}

              <button
                onClick={() => startPracticeTimer(5)}
                disabled={practiceActive}
                className={`cursor-pointer text-[9px] font-bold tracking-widest uppercase px-3 py-2 rounded-lg transition select-none ${
                  practiceActive
                    ? 'bg-white/5 text-white/20 border border-white/4 cursor-not-allowed'
                    : 'bg-[#C5A059] hover:bg-[#D4B57D] text-black font-black'
                }`}
              >
                Старт (5 сек)
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
