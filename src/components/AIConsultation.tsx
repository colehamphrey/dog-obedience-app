import React, { useState, useRef, useEffect } from 'react';
import { DogProfile, ChatMessage } from '../types';
import { Send, RefreshCw, AlertCircle, Sparkles, MessagesSquare, HelpCircle } from 'lucide-react';

interface Props {
  profile: DogProfile;
  chatHistory: ChatMessage[];
  onAddMessage: (msg: ChatMessage) => void;
  onClearHistory: () => void;
}

const PRESET_CHIPS = [
  { id: 'pull_dogs', label: 'Тянет при виде других собак 🐕' },
  { id: 'jumps_people', label: 'Прыгает лапами на прохожих/гостей 🏃‍♂️' },
  { id: 'grabs_earth', label: 'Подбирает мусор и объедки с земли 🍖' },
  { id: 'recall_play', label: 'Игнорирует «Ко мне!» когда играет 🎾' },
  { id: 'food_aggression', label: 'Рычит при приближении к миске 🥣' },
  { id: 'doberman_toys', label: 'Как занять интеллект крупного пса? 🧠' }
];

export default function AIConsultation({ profile, chatHistory, onAddMessage, onClearHistory }: Props) {
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll chat to the bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, loading]);

  const sendMessageToAI = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: Math.random().toString(36).substring(7),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
    };

    onAddMessage(userMsg);
    setInputText('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat-trainer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...chatHistory, userMsg],
          dogProfile: profile.name ? profile : null
        })
      });

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }

      const assistantMsg: ChatMessage = {
        id: Math.random().toString(36).substring(7),
        sender: 'assistant',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
      };

      onAddMessage(assistantMsg);
    } catch (e: any) {
      console.error('Error in chat:', e);
      setError(e.message || 'Ошибка обмена сообщениями. Проверьте соединение.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      sendMessageToAI(inputText);
    }
  };

  return (
    <div className="bg-[#0A0A0A] rounded-2xl border border-white/5 flex flex-col h-[560px] overflow-hidden shadow-2xl shadow-black">
      
      {/* Visual top bar */}
      <div className="bg-[#0D0D0D] p-4 flex justify-between items-center shrink-0 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#C5A059]/10 border border-[#C5A059]/20 flex items-center justify-center text-[#C5A059]">
            <MessagesSquare className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h3 className="text-xs font-semibold font-sans uppercase tracking-widest text-[#C5A059]">AI-Консультация Кинолога</h3>
            <span className="text-[10px] text-white/40 font-mono">
              Дрессировщик Gemini {profile.name ? `подключен к профилю: ${profile.name}` : ''}
            </span>
          </div>
        </div>

        {chatHistory.length > 0 && (
          <button
            onClick={onClearHistory}
            className="cursor-pointer text-[9px] text-white/40 hover:text-white border border-white/10 bg-white/5 px-3 py-1.5 rounded-lg transition uppercase tracking-wider font-semibold"
          >
            Очистить диалог
          </button>
        )}
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 bg-[#0A0A0A] space-y-4">
        {chatHistory.length === 0 ? (
          <div className="py-12 max-w-sm mx-auto text-center space-y-4">
            <span className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 shadow-3xs flex items-center justify-center mx-auto text-[#C5A059]">
              <Sparkles className="w-5 h-5" />
            </span>
            <div className="space-y-1">
              <h4 className="text-sm font-semibold text-white font-serif italic">
                Задайте вопрос по поведению великана
              </h4>
              <p className="text-xs text-white/50 leading-relaxed">
                Я — искусственный интеллект, обученный гуманной методике воспитания крупных собак. Расскажите подробности о непослушании вашего пса.
              </p>
            </div>

            {profile.name && (
              <div className="p-3.5 bg-[#C5A059]/5 border border-[#C5A059]/15 rounded-xl text-left text-xs text-[#C5A059] leading-relaxed">
                👉 <strong>Я уже знаю о собаке:</strong> {profile.breed} по кличке <b>{profile.name}</b>, вес {profile.weightKg} кг, возраст {profile.ageMonths} мес. Ответ будет учитывать физиологию его породы!
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3.5">
            {chatHistory.map((m) => {
              const isUser = m.sender === 'user';
              return (
                <div
                  key={m.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-lg ${
                      isUser
                        ? 'bg-[#C5A059] text-black font-semibold rounded-tr-none'
                        : 'bg-white/[0.03] text-white/95 rounded-tl-none border border-white/5'
                    }`}
                  >
                    {/* Render newlines */}
                    <p className="whitespace-pre-line font-sans">{m.text}</p>
                    <span
                      className={`text-[8px] block mt-1.5 text-right font-mono ${
                        isUser ? 'text-black/60' : 'text-white/30'
                      }`}
                    >
                      {m.timestamp}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-white/[0.02] border border-white/5 rounded-2xl px-4 py-3 shadow-sm text-xs text-white/50 flex items-center gap-1.5 rounded-tl-none">
              <span className="inline-block w-1.5 h-1.5 bg-[#C5A059] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="inline-block w-1.5 h-1.5 bg-[#C5A059] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="inline-block w-1.5 h-1.5 bg-[#C5A059] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              <span className="text-[10px] text-white/40 font-mono ml-1.5">кинолог обдумывает решение...</span>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3.5 bg-red-950/10 text-red-200 rounded-xl border border-red-900/30 text-xs flex gap-2 items-start shrink-0">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <div>
              <strong>Ошибка отправки:</strong> {error}
              <p className="text-[10px] text-red-400/80 mt-1">Возможно, не задан GEMINI_API_KEY. Настройте его через панель Secrets в AI Studio.</p>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Preset Prompt Chips to lower interface friction according to design guides */}
      <div className="p-3 border-t border-white/5 shrink-0 bg-[#0D0D0D]">
        <span className="text-[9px] font-bold text-white/40 uppercase tracking-widest block mb-1.5 flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 text-white/20" /> Быстрые вопросы кинологу:
        </span>
        <div className="flex flex-wrap gap-1 max-h-[85px] overflow-y-auto pr-1 scrollbar-styled">
          {PRESET_CHIPS.map((chip) => (
            <button
              key={chip.id}
              onClick={() => sendMessageToAI(chip.label.replace(/[🐕🎯⚡🎈💤🥣🧠🍖🏃‍♂️]/g, '').trim())}
              disabled={loading}
              className={`cursor-pointer px-2.5 py-1.5 border border-white/5 rounded-lg text-[9px] bg-black/45 hover:bg-[#C5A059]/10 hover:border-[#C5A059]/30 text-white/70 hover:text-white transition-all text-left shrink-0 font-medium ${
                loading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input row */}
      <div className="p-3 bg-[#0D0D0D] border-t border-white/5 flex gap-2 shrink-0 items-center">
        <input
          type="text"
          placeholder="Напишите вопрос (напр. 'Дог кусает поводок во время бега, что делать?')..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyPress}
          disabled={loading}
          className="flex-1 bg-[#0A0A0A] border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder-white/30 focus:outline-hidden focus:bg-[#050505] focus:border-[#C5A059] transition-all"
        />

        <button
          onClick={() => sendMessageToAI(inputText)}
          disabled={loading || !inputText.trim()}
          className={`cursor-pointer w-10.5 h-10.5 rounded-xl flex items-center justify-center transition shrink-0 ${
            loading || !inputText.trim()
              ? 'bg-white/5 text-white/20 border border-white/5 cursor-not-allowed'
              : 'bg-[#C5A059] hover:bg-[#D4B57D] text-black shadow-lg shadow-black/50'
          }`}
        >
          {loading ? (
            <RefreshCw className="w-4 h-4 animate-spin text-black" />
          ) : (
            <Send className="w-4.5 h-4.5" />
          )}
        </button>
      </div>

    </div>
  );
}
