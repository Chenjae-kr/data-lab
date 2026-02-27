// InstaFilter Studio — Main Home Page
// Design: Editorial Magazine Dark
// Layout: Header + 3-column asymmetric (Filter Panel 320px | Canvas Center | Export Panel 300px)
// Colors: #080808 black, #F5F0EB off-white, #FFE500 electric yellow
// Typography: Playfair Display (headings) + DM Sans (UI)

import { useState } from 'react';
import { Sliders, Wand2, Share2, Download, Menu, X, Wifi, WifiOff } from 'lucide-react';
import { useFilter, type EditorTab } from '@/contexts/FilterContext';
import ImageCanvas from '@/components/ImageCanvas';
import FilterAdjustPanel from '@/components/FilterAdjustPanel';
import FilterCreator from '@/components/FilterCreator';
import OverlayEditorPanel from '@/components/OverlayEditorPanel';
import FilterSharePanel from '@/components/FilterSharePanel';
import ExportPanel from '@/components/ExportPanel';
import FavoriteFilterBar from '@/components/FavoriteFilterBar';

const HERO_BG = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663387770956/k7XrqedBYeUe8sREdn2U7z/hero-bg-3V6hYz4aPRQ64GA4uQWJE5.webp';
const LOGO_URL = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663387770956/k7XrqedBYeUe8sREdn2U7z/app-logo-AWjqq8kiRkzzWwE4KkxYPz.webp';

interface TabItem {
  id: EditorTab;
  label: string;
  icon: React.ReactNode;
  shortLabel: string;
}

import { Type } from 'lucide-react';

const LEFT_TABS: TabItem[] = [
  { id: 'apply', label: '필터 조정', shortLabel: '조정', icon: <Sliders className="w-4 h-4" /> },
  { id: 'create', label: '필터 생성', shortLabel: '생성', icon: <Wand2 className="w-4 h-4" /> },
  { id: 'overlay', label: '텍스트/스티커', shortLabel: '오버레이', icon: <Type className="w-4 h-4" /> },
  { id: 'share', label: '필터 공유', shortLabel: '공유', icon: <Share2 className="w-4 h-4" /> },
];

