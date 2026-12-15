# Suna_job

## 꿈뜰 · 우리 반 꿈마을

중학생 진로 수업(4교시)용 웹앱. 결과물은 반 마을 현수막과 학생별 정원 QR.

| 폴더 | 내용 |
|---|---|
| `kkum-garden/` | 앱 전체 코드 (배포 버전 42 + 2026-12-14 수정본). 수정 내역은 `kkum-garden/수정내역.txt` |
| `docs/` | 앱 평가와 정정, 수정 요청문, 테스트 화면, 테스트 스크립트 |

### 로컬 실행 (Node.js 22.13 이상)

```sh
cd kkum-garden
npm ci
npm run build
npx wrangler d1 execute site-creator-d1 --config dist/server/wrangler.json --local --persist-to .wrangler/state --file LOCAL-INIT.sql   # 처음 한 번만
npm run start
```

서버 주소 뒤에 `/teacher.html`(선생님) 또는 `/class.html?r=반코드`(학생)를 붙여 엽니다.

`public/course39.js`, `public/class.html`, `public/simulation.html`은 빌드 때 `scripts/classroom.mjs`가 다시 만듭니다. 고칠 때는 `public/*.js`의 개별 모듈과 `lib/`, `app/globals.css`를 고치세요.

## 배포 (Firebase)
GitHub에 올리면 Firebase로 자동 배포돼요. 처음 준비는 [`kkum-garden/FIREBASE_배포안내.md`](kkum-garden/FIREBASE_배포안내.md)를 보세요.
