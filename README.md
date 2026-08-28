# SHORTORY v3 — 실제 YouTube 검색 버전

## 실제 동작
- 상품명/키워드 입력
- YouTube Data API v3로 실제 영상 검색
- 조회수 기준 정렬
- 3분 이하 영상 필터
- 실제 썸네일 / 제목 / 채널 / 조회수 / 영상 길이 표시
- YouTube iframe 미리보기
- 레퍼런스 다중 선택

## 필수 설정
Google Cloud Console에서 `YouTube Data API v3`를 활성화하고 API Key를 발급받습니다.

Vercel:
Project → Settings → Environment Variables
- Name: `YOUTUBE_API_KEY`
- Value: 발급받은 키

저장 후 Redeploy 하면 됩니다.

## 다음 단계
선택한 실제 YouTube 영상의 제목/자막/구조를 AI가 분석하도록 연결합니다.
