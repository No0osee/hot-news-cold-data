import { useState, useRef } from 'react';
import { motion } from 'motion/react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowLeft, ArrowRight, RefreshCw, Compass, HelpCircle } from 'lucide-react';
import type { ResearchCase, IntuitionAnswerRecord } from '../types/game';
import { evaluateIntuitionRecord } from '../utils/scoring';

gsap.registerPlugin(useGSAP);

interface Props {
  researchCase: ResearchCase;
  intuitionAnswers: IntuitionAnswerRecord | null;
  initialReflectionDraft?: { answers?: Record<string, string>; checked?: boolean } | null;
  onReflectionDraftChange?: (draft: { answers: Record<string, string>; checked: boolean }) => void;
  onCompleteReflection?: (score: { correct: number; total: number; answers: Record<string, string> }) => void;
  isAllIslandsCompleted?: boolean;
  nextIsland?: { id: string; title: string } | null;
  onGoNextIsland?: () => void;
  reset: () => void;
  restart: () => void;
}

const CASE1_QUESTIONS = [
  {
    id: 's1',
    stage: '第 1 題 ｜ 事故件數',
    claim: '剛才的六篇新聞中，有四篇與高齡駕駛有關。這四篇報導實際涉及幾起事故？',
    claimContext: '報導篇數與事故件數',
    correctType: 'b',
    options: [
      { type: 'a', label: '四起，每篇報導各涉及一起事故' },
      { type: 'b', label: '兩起，其中三篇都在追蹤三峽事故' },
      { type: 'c', label: '三起，其中兩篇報導的是同一場事故' }
    ],
    explanation: '三峽事故有三篇報導，分別談事發經過、換照紀錄及政策回應。另一起發生在臺中。'
  },
  {
    id: 's2',
    stage: '第 2 題 ｜ 換照制度',
    claim: '「把換照年齡降到 70 歲、加強體檢，就能大幅減少車禍。」',
    claimContext: '如何評估換照政策',
    correctType: 'a',
    options: [
      { type: 'a', label: '還要比較制度實施前後的事故情況' },
      { type: 'b', label: '從高齡組的事故占比就能算出可減少的件數' },
      { type: 'c', label: '高齡組每十萬人的筆數較低，改制的效果應該有限' }
    ],
    explanation: '65 歲以上占三組紀錄的 16.2%。要評估換照制度的成效，還要比較實施前後的事故件數、傷亡程度與行駛里程。'
  },
  {
    id: 's3',
    stage: '第 3 題 ｜ 駕駛行為',
    claim: '「新聞多次報導高齡駕駛失控衝撞，這種情況在高齡駕駛中應該很常見。」',
    claimContext: '個案與整體的差別',
    correctType: 'a',
    options: [
      { type: 'a', label: '還得查高齡駕駛失控衝撞的件數和駕駛人數' },
      { type: 'b', label: '可以用這類報導占車禍新聞的比例來估計' },
      { type: 'c', label: '可以用高齡組占三組事故紀錄的比例來估計' }
    ],
    explanation: '新聞可能反覆追蹤同一場事故，圖表也沒有單獨列出失控衝撞。要知道這類事故多常發生，得查同一期間的事故紀錄和駕駛人數。'
  }
];

