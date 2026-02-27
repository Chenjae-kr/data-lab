// InstaFilter Studio — Thumbnail Generator
// Auto-generates filter preview thumbnails from current canvas

import { applyFilterToCanvas, type FilterData } from './filterTypes';

/**
 * 현재 캔버스에서 썸네일 이미지를 생성합니다
 * @param sourceCanvas 원본 이미지 캔버스
 * @param filterData 적용할 필터 데이터
 * @returns 썸네일 Data URL (JPEG)
 */
export function generateThumbnail(
  sourceCanvas: HTMLCanvasElement | null,
  filterData: FilterData
): string | null {
  if (!sourceCanvas) return null;

  try {
    // 임시 캔버스 생성 (필터 적용용)
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = sourceCanvas.width;
    tempCanvas.height = sourceCanvas.height;

    // 필터 적용
    applyFilterToCanvas(sourceCanvas, tempCanvas, filterData);

    // 썸네일 크기로 축소 (9:16 비율 유지, 최대 200x356)
    const thumbCanvas = document.createElement('canvas');
    const maxWidth = 200;
    const maxHeight = 356;
    const ratio = Math.min(maxWidth / tempCanvas.width, maxHeight / tempCanvas.height);
    thumbCanvas.width = tempCanvas.width * ratio;
    thumbCanvas.height = tempCanvas.height * ratio;

    const ctx = thumbCanvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(tempCanvas, 0, 0, thumbCanvas.width, thumbCanvas.height);

    // JPEG로 변환 (파일 크기 최소화)
    return thumbCanvas.toDataURL('image/jpeg', 0.8);
  } catch (err) {
    console.error('Failed to generate thumbnail:', err);
    return null;
  }
}

/**
 * 그라디언트 기반 추상 썸네일을 생성합니다 (이미지 없을 때 사용)
 * @param filterData 필터 데이터
 * @returns 썸네일 Data URL (PNG)
 */
export function generateAbstractThumbnail(filterData: FilterData): string {
  const canvas = document.createElement('canvas');
  canvas.width = 200;
  canvas.height = 356;

  const ctx = canvas.getContext('2d')!;

  // 필터 색감에 따른 배경 색상 결정
  const bgColor = filterData.overlayColor
    ? filterData.overlayColor.slice(0, 7)
    : filterData.sepia > 30
    ? '#8B6914'
    : filterData.grayscale > 50
    ? '#555'
    : filterData.hue !== 0
    ? `hsl(${(filterData.hue + 200) % 360}, 60%, 40%)`
    : '#1a1a2e';

  // 배경 그라디언트
  const gradient = ctx.createLinearGradient(0, 0, 200, 356);
  gradient.addColorStop(0, bgColor);
  gradient.addColorStop(1, adjustBrightness(bgColor, filterData.brightness * 0.5));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 200, 356);

  // 필터 강도 시각화 (원형 패턴)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
  const intensity = (Math.abs(filterData.saturation) + Math.abs(filterData.contrast)) / 200;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(100, 178, 30 + i * 20, 0, Math.PI * 2);
    ctx.fill();
  }

  // 비네트 효과
  if (filterData.vignette > 0) {
    const vignetteGradient = ctx.createRadialGradient(100, 178, 50, 100, 178, 200);
    vignetteGradient.addColorStop(0, 'rgba(0,0,0,0)');
    vignetteGradient.addColorStop(1, `rgba(0,0,0,${filterData.vignette / 100 * 0.6})`);
    ctx.fillStyle = vignetteGradient;
    ctx.fillRect(0, 0, 200, 356);
  }

  return canvas.toDataURL('image/png');
}

/**
 * 16진수 색상의 밝기를 조정합니다
 */
function adjustBrightness(hex: string, amount: number): string {
  const usePound = hex[0] === '#';
  const col = usePound ? hex.slice(1) : hex;
  const num = parseInt(col, 16);
  const r = Math.max(0, Math.min(255, (num >> 16) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00ff) + amount));
  const b = Math.max(0, Math.min(255, (num & 0x0000ff) + amount));
  return (usePound ? '#' : '') + (0x1000000 + r * 0x10000 + g * 0x100 + b).toString(16).slice(1);
}
