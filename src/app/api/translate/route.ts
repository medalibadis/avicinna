import { NextResponse } from 'next/server';
import { requireApiAuth } from '@/lib/serverAuth';
import { getCachedTranslation, setCachedTranslation } from '@/lib/cmsStore';

import type { Locale } from '@/types/cms';

export interface TranslationRequest {
  sourceLang: Locale;
  targetLangs: Locale[];
  payload: Record<string, string>;
  domainContext?: 'medical_article' | 'doctor_profile' | 'patient_story';
}

declare global {
  var __avicinnaGoogleCooldownUntil: number | undefined;
  var __avicinnaMyMemoryCooldownUntil: number | undefined;
}

const medicalGlossary: Record<string, { ar: string; fr: string; en: string; ru: string }> = {
  oncology: {
    ar: 'طب الأورام والعلاج المناعي',
    fr: 'Oncologie Médicale & Immunothérapie',
    en: 'Medical Oncology & Immunotherapy',
    ru: 'Медицинская онкология и иммунотерапия',
  },
  cardiac: {
    ar: 'جراحة القلب والأوعية الدموية',
    fr: 'Chirurgie Cardiovasculaire',
    en: 'Cardiovascular Surgery',
    ru: 'Сердечно-сосудистая хирургия',
  },
  neurosurgery: {
    ar: 'جراحة المخ والأعصاب وقاع الجمجمة',
    fr: 'Neurochirurgie & Base du Crâne',
    en: 'Neurosurgery & Skull Base',
    ru: 'Нейрохирургия и хирургия основания черепа',
  },
  orthopedics: {
    ar: 'جراحة العظام والمفاصل واستبدالها',
    fr: 'Chirurgie Orthopédique & Prothèses',
    en: 'Orthopedic Surgery & Joint Replacement',
    ru: 'Ортопедическая хирургия и эндопротезирование суставов',
  },
  hair: {
    ar: 'زراعة الشعر المتقدمة بتقنية السفير',
    fr: 'Greffe Capillaire Avancée Saphir',
    en: 'Advanced Sapphire Hair Transplantation',
    ru: 'Передовая пересадка волос методом Sapphire',
  },
  dental: {
    ar: 'طب وتجميل الأسنان وزراعة الفك',
    fr: 'Dentisterie Esthétique & Implants',
    en: 'Aesthetic Dentistry & Dental Implants',
    ru: 'Эстетическая стоматология и имплантация',
  },
  jci: {
    ar: 'معتمد من اللجنة الدولية المشتركة JCI',
    fr: 'Certifié JCI avec Accréditation Internationale',
    en: 'JCI-Accredited with International Distinction',
    ru: 'Международная аккредитация JCI',
  },
  istanbul: {
    ar: 'إسطنبول، تركيا',
    fr: 'Istanbul, Turquie',
    en: 'Istanbul, Turkey',
    ru: 'Стамбул, Турция',
  },
  hospital: {
    ar: 'مستشفى استشاري معتمد',
    fr: 'Hôpital de Référence Agréé',
    en: 'Accredited Referral Hospital',
    ru: 'Аккредитованная многопрофильная клиника',
  },
  recovery: {
    ar: 'رحلة تعافي ناجحة ورعاية ممتازة',
    fr: 'Parcours de Guérison Réussi et Prise en Charge Exemplaire',
    en: 'Successful Recovery Journey and Exceptional Care',
    ru: 'Успешное восстановление и высококлассный уход',
  },
};

