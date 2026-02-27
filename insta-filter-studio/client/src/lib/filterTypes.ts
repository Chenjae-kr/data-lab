// InstaFilter Studio — Filter Type Definitions
// Design: Editorial Magazine Dark

export interface FilterData {
  brightness: number;      // -100 ~ 100
  contrast: number;        // -100 ~ 100
  saturation: number;      // -100 ~ 100
  hue: number;             // -180 ~ 180
  blur: number;            // 0 ~ 20
  sepia: number;           // 0 ~ 100
  grayscale: number;       // 0 ~ 100
  invert: boolean;
  overlayColor: string | null;   // hex with alpha e.g. "#FF000030"
  overlayBlendMode: string;
  vignette: number;        // 0 ~ 100
  grain: number;           // 0 ~ 100
}

export interface Filter {
  id: string;
  name: string;
  description: string;
  author: string;
  thumbnail: string | null;
  filter_data: FilterData;
  tags: string[];
  likes: number;
  downloads: number;
  created_at: string;
  updated_at: string;
}

export interface FilterListResponse {
  total: number;
  filters: Filter[];
}

export const DEFAULT_FILTER_DATA: FilterData = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  hue: 0,
  blur: 0,
  sepia: 0,
  grayscale: 0,
  invert: false,
  overlayColor: null,
  overlayBlendMode: 'normal',
  vignette: 0,
  grain: 0,
};

// CSS filter string 생성 (Canvas에 적용)
export function buildCSSFilter(f: FilterData): string {
  const parts: string[] = [];
  if (f.brightness !== 0) parts.push(`brightness(${1 + f.brightness / 100})`);
  if (f.contrast !== 0) parts.push(`contrast(${1 + f.contrast / 100})`);
  if (f.saturation !== 0) parts.push(`saturate(${1 + f.saturation / 100})`);
  if (f.hue !== 0) parts.push(`hue-rotate(${f.hue}deg)`);
  if (f.blur > 0) parts.push(`blur(${f.blur * 0.5}px)`);
  if (f.sepia > 0) parts.push(`sepia(${f.sepia / 100})`);
  if (f.grayscale > 0) parts.push(`grayscale(${f.grayscale / 100})`);
  if (f.invert) parts.push(`invert(1)`);
  return parts.join(' ');
}

// 헥스 컬러를 rgba로 변환
export function hexToRgba(hex: string): { r: number; g: number; b: number; a: number } | null {
  if (!hex) return null;
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})?$/i.exec(hex);
  if (!result) return null;
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
    a: result[4] ? parseInt(result[4], 16) / 255 : 0.2,
  };
}

// 필터를 Canvas에 적용하는 함수
export function applyFilterToCanvas(
  sourceCanvas: HTMLCanvasElement,
  targetCanvas: HTMLCanvasElement,
  filter: FilterData
): void {
  const ctx = targetCanvas.getContext('2d');
  if (!ctx) return;

  targetCanvas.width = sourceCanvas.width;
  targetCanvas.height = sourceCanvas.height;

  // CSS 필터 적용
  ctx.filter = buildCSSFilter(filter);
  ctx.drawImage(sourceCanvas, 0, 0);
  ctx.filter = 'none';

  const w = targetCanvas.width;
  const h = targetCanvas.height;

  // 오버레이 컬러 적용
  if (filter.overlayColor) {
    const rgba = hexToRgba(filter.overlayColor);
    if (rgba) {
      ctx.globalCompositeOperation = filter.overlayBlendMode as GlobalCompositeOperation || 'multiply';
      ctx.fillStyle = `rgba(${rgba.r}, ${rgba.g}, ${rgba.b}, ${rgba.a})`;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  // 비네트 효과
  if (filter.vignette > 0) {
    const gradient = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.7);
    gradient.addColorStop(0, 'rgba(0,0,0,0)');
    gradient.addColorStop(1, `rgba(0,0,0,${filter.vignette / 100 * 0.85})`);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
  }

  // 그레인 효과
  if (filter.grain > 0) {
    const imageData = ctx.getImageData(0, 0, w, h);
    const data = imageData.data;
    const intensity = filter.grain / 100 * 50;
    for (let i = 0; i < data.length; i += 4) {
      const noise = (Math.random() - 0.5) * intensity;
      data[i] = Math.min(255, Math.max(0, data[i] + noise));
      data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise));
      data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise));
    }
    ctx.putImageData(imageData, 0, 0);
  }
}

// 필터 미리보기용 썸네일 생성
export async function generateFilterThumbnail(
  imageUrl: string,
  filter: FilterData,
  size = 200
): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const srcCanvas = document.createElement('canvas');
      const ratio = img.height / img.width;
      srcCanvas.width = size;
      srcCanvas.height = size * ratio;
      const srcCtx = srcCanvas.getContext('2d')!;
      srcCtx.drawImage(img, 0, 0, srcCanvas.width, srcCanvas.height);

      const dstCanvas = document.createElement('canvas');
      applyFilterToCanvas(srcCanvas, dstCanvas, filter);
      resolve(dstCanvas.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => resolve('');
    img.src = imageUrl;
  });
}
