import React, { useState } from 'react';
import { DogProfile } from '../types';
import { Award, ChevronRight, HelpCircle } from 'lucide-react';

interface Props {
  profile: DogProfile;
  onSave: (profile: DogProfile) => void;
}

const POPULAR_LARGE_BREEDS = [
  'Немецкая овчарка',
  'Восточно-европейская овчарка',
  'Бельгийская овчарка (Малинуа)',
  'Лабрадор-ретривер',
  'Золотистый ретривер',
  'Ротвейлер',
  'Доберман',
  'Алабай (САО)',
  'Кане-Корсо',
  'Боксер',
  'Немецкий дог',
  'Датский дог',
  'Ньюфаундленд',
  'Сенбернар',
  'Леонбергер',
  'Бернский зенненхунд',
  'Тибетский мастиф',
  'Ризеншнауцер',
  'Курцхаар',
  'Борзая',
  'Хаски',
  'Самоед',
  'Акита-ину / Американская акита',
  'Метис крупной породы',
  'Другое'
];

const COMMON_CHALLENGES = [
  { id: 'pull', label: 'Тянет поводок на прогулке' },
  { id: 'jump', label: 'Прыгает лапами при встрече гостей' },
  { id: 'grab', label: 'Подбирает еду/мусор с земли' },
  { id: 'recall', label: 'Не прибегает на зов «Ко мне!»' },
  { id: 'stay', label: 'Не умеет спокойно ждать/высиживать' },
  { id: 'bark', label: 'Лает на других собак или прохожих' },
  { id: 'guard', label: 'Охраняет миску или игрушки (агрессия)' },
  { id: 'focus', label: 'Игнорирует команды на улице' }
];