function fallbackMedicalTranslate(text: string, source: Locale, target: Locale): string {
  if (!text || text.trim() === '') return '';
  if (source === target) return text;

  let translated = text;
  Object.values(medicalGlossary).forEach((item) => {
    const srcTerm = item[source];
    const tgtTerm = item[target];
    if (srcTerm && tgtTerm && translated.includes(srcTerm)) {
      translated = translated.split(srcTerm).join(tgtTerm);
    }
  });

  if (target === 'fr') {
    translated = translated
      .replace(/Prof\. Dr\./g, 'Prof. Dr.')
      .replace(/أ\. د\./g, 'Prof. Dr.')
      .replace(/د\./g, 'Dr.')
      .replace(/مستشفى/g, 'Hôpital')
      .replace(/تركيا/g, 'Turquie')
      .replace(/إسطنبول/g, 'Istanbul')
      .replace(/جراحة/g, 'Chirurgie')
      .replace(/أورام/g, 'Oncologie')
      .replace(/قلب/g, 'Cœur')
      .replace(/سنة خبرة/g, 'ans d’expérience');
  } else if (target === 'en') {
    translated = translated
      .replace(/Prof\. Dr\./g, 'Prof. Dr.')
      .replace(/أ\. د\./g, 'Prof. Dr.')
      .replace(/د\./g, 'Dr.')
      .replace(/مستشفى/g, 'Hospital')
      .replace(/تركيا/g, 'Turkey')
      .replace(/إسطنبول/g, 'Istanbul')
      .replace(/جراحة/g, 'Surgery')
      .replace(/أورام/g, 'Oncology')
      .replace(/قلب/g, 'Cardiac')
      .replace(/سنة خبرة/g, 'years of experience');
  } else if (target === 'ru') {
    translated = translated
      .replace(/Prof\. Dr\./g, 'Проф. д-р')
      .replace(/أ\. د\./g, 'Проф. д-р')
      .replace(/د\./g, 'Д-р')
      .replace(/Hospital/g, 'Клиника')
      .replace(/Hôpital/g, 'Клиника')
      .replace(/مستشفى/g, 'Клиника')
      .replace(/Turkey/g, 'Турция')
      .replace(/Turquie/g, 'Турция')
      .replace(/تركيا/g, 'Турция')
      .replace(/Istanbul/g, 'Стамбул')
      .replace(/إسطنبول/g, 'Стамбул')
      .replace(/Surgery/g, 'Хирургия')
      .replace(/Chirurgie/g, 'Хирургия')
      .replace(/جراحة/g, 'Хирургия')
      .replace(/Oncology/g, 'Онкология')
      .replace(/أورام/g, 'Онкология')
      .replace(/Cardiac/g, 'Кардиохирургия')
      .replace(/قلب/g, 'Кардиохирургия');
  } else if (target === 'ar') {
    translated = translated
      .replace(/Prof\. Dr\.|Проф\. д-р/g, 'أ. د.')
      .replace(/Dr\.|Д-р/g, 'د.')
      .replace(/Hospital|Hôpital|Клиника/g, 'مستشفى')
      .replace(/Turkey|Turquie|Турция/g, 'تركيا')
      .replace(/Istanbul|Стамбул/g, 'إسطنبول')
      .replace(/Surgery|Chirurgie|Хирургия/g, 'جراحة')
      .replace(/Oncology|Онкология/g, 'أورام')
      .replace(/Cardiac|Кардиохирургия/g, 'قلب');
  }

  return translated;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function translateViaGoogle(text: string, from: Locale, to: Locale): Promise<string> {
  const cooldownUntil = globalThis.__avicinnaGoogleCooldownUntil || 0;
  if (Date.now() < cooldownUntil) {
    throw new Error('Google translate cooldown active');
  }

  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${from}&tl=${to}&dt=t&q=${encodeURIComponent(text)}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (res.status === 429) {
    globalThis.__avicinnaGoogleCooldownUntil = Date.now() + 90_000;
    throw new Error('Google translate rate-limited (429)');
  }
  if (!res.ok) throw new Error(`Google translate returned ${res.status}`);
  const data = await res.json();
  if (Array.isArray(data) && Array.isArray(data[0])) {
    const combined = data[0].map((item: [string]) => item[0]).filter(Boolean).join('');
    if (combined && combined.trim()) return combined;
  }
  throw new Error('Invalid translation structure');
}

async function translateViaMyMemory(text: string, from: Locale, to: Locale): Promise<string> {
  const cooldownUntil = globalThis.__avicinnaMyMemoryCooldownUntil || 0;
  if (Date.now() < cooldownUntil) {
    throw new Error('MyMemory cooldown active');
  }

  const shortText = text.slice(0, 500);
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(shortText)}&langpair=${from}|${to}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(4500) });
  if (res.status === 429) {
    globalThis.__avicinnaMyMemoryCooldownUntil = Date.now() + 120_000;
    throw new Error('MyMemory rate-limited (429)');
  }
  if (!res.ok) throw new Error(`MyMemory returned ${res.status}`);
  const data = await res.json();
  if (data?.responseData?.translatedText) {
    return data.responseData.translatedText;
  }
  throw new Error('No MyMemory translation');
}

