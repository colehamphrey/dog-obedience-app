import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

// Ensure GEMINI_API_KEY is available or fallback gracefully
const API_KEY = process.env.GEMINI_API_KEY;

// Initialize Gemini SDK with telemetry header according to guidelines
const ai = new GoogleGenAI({
  apiKey: API_KEY || 'MOCK_KEY_FOR_BUILD',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Custom 7-Day Dog Obedience Plan Generator
  app.post('/api/generate-plan', async (req, res) => {
    try {
      if (!API_KEY) {
        return res.status(500).json({
          error: 'Ключ API (GEMINI_API_KEY) не настроен в настройках приложения. Пожалуйста, добавьте его в панель Secrets.',
        });
      }

      const { name, breed, customBreed, ageMonths, weightKg, challenges, dietNotes, healthIssues } = req.body;
      if (!name || !breed) {
        return res.status(400).json({ error: 'Имя собаки и порода обязательны для заполнения.' });
      }

      const displayBreed = breed === 'Другое' && customBreed ? customBreed : breed;

      const prompt = `Вы профессиональный кинолог и эксперт по крупным и гигантским породам собак. 
Разработайте персонализированный курс послушания и 7-дневную пошаговую программу тренировок для большой собаки со следующими параметрами:
- Кличка: ${name}
- Порода: ${displayBreed}
- Возраст: ${ageMonths} месяцев (учтите физиологию, щенячий возраст или период взросления)
- Вес: ${weightKg} кг (большой рычаг силы!)
- Рацион питания: ${dietNotes || 'не указан'}
- Проблемы со здоровьем / болячки: ${healthIssues || 'нет известных проблем'}
- Проблемы поведения для проработки: ${challenges && challenges.length > 0 ? challenges.join(', ') : 'Общее воспитание, фокус внимания.'}

Учтите особенности крупных собак: тяжелый вес, медленное формирование опорно-двигательного аппарата, риск дисплазии, высокий силовой рывок при натяжении поводка.
Программа на каждый день должна содержать отработку 1-2 упражнений, разложенных пошагово.
Все тексты и инструкции должны быть на русском языке. Мотивируйте владельца действовать мягко, без насилия — только положительное подкрепление.
Особое внимание уделите в отчете:
1. Потенциальным проблемам поведения и здоровья, исходя из наследственности и размера выбранной породы (${displayBreed}).
2. Практическим бытовым рекомендациям (организация домашнего пространства, коврики, высота мисок, поведение гостей дома, чтобы закрыть боли владельца большой собаки).`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          systemInstruction: 'Вы преданный своему делу профессиональный кинолог, эксперт по поведению крупных собак (гуманный подход, бесконфликтная дрессировка). Ваша задача — сгенерировать практичный 7-дневный курс тренировок.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              dogProfile: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  breed: { type: Type.STRING },
                  customBreed: { type: Type.STRING },
                  ageMonths: { type: Type.INTEGER },
                  weightKg: { type: Type.INTEGER },
                  challenges: { type: Type.ARRAY, items: { type: Type.STRING } },
                  dietNotes: { type: Type.STRING },
                  healthIssues: { type: Type.STRING }
                },
                required: ['name', 'breed']
              },
              days: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    day: { type: Type.INTEGER },
                    title: { type: Type.STRING },
                    focus: { type: Type.STRING },
                    exercises: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          name: { type: Type.STRING },
                          steps: { type: Type.ARRAY, items: { type: Type.STRING } },
                          duration: { type: Type.STRING }
                        },
                        required: ['name', 'steps', 'duration']
                      }
                    },
                    tips: { type: Type.ARRAY, items: { type: Type.STRING } }
                  },
                  required: ['day', 'title', 'focus', 'exercises']
                }
              },
              generalAdvice: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3-4 важных совета по мотивации именно для этой породы крупной собаки.'
              },
              safetyWarnings: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2-3 предупреждения безопасности с учетом веса и физиологии собаки.'
              },
              breedRisks: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3-4 потенциальных риска (поведение/здоровье), исходя из анатомии/психологии конкретной породы.'
              },
              householdTips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3-4 бытовые рекомендации для адаптации жилья и ежедневных ситуаций под крупную собаку (бытовые лайфхаки).'
              }
            },
            required: ['dogProfile', 'days', 'generalAdvice', 'safetyWarnings', 'breedRisks', 'householdTips']
          }
        }
      });

      if (!response.text) {
        throw new Error('Модель вернула пустой ответ.');
      }

      const planData = JSON.parse(response.text.trim());
      // Append matching timestamp
      planData.timestamp = new Date().toISOString();

      res.json(planData);
    } catch (e: any) {
      console.error('Error generating training plan:', e);
      res.status(500).json({ error: e.message || 'Произошла непредвиденная ошибка при генерации плана.' });
    }
  });

  // API Route: AI Canine consultations chat
  app.post('/api/chat-trainer', async (req, res) => {
    try {
      if (!API_KEY) {
        return res.status(500).json({
          error: 'Ключ API (GEMINI_API_KEY) не настроен. Пожалуйста, сохраните его в панели Secrets.',
        });
      }

      const { messages, dogProfile } = req.body;
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: 'Некорректная история сообщений.' });
      }

      // Format messages as contents structure for Gemini
      // Prepare system instruction focusing on large dog obedience
      let dogContext = '';
      if (dogProfile) {
        const displayBreed = dogProfile.breed === 'Другое' && dogProfile.customBreed ? dogProfile.customBreed : dogProfile.breed;
        dogContext = `Вы общаетесь с владельцем крупной собаки по кличке ${dogProfile.name} породы ${displayBreed}, возраст которой ${dogProfile.ageMonths} мес., вес ${dogProfile.weightKg} кг. `;
        if (dogProfile.dietNotes) {
          dogContext += `Рацион питания: ${dogProfile.dietNotes}. `;
        }
        if (dogProfile.healthIssues) {
          dogContext += `Особенности здоровья/болячки: ${dogProfile.healthIssues}. `;
        }
        if (dogProfile.challenges && dogProfile.challenges.length > 0) {
          dogContext += `Основные жалобы/проблемы поведения: ${dogProfile.challenges.join(', ')}.`;
        } else {
          dogContext += `Жалоб на поведение нет.`;
        }
      } else {
        dogContext = 'Вы общаетесь с владельцем крупной собаки, интересующимся вопросами послушания и бесконфликтной дрессировки.';
      }

      const systemInstruction = `Вы — опытный профессиональный кинолог и зоопсихолог. 
Специализируетесь на воспитании и послушании КРУПНЫХ ПОРД собак (алабаи, мастифы, доберманы, ротвейлеры, крупные овчарки, ретриверы, доги и любые гигантские питомцы). 
Ваша философия: гуманная бесконфликтная дрессировка, создание прочной ментальной связи, положительное подкрепление (игры, лакомства), отсутствие физического насилия.
Важно отвечать структурировано, дружелюбно, давать практичные пошаговые инструкции (Step-by-Step) для домашних тренировок.
Учитывайте рацион питания (например, сыроедение BARF или сухой корм) и проблемы по здоровью (например, суставы, ЖКТ) при даче советов.
Поскольку собаки крупные и сильные, подчеркивайте важность безопасности владельца (правильный хват поводка, предотвращение резких рывков телом) и самоконтроля собаки.
Отвечайте на русском языке. Будьте лаконичны, но конкретны. ${dogContext}`;

      const contents = messages.map((m: any) => ({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));

      const modelResponse = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents,
        config: {
          systemInstruction,
          temperature: 0.7,
        }
      });

      const replyText = modelResponse.text || 'Извините, я не смог сформулировать ответ в данный момент.';
      res.json({ reply: replyText });
    } catch (e: any) {
      console.error('Error in trainer chat:', e);
      res.status(500).json({ error: e.message || 'Ошибка связи с ИИ-кинологом.' });
    }
  });

  // Serve Vite or Static files depending on Environment
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Large Dog Obedience] Server running on http://localhost:${PORT}`);
  });
}

startServer();
