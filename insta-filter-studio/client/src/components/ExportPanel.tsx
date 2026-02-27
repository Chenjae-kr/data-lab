// InstaFilter Studio — Export & Share Panel
// Download and Instagram sharing functionality
// Design: Editorial Magazine Dark

import { useState } from 'react';
import { Download, Instagram, Copy, Check, ExternalLink, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { useFilter } from '@/contexts/FilterContext';

export default function ExportPanel() {
  const { resultDataUrl, uploadedImage, activeFilterMeta } = useFilter();
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const hasImage = !!(resultDataUrl || uploadedImage);

  // 이미지 다운로드
  const handleDownload = async () => {
    const dataUrl = resultDataUrl || uploadedImage;
    if (!dataUrl) {
      toast.error('먼저 사진을 업로드하세요');
      return;
    }
    setDownloading(true);
    try {
      const link = document.createElement('a');
      link.href = dataUrl;
      const filterName = activeFilterMeta?.name || 'filter';
      link.download = `instafilter_${filterName.replace(/\s+/g, '_')}_${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('이미지가 다운로드되었습니다');
    } catch {
      toast.error('다운로드 중 오류가 발생했습니다');
    } finally {
      setDownloading(false);
    }
  };

  // 클립보드에 이미지 복사
  const handleCopyToClipboard = async () => {
    const dataUrl = resultDataUrl || uploadedImage;
    if (!dataUrl) {
      toast.error('먼저 사진을 업로드하세요');
      return;
    }
    try {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob }),
      ]);
      setCopied(true);
      toast.success('이미지가 클립보드에 복사되었습니다');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 클립보드 API 미지원 시 대체 방법
      toast.info('이미지를 다운로드한 후 인스타그램에 업로드하세요');
    }
  };

  // 인스타그램 앱 열기 (모바일)
  const handleOpenInstagram = () => {
    const dataUrl = resultDataUrl || uploadedImage;
    if (!dataUrl) {
      toast.error('먼저 사진을 업로드하세요');
      return;
    }
    // 모바일에서 인스타그램 앱 딥링크 시도
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isMobile) {
      window.location.href = 'instagram://camera';
      setTimeout(() => {
        window.open('https://www.instagram.com', '_blank');
      }, 1500);
    } else {
      window.open('https://www.instagram.com', '_blank');
    }
    toast.info('인스타그램에서 다운로드한 이미지를 스토리로 업로드하세요', {
      duration: 5000,
    });
  };

  // Web Share API (모바일 네이티브 공유)
  const handleNativeShare = async () => {
    const dataUrl = resultDataUrl || uploadedImage;
    if (!dataUrl) {
      toast.error('먼저 사진을 업로드하세요');
      return;
    }
    if (!navigator.share) {
      toast.info('이 브라우저는 네이티브 공유를 지원하지 않습니다. 다운로드 후 업로드하세요.');
      return;
    }
    try {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const file = new File([blob], 'instafilter_story.jpg', { type: 'image/jpeg' });
      await navigator.share({
        title: 'InstaFilter Studio',
        text: activeFilterMeta ? `"${activeFilterMeta.name}" 필터로 만든 스토리` : '나만의 필터 스토리',
        files: [file],
      });
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        toast.error('공유 중 오류가 발생했습니다');
      }
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* 헤더 */}
      <div className="px-4 py-3 border-b border-border">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-foreground">내보내기 & 공유</h3>
        <p className="text-xs text-muted-foreground mt-0.5">완성된 스토리를 저장하거나 공유하세요</p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
        {/* 미리보기 */}
        {hasImage && (
          <div className="space-y-2">
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground/60 font-semibold">미리보기</p>
            <div className="relative rounded-sm overflow-hidden" style={{ aspectRatio: '9/16', maxHeight: '200px' }}>
              <img
                src={resultDataUrl || uploadedImage || ''}
                alt="필터 적용 결과"
                className="w-full h-full object-cover"
              />
              {activeFilterMeta && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent px-2 py-2">
                  <p className="text-xs text-white font-medium">{activeFilterMeta.name}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {!hasImage && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
              <Download className="w-5 h-5 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">사진을 업로드하고 필터를 적용한 후</p>
            <p className="text-sm text-muted-foreground">내보내기가 가능합니다</p>
          </div>
        )}

        {/* 내보내기 옵션 */}
        <div className="space-y-3">
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground/60 font-semibold">내보내기 옵션</p>

          {/* 다운로드 */}
          <button
            onClick={handleDownload}
            disabled={!hasImage || downloading}
            className="w-full flex items-center gap-3 px-4 py-3 bg-secondary border border-border rounded-sm hover:border-primary/50 transition-all disabled:opacity-40 disabled:cursor-not-allowed group"
          >
            <div className="w-8 h-8 rounded-sm bg-muted flex items-center justify-center group-hover:bg-primary/10 transition-colors">
              <Download className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-foreground">이미지 다운로드</p>
              <p className="text-xs text-muted-foreground">JPG 형식으로 저장 (1080×1920)</p>
            </div>
          </button>

          {/* 클립보드 복사 */}
          <button
            onClick={handleCopyToClipboard}
            disabled={!hasImage}
            className="w-full flex items-center gap-3 px-4 py-3 bg-secondary border border-border rounded-sm hover:border-primary/50 transition-all disabled:opacity-40 disabled:cursor-not-allowed group"
          >
            <div className="w-8 h-8 rounded-sm bg-muted flex items-center justify-center group-hover:bg-primary/10 transition-colors">
              {copied ? (
                <Check className="w-4 h-4 text-green-400" />
              ) : (
                <Copy className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              )}
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-foreground">클립보드에 복사</p>
              <p className="text-xs text-muted-foreground">이미지를 클립보드에 복사</p>
            </div>
          </button>

          {/* 네이티브 공유 */}
          <button
            onClick={handleNativeShare}
            disabled={!hasImage}
            className="w-full flex items-center gap-3 px-4 py-3 bg-secondary border border-border rounded-sm hover:border-primary/50 transition-all disabled:opacity-40 disabled:cursor-not-allowed group"
          >
            <div className="w-8 h-8 rounded-sm bg-muted flex items-center justify-center group-hover:bg-primary/10 transition-colors">
              <Share2 className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-foreground">공유하기</p>
              <p className="text-xs text-muted-foreground">기기 공유 메뉴 열기 (모바일)</p>
            </div>
          </button>
        </div>

        {/* 인스타그램 공유 */}
        <div className="space-y-3">
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground/60 font-semibold">인스타그램 업로드</p>

          <div className="bg-card border border-border rounded-sm p-4 space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-sm bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 flex items-center justify-center flex-shrink-0">
                <Instagram className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">인스타그램 스토리</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  이미지를 다운로드한 후 인스타그램 앱에서 스토리로 업로드하세요
                </p>
              </div>
            </div>

            <ol className="space-y-1.5 pl-2">
              {[
                '위의 "이미지 다운로드" 버튼으로 저장',
                '인스타그램 앱 실행',
                '스토리 카메라에서 갤러리 선택',
                '저장한 이미지 선택 후 업로드',
              ].map((step, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                  <span className="w-4 h-4 rounded-full bg-primary/20 text-primary flex items-center justify-center flex-shrink-0 text-[10px] font-bold mt-0.5">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>

            <button
              onClick={handleOpenInstagram}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 text-white rounded-sm text-sm font-medium hover:opacity-90 transition-opacity"
            >
              <Instagram className="w-4 h-4" />
              인스타그램 열기
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* 이미지 정보 */}
        {hasImage && (
          <div className="space-y-2">
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground/60 font-semibold">이미지 정보</p>
            <div className="bg-muted/30 rounded-sm p-3 space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">크기</span>
                <span className="text-foreground font-mono">1080 × 1920 px</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">비율</span>
                <span className="text-foreground font-mono">9:16 (스토리)</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">형식</span>
                <span className="text-foreground font-mono">JPEG</span>
              </div>
              {activeFilterMeta && (
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">적용 필터</span>
                  <span className="text-primary font-medium">{activeFilterMeta.name}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