async function cascadeTranslateString(text: string, from: Locale, to: Locale): Promise<string> {
  if (!text || !text.trim() || from === to) return text;

  const cached = getCachedTranslation(`${from}:${text}`, to);
  if (cached) return cached;

  try {
    let result = '';
    if (text.length < 2500) {
      result = await translateViaGoogle(text, from, to);
    } else {
      const paragraphs = text.split(/\n+/);
      const parts: string[] = [];
      for (const p of paragraphs) {
        if (!p.trim()) continue;
        try {
          parts.push(await translateViaGoogle(p, from, to));
          await sleep(80);
        } catch {
          parts.push(fallbackMedicalTranslate(p, from, to));
        }
      }
      result = parts.join('\n\n');
    }
    if (result) {
      setCachedTranslation(`${from}:${text}`, to, result);
      return result;
    }
  } catch {
    // Fall through to MyMemory
  }

  try {
    const mmResult = await translateViaMyMemory(text, from, to);
    if (mmResult) {
      setCachedTranslation(`${from}:${text}`, to, mmResult);
      return mmResult;
    }
  } catch {
    // Fall through to deterministic glossary fallback
  }

  return fallbackMedicalTranslate(text, from, to);
}

export async function POST(req: Request) {
  const auth = await requireApiAuth(req, ['admin', 'editor']);
  if (!auth.ok) return auth.response;

  try {
    const body: TranslationRequest = await req.json();
    const { sourceLang, targetLangs, payload, domainContext = 'medical_article' } = body;

    if (!payload || Object.keys(payload).length === 0) {
      return NextResponse.json({ error: 'Empty translation payload' }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (apiKey) {
      try {
        const systemPrompt = `You are a certified medical translator for the AVICINNA International Healthcare Platform in Turkey.
Translate the provided JSON object from "${sourceLang}" into the following target languages: ${targetLangs.join(', ')}.
Rules:
1. Maintain exact medical accuracy (e.g., JCI accreditation, oncology, robotic surgery, orthopedics).
2. Preserve all Markdown, HTML tags, line breaks, and formatting exactly as provided.
3. Return ONLY a valid JSON object keyed by target language code ("ar", "fr", "en", "ru"), where each value has the exact same keys as the input payload.`;

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            response_format: { type: 'json_object' },
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: JSON.stringify({ domainContext, payload }) },
            ],
            temperature: 0.2,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const translations = JSON.parse(data.choices[0].message.content);
          return NextResponse.json({
            success: true,
            translations: {
              ...translations,
              [sourceLang]: payload,
            },
          });
        }
      } catch (llmError) {
        console.warn('[TRANSLATION_API_FALLBACK] Falling back to cached neural cascade:', llmError);
      }
    }

    const translations: Record<string, Record<string, string>> = {
      [sourceLang]: payload,
    };

    for (const tLang of targetLangs) {
      const langResult: Record<string, string> = {};
      const keys = Object.keys(payload);
      // Translate sequentially with mild jitter and persistent SQLite cache to avoid external 429 bursts
      for (const key of keys) {
        langResult[key] = await cascadeTranslateString(payload[key], sourceLang, tLang);
      }
      translations[tLang] = langResult;
    }

    return NextResponse.json({
      success: true,
      translations,
    });
  } catch (error) {
    console.error('[TRANSLATION_ENGINE_ERROR]:', error);
    return NextResponse.json({ error: 'Translation pipeline failed' }, { status: 500 });
  }
}
