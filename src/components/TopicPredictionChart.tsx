import { useState, useRef, useEffect } from 'react';
import type { PointerEvent } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type { TopicSeries } from '../types/game';

gsap.registerPlugin(useGSAP);

const format = (n: number) => n.toLocaleString('zh-TW', { maximumFractionDigits: 2 });
const niceCeil = (n: number) => {
  if (!Number.isFinite(n) || n <= 0) return 1;
  if (n <= 4) return Math.ceil(n);
  const pow = 10 ** Math.floor(Math.log10(n));
  const norm10 = (n / pow) * 10;
  const factor10 = [10, 12, 16, 20, 25, 32, 40, 50, 60, 80, 100].find(f => norm10 <= f) ?? 100;
  return Math.round((factor10 * pow) / 10);
};
const getYAxisTicks = (max: number) => {
  const isFiveStep = max % 5 === 0 && (max % 4 !== 0 || String(max).startsWith('5') || String(max).startsWith('25'));
  const steps = isFiveStep ? 5 : max % 4 === 0 ? 4 : max % 3 === 0 ? 3 : 2;
  return Array.from({ length: steps + 1 }, (_, k) => (max * k) / steps);
};
const truncate = (text: string, maxChars: number) => text.length > maxChars ? `${text.slice(0, Math.max(1, maxChars - 1))}…` : text;