export default function Home() {
  const { activeTab, setActiveTab, serverOnline, uploadedImage, resultDataUrl, favoriteFilters, removeFavoriteFilter, setActiveFilter, setActiveFilterMeta } = useFilter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobilePanel, setMobilePanel] = useState<'left' | 'right' | null>(null);

  const handleSelectFavorite = (filter: any) => {
    setActiveFilter(filter.filter_data);
    setActiveFilterMeta(filter);
  };

  const renderLeftPanel = () => {
    switch (activeTab) {
      case 'apply': return <FilterAdjustPanel />;
      case 'create': return <FilterCreator />;
      case 'overlay': return <OverlayEditorPanel />;
      case 'share': return <FilterSharePanel />;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col overflow-hidden">
      {/* ─── Header ─────────────────────────────────────────────────────── */}
      <header className="flex-shrink-0 border-b border-border bg-background/95 backdrop-blur-sm z-30 sticky top-0">
        <div className="flex items-center justify-between px-4 h-14">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <img src={LOGO_URL} alt="InstaFilter Studio" className="w-8 h-8 rounded-sm" />
            <div className="hidden sm:block">
              <h1 className="text-sm font-bold text-foreground tracking-tight" style={{ fontFamily: 'Playfair Display, serif' }}>
                InstaFilter<span className="text-primary">Studio</span>
              </h1>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest">인스타스토리 필터 제작</p>
            </div>
          </div>

          {/* Center: Tab navigation (desktop) */}
          <nav className="hidden md:flex items-center gap-1 bg-muted/30 rounded-sm p-1">
            {LEFT_TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-sm text-xs font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Right: Status + Actions */}
          <div className="flex items-center gap-3">
            {/* Server status */}
            <div className="hidden sm:flex items-center gap-1.5">
              {serverOnline ? (
                <span className="flex items-center gap-1 text-[10px] text-green-400">
                  <Wifi className="w-3 h-3" />
                  <span className="hidden lg:inline">서버 연결됨</span>
                </span>
              ) : (
                <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <WifiOff className="w-3 h-3" />
                  <span className="hidden lg:inline">서버 오프라인</span>
                </span>
              )}
            </div>

            {/* Download shortcut */}
            {(uploadedImage || resultDataUrl) && (
              <button
                onClick={() => setMobilePanel(mobilePanel === 'right' ? null : 'right')}
                className="md:hidden flex items-center gap-1.5 px-3 py-1.5 btn-yellow rounded-sm text-xs"
              >
                <Download className="w-3.5 h-3.5" />
                저장
              </button>
            )}

            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-2 text-muted-foreground hover:text-foreground transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile tab menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-background px-4 py-3 flex gap-2">
            {LEFT_TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setMobilePanel('left');
                  setMobileMenuOpen(false);
                }}
                className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-sm text-xs transition-all ${
                  activeTab === tab.id
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {tab.icon}
                {tab.shortLabel}
              </button>
            ))}
            <button
              onClick={() => {
                setMobilePanel('right');
                setMobileMenuOpen(false);
              }}
              className="flex-1 flex flex-col items-center gap-1 py-2 rounded-sm text-xs bg-muted text-muted-foreground"
            >
              <Download className="w-4 h-4" />
              내보내기
            </button>
          </div>
        )}
      </header>

      {/* ─── Main Layout ─────────────────────────────────────────────────── */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left Panel (desktop) */}
        <aside className="hidden md:flex flex-col w-80 flex-shrink-0 border-r border-border overflow-hidden">
          {/* Favorite Filter Bar */}
          {favoriteFilters.length > 0 && (
            <FavoriteFilterBar
              favorites={favoriteFilters}
              onSelectFilter={handleSelectFavorite}
              onRemoveFavorite={removeFavoriteFilter}
            />
          )}
          {/* Tab bar */}
          <div className="flex border-b border-border">
            {LEFT_TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex flex-col items-center gap-1 py-2.5 text-[10px] uppercase tracking-wider font-semibold transition-all border-b-2 ${
                  activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.icon}
                {tab.shortLabel}
              </button>
            ))}
          </div>
          {/* Panel content */}
          <div className="flex-1 overflow-hidden">
            {renderLeftPanel()}
          </div>
        </aside>

        {/* Center: Canvas */}
        <div className="flex-1 flex flex-col overflow-hidden bg-[#050505] relative">
          {/* Canvas area */}
          <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
            <div className="w-full h-full max-w-[400px] mx-auto">
              <ImageCanvas />
            </div>
          </div>

          {/* Mobile: Floating panel overlay */}
          {mobilePanel && (
            <div className="md:hidden absolute inset-0 z-20 bg-background/95 backdrop-blur-sm overflow-hidden flex flex-col">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <span className="text-xs font-semibold uppercase tracking-widest">
                  {mobilePanel === 'left' ? LEFT_TABS.find(t => t.id === activeTab)?.label : '내보내기'}
                </span>
                <button onClick={() => setMobilePanel(null)} className="text-muted-foreground hover:text-foreground">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-hidden">
                {mobilePanel === 'left' ? renderLeftPanel() : <ExportPanel />}
              </div>
            </div>
          )}

          {/* Bottom bar (mobile) */}
          <div className="md:hidden flex-shrink-0 border-t border-border bg-background px-4 py-2 flex items-center justify-between">
            <button
              onClick={() => setMobilePanel(mobilePanel === 'left' ? null : 'left')}
              className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <Sliders className="w-4 h-4" />
              {LEFT_TABS.find(t => t.id === activeTab)?.label}
            </button>
            <div className="w-px h-4 bg-border" />
            <button
              onClick={() => setMobilePanel(mobilePanel === 'right' ? null : 'right')}
              className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <Download className="w-4 h-4" />
              내보내기
            </button>
          </div>
        </div>

        {/* Right Panel (desktop): Export */}
        <aside className="hidden md:flex flex-col w-72 flex-shrink-0 border-l border-border overflow-hidden">
          <ExportPanel />
        </aside>
      </main>

      {/* ─── Hero Splash (first visit) ───────────────────────────────────── */}
    </div>
  );
}
