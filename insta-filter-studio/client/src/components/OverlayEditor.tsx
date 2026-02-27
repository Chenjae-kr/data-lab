// InstaFilter Studio — Overlay Editor Component
// Add text and stickers to the canvas
// Design: Editorial Magazine Dark

import { useState, useCallback } from 'react';
import { Type, Smile, X, Copy, Trash2, ChevronUp, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';

export interface OverlayItem {
  id: string;
  type: 'text' | 'emoji';
  content: string;
  x: number;
  y: number;
  fontSize: number;
  color: string;
  rotation: number;
  opacity: number;
  zIndex: number;
}

interface OverlayEditorProps {
  overlays: OverlayItem[];
  onAddText: (text: string) => void;
  onAddEmoji: (emoji: string) => void;
  onUpdateOverlay: (id: string, updates: Partial<OverlayItem>) => void;
  onDeleteOverlay: (id: string) => void;
  onSelectOverlay: (id: string | null) => void;
  selectedOverlayId: string | null;
}

const EMOJI_PRESETS = ['😍', '✨', '🌟', '💫', '🔥', '💖', '🎉', '🌈', '☀️', '🌙', '⭐', '💎', '🎭', '🎪', '🎨', '🎬'];

export default function OverlayEditor({
  overlays,
  onAddText,
  onAddEmoji,
  onUpdateOverlay,
  onDeleteOverlay,
  onSelectOverlay,
  selectedOverlayId,
}: OverlayEditorProps) {
  const [textInput, setTextInput] = useState('');
  const [showEmojiPanel, setShowEmojiPanel] = useState(false);

  const selectedOverlay = overlays.find(o => o.id === selectedOverlayId);

  const handleAddText = () => {
    if (textInput.trim()) {
      onAddText(textInput.trim());
      setTextInput('');
      toast.success('텍스트가 추가되었습니다');
    }
  };

  const handleAddEmoji = (emoji: string) => {
    onAddEmoji(emoji);
    setShowEmojiPanel(false);
    toast.success('이모지가 추가되었습니다');
  };

  const handleDuplicate = () => {
    if (!selectedOverlay) return;
    onAddText(selectedOverlay.content);
  };

  const handleZIndexChange = (direction: 'up' | 'down') => {
    if (!selectedOverlay) return;
    const newZIndex = direction === 'up' ? selectedOverlay.zIndex + 1 : Math.max(0, selectedOverlay.zIndex - 1);
    onUpdateOverlay(selectedOverlay.id, { zIndex: newZIndex });
  };

  return (
    <div className="flex flex-col h-full">
      {/* 헤더 */}
      <div className="px-4 py-3 border-b border-border">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-foreground">텍스트 & 스티커</h3>
        <p className="text-xs text-muted-foreground mt-0.5">캔버스에 텍스트와 이모지를 추가하세요</p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* 텍스트 추가 */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
            <Type className="w-3 h-3" /> 텍스트 추가
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddText()}
              placeholder="텍스트 입력..."
              maxLength={50}
              className="flex-1 bg-input border border-border rounded-sm px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <button
              onClick={handleAddText}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-sm text-xs font-medium hover:bg-primary/90 transition-colors"
            >
              추가
            </button>
          </div>
        </div>

        {/* 이모지 추가 */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
            <Smile className="w-3 h-3" /> 이모지 추가
          </label>
          <button
            onClick={() => setShowEmojiPanel(!showEmojiPanel)}
            className="w-full px-3 py-2 bg-secondary border border-border rounded-sm text-sm font-medium text-foreground hover:border-primary/50 transition-colors"
          >
            {showEmojiPanel ? '접기' : '이모지 선택'}
          </button>
          {showEmojiPanel && (
            <div className="grid grid-cols-8 gap-1 p-2 bg-muted/30 rounded-sm">
              {EMOJI_PRESETS.map(emoji => (
                <button
                  key={emoji}
                  onClick={() => handleAddEmoji(emoji)}
                  className="text-xl p-1 hover:bg-muted rounded-sm transition-colors"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="editorial-divider" />

        {/* 오버레이 목록 */}
        <div className="space-y-2">
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground/60 font-semibold">
            추가된 요소 ({overlays.length})
          </p>
          {overlays.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-4">추가된 요소가 없습니다</p>
          ) : (
            <div className="space-y-1.5">
              {overlays.map(overlay => (
                <button
                  key={overlay.id}
                  onClick={() => onSelectOverlay(selectedOverlayId === overlay.id ? null : overlay.id)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-sm border transition-all text-left ${
                    selectedOverlayId === overlay.id
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <span className="text-xs font-mono bg-muted px-2 py-0.5 rounded-sm flex-shrink-0">
                    {overlay.type === 'text' ? 'T' : 'E'}
                  </span>
                  <span className="text-xs text-foreground truncate flex-1">{overlay.content}</span>
                  <span className="text-[10px] text-muted-foreground">z{overlay.zIndex}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 선택된 오버레이 편집 */}
        {selectedOverlay && (
          <>
            <div className="editorial-divider" />
            <div className="space-y-3">
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground/60 font-semibold">
                편집 — {selectedOverlay.type === 'text' ? '텍스트' : '이모지'}
              </p>

              {/* 텍스트 내용 편집 */}
              {selectedOverlay.type === 'text' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">내용</label>
                  <input
                    type="text"
                    value={selectedOverlay.content}
                    onChange={(e) => onUpdateOverlay(selectedOverlay.id, { content: e.target.value })}
                    maxLength={50}
                    className="w-full bg-input border border-border rounded-sm px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              )}

              {/* 글자 크기 */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground flex justify-between">
                  <span>글자 크기</span>
                  <span className="text-primary">{selectedOverlay.fontSize}px</span>
                </label>
                <input
                  type="range"
                  min="12"
                  max="120"
                  value={selectedOverlay.fontSize}
                  onChange={(e) => onUpdateOverlay(selectedOverlay.id, { fontSize: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>

              {/* 색상 */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">색상</label>
                <div className="flex gap-2 items-center">
                  <input
                    type="color"
                    value={selectedOverlay.color}
                    onChange={(e) => onUpdateOverlay(selectedOverlay.id, { color: e.target.value })}
                    className="w-12 h-10 rounded-sm cursor-pointer"
                  />
                  <span className="text-xs text-muted-foreground font-mono">{selectedOverlay.color}</span>
                </div>
              </div>

              {/* 투명도 */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground flex justify-between">
                  <span>투명도</span>
                  <span className="text-primary">{Math.round(selectedOverlay.opacity * 100)}%</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={selectedOverlay.opacity}
                  onChange={(e) => onUpdateOverlay(selectedOverlay.id, { opacity: parseFloat(e.target.value) })}
                  className="w-full"
                />
              </div>

              {/* 회전 */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground flex justify-between">
                  <span>회전</span>
                  <span className="text-primary">{selectedOverlay.rotation}°</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="360"
                  value={selectedOverlay.rotation}
                  onChange={(e) => onUpdateOverlay(selectedOverlay.id, { rotation: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>

              {/* Z-Index 제어 */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">레이어 순서</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleZIndexChange('up')}
                    className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-secondary border border-border rounded-sm text-xs hover:border-primary/50 transition-colors"
                  >
                    <ChevronUp className="w-3 h-3" /> 앞으로
                  </button>
                  <button
                    onClick={() => handleZIndexChange('down')}
                    className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-secondary border border-border rounded-sm text-xs hover:border-primary/50 transition-colors"
                  >
                    <ChevronDown className="w-3 h-3" /> 뒤로
                  </button>
                </div>
              </div>

              {/* 액션 버튼 */}
              <div className="flex gap-2">
                <button
                  onClick={handleDuplicate}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-secondary border border-border rounded-sm text-xs hover:border-primary/50 transition-colors"
                >
                  <Copy className="w-3 h-3" /> 복제
                </button>
                <button
                  onClick={() => {
                    onDeleteOverlay(selectedOverlay.id);
                    onSelectOverlay(null);
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-destructive/10 border border-destructive/30 rounded-sm text-xs text-destructive hover:bg-destructive/20 transition-colors"
                >
                  <Trash2 className="w-3 h-3" /> 삭제
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
