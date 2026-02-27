// InstaFilter Studio — Filter Share Panel
// Browse and apply filters from the sharing server
// Design: Editorial Magazine Dark

import { useEffect, useState } from 'react';
import { Heart, Download, Search, RefreshCw, Wifi, WifiOff, Tag, X, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';
import { useFilter } from '@/contexts/FilterContext';
import { buildCSSFilter, type Filter, type FilterData } from '@/lib/filterTypes';

// 필터 데이터로 CSS 미리보기 스타일 생성
function getFilterPreviewStyle(fd: FilterData): React.CSSProperties {
  return {
    filter: buildCSSFilter(fd),
    backgroundColor: fd.overlayColor ? fd.overlayColor.slice(0, 7) : undefined,
  };
}

// 필터 색상 팔레트 표시
function FilterColorDots({ fd }: { fd: FilterData }) {
  const dots = [];
  if (fd.grayscale > 50) dots.push({ color: '#888', label: '흑백' });
  if (fd.sepia > 30) dots.push({ color: '#8B6914', label: '세피아' });
  if (fd.overlayColor) dots.push({ color: fd.overlayColor.slice(0, 7), label: '오버레이' });
  if (fd.vignette > 40) dots.push({ color: '#333', label: '비네트' });
  if (fd.grain > 30) dots.push({ color: '#aaa', label: '그레인' });

  return (
    <div className="flex gap-1 flex-wrap">
      {dots.slice(0, 4).map((d, i) => (
        <div
          key={i}
          className="w-2.5 h-2.5 rounded-full border border-white/20"
          style={{ backgroundColor: d.color }}
          title={d.label}
        />
      ))}
    </div>
  );
}

// 필터 파라미터 요약 표시
function FilterParamSummary({ fd }: { fd: FilterData }) {
  const params = [];
  if (fd.brightness !== 0) params.push(`밝기 ${fd.brightness > 0 ? '+' : ''}${fd.brightness}`);
  if (fd.contrast !== 0) params.push(`대비 ${fd.contrast > 0 ? '+' : ''}${fd.contrast}`);
  if (fd.saturation !== 0) params.push(`채도 ${fd.saturation > 0 ? '+' : ''}${fd.saturation}`);
  if (fd.sepia > 0) params.push(`세피아 ${fd.sepia}%`);
  if (fd.grayscale > 0) params.push(`흑백 ${fd.grayscale}%`);
  if (fd.vignette > 0) params.push(`비네트 ${fd.vignette}%`);
  if (fd.grain > 0) params.push(`그레인 ${fd.grain}%`);

  return (
    <p className="text-[9px] text-muted-foreground/70 truncate mt-0.5">
      {params.slice(0, 3).join(' · ') || '기본 필터'}
    </p>
  );
}

function FilterCard({ filter, onApply, onLike, isLiked, isFav, onToggleFav }: {
  filter: Filter;
  onApply: (f: Filter) => void;
  onLike: (id: string) => void;
  isLiked: boolean;
  isFav: boolean;
  onToggleFav: (f: Filter) => void;
}) {
  // 필터 프리뷰 배경 (그라디언트로 필터 색감 표현)
  const previewBg = filter.filter_data.overlayColor
    ? filter.filter_data.overlayColor.slice(0, 7)
    : filter.filter_data.sepia > 30
    ? '#8B6914'
    : filter.filter_data.grayscale > 50
    ? '#555'
    : filter.filter_data.hue !== 0
    ? `hsl(${(filter.filter_data.hue + 200) % 360}, 60%, 40%)`
    : '#1a1a2e';

  return (
    <div
      className="filter-card group relative bg-card rounded-sm overflow-hidden cursor-pointer"
      onClick={() => onApply(filter)}
    >
      {/* 썸네일 영역 - CSS 필터 미리보기 */}
      <div className="aspect-[9/16] relative overflow-hidden">
        {filter.thumbnail ? (
          <img
            src={filter.thumbnail}
            alt={filter.name}
            className="w-full h-full object-cover"
            style={getFilterPreviewStyle(filter.filter_data)}
          />
        ) : (
          <div
            className="w-full h-full flex flex-col items-center justify-center gap-2 relative"
            style={{
              background: `linear-gradient(135deg, ${previewBg}cc 0%, ${previewBg}44 100%)`,
              filter: buildCSSFilter(filter.filter_data),
            }}
          >
            {/* 추상적 필터 시각화 */}
            <div className="absolute inset-0">
              <div
                className="absolute inset-0 opacity-30"
                style={{
                  background: `radial-gradient(ellipse at 50% 30%, ${previewBg}ff 0%, transparent 70%)`,
                }}
              />
              {filter.filter_data.vignette > 0 && (
                <div
                  className="absolute inset-0"
                  style={{
                    background: `radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,${filter.filter_data.vignette / 100 * 0.8}) 100%)`,
                  }}
                />
              )}
            </div>
            <div className="relative z-10 text-center px-2">
              <div className="w-6 h-6 mx-auto mb-1 rounded-full bg-white/20 flex items-center justify-center">
                <span className="text-[10px] text-white font-bold">F</span>
              </div>
              <FilterColorDots fd={filter.filter_data} />
            </div>
          </div>
        )}

        {/* 호버 오버레이 */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="text-xs font-semibold text-white uppercase tracking-wider px-2 py-1 border border-white/50 rounded-sm">
            적용
          </span>
        </div>

        {/* 좋아요 및 즘여찾기 버튼 */}
        <div className="absolute top-1.5 right-1.5 flex gap-1 z-10">
          <button
            className="p-1 rounded-full bg-black/40 hover:bg-black/70 transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFav(filter);
            }}
            title={isFav ? '즘여찾기 제거' : '즘여찾기 추가'}
          >
            <Heart
              className={`w-3 h-3 transition-colors ${isFav ? 'fill-yellow-400 text-yellow-400' : 'text-white'}`}
            />
          </button>
          <button
            className="p-1 rounded-full bg-black/40 hover:bg-black/70 transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              onLike(filter.id);
            }}
            title="좋아요"
          >
            <Heart
              className={`w-3 h-3 transition-colors ${isLiked ? 'fill-red-500 text-red-500' : 'text-white'}`}
            />
          </button>
        </div>
      </div>

      {/* 정보 */}
      <div className="p-2">
        <p className="text-xs font-semibold text-foreground truncate">{filter.name}</p>
        <FilterParamSummary fd={filter.filter_data} />
        <div className="flex items-center justify-between mt-1.5">
          <span className="text-[10px] text-muted-foreground truncate">by {filter.author}</span>
          <div className="flex items-center gap-1.5">
            <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
              <Heart className="w-2.5 h-2.5" /> {filter.likes}
            </span>
            <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
              <Download className="w-2.5 h-2.5" /> {filter.downloads}
            </span>
          </div>
        </div>
        {/* 태그 */}
        {filter.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1.5">
            {filter.tags.slice(0, 2).map(tag => (
              <span key={tag} className="text-[9px] px-1.5 py-0.5 bg-muted rounded-sm text-muted-foreground">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// 로컬 저장 필터 카드
function LocalFilterCard({ filter, onApply }: {
  filter: Filter & { isLocal?: boolean };
  onApply: (f: Filter) => void;
}) {
  const previewBg = filter.filter_data.overlayColor
    ? filter.filter_data.overlayColor.slice(0, 7)
    : '#1a1a2e';

  return (
    <div
      className="filter-card group relative bg-card rounded-sm overflow-hidden cursor-pointer border border-primary/20"
      onClick={() => onApply(filter)}
    >
      <div
        className="aspect-[9/16] relative overflow-hidden flex items-center justify-center"
        style={{
          background: `linear-gradient(135deg, ${previewBg}cc 0%, ${previewBg}44 100%)`,
        }}
      >
        <div className="text-center">
          <div className="w-8 h-8 mx-auto mb-1 rounded-full bg-primary/20 flex items-center justify-center">
            <span className="text-xs text-primary font-bold">나</span>
          </div>
          <FilterColorDots fd={filter.filter_data} />
        </div>
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="text-xs font-semibold text-white uppercase tracking-wider">적용</span>
        </div>
      </div>
      <div className="p-2">
        <p className="text-xs font-semibold text-foreground truncate">{filter.name}</p>
        <FilterParamSummary fd={filter.filter_data} />
        <p className="text-[10px] text-primary mt-1">내 필터</p>
      </div>
    </div>
  );
}

export default function FilterSharePanel() {
  const {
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
    setActiveFilter,
    setActiveFilterMeta,
    likedFilters,
    toggleLike,
    favoriteFilters,
    addFavoriteFilter,
    removeFavoriteFilter,
    isFavorited,
  } = useFilter();

  const [localFilters, setLocalFilters] = useState<(Filter & { isLocal?: boolean })[]>([]);
  const [showTagDropdown, setShowTagDropdown] = useState(false);
  const [activeSection, setActiveSection] = useState<'shared' | 'local'>('shared');

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('localFilters') || '[]');
    setLocalFilters(stored);
  }, []);

  const handleApply = (filter: Filter) => {
    setActiveFilter(filter.filter_data);
    setActiveFilterMeta(filter);
    toast.success(`"${filter.name}" 필터가 적용되었습니다`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    refreshFilters();
  };

  return (
    <div className="flex flex-col h-full">
      {/* 헤더 */}
      <div className="px-4 py-3 border-b border-border">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-foreground">필터 공유 서버</h3>
          <div className="flex items-center gap-2">
            {serverOnline ? (
              <span className="flex items-center gap-1 text-[10px] text-green-400">
                <Wifi className="w-3 h-3" /> 연결됨
              </span>
            ) : (
              <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                <WifiOff className="w-3 h-3" /> 오프라인
              </span>
            )}
            <button
              onClick={refreshFilters}
              disabled={isLoadingFilters}
              className="p-1 rounded-sm hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
              title="새로고침"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingFilters ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* 섹션 탭 */}
        <div className="flex gap-0 mt-3 border-b border-border -mx-4 px-4">
          <button
            onClick={() => setActiveSection('shared')}
            className={`tab-underline pb-2 mr-4 text-xs font-medium transition-colors ${
              activeSection === 'shared' ? 'text-foreground active' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            공유 필터 ({sharedFilters.length})
          </button>
          <button
            onClick={() => setActiveSection('local')}
            className={`tab-underline pb-2 text-xs font-medium transition-colors ${
              activeSection === 'local' ? 'text-foreground active' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            내 필터 ({localFilters.length})
          </button>
        </div>
      </div>

      {/* 검색 및 태그 (공유 섹션만) */}
      {activeSection === 'shared' && (
        <div className="px-4 py-3 border-b border-border space-y-2">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="필터 검색..."
                className="w-full bg-input border border-border rounded-sm pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-1.5 bg-primary text-primary-foreground rounded-sm text-xs font-medium hover:bg-primary/90 transition-colors"
            >
              검색
            </button>
          </form>

          {/* 태그 필터 */}
          <div className="relative">
            <button
              onClick={() => setShowTagDropdown(!showTagDropdown)}
              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <Tag className="w-3 h-3" />
              {selectedTag ? (
                <span className="text-primary">{selectedTag}</span>
              ) : '태그 필터'}
              <ChevronDown className="w-3 h-3" />
            </button>
            {selectedTag && (
              <button
                onClick={() => { setSelectedTag(null); refreshFilters(); }}
                className="ml-2 text-muted-foreground hover:text-destructive transition-colors"
              >
                <X className="w-3 h-3 inline" />
              </button>
            )}
            {showTagDropdown && availableTags.length > 0 && (
              <div className="absolute top-6 left-0 z-20 bg-popover border border-border rounded-sm shadow-xl p-2 min-w-[160px]">
                <div className="flex flex-wrap gap-1">
                  {availableTags.map(tag => (
                    <button
                      key={tag}
                      onClick={() => {
                        setSelectedTag(tag === selectedTag ? null : tag);
                        setShowTagDropdown(false);
                        refreshFilters();
                      }}
                      className={`px-2 py-0.5 text-xs rounded-sm border transition-all ${
                        selectedTag === tag
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border text-muted-foreground hover:border-primary/50'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 필터 그리드 */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        {activeSection === 'shared' ? (
          <>
            {isLoadingFilters ? (
              <div className="flex items-center justify-center h-32">
                <RefreshCw className="w-5 h-5 animate-spin text-muted-foreground" />
              </div>
            ) : filterError && !serverOnline ? (
              <div className="text-center py-8">
                <WifiOff className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">{filterError}</p>
                <p className="text-xs text-muted-foreground mt-1">필터 공유 서버를 시작해주세요</p>
                <button
                  onClick={refreshFilters}
                  className="mt-3 text-xs text-primary hover:underline"
                >
                  다시 연결
                </button>
              </div>
            ) : sharedFilters.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-xs text-muted-foreground">필터가 없습니다</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {sharedFilters.map(filter => (
                  <FilterCard
                    key={filter.id}
                    filter={filter}
                    onApply={handleApply}
                    onLike={toggleLike}
                    isLiked={likedFilters.has(filter.id)}
                    isFav={isFavorited(filter.id)}
                    onToggleFav={(f) => {
                      if (isFavorited(f.id)) {
                        removeFavoriteFilter(f.id);
                      } else {
                        addFavoriteFilter(f);
                      }
                    }}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            {localFilters.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-xs text-muted-foreground">저장된 필터가 없습니다</p>
                <p className="text-xs text-muted-foreground mt-1">필터 생성 탭에서 필터를 만들어보세요</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {localFilters.map(filter => (
                  <LocalFilterCard
                    key={filter.id}
                    filter={filter}
                    onApply={handleApply}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
