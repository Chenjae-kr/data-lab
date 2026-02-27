// InstaFilter Studio — Filter State Context
// Manages current image, active filter, and editor state

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { DEFAULT_FILTER_DATA, applyFilterToCanvas, type Filter, type FilterData } from '@/lib/filterTypes';
import { filterApi } from '@/lib/filterApi';

export type EditorTab = 'apply' | 'create' | 'share' | 'overlay';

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

interface FilterContextValue {
  uploadedImage: string | null;
  setUploadedImage: (url: string | null) => void;
  activeFilter: FilterData;
  setActiveFilter: (f: FilterData) => void;
  activeFilterMeta: Filter | null;
  setActiveFilterMeta: (f: Filter | null) => void;
  activeTab: EditorTab;
  setActiveTab: (tab: EditorTab) => void;
  sharedFilters: Filter[];
  isLoadingFilters: boolean;
  filterError: string | null;
  serverOnline: boolean;
  refreshFilters: () => Promise<void>;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedTag: string | null;
  setSelectedTag: (t: string | null) => void;
  availableTags: string[];
  sourceCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  outputCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  resultDataUrl: string | null;
  setResultDataUrl: (url: string | null) => void;
  applyCurrentFilter: () => void;
  likedFilters: Set<string>;
  toggleLike: (id: string) => void;
  overlays: OverlayItem[];
  addOverlay: (overlay: OverlayItem) => void;
  updateOverlay: (id: string, updates: Partial<OverlayItem>) => void;
  deleteOverlay: (id: string) => void;
  selectedOverlayId: string | null;
  setSelectedOverlayId: (id: string | null) => void;
  clearOverlays: () => void;
  favoriteFilters: Filter[];
  addFavoriteFilter: (filter: Filter) => void;
  removeFavoriteFilter: (id: string) => void;
  isFavorited: (id: string) => boolean;
}

const FilterContext = createContext<FilterContextValue | undefined>(undefined);

export function FilterProvider({ children }: { children: React.ReactNode }) {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterData>(DEFAULT_FILTER_DATA);
  const [activeFilterMeta, setActiveFilterMeta] = useState<Filter | null>(null);
  const [activeTab, setActiveTab] = useState<EditorTab>('apply');
  const [resultDataUrl, setResultDataUrl] = useState<string | null>(null);

  const sourceCanvasRef = useRef<HTMLCanvasElement>(null);
  const outputCanvasRef = useRef<HTMLCanvasElement>(null);

  const [sharedFilters, setSharedFilters] = useState<Filter[]>([]);
  const [isLoadingFilters, setIsLoadingFilters] = useState(false);
  const [filterError, setFilterError] = useState<string | null>(null);
  const [serverOnline, setServerOnline] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [availableTags, setAvailableTags] = useState<string[]>([]);

  const [likedFilters, setLikedFilters] = useState<Set<string>>(new Set());
  const [favoriteFilters, setFavoriteFilters] = useState<Filter[]>(() => {
    try {
      const stored = localStorage.getItem('favoriteFilters');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [overlays, setOverlays] = useState<OverlayItem[]>([]);
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(null);

  const addOverlay = useCallback((overlay: OverlayItem) => {
    setOverlays(prev => [...prev, overlay]);
  }, []);

  const updateOverlay = useCallback((id: string, updates: Partial<OverlayItem>) => {
    setOverlays(prev => prev.map(o => o.id === id ? { ...o, ...updates } : o));
  }, []);

  const deleteOverlay = useCallback((id: string) => {
    setOverlays(prev => prev.filter(o => o.id !== id));
  }, []);

  const clearOverlays = useCallback(() => {
    setOverlays([]);
    setSelectedOverlayId(null);
  }, []);

  const addFavoriteFilter = useCallback((filter: Filter) => {
    setFavoriteFilters(prev => {
      if (prev.some(f => f.id === filter.id)) return prev;
      const updated = [filter, ...prev].slice(0, 10); // 최대 10개 유지
      localStorage.setItem('favoriteFilters', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const removeFavoriteFilter = useCallback((id: string) => {
    setFavoriteFilters(prev => {
      const updated = prev.filter(f => f.id !== id);
      localStorage.setItem('favoriteFilters', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const isFavorited = useCallback((id: string) => {
    return favoriteFilters.some(f => f.id === id);
  }, [favoriteFilters]);

  const refreshFilters = useCallback(async () => {
    setIsLoadingFilters(true);
    try {
      const result = await filterApi.listFilters({
        search: searchQuery,
        tag: selectedTag || undefined,
      });
      setSharedFilters(result.filters);
      // 모든 필터에서 태그 추출
      const allTags = new Set<string>();
      result.filters.forEach(f => f.tags.forEach(t => allTags.add(t)));
      setAvailableTags(Array.from(allTags).sort());
      setServerOnline(true);
      setFilterError(null);
    } catch (err) {
      setServerOnline(false);
      setFilterError(err instanceof Error ? err.message : '서버 연결 실패');
    } finally {
      setIsLoadingFilters(false);
    }
  }, [searchQuery, selectedTag]);

  useEffect(() => {
    refreshFilters();
  }, [refreshFilters]);

  const applyCurrentFilter = useCallback(() => {
    if (!sourceCanvasRef.current || !outputCanvasRef.current) return;
    applyFilterToCanvas(sourceCanvasRef.current, outputCanvasRef.current, activeFilter);
    setResultDataUrl(outputCanvasRef.current.toDataURL('image/jpeg', 0.95));
  }, [activeFilter]);

  const toggleLike = useCallback(async (id: string) => {
    if (likedFilters.has(id)) return;
    try {
      await filterApi.likeFilter(id);
      setLikedFilters(prev => new Set(Array.from(prev).concat(id)));
    } catch (err) {
      console.error('Failed to like filter:', err);
    }
  }, [likedFilters]);

  return (
    <FilterContext.Provider
      value={{
        uploadedImage,
        setUploadedImage,
        activeFilter,
        setActiveFilter,
        activeFilterMeta,
        setActiveFilterMeta,
        resultDataUrl,
        setResultDataUrl,
        sourceCanvasRef,
        outputCanvasRef,
        activeTab,
        setActiveTab,
        sharedFilters,
        isLoadingFilters,
        filterError,
        serverOnline,
        refreshFilters,
        searchQuery,
        setSearchQuery,
        selectedTag,
        setSelectedTag,
        availableTags,
        likedFilters,
        toggleLike,
        applyCurrentFilter,
        overlays,
        addOverlay,
        updateOverlay,
        deleteOverlay,
        selectedOverlayId,
        setSelectedOverlayId,
        clearOverlays,
        favoriteFilters,
        addFavoriteFilter,
        removeFavoriteFilter,
        isFavorited,
      }}
    >
      {children}
    </FilterContext.Provider>
  );
}

export function useFilter() {
  const context = useContext(FilterContext);
  if (!context) {
    throw new Error('useFilter must be used within FilterProvider');
  }
  return context;
}
