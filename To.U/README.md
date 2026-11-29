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

홈에서 사진을 선택하면 첫 사진 한 장을 백엔드의 `POST /api/v1/gifts/analyze`에 보냅니다.
Google Cloud Vision에서 일치하는 이미지가 있는 상품 페이지를 찾고, 확인한 상품명·가격·브랜드를 등록 폼에 채웁니다.
선택한 사진은 최대 5장까지 등록 폼에 유지합니다. 상품 정보를 가져오지 못하면 직접 입력할 수 있습니다.
상품 URL 입력은 목 분석으로 상품 폼을 채웁니다.

로컬 개발 시 사진 분석 서버 주소는 기본으로 `http://127.0.0.1:8000`을 사용합니다.
백엔드에서 Google Cloud Vision API와 ADC를 설정하고, 조회할 쇼핑몰 호스트를 `TOU_PRODUCT_HOSTS`에 지정하세요.
Vercel에서는 환경변수 `VITE_API_BASE_URL`에 백엔드 주소를 추가하고, 백엔드의 `TOU_CORS_ORIGINS`에 프론트 주소를 등록하세요.

위시리스트 선물 상세에서 **쿠팡 검색 결과 보기**를 누르면 저장된 상품명으로 쿠팡 검색 결과가 열립니다. 친구를 선택하고 등록한 선물은 위시리스트에서 확인할 수 있습니다. 데이터는 현재 페이지 세션의 메모리에 저장되며 새로고침하면 초기화됩니다.
