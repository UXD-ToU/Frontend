# ToU 프론트엔드

React, TypeScript, styled-components, Vite 기반 모바일 웹입니다.

```sh
npm ci
npm run dev
npm run build
```

Vercel 프로젝트의 Root Directory는 `To.U`로 설정합니다. `vercel.json`의 SPA 리라이트로 화면 주소에 직접 접속할 수 있습니다.

| 화면 | 경로 |
| --- | --- |
| 메인 | `/` |
| 링크 입력 | `/gifts/link` |
| 상품 등록 | `/gifts/new` |
| 친구 선택 | `/gifts/new/friends` |
| 최근 토너먼트 | `/tournaments` |

사진이나 상품 URL을 입력하면 `src/mock.ts`의 목 분석으로 상품 폼을 채웁니다. 친구를 선택하고 등록한 선물은 위시리스트에서 확인할 수 있습니다. 데이터는 현재 페이지 세션의 메모리에 저장되며 새로고침하면 초기화됩니다.
