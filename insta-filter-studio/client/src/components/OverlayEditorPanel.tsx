// InstaFilter Studio — Overlay Editor Panel Wrapper
// Integrates overlay editor with canvas

import { useCallback } from 'react';
import { nanoid } from 'nanoid';
import { useFilter, type OverlayItem } from '@/contexts/FilterContext';
import OverlayEditor from './OverlayEditor';

export default function OverlayEditorPanel() {
  const {
    overlays,
    addOverlay,
    updateOverlay,
    deleteOverlay,
    selectedOverlayId,
    setSelectedOverlayId,
  } = useFilter();

  const handleAddText = useCallback((text: string) => {
    const newOverlay: OverlayItem = {
      id: nanoid(),
      type: 'text',
      content: text,
      x: 50,
      y: 50,
      fontSize: 32,
      color: '#FFFFFF',
      rotation: 0,
      opacity: 1,
      zIndex: overlays.length,
    };
    addOverlay(newOverlay);
  }, [overlays.length, addOverlay]);

  const handleAddEmoji = useCallback((emoji: string) => {
    const newOverlay: OverlayItem = {
      id: nanoid(),
      type: 'emoji',
      content: emoji,
      x: 50,
      y: 50,
      fontSize: 48,
      color: '#FFFFFF',
      rotation: 0,
      opacity: 1,
      zIndex: overlays.length,
    };
    addOverlay(newOverlay);
  }, [overlays.length, addOverlay]);

  return (
    <OverlayEditor
      overlays={overlays}
      onAddText={handleAddText}
      onAddEmoji={handleAddEmoji}
      onUpdateOverlay={updateOverlay}
      onDeleteOverlay={deleteOverlay}
      onSelectOverlay={setSelectedOverlayId}
      selectedOverlayId={selectedOverlayId}
    />
  );
}
