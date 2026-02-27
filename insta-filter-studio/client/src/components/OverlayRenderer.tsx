// InstaFilter Studio — Overlay Renderer
// Renders text and emoji overlays on the canvas
// Design: Editorial Magazine Dark

import { OverlayItem } from './OverlayEditor';

interface OverlayRendererProps {
  overlays: OverlayItem[];
  selectedOverlayId: string | null;
  onSelectOverlay: (id: string) => void;
  onUpdatePosition: (id: string, x: number, y: number) => void;
  canvasWidth: number;
  canvasHeight: number;
}

export default function OverlayRenderer({
  overlays,
  selectedOverlayId,
  onSelectOverlay,
  onUpdatePosition,
  canvasWidth,
  canvasHeight,
}: OverlayRendererProps) {
  // 정렬된 오버레이 (z-index 기준)
  const sortedOverlays = [...overlays].sort((a, b) => a.zIndex - b.zIndex);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {sortedOverlays.map(overlay => (
        <DraggableOverlay
          key={overlay.id}
          overlay={overlay}
          isSelected={selectedOverlayId === overlay.id}
          onSelect={() => onSelectOverlay(overlay.id)}
          onPositionChange={(x, y) => onUpdatePosition(overlay.id, x, y)}
          canvasWidth={canvasWidth}
          canvasHeight={canvasHeight}
        />
      ))}
    </div>
  );
}

interface DraggableOverlayProps {
  overlay: OverlayItem;
  isSelected: boolean;
  onSelect: () => void;
  onPositionChange: (x: number, y: number) => void;
  canvasWidth: number;
  canvasHeight: number;
}

function DraggableOverlay({
  overlay,
  isSelected,
  onSelect,
  onPositionChange,
  canvasWidth,
  canvasHeight,
}: DraggableOverlayProps) {
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    onSelect();

    const startX = e.clientX;
    const startY = e.clientY;
    const startPosX = overlay.x;
    const startPosY = overlay.y;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;

      let newX = startPosX + deltaX;
      let newY = startPosY + deltaY;

      // 캔버스 범위 내 제한
      newX = Math.max(0, Math.min(newX, canvasWidth));
      newY = Math.max(0, Math.min(newY, canvasHeight));

      onPositionChange(newX, newY);
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <div
      className={`absolute cursor-move select-none transition-all ${isSelected ? 'ring-2 ring-primary' : ''}`}
      style={{
        left: `${overlay.x}px`,
        top: `${overlay.y}px`,
        zIndex: overlay.zIndex,
        opacity: overlay.opacity,
      }}
      onMouseDown={handleMouseDown}
      onClick={onSelect}
    >
      <div
        style={{
          transform: `rotate(${overlay.rotation}deg)`,
          fontSize: `${overlay.fontSize}px`,
          color: overlay.color,
          fontWeight: overlay.type === 'text' ? 'bold' : 'normal',
          textShadow: overlay.type === 'text' ? '2px 2px 4px rgba(0,0,0,0.5)' : 'none',
          whiteSpace: 'nowrap',
        }}
      >
        {overlay.content}
      </div>
    </div>
  );
}
