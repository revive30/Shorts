# SHORTORY v3 — 실제 YouTube 검색 버전

## 실제 동작
- 상품명/키워드 입력
- YouTube Data API v3로 실제 영상 검색
- 조회수 기준 정렬
- 3분 이하 영상 필터
- 실제 썸네일 / 제목 / 채널 / 조회수 / 영상 길이 표시
- YouTube iframe 미리보기
- 레퍼런스 다중 선택
- 선택 영상의 제목/설명/조회수/길이 및 공개 자막 기반 분석
- 공통 후킹/키워드/CTA/구조 추출 및 쇼츠 대본 초안 생성

## 필수 설정
Google Cloud Console에서 `YouTube Data API v3`를 활성화하고 API Key를 발급받습니다.

Vercel:
Project → Settings → Environment Variables
- Name: `YOUTUBE_API_KEY`
- Value: 발급받은 키

저장 후 Redeploy 하면 됩니다.

## 분석 방식
선택한 영상(최대 6개)의 최신 메타데이터와 사용 가능한 공개 자막을 불러와 분석합니다.
공개 자막이 없는 영상은 제목과 설명을 중심으로 분석하며, 결과에서 분석 소스를 구분합니다.
