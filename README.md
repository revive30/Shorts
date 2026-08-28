# SHORTORY — Shopping Shorts

Vercel 배포용 Next.js 프로젝트입니다.

## GitHub에 올릴 파일
압축을 푼 뒤 `shorts-shopping-clean` 폴더 자체가 아니라
그 안의 파일/폴더를 GitHub 저장소 루트에 올리세요.

루트 구조:
- app/
- public/
- package.json
- .gitignore
- README.md

## Vercel
1. GitHub 저장소에 Commit
2. Vercel → Add New → Project
3. 해당 GitHub 저장소 선택
4. Framework Preset: Next.js (자동 감지)
5. Root Directory: 비워둠
6. Deploy

환경변수는 현재 필요 없습니다.
