import { useState, useRef } from 'react';
import type { Dispatch, ReactNode, SetStateAction } from 'react';
import { motion } from 'motion/react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowRight, ArrowLeft, RefreshCw } from 'lucide-react';
import { TopicPredictionChart } from '../components/TopicPredictionChart';
import type { ResearchCase, IntuitionAnswerRecord, NewsObservation } from '../types/game';
import { evaluateIntuitionRecord } from '../utils/scoring';

gsap.registerPlugin(useGSAP);

const action = 'bg-yellow-300 hover:bg-yellow-400 border-2 border-black px-6 py-3 font-black shadow-[4px_4px_0_0_#000] cursor-pointer disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500';
const paper = 'bg-[#f4ebd0] p-4 md:p-6 border-2 border-[#c5b596] rounded space-y-3';

function Sheet({ step, title, badge, children }: { step: number; title: string; badge?: ReactNode; children: ReactNode }) {
  const sheetRef = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      if (!sheetRef.current) return;
      gsap.fromTo(
        sheetRef.current.children,
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.44, stagger: 0.055, ease: 'power3.out', clearProps: 'transform,opacity' }
      );
    },
    { scope: sheetRef, dependencies: [step, title] }
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-h-screen p-4 md:p-8 pt-24 sm:pt-20 pb-24 relative">
      <main ref={sheetRef} className="relative z-10 max-w-4xl mx-auto bg-[#fcf8e3] border-4 border-[#8c734b] rounded-sm p-5 md:p-8 text-zinc-900 shadow-[8px_8px_0_0_rgba(0,0,0,0.85)] space-y-5 select-text">
        <div className="border-b-2 border-[#8c734b] pb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl md:text-3xl font-serif font-black">{title}</h2>
          {badge}
        </div>
        {children}
      </main>
    </motion.div>
  );
}

function Sources({ researchCase }: { researchCase: ResearchCase }) {
  return (
    <div className="space-y-1.5 text-xs md:text-sm">
      {researchCase.topic!.sources.map(s => (
        <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="block underline text-sky-900 break-words font-medium">
          {s.title}
        </a>
      ))}
    </div>
  );
}

