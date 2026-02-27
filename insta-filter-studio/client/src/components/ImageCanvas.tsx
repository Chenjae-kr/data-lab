// InstaFilter Studio — Image Canvas Component
// Displays the 9:16 story canvas with real-time filter preview and overlays
// Design: Editorial Magazine Dark

import { useCallback, useEffect, useRef, useState } from 'react';
import { Upload, ImageIcon } from 'lucide-react';
import { useFilter } from '@/contexts/FilterContext';
import { applyFilterToCanvas } from '@/lib/filterTypes';
import OverlayRenderer from './OverlayRenderer';

const STORY_WIDTH = 1080;
const STORY_HEIGHT = 1920;

export default function ImageCanvas() {
  const {
    uploadedImage,
    setUploadedImage,
    activeFilter,
    sourceCanvasRef,
    outputCanvasRef,
    setResultDataUrl,
    overlays,
    selectedOverlayId,
    setSelectedOverlayId,
    updateOverlay,
  } = useFilter();

  const [isDragging, setIsDragging] = useState(false);
  const displayCanvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageLoadedRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // 이미지를 소스 캔버스에 로드
  const loadImageToCanvas = useCallback((src: string) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = sourceCanvasRef.current;
      if (!canvas) return;
      canvas.width = STORY_WIDTH;
      canvas.height = STORY_HEIGHT;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT);

      // 이미지를 9:16에 맞게 cover 방식으로 그리기
      const imgRatio = img.width / img.height;
      const canvasRatio = STORY_WIDTH / STORY_HEIGHT;
      let drawW, drawH, drawX, drawY;
      if (imgRatio > canvasRatio) {
        drawH = STORY_HEIGHT;
        drawW = drawH * imgRatio;
        drawX = (STORY_WIDTH - drawW) / 2;
        drawY = 0;
      } else {
        drawW = STORY_WIDTH;
        drawH = drawW / imgRatio;
        drawX = 0;
        drawY = (STORY_HEIGHT - drawH) / 2;
      }
      ctx.drawImage(img, drawX, drawY, drawW, drawH);
      imageLoadedRef.current = true;
      updateDisplay();
    };
    img.src = src;
  }, [sourceCanvasRef]); // eslint-disable-line

  const updateDisplay = useCallback(() => {
    if (!sourceCanvasRef.current || !outputCanvasRef.current || !displayCanvasRef.current) return;
    if (!imageLoadedRef.current) return;

    applyFilterToCanvas(sourceCanvasRef.current, outputCanvasRef.current, activeFilter);

    const display = displayCanvasRef.current;
    display.width = 540;
    display.height = 960;
    const dCtx = display.getContext('2d')!;
    dCtx.drawImage(outputCanvasRef.current, 0, 0, 540, 960);

    setResultDataUrl(outputCanvasRef.current.toDataURL('image/jpeg', 0.95));
  }, [activeFilter, sourceCanvasRef, outputCanvasRef, setResultDataUrl]);

  // 필터 변경 시 디스플레이 업데이트
  useEffect(() => {
    if (uploadedImage && imageLoadedRef.current) {
      updateDisplay();
    }
  }, [activeFilter, updateDisplay, uploadedImage]);

  // 이미지 업로드 시 캔버스 로드
  useEffect(() => {
    if (uploadedImage) {
      imageLoadedRef.current = false;
      loadImageToCanvas(uploadedImage);
    }
  }, [uploadedImage, loadImageToCanvas]);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      setUploadedImage(url);
    };
    reader.readAsDataURL(file);
  }, [setUploadedImage]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  };

  const handleOverlayPositionChange = (id: string, x: number, y: number) => {
    updateOverlay(id, { x, y });
  };

  // 숨겨진 소스/출력 캔버스
  const hiddenCanvases = (
    <>
      <canvas ref={sourceCanvasRef as React.RefObject<HTMLCanvasElement>} className="hidden" />
      <canvas ref={outputCanvasRef as React.RefObject<HTMLCanvasElement>} className="hidden" />
    </>
  );

  if (!uploadedImage) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full">
        {hiddenCanvases}
        <div
          className={`relative flex flex-col items-center justify-center gap-4 cursor-pointer border-2 border-dashed transition-all duration-200 rounded-sm w-full ${
            isDragging
              ? 'border-primary bg-primary/5'
              : 'border-border hover:border-primary/50'
          }`}
          style={{ aspectRatio: '9/16', maxHeight: 'calc(100vh - 120px)' }}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="flex flex-col items-center gap-4 px-6 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
              <Upload className="w-7 h-7 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground" style={{ fontFamily: 'Playfair Display, serif' }}>
                사진을 업로드하세요
              </p>
              <p className="text-xs text-muted-foreground mt-1.5">드래그 앤 드롭 또는 클릭</p>
              <p className="text-xs text-muted-foreground mt-1">9:16 스토리 형식으로 자동 조정</p>
            </div>
            <div className="btn-yellow px-5 py-2 rounded-sm text-xs">
              파일 선택
            </div>
          </div>

          {/* 코너 데코레이션 */}
          <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-primary/40" />
          <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-primary/40" />
          <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-primary/40" />
          <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-primary/40" />
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleInputChange}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center h-full w-full gap-2">
      {hiddenCanvases}

      {/* 디스플레이 캔버스 + 오버레이 */}
      <div
        className="relative flex-1 flex items-center justify-center w-full"
        ref={containerRef}
      >
        <div
          className="relative rounded-sm overflow-hidden shadow-2xl"
          style={{ aspectRatio: '9/16', height: '100%', maxHeight: 'calc(100vh - 140px)' }}
        >
          <canvas
            ref={displayCanvasRef}
            className="w-full h-full block"
            style={{ imageRendering: 'auto' }}
          />

          {/* 오버레이 렌더러 */}
          {containerRef.current && (
            <OverlayRenderer
              overlays={overlays}
              selectedOverlayId={selectedOverlayId}
              onSelectOverlay={setSelectedOverlayId}
              onUpdatePosition={handleOverlayPositionChange}
              canvasWidth={containerRef.current.offsetWidth}
              canvasHeight={containerRef.current.offsetHeight}
            />
          )}

          {/* 코너 데코레이션 */}
          <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-primary/60 pointer-events-none" />
          <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-primary/60 pointer-events-none" />
          <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-primary/60 pointer-events-none" />
          <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-primary/60 pointer-events-none" />

          {/* 이미지 교체 버튼 */}
          <button
            className="absolute top-3 right-3 bg-black/60 hover:bg-black/80 text-white rounded-sm p-1.5 transition-colors"
            onClick={() => fileInputRef.current?.click()}
            title="사진 교체"
          >
            <ImageIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleInputChange}
      />
    </div>
  );
}
