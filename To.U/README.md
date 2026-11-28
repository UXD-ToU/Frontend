# To.U 웹 프론트 (React + styled-components)

```bash
npm install
npm run dev     # 개발 서버
npm run build   # 타입 검사 + 빌드
```

## Vercel
Project Settings → Root Directory 를 `To.U` 로 지정합니다. (`vercel.json` 에 SPA rewrite 포함)

## 구조
- `src/pages` 화면 / `src/components` 공용 컴포넌트
- `src/api` 목 API — 백엔드 연동 시 `index.ts` 내부만 교체
- `src/styles/theme.ts` 디자인 토큰
- `public/figma` 피그마 에셋

`html/`, `css/`, `js/`, `components/`, `assets/` 는 기존 바닐라 버전이며 React 앱에서 사용하지 않습니다.
