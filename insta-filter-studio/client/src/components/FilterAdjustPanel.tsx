// InstaFilter Studio — Filter Adjustment Panel
// Sliders for real-time filter parameter control
// Design: Editorial Magazine Dark

import { useFilter } from '@/contexts/FilterContext';
import { DEFAULT_FILTER_DATA, type FilterData } from '@/lib/filterTypes';
import { RotateCcw } from 'lucide-react';

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
}

function SliderRow({ label, value, min, max, step = 1, onChange }: SliderRowProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between items-center">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</span>
        <span className="text-xs font-mono text-primary tabular-nums w-8 text-right">{value > 0 ? `+${value}` : value}</span>
      </div>
      <input
        type="range"
        className="filter-slider"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

interface ColorPickerRowProps {
  label: string;
  value: string | null;
  onChange: (v: string | null) => void;
}

function ColorPickerRow({ label, value, onChange }: ColorPickerRowProps) {
  const hexColor = value ? value.slice(0, 7) : '#ffffff';
  const alphaHex = value ? value.slice(7, 9) || '20' : '20';
  const alpha = Math.round(parseInt(alphaHex, 16) / 255 * 100);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between items-center">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</span>
        <div className="flex items-center gap-2">
          {value && (
            <button
              className="text-xs text-muted-foreground hover:text-destructive transition-colors"
              onClick={() => onChange(null)}
            >
              제거
            </button>
          )}
          <input
            type="color"
            value={hexColor}
            onChange={(e) => {
              const alphaVal = Math.round(alpha / 100 * 255).toString(16).padStart(2, '0');
              onChange(e.target.value + alphaVal);
            }}
            className="w-7 h-7 rounded cursor-pointer border border-border bg-transparent"
          />
        </div>
      </div>
      {value && (
        <div className="flex flex-col gap-1">
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">불투명도</span>
            <span className="text-xs font-mono text-primary">{alpha}%</span>
          </div>
          <input
            type="range"
            className="filter-slider"
            min={0}
            max={100}
            value={alpha}
            onChange={(e) => {
              const alphaVal = Math.round(Number(e.target.value) / 100 * 255).toString(16).padStart(2, '0');
              onChange(hexColor + alphaVal);
            }}
          />
        </div>
      )}
    </div>
  );
}

const BLEND_MODES = [
  { value: 'normal', label: '기본' },
  { value: 'multiply', label: '곱하기' },
  { value: 'screen', label: '스크린' },
  { value: 'overlay', label: '오버레이' },
  { value: 'soft-light', label: '소프트라이트' },
  { value: 'hard-light', label: '하드라이트' },
  { value: 'color-dodge', label: '컬러닷지' },
  { value: 'color-burn', label: '컬러번' },
];

export default function FilterAdjustPanel() {
  const { activeFilter, setActiveFilter } = useFilter();

  const update = (key: keyof FilterData, value: FilterData[keyof FilterData]) => {
    setActiveFilter({ ...activeFilter, [key]: value });
  };

  const reset = () => setActiveFilter(DEFAULT_FILTER_DATA);

  return (
    <div className="flex flex-col gap-0 h-full">
      {/* 헤더 */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-foreground">필터 조정</h3>
        <button
          onClick={reset}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
          title="초기화"
        >
          <RotateCcw className="w-3 h-3" />
          초기화
        </button>
      </div>

      {/* 슬라이더 목록 */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
        {/* 기본 조정 */}
        <div className="space-y-3">
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground/60 font-semibold">기본</p>
          <SliderRow label="밝기" value={activeFilter.brightness} min={-100} max={100} onChange={(v) => update('brightness', v)} />
          <SliderRow label="대비" value={activeFilter.contrast} min={-100} max={100} onChange={(v) => update('contrast', v)} />
          <SliderRow label="채도" value={activeFilter.saturation} min={-100} max={100} onChange={(v) => update('saturation', v)} />
          <SliderRow label="색조" value={activeFilter.hue} min={-180} max={180} onChange={(v) => update('hue', v)} />
        </div>

        <div className="editorial-divider" />

        {/* 효과 */}
        <div className="space-y-3">
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground/60 font-semibold">효과</p>
          <SliderRow label="블러" value={activeFilter.blur} min={0} max={20} onChange={(v) => update('blur', v)} />
          <SliderRow label="세피아" value={activeFilter.sepia} min={0} max={100} onChange={(v) => update('sepia', v)} />
          <SliderRow label="흑백" value={activeFilter.grayscale} min={0} max={100} onChange={(v) => update('grayscale', v)} />
        </div>

        <div className="editorial-divider" />

        {/* 오버레이 */}
        <div className="space-y-3">
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground/60 font-semibold">컬러 오버레이</p>
          <ColorPickerRow
            label="오버레이 색상"
            value={activeFilter.overlayColor}
            onChange={(v) => update('overlayColor', v)}
          />
          {activeFilter.overlayColor && (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">블렌드 모드</span>
              <select
                value={activeFilter.overlayBlendMode}
                onChange={(e) => update('overlayBlendMode', e.target.value)}
                className="w-full bg-input border border-border rounded-sm px-2 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {BLEND_MODES.map(m => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="editorial-divider" />

        {/* 텍스처 */}
        <div className="space-y-3">
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground/60 font-semibold">텍스처</p>
          <SliderRow label="비네트" value={activeFilter.vignette} min={0} max={100} onChange={(v) => update('vignette', v)} />
          <SliderRow label="그레인" value={activeFilter.grain} min={0} max={100} onChange={(v) => update('grain', v)} />
        </div>

        <div className="editorial-divider" />

        {/* 반전 */}
        <div className="flex items-center justify-between py-1">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">색상 반전</span>
          <button
            onClick={() => update('invert', !activeFilter.invert)}
            className={`relative w-10 h-5 rounded-full transition-colors ${
              activeFilter.invert ? 'bg-primary' : 'bg-muted'
            }`}
          >
            <span
              className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                activeFilter.invert ? 'translate-x-5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
