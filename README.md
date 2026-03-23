# 📈 StockOS — 미국주식 대시보드 (고급형)

**React 18 + TypeScript + FastAPI + TradingView Lightweight Charts**

---

## 빠른 시작 (3단계)

### 1. 백엔드 실행
```bash
cd backend

# 패키지 설치 (최초 1회)
pip install -r requirements.txt

# 서버 시작 (포트 8000)
python main.py
```
→ http://localhost:8000/health 확인

### 2. 프론트엔드 실행
```bash
cd frontend

# 패키지 설치 (최초 1회)
npm install

# 개발 서버 시작 (포트 5173)
npm run dev
```
→ http://localhost:5173 자동으로 열림

### 3. 사용
- 검색창에 티커 입력 (예: NVDA, AAPL, PLTR)
- Cmd+K / Ctrl+K 로 어디서든 검색창 포커스

---

## 기능 목록

### 상단 티커 테이프
| 항목 | 데이터 |
|------|--------|
| S&P500, Nasdaq, Dow, Russell2K | 4대 지수 |
| VIX | 공포지수 |
| 10Y 금리 | 미국 국채 10년물 |
| SPY, QQQ, IWM, SOXX | 대표 ETF |
| ₩/USD | 원달러 환율 |

### 검색
- 티커/회사명 자동완성
- 최근 검색어 자동 저장 (localStorage)
- 인기 종목 빠른 접근
- Cmd+K 글로벌 단축키

### 관심종목 사이드바
- 추가/삭제
- 실시간 가격 + 등락률 표시 (30초 폴링)
- localStorage 영속 저장

### 홈 화면
- 히어로 검색창
- 시장 지수 10개 카드
- 섹터 히트맵 (색상 강도 = 등락폭)

### 종목 상세
- 현재가 + 등락 + 시간외 거래 (프리/애프터마켓)
- 장 상태 실시간 표시 (정규장/프리/애프터/마감)
- 실적 발표일 D-day 배지
- 관심종목 추가/해제

### 차트 (TradingView Lightweight Charts)
- 캔들스틱 / 라인 전환
- 기간: 1D / 5D / 1M / 6M / 1Y / 5Y
- 이동평균선 MA20 / MA60 / MA120 선택
- 비교 차트 (최대 3개 종목 정규화 비교)
- 거래량 히스토그램

### 지표 사이드 패널
- 시가총액, 거래량, 52주 고/저, 베타
- PER(TTM/Forward), PSR, PBR, EPS
- 애널리스트 목표가 + 상승여력
- 배당수익률, 배당락일

### 분석 탭 (개요)
- 성장성 / 수익성 / 밸류에이션 / 모멘텀 스코어 게이지
- 핵심 포인트 자동 생성 (실적일, PER 해석, 성장률, 52주 위치, 목표가)

### 재무 탭
- 매출성장률, 영업이익률, 순이익률, ROE, ROA
- 총현금, 총부채, 부채비율, 유동비율, EV/Revenue, EV/EBITDA

### 뉴스 탭
- Yahoo Finance 뉴스 피드 (최신 8개)
- 썸네일 + 출처 + 시간 표시

---

## 기술 스택

| 영역 | 기술 |
|------|------|
| 프레임워크 | React 18 + TypeScript |
| 빌드 | Vite 8 |
| 라우팅 | React Router v6 |
| 서버 상태 | TanStack Query v5 |
| 클라이언트 상태 | Zustand |
| 스타일 | Tailwind CSS v3 |
| 애니메이션 | Framer Motion |
| 차트 | TradingView Lightweight Charts v5 |
| 아이콘 | Lucide React |
| 백엔드 | FastAPI + uvicorn |
| 데이터 | yfinance (Yahoo Finance) |
| 캐시 | cachetools (TTLCache) |

---

## API 엔드포인트

```
GET /health                        상태 확인
GET /api/market/overview           시장 지수 전체
GET /api/market/sectors            섹터 히트맵
GET /api/search?q=NVDA             종목 검색
GET /api/quote/{ticker}            현재가 + 시간외
GET /api/fundamentals/{ticker}     재무 지표 전체
GET /api/chart/{ticker}?period=6M  OHLCV 차트
GET /api/chart/compare?tickers=NVDA,QQQ&period=6M  비교 차트
GET /api/news/{ticker}             뉴스 피드
```

---

## 폴더 구조

```
stockapp/
├── backend/
│   ├── main.py          FastAPI 앱 + 전체 엔드포인트
│   └── requirements.txt
│
└── frontend/
    └── src/
        ├── types/       TypeScript 타입 정의
        ├── services/    API 클라이언트 (axios)
        ├── utils/       포맷 유틸
        ├── stores/      Zustand 스토어
        ├── hooks/       TanStack Query 훅
        ├── components/
        │   ├── layout/  TopBar, Sidebar
        │   ├── search/  SearchBar
        │   └── stock/   TVChart
        └── pages/
            ├── HomePage.tsx
            └── StockPage.tsx
```

---

## 다음 단계 (Phase 3)

- [ ] 관심종목 테이블 전체 뷰 (`/watchlist`) — 평단가/수익률 입력
- [ ] 실적/FOMC 이벤트 캘린더
- [ ] 섹터 상세 페이지
- [ ] FMP API 연동 (더 풍부한 재무 데이터)
- [ ] AI 종목 분석 코멘트 (Anthropic API)
- [ ] PWA 설치 지원

---

## 주의사항

- Yahoo Finance 데이터는 약 15분 지연됩니다
- 서버 없이 프론트만 실행하면 데이터가 표시되지 않습니다
- 백엔드(8000)와 프론트(5173)를 **동시에** 실행해야 합니다