export function TopicPredictionChart({
  series,
  initialRevealed = false,
  initialGuessesData,
  onDraftChange,
  onReveal,
}: {
  series: TopicSeries;
  initialRevealed?: boolean;
  initialGuessesData?: (number | null)[];
  onDraftChange?: (draft: { guesses: (number | null)[]; revealed: boolean }) => void;
  onReveal: () => void;
}) {
  const slider = series.predictionControl === 'slider';
  const defaultGuesses = () => series.points.map((p, i) => i === 0 && (series.kind === 'line' || series.knownFirst) ? p.value : null);
  const [guesses, setGuesses] = useState<(number | null)[]>(() =>
    initialGuessesData && initialGuessesData.length === series.points.length
      ? initialGuessesData
      : defaultGuesses()
  );
  const [revealed, setRevealed] = useState(initialRevealed);
  const [tableOpen, setTableOpen] = useState(false);
  const rootWrapRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(760);

  useGSAP(
    () => {
      if (!revealed) return;
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      if (series.kind === 'bar') {
        tl.fromTo(
          '.gsap-official-bar',
          { scaleY: 0, transformOrigin: '50% 100%' },
          { scaleY: 1, duration: 0.55, stagger: 0.055, ease: 'back.out(1.5)' },
          0
        )
          .fromTo(
            '.gsap-official-label',
            { y: 8, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.35, stagger: 0.055 },
            0.18
          );
        return;
      }
      tl.fromTo(
        '.gsap-official-line',
        { opacity: 0 },
        { opacity: 1, duration: 0.5 },
        0
      )
        .fromTo(
          '.gsap-official-dot',
          { scale: 0, transformOrigin: '50% 50%' },
          { scale: 1, duration: 0.4, stagger: 0.045, ease: 'back.out(2.2)' },
          0.08
        )
        .fromTo(
          '.gsap-gap-area',
          { opacity: 0 },
          { opacity: 1, duration: 0.6 },
          0.15
        );
    },
    { scope: rootWrapRef, dependencies: [revealed, series.kind] }
  );
  useEffect(() => {
    const node = chartRef.current;
    if (!node) return;
    const observer = new ResizeObserver(entries => setChartWidth(Math.max(240, entries[0].contentRect.width)));
    observer.observe(node);
    return () => observer.disconnect();
  }, [revealed]);
  const maximum = series.predictionMaximum ?? (series.unit === '%' ? 100 : Math.ceil(Math.max(...series.points.map(p => p.value)) * 1.3 / 10) * 10);
  const interpolatedGuesses = (() => {
    if (series.kind !== 'line') return guesses;
    const result = [...guesses];
    let lastKnownIdx = 0;
    for (let i = 1; i < result.length; i++) {
      if (result[i] !== null) {
        const startVal = result[lastKnownIdx]!;
        const endVal = result[i]!;
        const span = i - lastKnownIdx;
        for (let k = lastKnownIdx + 1; k < i; k++) {
          result[k] = Math.round((startVal + ((endVal - startVal) * (k - lastKnownIdx)) / span) * 100) / 100;
        }
        lastKnownIdx = i;
      }
    }
    return result;
  })();

  const effectiveGuesses = series.kind === 'line' ? interpolatedGuesses : guesses;
  const axis = revealed && series.kind === 'line' ? series.trendAxis : undefined;
  const values = [...series.points.map(p => p.value), ...effectiveGuesses.filter(n => n !== null)];
  const low = axis ? Math.min(axis.min, ...values) : 0;
  const high = axis ? Math.max(axis.max, ...values) : Math.max(...values);
  // Keep the focused scale when possible, expanding it to include the player's line.
  const step = axis && (low < axis.min || high > axis.max)
    ? axis.step * niceCeil((high - low) / (6 * axis.step))
    : axis?.step;
  const displayMinimum = step ? Math.floor(low / step) * step : 0;
  const displayMaximum = step ? Math.ceil(high / step) * step : revealed && series.unit !== '%'
    ? Math.min(maximum, niceCeil(high * 1.15))
    : maximum;
  const unitLabel = series.unit === '對' ? '對（離婚對數）' : series.unit;
  const yTicks = step
    ? Array.from({ length: (displayMaximum - displayMinimum) / step + 1 }, (_, i) => displayMinimum + i * step)
    : getYAxisTicks(displayMaximum);
  const left = Math.max(38, format(displayMaximum).length * 7 + 14), right = chartWidth - 20, top = 35, bottom = 275;
  const slotWidth = (right - left) / series.points.length;
  const maxBarLabelChars = Math.max(2, Math.floor(slotWidth / 13) - 2);
  const hasTruncatedBarLabel = series.kind === 'bar' && !slider && series.points.some(p => p.label.length > maxBarLabelChars);
  const x = (i: number) => left + (right - left) * (i + 0.5) / series.points.length;
  const y = (n: number) => bottom - (bottom - top) * (Math.max(displayMinimum, Math.min(displayMaximum, n)) - displayMinimum) / (displayMaximum - displayMinimum);
  const distribution = series.unit === '%' && series.kind === 'bar';
  const binary = distribution && series.points.length === 2;
  const autoRemainder = distribution && series.points.length >= 3;
  const remainderIndex = series.points.length - 1;
  const total = guesses.reduce<number>((sum, n) => sum + (n ?? 0), 0);
  const inRange = guesses.every(n => n === null || (Number.isFinite(n) && n >= 0 && n <= maximum));
  const complete = (series.kind === 'line' ? guesses.at(-1) !== null : guesses.every(n => n !== null)) && inRange && (!distribution || Math.abs(total - 100) <= 0.1);
  const pending = series.points.filter((_, i) => guesses[i] === null && (series.kind !== 'line' || i === series.points.length - 1) && (!autoRemainder || i !== remainderIndex));
  const setGuess = (i: number, value: number | null) => {
    if (i === 0 && (series.kind === 'line' || series.knownFirst)) return;
    if (autoRemainder) {
      if (i === remainderIndex) return;
      const next = [...guesses];
      const otherTotal = guesses.slice(0, remainderIndex).reduce<number>((sum, n, index) => sum + (index === i ? 0 : n ?? 0), 0);
      next[i] = value === null || !Number.isFinite(value) ? null : Math.round(Math.max(0, Math.min(100 - otherTotal, value)) * 100) / 100;
      const selected = next.slice(0, remainderIndex);
      next[remainderIndex] = selected.every(n => n !== null)
        ? Math.round((100 - selected.reduce<number>((sum, n) => sum + (n ?? 0), 0)) * 100) / 100
        : null;
      setGuesses(next);
      onDraftChange?.({ guesses: next, revealed });
      return;
    }
    const next = guesses.map((n, index) => index === i ? value : binary ? value === null ? null : 100 - value : n);
    setGuesses(next);
    onDraftChange?.({ guesses: next, revealed });
  };
  const draw = (event: PointerEvent<SVGSVGElement>) => {
    if (revealed) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) * chartWidth / rect.width;
    const py = (event.clientY - rect.top) * 325 / rect.height;
    const i = Math.max(0, Math.min(series.points.length - 1, Math.floor((px - left) / (right - left) * series.points.length)));
    setGuess(i, Math.round(Math.max(0, Math.min(maximum, (bottom - py) / (bottom - top) * maximum)) * 100) / 100);
  };
  const sliderPresets = [500, 1500, 5000, 15000, 30000].filter(v => v <= maximum);

  const buildLineGapPath = () => {
    if (series.kind !== 'line' || !revealed) return '';
    const segments: string[] = [];
    for (let i = 0; i < series.points.length - 1; i++) {
      const g0 = effectiveGuesses[i];
      const g1 = effectiveGuesses[i + 1];
      if (g0 === null || g0 === undefined || g1 === null || g1 === undefined) continue;
      const x0 = x(i);
      const x1 = x(i + 1);
      const u0 = y(g0);
      const u1 = y(g1);
      const r0 = y(series.points[i].value);
      const r1 = y(series.points[i + 1].value);

      const d0 = u0 - r0;
      const d1 = u1 - r1;
      if (d0 * d1 < 0) {
        const t = d0 / (d0 - d1);
        const xc = x0 + t * (x1 - x0);
        const yc = u0 + t * (u1 - u0);
        segments.push(`M ${x0},${u0} L ${xc},${yc} L ${x0},${r0} Z`);
        segments.push(`M ${xc},${yc} L ${x1},${u1} L ${x1},${r1} Z`);
      } else {
        segments.push(`M ${x0},${u0} L ${x1},${u1} L ${x1},${r1} L ${x0},${r0} Z`);
      }
    }
    return segments.join(' ');
  };

  return <div ref={rootWrapRef} className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-xl font-serif font-black">{series.title}</h3>
      {revealed && (
        <button
          type="button"
          onClick={() => {
            const reset = defaultGuesses();
            setRevealed(false);
            setTableOpen(false);
            setGuesses(reset);
            onDraftChange?.({ guesses: reset, revealed: false });
          }}
          className="px-3 py-1 bg-white hover:bg-amber-50 border border-[#8c734b] rounded text-xs font-bold text-zinc-800 cursor-pointer transition-colors"
        >
          重新預測 ↺
        </button>
      )}
    </div>
    {!axis && <>
    <p className="text-sm text-zinc-700">{revealed ? (series.kind === 'line' ? '橘虛線：你的預測 ｜ 藍實線：官方資料 ｜ 著色區：差距' : '橘色：你的預測 ｜ 藍色：官方資料') : slider ? '拖動拉桿、點選刻度或輸入全年件數，再揭曉資料（不計分）。' : series.kind === 'line' ? `起點已提供，請在 ${series.points.at(-1)!.label} 點擊或拖動預測終點（不計分）。` : series.knownFirst ? '平均數已提供，請預測中位數（不計分）。' : binary ? '預測其中一類占比，另一類自動補足 100%（不計分）。' : '點擊圖表或直接輸入預測值，再揭曉資料（不計分）。'}</p>
    <p className="text-xs text-zinc-600">預測範圍：0–{format(maximum)} {series.unit}{autoRemainder ? `（前 ${remainderIndex} 項合計 ≤ 100%，末項自動補足）` : distribution ? '（合計須為 100%）' : ''}</p>
    </>}
    {slider && <div className="bg-[#f4ebd0] border-2 border-[#c5b596] p-5 md:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label htmlFor="total-prediction-slider" className="block text-sm font-bold">你的預測：全年合計</label>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-zinc-700">直接輸入：</span>
          <input
            type="number"
            aria-label="全年合計的數字輸入"
            min="0"
            max={maximum}
            step="1"
            value={guesses[0] ?? ''}
            disabled={revealed}
            placeholder="輸入件數"
            onChange={e => setGuess(0, e.target.value === '' ? null : Math.max(0, Math.min(maximum, Number(e.target.value))))}
            className="w-28 bg-white border-2 border-zinc-700 px-2.5 py-1 text-base font-mono font-bold text-zinc-950 rounded disabled:bg-zinc-100"
          />
          <span className="text-sm font-bold">{series.unit}</span>
        </div>
      </div>
      <output htmlFor="total-prediction-slider" aria-live="polite" className="block text-center text-3xl md:text-4xl font-mono font-black text-amber-800">
        {guesses[0] === null ? '尚未選擇' : `${format(guesses[0])} ${series.unit}`}
      </output>
      <input id="total-prediction-slider" type="range" aria-label="全年合計的預測拉桿" min="0" max={maximum} step="1" value={guesses[0] ?? 0} disabled={revealed}
        aria-valuetext={guesses[0] === null ? '尚未選擇預測件數' : `${format(guesses[0])} ${series.unit}`}
        onPointerDown={e => { if (!revealed) setGuess(0, Number(e.currentTarget.value)); }}
        onKeyDown={e => { if (!revealed && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) setGuess(0, Number(e.currentTarget.value)); }}
        onChange={e => setGuess(0, Number(e.target.value))}
        className="block w-full h-10 accent-amber-700 cursor-pointer disabled:cursor-default" />
      <div className="flex justify-between text-xs font-mono text-zinc-600"><span>0 {series.unit}</span><span>{format(maximum)} {series.unit}</span></div>
      {!revealed && sliderPresets.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-zinc-600 font-bold">快速選擇刻度：</span>
          {sliderPresets.map(preset => (
            <button
              key={preset}
              type="button"
              onClick={() => setGuess(0, preset)}
              className={`px-2.5 py-1 text-xs font-mono font-bold border rounded cursor-pointer transition-colors ${
                guesses[0] === preset
                  ? 'bg-zinc-900 text-yellow-300 border-zinc-900'
                  : 'bg-white text-zinc-800 border-[#8c734b] hover:bg-amber-100'
              }`}
            >
              {format(preset)} {series.unit}
            </button>
          ))}
        </div>
      )}
    </div>}
    {(!slider || revealed) && <div className="bg-white border-2 border-[#c5b596] rounded p-2">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1.5 pt-1 pb-2 mb-1 border-b border-zinc-200 text-xs">
        <span className="text-zinc-600 font-medium">
          單位：{unitLabel}{step ? ` ｜ 縱軸 ${format(displayMinimum)}–${format(displayMaximum)}，每格 ${format(step)}${series.unit === '%' ? ' 個百分點' : ' ' + series.unit}` : revealed && displayMaximum !== maximum ? '（縱軸已調整）' : ''}
        </span>
        <span className="flex flex-wrap items-center gap-3 font-bold">
          <span className="inline-flex items-center gap-1.5 text-amber-800">
            <span className="w-3 h-3 rounded-xs bg-amber-600 inline-block shrink-0" />
            <span>你的預測</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-sky-800">
            <span className="w-3 h-3 rounded-xs bg-sky-700 inline-block shrink-0" />
            <span>官方資料</span>
          </span>
          {series.kind === 'line' && revealed && (
            <span className="inline-flex items-center gap-1.5 text-amber-800">
              <span className="w-3 h-3 rounded-xs bg-amber-400/35 border border-amber-600 inline-block shrink-0" />
              <span>預測差距</span>
            </span>
          )}
        </span>
      </div>
      <div ref={chartRef}>
      <svg viewBox={`0 0 ${chartWidth} 325`} className="w-full touch-none" role="img" aria-label={`${series.title}，縱軸 ${displayMinimum} 到 ${displayMaximum}，單位 ${series.unit}`}
        onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); draw(e); }}
        onPointerMove={e => { if (e.buttons === 1 || e.currentTarget.hasPointerCapture(e.pointerId)) draw(e); }}
        onPointerUp={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId); }}>
        {yTicks.map(tick => <g key={tick}>
          <line x1={left} x2={right} y1={y(tick)} y2={y(tick)} stroke="#e4e4e7" />
          <text x={left - 8} y={y(tick) + 4} textAnchor="end" fontSize="12" fill="#52525b">{format(tick)}</text>
        </g>)}
        <line x1={left} x2={right} y1={bottom} y2={bottom} stroke="#71717a" />
        {revealed && series.kind === 'line' && (
          <path
            className="gsap-gap-area"
            d={buildLineGapPath()}
            fill="rgba(245, 158, 11, 0.25)"
            stroke="none"
          />
        )}
        {series.kind === 'line' && <polyline points={effectiveGuesses.map((n, i) => n === null ? null : `${x(i)},${y(n)}`).filter(Boolean).join(' ')} fill="none" stroke="#b45309" strokeWidth="3" strokeDasharray="5 4" />}
        {revealed && series.kind === 'line' && <polyline className="gsap-official-line" points={series.points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')} fill="none" stroke="#0369a1" strokeWidth="3" />}
        {series.points.map((p, i) => {
          const cx = x(i);
          const guessVal = effectiveGuesses[i];
          const isKnownFirstBar = series.kind === 'bar' && i === 0 && Boolean(series.knownFirst);

          if (series.kind === 'bar') {
            const singleBarW = Math.min(34, Math.max(14, slotWidth * 0.42));
            const pairBarW = Math.min(26, Math.max(10, slotWidth * 0.28));
            const barGap = 4;
            const userBarX = revealed ? cx - pairBarW - barGap / 2 : cx - singleBarW / 2;
            const officialWidth = isKnownFirstBar ? singleBarW : pairBarW;
            const realBarX = isKnownFirstBar ? cx - officialWidth / 2 : cx + barGap / 2;
            const curBarW = revealed ? pairBarW : singleBarW;

            const guessY = guessVal !== null ? y(guessVal) : bottom;
            const guessH = guessVal !== null ? Math.max(3, bottom - guessY) : 0;
            const realY = y(p.value);
            const realH = Math.max(3, bottom - realY);
            const smallCount = series.unit === '件' && realH < 18;
            const labelLift = smallCount ? 30 : 7;
            const officialBaseline = bottom - realH - labelLift;
            const guessBaseline = bottom - guessH - 7;
            const labelsClose = revealed && !isKnownFirstBar &&
              Math.abs(guessBaseline - officialBaseline) < 16 &&
              (series.knownFirst || series.unit === '件' || pairBarW < 24);
            const userTextY = labelsClose && guessBaseline <= officialBaseline
              ? officialBaseline - 16 : guessBaseline;
            const realTextY = labelsClose && guessBaseline > officialBaseline
              ? guessBaseline - 16 : officialBaseline;

            return (
              <g key={p.label}>
                {!revealed && !isKnownFirstBar && (
                  <rect
                    x={cx - singleBarW * 0.65}
                    y={top}
                    width={singleBarW * 1.3}
                    height={bottom - top}
                    rx={3}
                    fill="#f4ebd0"
                    opacity={0.32}
                  />
                )}
                {guessVal !== null && !(revealed && isKnownFirstBar) && (
                  <g>
                    <rect
                      x={userBarX}
                      y={bottom - guessH}
                      width={curBarW}
                      height={guessH}
                      rx={2.5}
                      fill={isKnownFirstBar && !revealed ? '#64748b' : '#d97706'}
                      opacity={0.9}
                    />
                    {!revealed && !isKnownFirstBar && (
                      <circle
                        cx={userBarX + curBarW / 2}
                        cy={bottom - guessH}
                        r={5}
                        fill="#b45309"
                        stroke="#ffffff"
                        strokeWidth={1.5}
                      />
                    )}
                    <text
                      x={userBarX + curBarW / 2}
                      y={userTextY}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill={isKnownFirstBar && !revealed ? '#334155' : '#92400e'}
                    >
                      {format(guessVal)}
                    </text>
                  </g>
                )}
                {revealed && (
                  <g>
                    <rect
                      className="gsap-official-bar"
                      x={realBarX}
                      y={bottom - realH}
                      width={officialWidth}
                      height={realH}
                      rx={2.5}
                      fill={isKnownFirstBar ? '#64748b' : '#0369a1'}
                      opacity={0.9}
                    />
                    {smallCount && (
                      <line x1={realBarX + officialWidth / 2} x2={realBarX + officialWidth / 2}
                        y1={realTextY + 5} y2={bottom - realH - 2} stroke="#0369a1" />
                    )}
                    <text
                      className="gsap-official-label"
                      x={realBarX + officialWidth / 2}
                      y={realTextY}
                      textAnchor="middle"
                      fontSize={smallCount ? 14 : 10}
                      fontWeight="700"
                      fill={isKnownFirstBar ? '#334155' : '#075985'}
                    >
                      {format(p.value)}
                    </text>
                  </g>
                )}
                <text
                  x={cx}
                  y={bottom + 20}
                  textAnchor="middle"
                  fontSize="12"
                  fill="#52525b"
                >
                  <title>{p.label}</title>
                  {isKnownFirstBar ? '1. 平均數（已知）' : `${i + 1}. ${truncate(p.label, maxBarLabelChars)}`}
                </text>
              </g>
            );
          }

          const isFirstLinePt = i === 0;
          const isLastLinePt = i === series.points.length - 1;
          const realValY = y(p.value);
          const guessValY = guessVal !== null ? y(guessVal) : realValY;
          const lineLabelsClose = revealed && isLastLinePt && guessVal !== null && Math.abs(realValY - guessValY) < 18;
          const clampLineTextY = (rawY: number) => Math.max(14, Math.min(bottom - 6, rawY));
          const realLineTextY = clampLineTextY(
            lineLabelsClose
              ? p.value >= (guessVal ?? 0) ? realValY - 10 : realValY + 16
              : realValY - 10
          );
          const guessLineTextY = clampLineTextY(
            lineLabelsClose
              ? (guessVal ?? 0) > p.value ? guessValY - 10 : guessValY + 16
              : guessValY - 10
          );

          return (
            <g key={p.label}>
              {revealed && <circle className="gsap-official-dot" cx={cx} cy={realValY} r="4" fill="#0369a1" />}
              {guessVal !== null && (
                <circle
                  cx={cx}
                  cy={guessValY}
                  r={guesses[i] !== null ? 5 : 3.5}
                  fill={guesses[i] !== null ? '#b45309' : '#ffffff'}
                  stroke={guesses[i] !== null ? '#ffffff' : '#b45309'}
                  strokeWidth={1.5}
                />
              )}
              {revealed && (isFirstLinePt || isLastLinePt) && (
                <text
                  x={isLastLinePt ? Math.min(cx, right - 6) : Math.max(cx, left + 6)}
                  y={realLineTextY}
                  textAnchor={isLastLinePt ? 'end' : isFirstLinePt ? 'start' : 'middle'}
                  fontSize="11"
                  fontWeight="700"
                  fill="#075985"
                >
                  {format(p.value)}
                </text>
              )}
              {revealed && isLastLinePt && guessVal !== null && (
                <text
                  x={Math.min(cx, right - 6)}
                  y={guessLineTextY}
                  textAnchor="end"
                  fontSize="11"
                  fontWeight="700"
                  fill="#92400e"
                >
                  {format(guessVal)}
                </text>
              )}
              <text
                x={cx}
                y={bottom + 20 + (chartWidth < 420 && i % 2 ? 16 : 0)}
                textAnchor="middle"
                fontSize="12"
                fill="#52525b"
              >
                <title>{p.label}</title>
                {p.label}
              </text>
            </g>
          );
        })}
      </svg>
      </div>
    </div>}
    {revealed && series.kind === 'line' && (
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-zinc-800 px-1">
        <span>{series.points[0].label}：{format(series.points[0].value)} {series.unit}（已知）</span>
        <span>
          {series.points.at(-1)!.label}：你的預測 {effectiveGuesses.at(-1) !== null ? format(effectiveGuesses.at(-1)!) : '未預測'} {series.unit} ／ 官方資料 <strong className="text-sky-900">{format(series.points.at(-1)!.value)} {series.unit}</strong>
        </span>
      </div>
    )}
    {revealed && hasTruncatedBarLabel && (
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-700 px-1">
        {series.points.map((p, i) => (
          <span key={p.label}>{i + 1}. {p.label}</span>
        ))}
      </div>
    )}
    {!slider && !revealed && <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
      {series.points.map((p, i) => series.kind === 'line' && i > 0 && i < series.points.length - 1 ? null : <label key={p.label} className="flex justify-between items-center gap-2 text-xs sm:text-sm bg-[#f4ebd0] p-2.5 sm:p-3 border border-[#c5b596] min-w-0 overflow-hidden">
        <span className={`font-bold text-zinc-900 min-w-0 ${series.kind === 'line' ? 'whitespace-nowrap' : ''}`}>{series.kind === 'bar' ? `${i + 1}. ` : ''}{p.label}{i === 0 && (series.kind === 'line' || series.knownFirst) ? '（已知）' : ''}</span>
        <span className="flex items-center gap-1.5 shrink-0"><input type="number" aria-label={`${p.label}的預測`} min="0" max={maximum} step="any" value={guesses[i] ?? ''} disabled={revealed}
          readOnly={(autoRemainder && i === remainderIndex) || (i === 0 && (series.kind === 'line' || series.knownFirst))}
          onChange={e => setGuess(i, e.target.value === '' ? null : Number(e.target.value))}
          className="w-20 sm:w-24 max-w-full bg-white border border-zinc-500 px-2 py-1 text-zinc-950 font-mono font-bold text-right rounded disabled:bg-zinc-100" /><span className="whitespace-nowrap text-xs text-zinc-700">{series.unit}</span></span>
      </label>)}
    </div>}
    {!revealed && <div className="flex flex-wrap gap-3 items-center">
      <button
        type="button"
        disabled={!complete}
        onClick={() => {
          setRevealed(true);
          onDraftChange?.({ guesses, revealed: true });
          onReveal();
        }}
        className="bg-yellow-300 border-2 border-black px-6 py-3 font-black shadow-[3px_3px_0_0_#000] cursor-pointer disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-500"
      >
        揭曉官方資料
      </button>
      <button
        type="button"
        onClick={() => {
          const reset = defaultGuesses();
          setTableOpen(false);
          setGuesses(reset);
          onDraftChange?.({ guesses: reset, revealed: false });
        }}
        className="underline text-sm cursor-pointer"
      >
        {slider ? '重設預測' : '重畫預測'}
      </button>
      <span className="text-sm" aria-live="polite">{!inRange ? '數值超出範圍，請調整。' : pending.length ? `尚缺：${pending.map(p => p.label).join('、')}` : distribution ? `合計 ${format(total)}%${complete ? '，可揭曉' : '（須為 100%）'}` : '可揭曉資料。'}</span>
    </div>}
    {revealed && (
      <div className="border border-[#c5b596] rounded-xs bg-[#fdfbf3]">
        <button
          type="button"
          aria-expanded={tableOpen}
          onClick={() => setTableOpen(v => !v)}
          className="w-full min-h-[44px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-left text-sm font-bold text-zinc-900 hover:bg-[#f4ebd0]/80 cursor-pointer transition-colors"
        >
          <span>逐項核對（單位：{series.unit}）</span>
          <span className="text-xs font-bold text-[#8d2e25] shrink-0 whitespace-nowrap">
            {tableOpen ? '收合 ▴' : '查看完整數據 ▾'}
          </span>
        </button>
        {tableOpen && (
          <div className="border-t border-[#c5b596] overflow-x-auto select-text">
            <table className="w-full text-xs sm:text-sm border-collapse">
              <caption className="sr-only">逐項核對（單位：{series.unit}）</caption>
              <thead>
                <tr className="bg-[#e9ddbc] text-zinc-900">
                  <th className="p-2.5 text-left">年份／類別</th>
                  <th className="p-2.5 text-center whitespace-nowrap">你的預測</th>
                  <th className="p-2.5 text-center whitespace-nowrap">資料值</th>
                </tr>
              </thead>
              <tbody>{series.points.map((p, i) => {
                const isKnownStart = i === 0 && (series.kind === 'line' || series.knownFirst);
                const isInterpolated = series.kind === 'line' && i > 0 && guesses[i] === null && effectiveGuesses[i] !== null;
                return (
                  <tr key={p.label} className="border-b border-[#c5b596] last:border-b-0">
                    <th className="p-2.5 text-left font-normal">
                      {p.label}
                      {p.note && <p className="text-xs text-zinc-600">{p.note}</p>}
                    </th>
                    <td className={`p-2.5 text-center ${isKnownStart || isInterpolated ? 'text-zinc-500' : 'text-amber-800 font-bold'}`}>
                      {isKnownStart
                        ? `${format(p.value)}（已知參考）`
                        : effectiveGuesses[i] === null
                          ? '未預測'
                          : isInterpolated
                            ? `${format(effectiveGuesses[i]!)}（系統補線）`
                            : format(effectiveGuesses[i]!)}
                    </td>
                    <td className="p-2.5 text-center text-sky-800 font-bold">
                      {p.note?.startsWith('原表') ? '—' : format(p.value)}
                    </td>
                  </tr>
                );
              })}</tbody>
            </table>
          </div>
        )}
      </div>
    )}
  </div>;
}
