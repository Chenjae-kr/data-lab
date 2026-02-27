// InstaFilter Studio — Filter Share Server API Client
// Connects to the separate FastAPI filter sharing server

import type { Filter, FilterData, FilterListResponse } from './filterTypes';

// 필터 공유 서버 URL — 로컬 개발 시 localhost:8000, 배포 시 공개 URL로 변경
const API_BASE = (import.meta.env.VITE_FILTER_API_URL as string) 
  || 'https://8000-iz85t9tahbkf0nc0637y5-bcf7d220.sg1.manus.computer'
  || 'http://localhost:8000';

async function fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Unknown error' }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

export const filterApi = {
  // 필터 목록 조회
  async listFilters(params?: {
    search?: string;
    tag?: string;
    sort?: 'created_at' | 'likes' | 'downloads' | 'name';
    order?: 'asc' | 'desc';
    limit?: number;
    offset?: number;
  }): Promise<FilterListResponse> {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.tag) query.set('tag', params.tag);
    if (params?.sort) query.set('sort', params.sort);
    if (params?.order) query.set('order', params.order);
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.offset) query.set('offset', String(params.offset));
    return fetchJSON<FilterListResponse>(`${API_BASE}/filters?${query}`);
  },

  // 특정 필터 조회 (다운로드 카운트 증가)
  async getFilter(id: string): Promise<Filter> {
    return fetchJSON<Filter>(`${API_BASE}/filters/${id}`);
  },

  // 새 필터 생성 (공유)
  async createFilter(data: {
    name: string;
    description?: string;
    author?: string;
    thumbnail?: string | null;
    filter_data: FilterData;
    tags?: string[];
  }): Promise<Filter> {
    return fetchJSON<Filter>(`${API_BASE}/filters`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // 필터 수정
  async updateFilter(id: string, data: Partial<{
    name: string;
    description: string;
    thumbnail: string | null;
    filter_data: FilterData;
    tags: string[];
  }>): Promise<Filter> {
    return fetchJSON<Filter>(`${API_BASE}/filters/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  // 필터 삭제
  async deleteFilter(id: string): Promise<void> {
    await fetchJSON<{ message: string }>(`${API_BASE}/filters/${id}`, {
      method: 'DELETE',
    });
  },

  // 좋아요
  async likeFilter(id: string): Promise<{ likes: number }> {
    return fetchJSON<{ likes: number }>(`${API_BASE}/filters/${id}/like`, {
      method: 'POST',
    });
  },

  // 태그 목록
  async getTags(): Promise<{ tags: string[] }> {
    return fetchJSON<{ tags: string[] }>(`${API_BASE}/tags`);
  },

  // 서버 연결 상태 확인
  async checkHealth(): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE}/`, { signal: AbortSignal.timeout(3000) });
      return res.ok;
    } catch {
      return false;
    }
  },
};