export default function DogProfileCard({ profile, onSave }: Props) {
  const [name, setName] = useState(profile.name || '');
  const [breed, setBreed] = useState(profile.breed || 'Немецкая овчарка');
  const [customBreed, setCustomBreed] = useState(profile.customBreed || '');
  const [ageMonths, setAgeMonths] = useState(profile.ageMonths || 12);
  const [weightKg, setWeightKg] = useState(profile.weightKg || 35);
  const [selectedChallenges, setSelectedChallenges] = useState<string[]>(profile.challenges || []);
  const [dietNotes, setDietNotes] = useState(profile.dietNotes || '');
  const [healthIssues, setHealthIssues] = useState(profile.healthIssues || '');
  const [isSaved, setIsSaved] = useState(!!profile.name);

  const toggleChallenge = (id: string) => {
    if (selectedChallenges.includes(id)) {
      setSelectedChallenges(selectedChallenges.filter(item => item !== id));
    } else {
      setSelectedChallenges([...selectedChallenges, id]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name,
      breed,
      customBreed: breed === 'Другое' ? customBreed : undefined,
      ageMonths,
      weightKg,
      challenges: selectedChallenges,
      dietNotes,
      healthIssues
    });
    setIsSaved(true);
  };

  return (
    <div className="bg-[#0A0A0A] rounded-2xl border border-white/5 shadow-2xl shadow-black/80 overflow-hidden transition-all duration-300">
      {/* Header Visual */}
      <div className="bg-black/40 px-5 py-6 md:px-6 md:py-8 text-white relative border-b border-white/5">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#C5A059]/5 rounded-full blur-3xl pointer-events-none" />
        <h3 className="text-xl md:text-2xl font-bold text-[#C5A059] tracking-tight">Карточка Вашего Великана</h3>
        <p className="text-xs text-white/50 mt-1 max-w-lg">
          Укажите параметры вашей собаки. Особенности физиологии, рацион, перенесенные болезни и возраст помогут искусственному интеллекту составить максимально бережную и рабочую программу быта и тренировок.
        </p>

        {isSaved && (
          <div className="mt-4 flex items-center gap-3 bg-[#C5A059]/10 text-[#C5A059] border border-[#C5A059]/20 px-4 py-2 rounded-xl text-xs font-semibold">
            <Award className="w-4 h-4 text-[#C5A059]" />
            <span>Профиль соединен с ИИ-Кинологом: {breed === 'Другое' && customBreed ? customBreed : breed} ({weightKg} кг)</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-4 md:p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Name */}
          <div>
            <label className="block text-xs font-semibold text-white/40 uppercase tracking-wider mb-2">
              Кличка собаки
            </label>
            <input
              type="text"
              required
              placeholder="Напр. Зевс, Барон, Герда"
              value={name}
              onChange={(e) => { setName(e.target.value); setIsSaved(false); }}
              className="w-full bg-white/[0.02] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-hidden focus:ring-1 focus:ring-[#C5A059] focus:bg-white/[0.04] transition"
            />
          </div>

          {/* Breed */}
          <div>
            <label className="block text-xs font-semibold text-white/40 uppercase tracking-wider mb-2">
              Порода
            </label>
            <select
              value={breed}
              onChange={(e) => { setBreed(e.target.value); setIsSaved(false); }}
              className="w-full bg-[#0D0D0D] border border-white/10 rounded-xl pl-4 pr-10 py-3 text-sm text-white focus:outline-hidden focus:ring-1 focus:ring-[#C5A059] transition text-left"
            >
              {POPULAR_LARGE_BREEDS.map((b) => (
                <option key={b} value={b} className="bg-[#0A0A0A] text-[#E0E0E0]">{b}</option>
              ))}
            </select>

            {breed === 'Другое' && (
              <div className="mt-3">
                <input
                  type="text"
                  required
                  placeholder="Введите породу (напр. Тибетский дог, Булли)"
                  value={customBreed}
                  onChange={(e) => { setCustomBreed(e.target.value); setIsSaved(false); }}
                  className="w-full bg-white/[0.02] border border-[#C5A059]/40 rounded-xl px-4 py-3 text-sm text-white focus:outline-hidden focus:ring-1 focus:ring-[#C5A059] focus:bg-white/[0.04] transition"
                />
              </div>
            )}
          </div>

          {/* Age */}
          <div>
            <label className="block text-xs font-semibold text-white/40 uppercase tracking-wider mb-2">
              Возраст (в месяцах)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min="1"
                max="240"
                required
                value={ageMonths}
                onChange={(e) => { setAgeMonths(parseInt(e.target.value) || 0); setIsSaved(false); }}
                className="w-24 bg-white/[0.02] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-hidden focus:ring-1 focus:ring-[#C5A059] focus:bg-white/[0.04] transition shrink-0"
              />
              <span className="text-xs text-white/40 leading-relaxed">
                ({Math.floor(ageMonths / 12)} г. {ageMonths % 12} мес.) — 
                {ageMonths < 18 ? ' Фаза активного формирования костяка и связок' : ' Взрослая сформированная собака'}
              </span>
            </div>
          </div>

          {/* Weight */}
          <div>
            <label className="block text-xs font-semibold text-white/40 uppercase tracking-wider mb-2">
              Приблизительный вес (кг)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min="5"
                max="120"
                required
                value={weightKg}
                onChange={(e) => { setWeightKg(parseInt(e.target.value) || 0); setIsSaved(false); }}
                className="w-24 bg-white/[0.02] border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-hidden focus:ring-1 focus:ring-[#C5A059] focus:bg-white/[0.04] transition shrink-0"
              />
              <span className="text-xs text-white/40">
                {weightKg >= 40 ? '⚠️ Относится к категории гигантских пород!' : ' Крупный пес (требует прочной фиксации)'}
              </span>
            </div>
          </div>
        </div>

        {/* Nutrition and Health Comments Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-3 border-t border-white/5">
          {/* Diet notes */}
          <div>
            <label className="block text-xs font-semibold text-white/40 uppercase tracking-wider mb-2">
              Чем вы его кормите? (Рацион питания)
            </label>
            <textarea
              rows={3}
              placeholder="Напр. Сухой корм для крупных пород 2 раза в день / Натуралка (мясо, субпродукты, BARF)"
              value={dietNotes}
              onChange={(e) => { setDietNotes(e.target.value); setIsSaved(false); }}
              className="w-full bg-white/[0.02] border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-white/20 focus:outline-hidden focus:ring-1 focus:ring-[#C5A059] focus:bg-white/[0.04] transition resize-none"
            />
          </div>

          {/* Health issues */}
          <div>
            <label className="block text-xs font-semibold text-white/40 uppercase tracking-wider mb-2">
              Проблемы со здоровьем / болячки
            </label>
            <textarea
              rows={3}
              placeholder="Напр. Склонность к аллергиям, дисплазия суставов в анамнезе, чувствительное пищеварение, был разрыв связки"
              value={healthIssues}
              onChange={(e) => { setHealthIssues(e.target.value); setIsSaved(false); }}
              className="w-full bg-white/[0.02] border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-white/20 focus:outline-hidden focus:ring-1 focus:ring-[#C5A059] focus:bg-white/[0.04] transition resize-none"
            />
          </div>
        </div>

        {/* Behavioral Challenges */}
        <div className="pt-3 border-t border-white/5">
          <label className="block text-xs font-semibold text-white/40 uppercase tracking-wider mb-3 flex items-center gap-2">
            Основные жалобы и проблемы поведения
            <HelpCircle className="w-4 h-4 text-white/20" />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {COMMON_CHALLENGES.map((challenge) => {
              const checked = selectedChallenges.includes(challenge.id);
              return (
                <button
                  type="button"
                  key={challenge.id}
                  onClick={() => { toggleChallenge(challenge.id); setIsSaved(false); }}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl border text-left text-xs transition duration-200 cursor-pointer ${
                    checked
                      ? 'border-[#C5A059] bg-[#C5A059]/10 text-white font-medium shadow-[0_0_12px_rgba(197,160,89,0.08)]'
                      : 'border-white/5 hover:border-white/10 bg-white/[0.01] text-white/70'
                  }`}
                >
                  <span>{challenge.label}</span>
                  {checked && (
                    <span className="bg-[#C5A059] w-2.5 h-2.5 rounded-full shadow-[0_0_8px_#C5A059]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-3 border-t border-white/5">
          <button
            type="submit"
            className={`cursor-pointer w-full sm:w-auto px-6 py-3 rounded-xl text-[10px] font-bold tracking-widest uppercase transition flex items-center justify-center gap-2 select-none ${
              isSaved
                ? 'bg-white/5 text-white/40 border border-white/5'
                : 'bg-[#C5A059] hover:bg-[#D4B57D] text-black shadow-lg shadow-black/80 font-black'
            }`}
          >
            <span>{isSaved ? 'Профиль Настроен ✓' : 'Сохранить и подключить ИИ'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
