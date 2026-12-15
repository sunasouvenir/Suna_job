# 꿈뜰 Firebase 배포 안내

GitHub에 올리면 **자동으로 Firebase에 배포**돼요. 처음 한 번만 아래 준비를 해 주세요.
배포가 끝나면 주소는 `https://프로젝트ID.web.app` 이에요.

## 1. Firebase 프로젝트 만들기 (한 번만)
1. https://console.firebase.google.com → **프로젝트 추가** (이름 예: `kkum-garden`). 애널리틱스는 꺼도 돼요.
2. 왼쪽 아래 **업그레이드** → **Blaze(종량제)** 선택, 카드 등록.
   - 예산 알림을 꼭 걸어 두세요(예: 월 5,000원). 한 반 수업 기준 하루 수백 원 정도 예상이에요.
3. **빌드 → Firestore Database → 데이터베이스 만들기**
   - 위치: `asia-northeast3 (서울)`, **프로덕션 모드**로 시작
4. 화면 맨 위 ⚙️ **프로젝트 설정 → 일반**에서 **프로젝트 ID**를 확인해 두세요.

> 웹 앱 등록(firebaseConfig)이나 로그인(Authentication)은 필요 없어요. 화면은 Firebase에 직접 접근하지 않고 서버 함수(`/api`)만 불러요.

## 2. 서비스 계정 키 만들기 (GitHub가 대신 배포하려면 필요)
1. ⚙️ **프로젝트 설정 → 서비스 계정 → 새 비공개 키 생성** → JSON 파일이 내려받아져요.
   - 이 파일은 비밀번호와 같아요. 채팅·카톡·저장소에 올리지 마세요.
2. https://console.cloud.google.com/iam-admin/iam (같은 프로젝트 선택) → 목록에서
   `firebase-adminsdk-…@프로젝트ID.iam.gserviceaccount.com` 줄의 ✏️ → **역할 추가**:
   - `편집자(Editor)`
   - `Cloud Functions 관리자`
   - `Cloud Run 관리자`
   - `서비스 계정 사용자`

## 3. GitHub에 키와 프로젝트 ID 넣기
저장소 → **Settings → Secrets and variables → Actions**
- **Secrets** 탭 → New repository secret
  - 이름 `FIREBASE_SERVICE_ACCOUNT`, 값: 1-2에서 받은 JSON 파일 내용 전체를 붙여넣기
- **Variables** 탭 → New repository variable
  - 이름 `FIREBASE_PROJECT_ID`, 값: 프로젝트 ID

## 4. 배포
- `kkum-garden/` 안의 내용이 `main` 브랜치(또는 작업 브랜치)에 올라가면 자동으로 배포돼요.
- 처음에는 GitHub → **Actions → Firebase 배포 → 가장 최근 실행 → Re-run all jobs** 를 눌러도 돼요.
- 끝나면 실행 화면 맨 아래에 `배포 완료 → https://….web.app` 이 보여요.

## 구조 (참고)
| 부분 | 하는 일 |
|---|---|
| Firebase Hosting | `public/` 화면 파일(class.html, course39.js, 그림) |
| 함수 `api` (서울) | `POST /api` 처리. 서버 코드는 `app/api/core.ts` 그대로 사용 |
| Firestore | 반마다 `rooms/{반}/rows` 에 표의 행을 저장, 그림은 `rooms/{반}/pictures` |

- 함수는 반 데이터를 메모리의 작은 SQLite로 처리하고, 바뀐 행만 Firestore에 저장해요(읽기 비용이 거의 없음).
- 함수는 한 대(`maxInstances: 1`)로 돌아가요. 혹시 잠깐 두 대가 되어도 `epoch` 번호로 옛 데이터를 쓰지 않게 막아요.
- 처음 요청은 서버가 깨어나느라 2~3초 걸릴 수 있어요. 수업 전에 선생님 화면을 한 번 열어 두면 좋아요.

## 내 컴퓨터에서 미리 돌려 보기(선택)
```
cd kkum-garden/functions && npm ci && npm run build && cd ..
node scripts/classroom.mjs
npx firebase-tools@13 emulators:start --project demo-kkum --only hosting,functions,firestore
```
→ http://127.0.0.1:5000 (Java 21 필요)