export function SceneReflection({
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
}: Props) {
  const judgmentItems = CASE1_QUESTIONS;
  const boardRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!boardRef.current) return;
      gsap.fromTo(
        boardRef.current.querySelectorAll('.gsap-reflect-item'),
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.44, stagger: 0.065, ease: 'power3.out', clearProps: 'transform,opacity' }
      );
    },
    { scope: boardRef, dependencies: [researchCase.id] }
  );

  const [userJudgments, setUserJudgments] = useState<Record<string, string>>(
    () => initialReflectionDraft?.answers ?? {}
  );
  const [openExplanationIds, setOpenExplanationIds] = useState<Record<string, boolean>>({});

  const answeredCount = judgmentItems.filter(item => Boolean(userJudgments[item.id])).length;
  const isReflectionCompleted = answeredCount >= judgmentItems.length;
  const correctCount = judgmentItems.filter(item => userJudgments[item.id] === item.correctType).length;

  const intuitionEval = evaluateIntuitionRecord(researchCase, intuitionAnswers);

  const handleSelectJudgment = (questionId: string, optionType: string) => {
    const next = { ...userJudgments, [questionId]: optionType };
    setUserJudgments(next);
    setOpenExplanationIds(prev => {
      const updated = { ...prev };
      delete updated[questionId];
      return updated;
    });
    const nextAnsweredCount = judgmentItems.filter(item => Boolean(next[item.id])).length;
    const nowComplete = nextAnsweredCount >= judgmentItems.length;
    onReflectionDraftChange?.({ answers: next, checked: nowComplete });

    if (nowComplete) {
      const nextCorrect = judgmentItems.filter(item => next[item.id] === item.correctType).length;
      onCompleteReflection?.({
        correct: nextCorrect,
        total: judgmentItems.length,
        answers: next,
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen flex flex-col items-center p-4 md:p-8 pb-24"
    >
      <div ref={boardRef} className="relative z-10 w-full max-w-4xl mt-20 sm:mt-16 mb-6">
        <div className="bg-[#fcf8e3] border-4 border-[#8c734b] p-5 md:p-8 shadow-[8px_8px_0_0_rgba(0,0,0,0.85)] rounded-sm text-zinc-900 space-y-5">

          <div className="border-b-2 border-[#8c734b] pb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-2xl md:text-3xl font-black font-serif text-zinc-950 flex items-center gap-2.5">
              <Compass className="text-[#8d2e25] shrink-0" size={28} />
              <span>看完之後，哪些說法有根據？</span>
            </h2>

            <span className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded-xs border ${
              isReflectionCompleted
                ? 'bg-[#edf5f0] text-[#1b4332] border-[#2a6f52]/50'
                : 'bg-amber-100/80 text-zinc-800 border-[#c5b596]'
            }`}>
              {isReflectionCompleted ? '已完成本島挑戰' : `判讀進度：${answeredCount} / ${judgmentItems.length} 題`}
            </span>
          </div>

          <p className="text-sm text-zinc-700 leading-relaxed">
            根據剛才的新聞和資料，選出最合理的回答。每題作答後可查看解析，完成 {judgmentItems.length} 題就能插旗。
          </p>

          <div className="space-y-3">
            {judgmentItems.map((s) => {
              const selected = userJudgments[s.id];
              const isCorrect = selected === s.correctType;
              const isExpOpen = openExplanationIds[s.id] ?? !isCorrect;
              const selectedOpt = s.options.find(o => o.type === selected);
              const correctOpt = s.options.find(o => o.type === s.correctType);

              return (
                <div
                  key={s.id}
                  className={`gsap-reflect-item bg-[#fdfbf3] p-4 border border-[#c5b596] border-l-4 rounded-xs space-y-2.5 ${
                    !selected
                      ? 'border-l-[#8c734b]'
                      : isCorrect
                        ? 'border-l-[#2a6f52]'
                        : 'border-l-[#8d2e25]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-zinc-700">
                      {s.stage}
                    </span>
                    <span className="text-zinc-500">
                      {selected && s.claimContext}
                    </span>
                  </div>

                  <div className="text-base md:text-lg font-bold text-zinc-950 font-serif leading-relaxed">
                    {s.claim}
                  </div>

                  <div className="flex flex-col md:flex-row md:items-center gap-2 pt-0.5">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 flex-1">
                      {s.options.map(opt => {
                        const isThisSelected = selected === opt.type;
                        let btnStyle = 'bg-white hover:bg-amber-50/70 border-[#c5b596] text-zinc-900';

                        if (selected) {
                          if (opt.type === s.correctType) {
                            btnStyle = 'bg-[#edf5f0] border-[#2a6f52] text-[#1b4332] font-bold';
                          } else if (isThisSelected) {
                            btnStyle = 'bg-[#fbf2f0] border-[#b83728] text-[#8d2e25]';
                          } else {
                            btnStyle = 'bg-transparent border-[#d6cbb9] text-zinc-400';
                          }
                        }

                        return (
                          <button
                            key={opt.type}
                            type="button"
                            onClick={() => handleSelectJudgment(s.id, opt.type)}
                            className={`p-3 text-xs md:text-sm rounded-xs border transition-colors cursor-pointer text-left flex items-start gap-1.5 ${btnStyle}`}
                          >
                            {selected && opt.type === s.correctType && (
                              <span className="shrink-0 font-bold" aria-hidden="true">✓</span>
                            )}
                            {selected && isThisSelected && opt.type !== s.correctType && (
                              <span className="shrink-0 font-bold" aria-hidden="true">✕</span>
                            )}
                            <span>{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {selected && isCorrect && (
                      <button
                        type="button"
                        aria-expanded={isExpOpen}
                        aria-controls={`reflect-exp-${s.id}`}
                        onClick={() =>
                          setOpenExplanationIds(prev => ({
                            ...prev,
                            [s.id]: !(prev[s.id] ?? false),
                          }))
                        }
                        className="self-end md:self-center shrink-0 px-2.5 py-1.5 text-xs font-bold text-zinc-700 hover:text-zinc-950 hover:bg-[#f4ebd0]/70 rounded-xs cursor-pointer transition-colors whitespace-nowrap"
                      >
                        {isExpOpen ? '收合 ▴' : '查看解析 ▾'}
                      </button>
                    )}
                  </div>

                  {selected && isCorrect && isExpOpen && (
                    <p
                      id={`reflect-exp-${s.id}`}
                      className="font-sans pt-2.5 border-t border-[#e5dccb] text-xs md:text-sm text-zinc-800 leading-relaxed"
                    >
                      {s.explanation}
                    </p>
                  )}

                  {selected && !isCorrect && (
                    <div className="border-t border-[#e5dccb] pt-2.5">
                      <button
                        type="button"
                        aria-expanded={isExpOpen}
                        aria-controls={`reflect-exp-${s.id}`}
                        onClick={() =>
                          setOpenExplanationIds(prev => ({
                            ...prev,
                            [s.id]: !(prev[s.id] ?? true),
                          }))
                        }
                        className="w-full flex items-start justify-between gap-2 text-left text-xs md:text-sm cursor-pointer py-1 min-h-[36px] hover:opacity-80"
                      >
                        <span className="font-bold text-[#8d2e25]">
                          {`✕ 你的選擇：${selectedOpt?.label ?? ''} ｜ 正確答案：${correctOpt?.label ?? ''}`}
                        </span>
                        <span className="text-xs font-bold text-zinc-600 shrink-0 whitespace-nowrap">
                          {isExpOpen ? '收合 ▴' : '查看解析 ▾'}
                        </span>
                      </button>
                      {isExpOpen && (
                        <p
                          id={`reflect-exp-${s.id}`}
                          className="font-sans pt-1.5 text-xs md:text-sm text-zinc-800 leading-relaxed"
                        >
                          {s.explanation}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {isReflectionCompleted ? (
            <motion.section
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              aria-live="polite"
              className="p-4 md:p-5 bg-[#fdfbf3] border-2 border-[#8c734b] rounded-xs space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-black text-lg md:text-xl font-serif text-zinc-950">
                  作答結果
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setUserJudgments({});
                    setOpenExplanationIds({});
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
                    答對 {correctCount} / {judgmentItems.length} 題
                  </div>
                </div>
              </div>
            </motion.section>
          ) : null}

          <details className="bg-white p-4 md:p-5 border-2 border-[#c5b596] rounded">
            <summary className="font-black text-base md:text-lg font-serif text-zinc-950 cursor-pointer select-none flex items-center gap-2">
              <HelpCircle className="text-[#8d2e25] shrink-0" size={20} />
              <span>延伸閱讀｜從報導追到事故紀錄</span>
            </summary>
            <div className="space-y-3 mt-4 pt-3 border-t border-zinc-200">
              {researchCase.reflectionPrompts.map((prompt, idx) => (
                <div key={prompt.id} className="bg-[#fcf8e3] p-3.5 border-l-4 border-[#8d2e25] rounded-r space-y-1.5">
                  <h4 className="font-black text-sm md:text-base text-zinc-950">
                    Q{idx + 1}. {prompt.question}
                  </h4>
                  <p className="text-xs md:text-sm text-zinc-700 leading-relaxed font-serif">
                    <strong>可以這樣想：</strong>{prompt.explanation}
                  </p>
                </div>
              ))}
            </div>
          </details>

          {isReflectionCompleted && isAllIslandsCompleted && (
            <div className="bg-[#f4ebd0] border-2 border-[#8c734b] rounded p-4 md:p-5 space-y-3">
              <div className="border-b border-[#c5b596] pb-2">
                <h4 className="font-serif font-black text-lg text-zinc-950">
                  13 座島嶼已完成｜讀新聞的三個方法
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
              <span>{isReflectionCompleted ? '返回地圖' : '暫時返回地圖（保留進度）'}</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
              {isReflectionCompleted && nextIsland && onGoNextIsland && (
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

        </div>
      </div>
    </motion.div>
  );
}
