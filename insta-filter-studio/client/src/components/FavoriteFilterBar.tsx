// InstaFilter Studio — Favorite Filter Bar
// Quick access bar for favorited filters
// Design: Editorial Magazine Dark

import { Heart, ChevronLeft, ChevronRight } from 'lucide-react';
import { useRef } from 'react';
import { toast } from 'sonner';
import type { Filter } from '@/lib/filterTypes';

interface FavoriteFilterBarProps {
  favorites: Filter[];
  onSelectFilter: (filter: Filter) => void;
  onRemoveFavorite: (id: string) => void;
}

export default function FavoriteFilterBar({
  favorites,
  onSelectFilter,
  onRemoveFavorite,
}: FavoriteFilterBarProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  if (favorites.length === 0) {
    return null;
  }

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    const scrollAmount = 200;
    scrollContainerRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  return (
    <div className="border-b border-border bg-muted/30 px-4 py-3">
      <div className="flex items-center gap-2 mb-2">
        <Heart className="w-3.5 h-3.5 text-primary fill-primary" />
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          즐겨찾기 ({favorites.length})
        </p>
      </div>

      <div className="relative flex items-center gap-2">
        {/* 좌측 스크롤 버튼 */}
        <button
          onClick={() => scroll('left')}
          className="flex-shrink-0 p-1 rounded-sm hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* 스크롤 컨테이너 */}
        <div
          ref={scrollContainerRef}
          className="flex-1 flex gap-2 overflow-x-auto scroll-smooth"
          style={{ scrollBehavior: 'smooth' }}
        >
          {favorites.map(filter => (
            <button
              key={filter.id}
              onClick={() => {
                onSelectFilter(filter);
                toast.success(`"${filter.name}" 필터가 적용되었습니다`);
              }}
              className="flex-shrink-0 relative group"
            >
              {/* 썸네일 */}
              <div className="w-16 h-28 rounded-sm overflow-hidden border border-border hover:border-primary transition-all">
                {filter.thumbnail ? (
                  <img
                    src={filter.thumbnail}
                    alt={filter.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                    <span className="text-[10px] text-primary font-bold">F</span>
                  </div>
                )}
              </div>

              {/* 이름 */}
              <p className="text-[10px] text-foreground font-medium mt-1 truncate max-w-[64px]">
                {filter.name}
              </p>

              {/* 즐겨찾기 제거 버튼 */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveFavorite(filter.id);
                  toast.success(`"${filter.name}"이(가) 즐겨찾기에서 제거되었습니다`);
                }}
                className="absolute top-1 right-1 p-1 rounded-full bg-black/60 hover:bg-black/80 opacity-0 group-hover:opacity-100 transition-all"
              >
                <Heart className="w-3 h-3 fill-red-500 text-red-500" />
              </button>
            </button>
          ))}
        </div>

        {/* 우측 스크롤 버튼 */}
        <button
          onClick={() => scroll('right')}
          className="flex-shrink-0 p-1 rounded-sm hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