export function TopicReading({ researchCase, observation, onSubmit }: {
  researchCase: ResearchCase; observation: NewsObservation;
  onDraftChange?: Dispatch<SetStateAction<NewsObservation>>; onSubmit: (o: NewsObservation) => void;
}) {
  const topic = researchCase.topic!;
  const articles = researchCase.articles;

  return (
    <Sheet step={2} title="讀讀新聞：每篇在說什麼？">
      <div className="space-y-2">
        <h3 className="font-serif text-xl font-black">{researchCase.title}</h3>
        <p className="text-sm leading-relaxed text-zinc-700">
          這裡有 {articles.length} 篇新聞選例，可瀏覽標題或點選連結閱讀新聞原文。
        </p>
        <p className="text-sm font-bold text-[#8d2e25] bg-amber-100/80 px-3 py-2 border-l-4 border-[#8d2e25]">
          思考看看：{topic.readingPrompt}
        </p>
      </div>

      <div className="space-y-3">
        {articles.map((article, index) => (
          <article key={article.id} className={`${paper} !p-4 md:!p-5 bg-[#fdfbf3] !space-y-2`}>
            <div className="flex flex-wrap justify-between items-center gap-3 text-xs font-mono font-bold text-[#8d2e25]">
              <span>剪報 {String(index + 1).padStart(2, '0')} · {article.media} · {article.date}</span>
              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-[#8d2e25] hover:text-red-900 font-bold text-xs font-mono"
                aria-label={`看新聞原文：${article.title}`}
              >
                看新聞原文
              </a>
            </div>
            <h4 className="font-serif font-black text-base md:text-lg leading-snug text-zinc-950">
              {article.title}
            </h4>
          </article>
        ))}
      </div>

      <div className="flex justify-end pt-2 border-t-2 border-[#8c734b]">
        <button
          type="button"
          onClick={() =>
            onSubmit({
              ...observation,
              readArticleIds: articles.map(a => a.id),
            })
          }
          className={action}
        >
          來猜數字，再看答案
        </button>
      </div>
    </Sheet>
  );
}

export function TopicTruth({
  researchCase,
  intuitionAnswers,
  initialRevealed = false,
  initialTopicPredictions,
  onTopicPredictionDraftChange,
  next
}: {
  researchCase: ResearchCase;
  intuitionAnswers: IntuitionAnswerRecord | null;
  initialRevealed?: boolean;
  initialTopicPredictions?: Record<string, { guesses: (number | null)[]; revealed: boolean }> | null;
  onTopicPredictionDraftChange?: (seriesTitle: string, draft: { guesses: (number | null)[]; revealed: boolean }) => void;
  next: () => void;
}) {
  const topic = researchCase.topic!;
  const [revealed, setRevealed] = useState<string[]>(() => {
    if (initialRevealed) return topic.series.map(s => s.title);
    if (initialTopicPredictions) {
      return topic.series
        .filter(s => initialTopicPredictions[s.title]?.revealed)
        .map(s => s.title);
    }
    return [];
  });
  const [openReviewIds, setOpenReviewIds] = useState<Record<string, boolean>>({});
  const allRevealed = topic.series.every(s => revealed.includes(s.title));

  return (
    <Sheet step={3} title="猜猜數字，看看差多少">
      <p className="text-sm bg-amber-100/70 border-l-4 border-[#8c734b] px-3 py-2 font-medium">{topic.scope}</p>

      {topic.series.map((s, idx) => (
        <section key={s.title} className={paper}>
          {topic.series.length > 1 && (
            <div className="text-xs font-mono font-bold text-[#8d2e25] mb-1">
              圖表 {idx + 1}/{topic.series.length}{revealed.includes(s.title) ? ' ✓' : ''}
            </div>
          )}
          <TopicPredictionChart
            series={s}
            initialRevealed={revealed.includes(s.title)}
            initialGuessesData={initialTopicPredictions?.[s.title]?.guesses}
            onDraftChange={draft => {
              onTopicPredictionDraftChange?.(s.title, draft);
              if (!draft.revealed) {
                setRevealed(previous => previous.filter(t => t !== s.title));
              }
            }}
            onReveal={() => setRevealed(previous => [...new Set([...previous, s.title])])}
          />
        </section>
      ))}

      {allRevealed && (
        <>
          {researchCase.id === 'topic-06' && (
            <section className={`${paper} text-center`} aria-label="全年總件數揭曉">
              <p className="font-mono text-sm">2025 年 · 全臺 · 警政署暴力犯罪</p>
              <p className="text-6xl md:text-8xl font-black font-mono text-[#8d2e25]">
                {topic.series[0].points[0].value.toLocaleString('zh-TW')}
                <span className="text-2xl ml-2">件</span>
              </p>
              <p className="font-bold">全年總件數。和你原先想的差多少？</p>
            </section>
          )}
          {topic.supportingSeries && (
            <details className={paper}>
              <summary className="cursor-pointer font-bold">
                想看細節？{topic.series[0].points[0].value.toLocaleString('zh-TW')} 件包含哪些案類？
              </summary>
              <p className="text-sm">這張表列出全年總數包含哪些犯罪類型。</p>
              {topic.supportingSeries.map(s => (
                <table key={s.title} className="w-full text-sm">
                  <caption className="text-left font-bold py-2">{s.title}</caption>
                  <thead>
                    <tr>
                      <th className="text-left">案類</th>
                      <th className="text-right">發生數（件）</th>
                    </tr>
                  </thead>
                  <tbody>
                    {s.points.map(p => (
                      <tr key={p.label} className="border-t border-[#c5b596]">
                        <td className="py-2">{p.label}</td>
                        <td className="text-right">{p.note?.startsWith('原表') ? '—（製圖值 0）' : p.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ))}
            </details>
          )}
          <section className={paper}>
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#c5b596] pb-2">
              <h3 className="font-serif text-xl font-black">
                第 1 步作答回顧
              </h3>
              <p className="text-xs sm:text-sm text-zinc-700">
                當時把握度：<strong>{['', '不太確定', '有點把握', '很有把握'][intuitionAnswers?.confidenceLevel ?? 0] || '未記錄'}</strong>
              </p>
            </div>
            <div className="space-y-2.5 pt-1">
              {researchCase.intuitionQuestions!.map((q, idx) => {
                const chosen = q.options.find(o => o.id === intuitionAnswers?.answers[q.id]);
                const correct = q.options.find(o => o.id === topic.correctAnswers[q.id])!;
                const matched = chosen?.id === correct.id;
                const isOpen = openReviewIds[q.id] ?? !matched;
                return (
                  <div
                    key={q.id}
                    className={`bg-[#fdfbf3] border border-[#c5b596] border-l-4 rounded-xs ${
                      matched ? 'border-l-[#2a6f52]' : 'border-l-[#8d2e25]'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`step1-review-${q.id}`}
                      onClick={() =>
                        setOpenReviewIds(prev => ({
                          ...prev,
                          [q.id]: !(prev[q.id] ?? !matched),
                        }))
                      }
                      className="w-full px-3.5 py-3 text-left flex items-start justify-between gap-3 cursor-pointer hover:bg-[#f4ebd0]/50 transition-colors min-h-[48px]"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                          <span className="font-bold text-zinc-700">
                            第 {idx + 1} 題 · {q.tag}
                          </span>
                          {chosen && (
                            <span className={`font-black ${matched ? 'text-[#2a6f52]' : 'text-[#8d2e25]'}`}>
                              {matched ? '✓ 與資料一致' : '✕ 與答案不同'}
                            </span>
                          )}
                        </div>
                        <div className="font-bold text-sm md:text-base text-zinc-950 leading-snug">
                          {q.prompt}
                        </div>
                      </div>
                      <span className="text-xs font-bold text-zinc-600 shrink-0 whitespace-nowrap pt-0.5">
                        {isOpen ? '收合 ▴' : '查看解析 ▾'}
                      </span>
                    </button>

                    {isOpen && (
                      <div
                        id={`step1-review-${q.id}`}
                        className="px-3.5 pb-3.5 pt-2.5 border-t border-[#e5dccb] space-y-2 text-sm"
                      >
                        <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs md:text-sm">
                          <span>
                            <span className="text-zinc-600">你的回答：</span>
                            <strong className={matched ? 'text-[#1b4332]' : 'text-[#8d2e25]'}>
                              {chosen?.label ?? '未記錄'}
                            </strong>
                          </span>
                          {!matched && (
                            <span>
                              <span className="text-zinc-600">
                                {q.id === 'q3' ? '屬於過度推論的說法' : '參考答案'}：
                              </span>
                              <strong className="text-zinc-950">{correct.label}</strong>
                            </span>
                          )}
                        </div>
                        <p className="text-zinc-800 leading-relaxed">{q.realityFact}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}

      {!allRevealed && (
        <p className="text-sm font-bold text-[#8d2e25]" aria-live="polite">
          請先完成上方{topic.series.length > 1 ? ` ${topic.series.length} 張圖表（已揭曉 ${revealed.length}/${topic.series.length}）` : '圖表'}預測並揭曉。
        </p>
      )}
      <button type="button" disabled={!allRevealed} onClick={next} className={action}>
        看完數據，再想一想
      </button>
    </Sheet>
  );
}

export function TopicReflection({
  researchCase,
  intuitionAnswers,
  initialReflectionDraft,
  onReflectionDraftChange,
  onCompleteReflection,
  isAllIslandsCompleted,
  nextIsland,
  onGoNextIsland,
  reset,
  restart,
}: {
  researchCase: ResearchCase;
  intuitionAnswers?: IntuitionAnswerRecord | null;
  initialReflectionDraft?: { answers?: Record<string, string>; checked?: boolean } | null;
  onReflectionDraftChange?: (draft: { answers: Record<string, string>; checked: boolean }) => void;
  onCompleteReflection?: (score: { correct: number; total: number; answers: Record<string, string> }) => void;
  isAllIslandsCompleted?: boolean;
  nextIsland?: { id: string; title: string } | null;
  onGoNextIsland?: () => void;
  reset: () => void;
  restart: () => void;
}) {
  const topic = researchCase.topic!;
  const [judgments, setJudgments] = useState<Record<string, string>>(
    () => initialReflectionDraft?.answers ?? {}
  );
  const [checked, setChecked] = useState<boolean>(
    () => Boolean(initialReflectionDraft?.checked)
  );
  const [openReasonIds, setOpenReasonIds] = useState<Record<string, boolean>>({});

  const [statements] = useState(() => {
    const items = [
      { id: 'supported', text: topic.finding, correct: '資料支持', reason: `這份資料確實顯示了這個結果（統計的是：${topic.scope.replace(/[。.]$/, '')}）。` },
      { id: 'overreach', text: topic.overclaim, correct: '推論過度', reason: topic.limitation },
      { id: 'investigate', text: topic.investigation, correct: '仍需查證', reason: '這是在問另一個問題。這份資料沒有答案，還要找統計對象和計算方式一致的資料來比較。' },
    ];
    const seed = Number(researchCase.id.replace(/\D/g, '')) || 1;
    const shift = seed % items.length;
    return [...items.slice(shift), ...items.slice(0, shift)];
  });

  const tools = [
    ['資料從哪裡來？', '這是原始統計、調查估算，還是別人轉述？圖表裡的數字和原始資料說的是同一件事嗎？'],
    ['資料是哪時候的？', `這題用的是 ${researchCase.period} 的資料。它能說明現在的情況嗎？換一個起始年份，結果會不會不同？`],
    ['不同文章用了同一份資料嗎？', '兩篇文章都引用同一份統計，仍然只有一份資料。先找到原始來源，再比較。'],
    ['它強調了什麼，又少說了什麼？', '標題和圖表讓你注意到什麼？有沒有交代統計了誰、百分比怎麼算，以及哪些事還不知道？'],
  ];

  const answeredCount = statements.filter(s => Boolean(judgments[s.id])).length;
  const count = statements.filter(s => judgments[s.id] === s.correct).length;
  const intuitionEval = evaluateIntuitionRecord(researchCase, intuitionAnswers);

  const handleSelectOption = (statementId: string, label: string) => {
    const next = { ...judgments, [statementId]: label };
    setJudgments(next);
    onReflectionDraftChange?.({ answers: next, checked });
  };

  const handleConfirmCheck = () => {
    setChecked(true);
    onReflectionDraftChange?.({ answers: judgments, checked: true });
    const finalCorrect = statements.filter(s => judgments[s.id] === s.correct).length;
    onCompleteReflection?.({
      correct: finalCorrect,
      total: statements.length,
      answers: judgments,
    });
  };

  return (
    <Sheet
      step={4}
      title="看完之後，你會怎麼判斷？"
      badge={
        <span className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-xs border ${
          checked
            ? 'bg-[#edf5f0] text-[#1b4332] border-[#2a6f52]/50'
            : 'bg-amber-100/80 text-zinc-800 border-[#c5b596]'
        }`}>
          {checked ? '已完成本島挑戰' : `判讀進度：${answeredCount} / ${statements.length} 題`}
        </span>
      }
    >
      <div className="space-y-2 text-sm text-zinc-700">
        <p className="leading-relaxed">
          對下面三句話選出判斷並按<strong>「選好了，看解釋」</strong>，完成後即插旗。
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs sm:text-sm text-zinc-700 border-l-3 border-[#8c734b] pl-3">
          <span><strong className="text-zinc-900">資料支持：</strong>資料有此結果</span>
          <span><strong className="text-zinc-900">推論過度：</strong>超出資料能代表的範圍</span>
          <span><strong className="text-zinc-900">仍需查證：</strong>屬另一問題，需另找資料</span>
        </div>
      </div>

      <section className="space-y-3">
        <div className="space-y-3">
          {statements.map((s, idx) => {
            const userChoice = judgments[s.id];
            const isItemCorrect = userChoice === s.correct;
            const isReasonOpen = openReasonIds[s.id] ?? !isItemCorrect;
            return (
              <fieldset
                key={s.id}
                className={`p-3.5 md:p-4 rounded-xs border border-[#c5b596] border-l-4 bg-[#fdfbf3] space-y-2.5 transition-colors ${
                  !checked
                    ? 'border-l-[#8c734b]'
                    : isItemCorrect
                      ? 'border-l-[#2a6f52]'
                      : 'border-l-[#8d2e25]'
                }`}
              >
                <legend className="sr-only">{s.text}</legend>
                <p className="font-bold text-base text-zinc-950 leading-snug">
                  <span className="text-xs font-bold bg-[#e9ddbc] text-zinc-900 px-2 py-0.5 rounded-xs mr-2">
                    句子 {idx + 1}
                  </span>
                  {s.text}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {['資料支持', '推論過度', '仍需查證'].map(label => {
                    const isSelected = userChoice === label;
                    const isRightOption = checked && s.correct === label;
                    return (
                      <button
                        type="button"
                        key={label}
                        disabled={checked}
                        aria-pressed={isSelected}
                        onClick={() => handleSelectOption(s.id, label)}
                        className={`border px-3.5 py-2 text-sm font-bold cursor-pointer transition-colors rounded-xs ${
                          checked
                            ? isRightOption
                              ? 'bg-[#edf5f0] text-[#1b4332] border-[#2a6f52] font-black'
                              : isSelected
                                ? 'bg-[#fbf2f0] text-[#8d2e25] border-[#b83728] line-through'
                                : 'bg-transparent text-zinc-400 border-[#d6cbb9]'
                            : isSelected
                              ? 'bg-yellow-300 border-black border-2 text-black shadow-[2px_2px_0_0_#000] -translate-x-0.5 -translate-y-0.5'
                              : 'bg-white hover:bg-amber-50 border-zinc-600 text-zinc-900'
                        }`}
                      >
                        {label}{isRightOption ? ' ✓' : ''}
                      </button>
                    );
                  })}

                  {checked && isItemCorrect && (
                    <button
                      type="button"
                      aria-expanded={isReasonOpen}
                      aria-controls={`reflect-reason-${s.id}`}
                      onClick={() =>
                        setOpenReasonIds(prev => ({
                          ...prev,
                          [s.id]: !(prev[s.id] ?? false),
                        }))
                      }
                      className="ml-auto px-2.5 py-1.5 text-xs font-bold text-zinc-700 hover:text-zinc-950 hover:bg-[#f4ebd0]/70 rounded-xs cursor-pointer transition-colors whitespace-nowrap"
                    >
                      {isReasonOpen ? '收合 ▴' : '查看解析 ▾'}
                    </button>
                  )}
                </div>

                {checked && isItemCorrect && isReasonOpen && (
                  <p
                    id={`reflect-reason-${s.id}`}
                    className="text-sm text-zinc-800 leading-relaxed pt-2.5 border-t border-[#e5dccb]"
                  >
                    {s.reason}
                  </p>
                )}

                {checked && !isItemCorrect && (
                  <div className="border-t border-[#e5dccb] pt-2.5">
                    <button
                      type="button"
                      aria-expanded={isReasonOpen}
                      aria-controls={`reflect-reason-${s.id}`}
                      onClick={() =>
                        setOpenReasonIds(prev => ({
                          ...prev,
                          [s.id]: !(prev[s.id] ?? true),
                        }))
                      }
                      className="w-full flex items-center justify-between gap-2 text-left text-sm cursor-pointer py-1 min-h-[36px] hover:opacity-80"
                    >
                      <span className="font-bold text-[#8d2e25]">
                        {`✕ 你的選擇：${userChoice} ｜ 正確答案：${s.correct}`}
                      </span>
                      <span className="text-xs font-bold text-zinc-600 shrink-0 whitespace-nowrap">
                        {isReasonOpen ? '收合 ▴' : '查看解析 ▾'}
                      </span>
                    </button>
                    {isReasonOpen && (
                      <p id={`reflect-reason-${s.id}`} className="text-sm text-zinc-800 leading-relaxed pt-1.5">
                        {s.reason}
                      </p>
                    )}
                  </div>
                )}
              </fieldset>
            );
          })}
        </div>

        {!checked && (
          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={statements.some(s => !judgments[s.id])}
              onClick={handleConfirmCheck}
              className={action}
            >
              選好了，看解釋
            </button>
          </div>
        )}
      </section>

      {checked && (
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          aria-live="polite"
          className="p-4 md:p-5 bg-[#fdfbf3] border-2 border-[#8c734b] rounded-xs space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-black text-lg md:text-xl font-serif text-zinc-950">
              作答結果
            </h3>
            <button
              type="button"
              onClick={() => {
                setChecked(false);
                setJudgments({});
                setOpenReasonIds({});
                onReflectionDraftChange?.({ answers: {}, checked: false });
              }}
              className="px-3.5 py-2 border border-[#8c734b] rounded-xs bg-[#f4ebd0] hover:bg-amber-100 font-bold text-sm cursor-pointer shrink-0"
            >
              重新練習這三題
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#d6cbb9] text-sm items-start">
            <div className="space-y-1">
              <div className="text-xs font-bold text-zinc-600">直覺作答</div>
              <div className="text-lg font-black text-zinc-950">
                答對 {intuitionEval.correct} / {intuitionEval.total} 題
              </div>
              <div className="text-xs text-zinc-600">
                {intuitionAnswers?.confidenceLevel === 3 ? '很有把握 ★★★' : intuitionAnswers?.confidenceLevel === 2 ? '有點把握 ★★☆' : '不太確定 ★☆☆'}
              </div>
            </div>

            <div className="space-y-1 sm:border-l sm:border-[#d6cbb9] sm:pl-4">
              <div className="text-xs font-bold text-[#2a6f52]">反思判讀</div>
              <div className="text-lg font-black text-[#1b4332]">
                答對 {count} / {statements.length} 題
              </div>
            </div>
          </div>
        </motion.section>
      )}

      <details className="bg-white p-4 border-2 border-[#c5b596] rounded">
        <summary className="font-serif font-black text-base md:text-lg cursor-pointer select-none">
          延伸閱讀：查來源四問與資料連結（展開）
        </summary>
        <div className="mt-3 pt-3 border-t border-zinc-200 space-y-4">
          <p className="text-xs text-zinc-600">這四個問題來自「來源批判」（Källkritik）：幫你檢查資料怎麼來、能回答什麼。</p>
          <div className="grid sm:grid-cols-2 gap-4">
            {tools.map(([title, prompt]) => (
              <div key={title} className="border-l-4 border-[#8d2e25] pl-3">
                <h4 className="font-bold text-sm">{title}</h4>
                <p className="text-xs md:text-sm mt-1 leading-relaxed text-zinc-700">{prompt}</p>
              </div>
            ))}
          </div>
          <p className="text-sm border-l-4 border-[#8d2e25] pl-3 font-medium">還可以想想：{topic.furtherQuestion}</p>
          <Sources researchCase={researchCase} />
        </div>
      </details>

      {checked && isAllIslandsCompleted && (
        <div className="bg-[#f4ebd0] border-2 border-[#8c734b] rounded p-4 md:p-5 space-y-3">
          <div className="border-b border-[#c5b596] pb-2">
            <h4 className="font-serif font-black text-lg text-zinc-950">
              全部 13 座島嶼皆已完成：三條可以帶走的判讀方法
            </h4>
          </div>
          <ol className="space-y-2.5 text-sm text-zinc-800 list-decimal list-inside leading-relaxed">
            <li>
              <strong>先查分母：</strong>看到件數或人數時，先看各組的母體人數是否相同，換算成每十萬人或占母體比例後再比較。
            </li>
            <li>
              <strong>把同一事件的報導合併：</strong>多篇新聞可能都在追蹤同一樁事件，先區分報導篇數與實際發生的事件數。
            </li>
            <li>
              <strong>分清楚資料支持和仍需查證：</strong>統計資料能說明特定範圍內的整體變化與分布，但單一個案的原因或資料未涵蓋的部分仍需另外查證。
            </li>
          </ol>
        </div>
      )}

      <div className="pt-4 border-t-2 border-[#8c734b] flex flex-col sm:flex-row items-center justify-between gap-3">
        <button
          type="button"
          onClick={reset}
          className="w-full sm:w-auto px-5 py-3 bg-black hover:bg-zinc-800 text-white font-bold text-sm md:text-base rounded border-2 border-black shadow-[4px_4px_0_0_#444] cursor-pointer flex items-center justify-center gap-2 transition-all min-h-[48px]"
        >
          <ArrowLeft size={18} />
          <span>{checked ? '返回 3D 地圖' : '暫時返回地圖（保留進度）'}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
          {checked && nextIsland && onGoNextIsland && (
            <button
              type="button"
              onClick={onGoNextIsland}
              className="w-full sm:w-auto px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-sm md:text-base rounded border-2 border-black shadow-[4px_4px_0_0_#000] cursor-pointer flex items-center justify-center gap-1.5 transition-all min-h-[48px]"
            >
              <span>下一座島：{nextIsland.title}</span>
              <ArrowRight size={18} />
            </button>
          )}
          <button
            type="button"
            onClick={restart}
            className="w-full sm:w-auto px-5 py-3 bg-yellow-300 hover:bg-yellow-400 text-black font-black text-sm md:text-base rounded border-2 border-black shadow-[4px_4px_0_0_#000] cursor-pointer flex items-center justify-center gap-1.5 transition-all min-h-[48px]"
          >
            <RefreshCw size={16} />
            <span>再次挑戰本島</span>
          </button>
        </div>
      </div>
    </Sheet>
  );
}
