'use client';

import { useState } from 'react';

interface VerseMatch {
  surahNumber: number;
  verseNumber: number;
  surahNameArabic: string;
  surahNameLatin: string;
  surahTranslation: string;
  revelationType: string;
  textArabic: string;
  textEnglish: string;
  score: number;
}

interface AnswerPayload {
  question: string;
  summary: string;
  matches: VerseMatch[];
}

interface HistoryEntry extends AnswerPayload {
  timestamp: number;
}

export default function HomePage() {
  const [question, setQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const latest = history[0] ?? null;

  async function handleAsk(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = question.trim();
    if (!trimmed) {
      setError('Please enter a question.');
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/answer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ question: trimmed })
      });

      const payload = (await response.json()) as { success: boolean } & Partial<AnswerPayload> & {
        error?: string;
      };

      if (!response.ok || !payload.success || !payload.matches) {
        throw new Error(payload.error ?? 'Unable to retrieve answer.');
      }

      const entry: HistoryEntry = {
        question: payload.question ?? trimmed,
        summary: payload.summary ?? '',
        matches: payload.matches,
        timestamp: Date.now()
      };

      setHistory((prev) => [entry, ...prev]);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center px-4 py-10 sm:px-8">
      <div className="w-full max-w-4xl space-y-10">
        <header className="glass-panel rounded-3xl p-10 shadow-xl">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-teal-300">Guided by Revelation</p>
              <h1 className="mt-3 text-3xl font-semibold text-slate-50 sm:text-4xl">
                Ask and Receive Quranic Wisdom
              </h1>
              <p className="mt-4 max-w-2xl text-slate-300">
                Pose your question and explore verses from the Noble Quran that address your topic. Each response is grounded solely in Quranic scripture.
              </p>
            </div>
          </div>

          <form onSubmit={handleAsk} className="mt-10 space-y-4">
            <label htmlFor="question" className="block text-sm font-medium text-slate-200">
              Your Question
            </label>
            <textarea
              id="question"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="e.g. What does the Quran say about patience?"
              className="w-full rounded-2xl border border-slate-700 bg-slate-950/60 p-4 text-base text-slate-200 shadow-inner focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/50"
              rows={4}
              disabled={isLoading}
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-400">
                Your queries are processed instantly using an in-memory Quranic index. No personal data is stored.
              </p>
              <button
                type="submit"
                className="w-full rounded-2xl bg-gradient-to-r from-primary to-cyan-500 px-6 py-3 text-base font-semibold text-slate-950 transition hover:shadow-lg hover:shadow-teal-500/30 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 focus:ring-offset-slate-950 sm:w-auto"
                disabled={isLoading}
              >
                {isLoading ? 'Searching...' : 'Reveal Guidance'}
              </button>
            </div>
          </form>
          {error ? <p className="mt-4 text-sm text-rose-300">{error}</p> : null}
        </header>

        <section className="space-y-6">
          {latest ? (
            <article className="glass-panel rounded-3xl border border-teal-500/30 p-8 shadow-lg">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-teal-300">Current Insight</p>
                  <h2 className="mt-2 text-2xl font-semibold text-slate-50">{latest.question}</h2>
                </div>
                <span className="text-xs text-slate-400">
                  {new Intl.DateTimeFormat('en', {
                    hour: 'numeric',
                    minute: 'numeric',
                    hour12: true
                  }).format(latest.timestamp)}
                </span>
              </div>
              <p className="mt-6 text-base leading-7 text-slate-200">{latest.summary}</p>

              <div className="mt-8 space-y-4">
                {latest.matches.map((verse) => (
                  <div key={`${verse.surahNumber}:${verse.verseNumber}`} className="verse-highlight rounded-2xl border border-teal-500/20 p-6">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm font-semibold tracking-wide text-teal-200">
                          Surah {verse.surahNameLatin} ({verse.surahNameArabic}) · Ayah {verse.verseNumber}
                        </p>
                        <p className="text-xs uppercase text-slate-400">{verse.revelationType} revelation</p>
                      </div>
                      <span className="text-xs text-slate-400">
                        Relevance score: {Math.max(0, 1 - verse.score).toFixed(2)}
                      </span>
                    </div>
                    <blockquote className="mt-4 space-y-2">
                      <p className="text-lg font-medium text-slate-50">“{verse.textEnglish}”</p>
                      <p className="text-base text-slate-300">{verse.textArabic}</p>
                    </blockquote>
                  </div>
                ))}
              </div>
            </article>
          ) : (
            <article className="glass-panel rounded-3xl p-8 text-center text-slate-300">
              <h2 className="text-2xl font-semibold text-slate-100">Begin your exploration</h2>
              <p className="mt-4 text-base">
                Ask a question above to receive verses relevant to your inquiry, each rooted within the Quran.
              </p>
            </article>
          )}
        </section>

        {history.length > 1 ? (
          <section className="glass-panel rounded-3xl p-8">
            <h3 className="text-lg font-semibold text-slate-100">Previous questions</h3>
            <ul className="mt-6 space-y-4 text-sm text-slate-300">
              {history.slice(1).map((entry) => (
                <li key={entry.timestamp} className="rounded-2xl border border-slate-700/60 p-4">
                  <p className="font-semibold text-slate-100">{entry.question}</p>
                  <p className="mt-2 text-slate-300">{entry.summary}</p>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-teal-200">
                    {entry.matches.map((match) => (
                      <span key={`${entry.timestamp}-${match.surahNumber}:${match.verseNumber}`} className="rounded-full border border-teal-500/30 px-3 py-1">
                        {match.surahNameLatin} {match.verseNumber}
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </main>
  );
}
