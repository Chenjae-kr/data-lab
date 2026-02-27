# InstaFilter Studio

인스타스토리 업로드용 사진 필터 제작 웹앱입니다. 사용자는 필터를 선택/생성하고 자신의 사진에 적용한 후, 완성된 사진을 인스타그램으로 바로 공유할 수 있습니다.

## 🎨 프로젝트 구조

```
data-lab/
├── insta-filter-studio/      # 메인 웹앱 (React + TypeScript + TailwindCSS)
│   ├── client/               # 프론트엔드
│   │   ├── src/
│   │   │   ├── pages/        # 페이지 컴포넌트
│   │   │   ├── components/   # UI 컴포넌트
│   │   │   ├── contexts/     # 상태 관리 (FilterContext)
│   │   │   ├── lib/          # 유틸리티 함수
│   │   │   └── index.css     # 글로벌 스타일 (Playfair Display + DM Sans)
│   │   └── public/           # 정적 파일
│   └── package.json
│
└── filter-share-server/      # 필터 공유 서버 (FastAPI + SQLite)
    ├── main.py               # FastAPI 애플리케이션
    ├── requirements.txt      # Python 의존성
    └── filters.db            # SQLite 데이터베이스
```

## ✨ 주요 기능

### 1. 필터 조정 (Filter Adjustment)
- **10가지 필터 슬라이더**: 밝기, 대비, 채도, 색조, 블러, 세피아, 흑백, 비네트, 그레인, 오버레이
- **실시간 프리뷰**: 캔버스에서 즉시 필터 효과 확인
- **9:16 스토리 형식**: 1080×1920px 자동 조정

### 2. 필터 생성 (Filter Creator)
- **커스텀 필터 저장**: 현재 조정값을 이름, 설명, 태그와 함께 저장
- **로컬 저장**: 브라우저 LocalStorage에 저장
- **서버 공유**: FastAPI 필터 공유 서버에 업로드
- **자동 썸네일 생성**: 현재 이미지 또는 추상 그라디언트 썸네일 자동 생성

### 3. 필터 공유 (Filter Sharing)
- **필터 목록 조회**: 공유 서버에서 6개 샘플 필터 제공
- **검색 & 태그 필터링**: 필터명 검색 및 태그별 분류
- **필터 미리보기**: 각 필터의 색감을 시각적으로 표현
- **좋아요 & 즐겨찾기**: 필터 평가 및 빠른 접근

### 4. 텍스트/스티커 오버레이 (Overlay Editor)
- **텍스트 추가**: 캔버스에 텍스트 입력 및 드래그 배치
- **이모지 추가**: 16개 프리셋 이모지 선택
- **스타일 조정**: 글자 크기, 색상, 투명도, 회전, 레이어 순서 조절
- **드래그 이동**: 마우스로 오버레이 위치 자유롭게 조정

### 5. 내보내기 (Export)
- **JPG 다운로드**: 1080×1920 해상도로 다운로드
- **클립보드 복사**: 이미지 직접 복사
- **Web Share API**: 기본 공유 기능
- **인스타그램 딥링크**: 인스타그램 앱으로 직접 공유

## 🚀 기술 스택

### 프론트엔드
- **React 19** + TypeScript
- **TailwindCSS 4** + shadcn/ui
- **Fabric.js**: 캔버스 조작 (향후 고급 기능용)
- **Wouter**: 클라이언트 라우팅
- **Sonner**: 토스트 알림

### 백엔드 (필터 공유 서버)
- **FastAPI**: REST API 서버
- **SQLite**: 경량 데이터베이스
- **Pydantic**: 데이터 검증

### 디자인 철학
- **에디토리얼 매거진 다크 테마**
- 색상: 순수 블랙(`#080808`) + 오프화이트(`#F5F0EB`) + 일렉트릭 옐로우(`#FFE500`)
- 폰트: Playfair Display (헤더) + DM Sans (UI)
- 비대칭 3단 레이아웃: 필터 패널 (40%) | 캔버스 (60%) | 내보내기 패널

## 📦 설치 및 실행

### 필터 공유 서버 실행
```bash
cd filter-share-server
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

### 웹앱 개발 서버 실행
```bash
cd insta-filter-studio
pnpm install
pnpm dev
```

브라우저에서 `http://localhost:3000` 접속

## 🎯 사용 흐름

1. **사진 업로드** → 9:16 스토리 형식으로 자동 조정
2. **필터 선택 또는 생성** → 실시간 프리뷰로 확인
3. **텍스트/스티커 추가** (선택사항) → 캔버스에 드래그 배치
4. **내보내기** → JPG 다운로드 또는 인스타그램 공유

## 🔗 API 엔드포인트 (필터 공유 서버)

| 메서드 | 엔드포인트 | 설명 |
|--------|-----------|------|
| GET | `/filters` | 필터 목록 조회 (검색, 태그 필터링 지원) |
| GET | `/filters/{id}` | 특정 필터 조회 (다운로드 카운트 증가) |
| POST | `/filters` | 새 필터 생성 |
| POST | `/filters/{id}/like` | 필터 좋아요 |
| GET | `/health` | 서버 상태 확인 |

## 📝 라이센스

MIT

## 👨‍💻 개발자

Manus AI Agent
