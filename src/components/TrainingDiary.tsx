import React, { useState } from 'react';
import { TrainingLog, Lesson } from '../types';
import { Calendar, Check, Star, Smile, Trash2, PlusCircle, Activity, HeartHandshake } from 'lucide-react';

interface Props {
  logs: TrainingLog[];
  lessons: Lesson[];
  onAddLog: (log: Omit<TrainingLog, 'id'>) => void;
  onClearLogs: () => void;
  onDeleteLog: (id: string) => void;
}

const DOG_MOODS = [
  { id: 'focused', label: 'Фокусирован 🎯', bg: 'bg-[#C5A059]/10 text-[#C5A059] border-[#C5A059]/30' },
  { id: 'energetic', label: 'Гиперактивен ⚡', bg: 'bg-blue-950/20 text-blue-400 border-blue-900/30' },
  { id: 'distracted', label: 'Отвлекается 🎈', bg: 'bg-amber-950/20 text-amber-400 border-amber-900/30' },
  { id: 'tired', label: 'Устал 💤', bg: 'bg-white/5 text-white/40 border-white/10' }
];

export default function TrainingDiary({ logs, lessons, onAddLog, onClearLogs, onDeleteLog }: Props) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedLessonId, setSelectedLessonId] = useState(lessons[0]?.id || '');
  const [durationMinutes, setDurationMinutes] = useState(10);
  const [successRate, setSuccessRate] = useState(4); // default 4/5 stars
  const [dogMood, setDogMood] = useState<'focused' | 'energetic' | 'distracted' | 'tired'>('focused');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const matchedLesson = lessons.find(l => l.id === selectedLessonId);
    onAddLog({
      date: new Date().toISOString().split('T')[0],
      lessonId: selectedLessonId,
      lessonTitle: matchedLesson ? matchedLesson.title : 'Общая отработка свободного послушания',
      durationMinutes,
      successRate,
      dogMood,
      notes
    });
    setNotes('');
    setShowAddForm(false);
  };

  // Calculations
  const totalMinutes = logs.reduce((sum, item) => sum + item.durationMinutes, 0);
  const averageSuccess = logs.length > 0 
    ? (logs.reduce((sum, item) => sum + item.successRate, 0) / logs.length).toFixed(1) 
    : '0.0';
  const streakDays = (() => {
    if (logs.length === 0) return 0;
    const dates = Array.from(new Set(logs.map(l => l.date))).sort();
    return dates.length;
  })();

  // Weekly stats helper for custom SVG chart
  const last7DaysLogs = (() => {
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    return days.map(day => {
      const matched = logs.filter(l => l.date === day);
      const totalMin = matched.reduce((sum, item) => sum + item.durationMinutes, 0);
      const nameOf = d => {
        const dateObj = new Date(d);
        return dateObj.toLocaleDateString('ru-RU', { weekday: 'short' });
      };
      return {
        date: day,
        label: nameOf(day),
        minutes: totalMin
      };
    });
  })();

  const maxMinutesInGraph = Math.max(...last7DaysLogs.map(d => d.minutes), 15);

  return (
    <div className="space-y-6 text-[#E0E0E0]">

      {/* Overview stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-[#0A0A0A] p-5 rounded-2xl border border-white/5 shadow-lg shadow-black/80 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-[#C5A059]/10 border border-[#C5A059]/20 text-[#C5A059] flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] text-[#C5A059] font-semibold uppercase tracking-wider block">Длительность</span>
            <span className="text-lg font-bold text-white font-mono">{totalMinutes} мин</span>
          </div>
        </div>

        <div className="bg-[#0A0A0A] p-5 rounded-2xl border border-white/5 shadow-lg shadow-black/80 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-[#C5A059]/10 border border-[#C5A059]/20 text-[#C5A059] flex items-center justify-center shrink-0">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] text-[#C5A059] font-semibold uppercase tracking-wider block">Понимание</span>
            <span className="text-lg font-bold text-white flex items-center gap-1 font-mono">
              {averageSuccess} <span className="text-xs text-[#C5A059] font-normal">★ ({logs.length})</span>
            </span>
          </div>
        </div>

        <div className="bg-[#0A0A0A] p-5 rounded-2xl border border-white/5 shadow-lg shadow-black/80 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-[#C5A059]/10 border border-[#C5A059]/20 text-[#C5A059] flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] text-[#C5A059] font-semibold uppercase tracking-wider block">Дней прогресса</span>
            <span className="text-lg font-bold text-white font-mono">{streakDays} дн.</span>
          </div>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="cursor-pointer bg-[#C5A059] hover:bg-[#D4B57D] text-black rounded-2xl p-5 border border-[#C5A059]/20 shadow-lg tracking-wider transition-all duration-300 text-left flex items-center justify-between group"
        >
          <div>
            <span className="text-[9px] text-black/60 font-semibold uppercase tracking-wider block">Новое событие</span>
            <span className="text-sm font-black mt-1 block uppercase tracking-wider">Записать Урок +</span>
          </div>
          <PlusCircle className="w-6 h-6 text-black/80 group-hover:scale-110 transition" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: Add/Graph */}
        <div className="lg:col-span-8 space-y-6">
          
          {showAddForm && (
            <div className="bg-[#0D0D0D] rounded-2xl border border-[#C5A059]/30 p-6 shadow-2xl transition-all">
              <h3 className="text-sm font-semibold text-[#C5A059] font-serif italic mb-4">
                Внести запись о тренировке крупного питомца
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Select Lesson */}
                  <div>
                    <label className="block text-xs font-semibold text-white/30 uppercase tracking-wider mb-2">
                      Что отрабатывали?
                    </label>
                    <select
                      value={selectedLessonId}
                      onChange={(e) => setSelectedLessonId(e.target.value)}
                      className="w-full bg-[#0D0D0D] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-hidden focus:ring-1 focus:ring-[#C5A059]"
                    >
                      {lessons.map((lesson) => (
                        <option key={lesson.id} value={lesson.id} className="bg-[#0D0D0D] text-[#E0E0E0]">
                          {lesson.title}
                        </option>
                      ))}
                      <option value="custom" className="bg-[#0D0D0D] text-[#E0E0E0]">Отработка других комплексных команд</option>
                    </select>
                  </div>

                  {/* Duration */}
                  <div>
                    <label className="block text-xs font-semibold text-white/30 uppercase tracking-wider mb-2">
                      Длительность (минут)
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      max="120"
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(parseInt(e.target.value) || 5)}
                      className="w-full bg-[#0D0D0D] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-hidden focus:ring-1 focus:ring-[#C5A059]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Success Stars */}
                  <div>
                    <label className="block text-xs font-semibold text-white/30 uppercase tracking-wider mb-2">
                      Оценка прогресса собаки
                    </label>
                    <div className="flex items-center gap-2 mt-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          onClick={() => setSuccessRate(star)}
                          className="cursor-pointer text-white/20 hover:text-[#C5A059] transition"
                        >
                          <Star
                            className={`w-6 h-6 ${
                              star <= successRate ? 'text-[#C5A059] fill-[#C5A059]' : 'text-white/10'
                            }`}
                          />
                        </button>
                      ))}
                      <span className="text-xs text-white/40 ml-2">({successRate} из 5)</span>
                    </div>
                  </div>

                  {/* Dog Mood */}
                  <div>
                    <label className="block text-xs font-semibold text-white/30 uppercase tracking-wider mb-2">
                      Настрой и ментальное состояние
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {DOG_MOODS.map((mood) => {
                        const isSel = mood.id === dogMood;
                        return (
                          <button
                            type="button"
                            key={mood.id}
                            onClick={() => setDogMood(mood.id as any)}
                            className={`cursor-pointer px-3 py-1.5 rounded-lg text-[10px] font-medium border transition ${
                              isSel ? mood.bg + ' border-current scale-102 ring-1 ring-[#C5A059]/20' : 'bg-transparent text-white/50 border-white/5 hover:border-white/10'
                            }`}
                          >
                            {mood.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-xs font-semibold text-white/30 uppercase tracking-wider mb-2">
                    Заметки (какие успехи достигнуты, сопротивлялся ли пес?)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Например: Отлично фокусировался на сыре, но сорвался, когда пробежала соседская кошка. На третьем круге выправил выдержку..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-[#0D0D0D] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-hidden focus:ring-1 focus:ring-[#C5A059]"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="cursor-pointer bg-white/5 hover:bg-white/10 text-white/50 border border-white/5 px-4 py-2 rounded-xl text-[10px] uppercase tracking-wider font-semibold transition"
                  >
                    Отмена
                  </button>
                  <button
                    type="submit"
                    className="cursor-pointer bg-[#C5A059] hover:bg-[#D4B57D] text-black px-5 py-2 rounded-xl text-[10px] uppercase tracking-wider font-bold transition"
                  >
                    Записать
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Weekly progress minutes dynamic SVG graph */}
          <div className="bg-[#0A0A0A] rounded-2xl border border-white/5 p-6 shadow-2xl shadow-black/80">
            <h3 className="text-sm font-semibold text-white font-serif italic mb-1">
              Активность за последние 7 дней прогулок
            </h3>
            <p className="text-xs text-white/40 mb-6">Время качественных тренировок послушания крупной собаки, направленное на контакт (минут)</p>

            <div className="relative h-48 w-full flex items-end justify-between gap-2 pt-4 px-2">
              {last7DaysLogs.map((day) => {
                const percentage = (day.minutes / maxMinutesInGraph) * 100;
                return (
                  <div key={day.date} className="flex-1 flex flex-col items-center gap-2 group relative">
                    {/* Tooltip on hover */}
                    <div className="absolute -top-7 scale-0 group-hover:scale-100 bg-[#C5A059] text-black text-[9px] font-mono font-bold px-2 py-1 rounded-md transition duration-150 origin-bottom leading-none">
                      {day.minutes} мин
                    </div>
                    {/* Bar */}
                    <div className="w-full bg-white/5 rounded-lg h-32 flex items-end overflow-hidden">
                      <div
                        className="w-full bg-[#C5A059] hover:bg-[#D4B57D] transition-all duration-500 rounded-b-lg shadow-[0_0_10px_rgba(197,160,89,0.3)] cursor-pointer"
                        style={{ height: `${Math.max(percentage, 3)}%` }}
                      />
                    </div>
                    {/* Day label */}
                    <span className="text-[10px] text-white/40 font-medium font-mono uppercase">{day.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right column: Recent logs feed */}
        <div className="lg:col-span-4 bg-[#0A0A0A] rounded-2xl border border-white/5 p-6 shadow-2xl shadow-black/80 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-semibold text-white font-sans uppercase tracking-widest text-[#C5A059]">Журнал занятий</h3>
            {logs.length > 0 && (
              <button
                onClick={onClearLogs}
                title="Очистить все логи"
                className="cursor-pointer text-white/20 hover:text-[#C5A059] transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          {logs.length === 0 ? (
            <div className="py-12 text-center text-white/30 space-y-3">
              <Smile className="w-8 h-8 text-white/10 mx-auto" />
              <p className="text-xs">История дневника пока пуста.</p>
              <p className="text-[10px] text-white/20 max-w-[200px] mx-auto">Каждое занятие делает вашу собаку безопасной и послушной. Запишите первую тренировку!</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
              {logs.slice().reverse().map((log) => {
                const moodObj = DOG_MOODS.find(m => m.id === log.dogMood);
                return (
                  <div key={log.id} className="p-3 bg-[#0D0D0D] rounded-xl relative group border border-white/5 shadow-2xl shadow-black transition hover:border-white/10">
                    <button
                      onClick={() => onDeleteLog(log.id)}
                      className="cursor-pointer absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-white/20 hover:text-[#C5A059] transition"
                      title="Удалить запись"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex items-center gap-2 text-[10px] text-white/30 font-mono">
                      <span>{log.date}</span>
                      <span>•</span>
                      <span>{log.durationMinutes} мин</span>
                    </div>

                    <h4 className="text-xs font-bold text-white mt-1.5 leading-tight pr-6 font-serif italic">
                      {log.lessonTitle}
                    </h4>

                    {log.notes && (
                      <p className="text-[10px] text-white/70 mt-1.5 leading-relaxed bg-white/[0.02] border border-white/5 p-1.5 rounded-lg font-mono">
                        {log.notes}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 mt-2 pt-2 border-t border-white/5">
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${
                              i < log.successRate ? 'text-[#C5A059] fill-[#C5A059]' : 'text-white/10'
                            }`}
                          />
                        ))}
                      </div>

                      {moodObj && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-white/[0.03] border border-white/10 font-mono text-white/50">
                          {moodObj.label}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
