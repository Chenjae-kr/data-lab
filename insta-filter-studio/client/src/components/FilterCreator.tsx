// InstaFilter Studio — Filter Creator Component
// Create and save custom filters with name, tags, and preview
// Design: Editorial Magazine Dark

import { useState } from 'react';
import { Save, Share2, X, Plus, Tag } from 'lucide-react';
import { toast } from 'sonner';
import { useFilter } from '@/contexts/FilterContext';
import { filterApi } from '@/lib/filterApi';
import { generateThumbnail, generateAbstractThumbnail } from '@/lib/thumbnailGenerator';
import FilterAdjustPanel from './FilterAdjustPanel';

const PRESET_TAGS = ['따뜻함', '쿨톤', '빈티지', '시네마', '드라마틱', '청량', '레트로', '네온', '여름', '겨울', '봄', '가을', '흑백', '컬러풀'];

export default function FilterCreator() {
  const { activeFilter, uploadedImage, serverOnline, refreshFilters, sourceCanvasRef } = useFilter();

  const [filterName, setFilterName] = useState('');
  const [filterDesc, setFilterDesc] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [savedLocally, setSavedLocally] = useState(false);

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const addCustomTag = () => {
    const trimmed = customTag.trim();
    if (trimmed && !selectedTags.includes(trimmed)) {
      setSelectedTags(prev => [...prev, trimmed]);
      setCustomTag('');
    }
  };

  // 로컬 저장 (localStorage)
  const saveLocally = () => {
    if (!filterName.trim()) {
      toast.error('필터 이름을 입력해주세요');
      return;
    }
    const localFilters = JSON.parse(localStorage.getItem('localFilters') || '[]');
    const newFilter = {
      id: `local_${Date.now()}`,
      name: filterName.trim(),
      description: filterDesc.trim(),
      author: authorName.trim() || '나',
      filter_data: activeFilter,
      tags: selectedTags,
      thumbnail: null,
      likes: 0,
      downloads: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      isLocal: true,
    };
    localFilters.unshift(newFilter);
    localStorage.setItem('localFilters', JSON.stringify(localFilters));
    setSavedLocally(true);
    toast.success(`"${filterName}" 필터가 로컬에 저장되었습니다`);
  };

  // 서버에 공유
  const shareToServer = async () => {
    if (!filterName.trim()) {
      toast.error('필터 이름을 입력해주세요');
      return;
    }
    if (!serverOnline) {
      toast.error('필터 공유 서버에 연결할 수 없습니다');
      return;
    }

    setIsSaving(true);
    try {
      // 썸네일 자동 생성
      let thumbnail: string | null = null;
      if (uploadedImage && sourceCanvasRef.current) {
        // 현재 이미지가 있으면 필터가 적용된 썸네일 생성
        thumbnail = generateThumbnail(sourceCanvasRef.current, activeFilter);
      }
      // 썸네일이 없으면 추상 썸네일 생성
      if (!thumbnail) {
        thumbnail = generateAbstractThumbnail(activeFilter);
      }

      await filterApi.createFilter({
        name: filterName.trim(),
        description: filterDesc.trim(),
        author: authorName.trim() || 'Anonymous',
        filter_data: activeFilter,
        tags: selectedTags,
        thumbnail: thumbnail,
      });
      toast.success(`"${filterName}" 필터가 공유 서버에 업로드되었습니다!`);
      await refreshFilters();
      // 폼 초기화
      setFilterName('');
      setFilterDesc('');
      setSelectedTags([]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '공유 중 오류가 발생했습니다');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* 헤더 */}
      <div className="px-4 py-3 border-b border-border">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-foreground">필터 생성</h3>
        <p className="text-xs text-muted-foreground mt-0.5">현재 조정값으로 나만의 필터를 만드세요</p>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* 필터 조정 패널 (인라인) */}
        <div className="border-b border-border">
          <FilterAdjustPanel />
        </div>

        {/* 필터 메타데이터 */}
        <div className="px-4 py-4 space-y-4">
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground/60 font-semibold">필터 정보</p>

          {/* 이름 */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              필터 이름 <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              value={filterName}
              onChange={(e) => setFilterName(e.target.value)}
              placeholder="예: 선셋 무드"
              maxLength={30}
              className="w-full bg-input border border-border rounded-sm px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* 설명 */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">설명</label>
            <textarea
              value={filterDesc}
              onChange={(e) => setFilterDesc(e.target.value)}
              placeholder="필터에 대한 간단한 설명..."
              maxLength={100}
              rows={2}
              className="w-full bg-input border border-border rounded-sm px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary resize-none"
            />
          </div>

          {/* 작성자 */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">작성자</label>
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="닉네임 (선택)"
              maxLength={20}
              className="w-full bg-input border border-border rounded-sm px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* 태그 */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
              <Tag className="w-3 h-3" /> 태그
            </label>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_TAGS.map(tag => (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`px-2.5 py-1 text-xs rounded-sm border transition-all ${
                    selectedTags.includes(tag)
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border text-muted-foreground hover:border-primary/50'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
            {/* 선택된 커스텀 태그 */}
            {selectedTags.filter(t => !PRESET_TAGS.includes(t)).map(tag => (
              <div key={tag} className="flex items-center gap-1">
                <span className="px-2.5 py-1 text-xs rounded-sm border border-primary bg-primary text-primary-foreground">
                  {tag}
                </span>
                <button onClick={() => toggleTag(tag)} className="text-muted-foreground hover:text-destructive">
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            {/* 커스텀 태그 입력 */}
            <div className="flex gap-2">
              <input
                type="text"
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addCustomTag()}
                placeholder="직접 입력..."
                maxLength={10}
                className="flex-1 bg-input border border-border rounded-sm px-2 py-1 text-xs text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button
                onClick={addCustomTag}
                className="px-2 py-1 border border-border rounded-sm text-muted-foreground hover:border-primary hover:text-primary transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="editorial-divider" />

          {/* 저장/공유 버튼 */}
          <div className="flex flex-col gap-2 pb-4">
            <button
              onClick={saveLocally}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-secondary border border-border rounded-sm text-sm font-medium text-foreground hover:border-primary/50 transition-colors"
            >
              <Save className="w-4 h-4" />
              로컬에 저장
            </button>
            <button
              onClick={shareToServer}
              disabled={isSaving || !serverOnline}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 btn-yellow rounded-sm text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Share2 className="w-4 h-4" />
              {isSaving ? '공유 중...' : '필터 공유 서버에 공유'}
            </button>
            {!serverOnline && (
              <p className="text-xs text-muted-foreground text-center">
                서버 오프라인 — 로컬 저장만 가능합니다
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
