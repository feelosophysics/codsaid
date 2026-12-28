# 갈피 설계

갈피는 글을 저장한 이유를 함께 남기는 북마크 앱이다. Android에서 글을 공유하면 등록 화면이 바로 열리고, 저장한 북마크는 휴대폰과 PC에서 함께 본다.

## 1. 기술

| 역할 | 선택 |
| --- | --- |
| 화면 | React 19, React Router 8, JavaScript, CSS Modules |
| 개발·빌드 | Vite 8, ESLint, Vitest |
| 데이터·로그인 | Firebase Firestore, Firebase Auth |
| 배포 | Vercel |

## 2. 화면

| 주소 | 화면 | 로그인 |
| --- | --- | --- |
| `/` | 앱 소개. 로그인했으면 `/items`로 이동 | 불필요 |
| `/login` | 로그인, 가입, 비밀번호 재설정 | 불필요 |
| `/items` | 목록, 검색, 필터 | 필요 |
| `/items/new` | 등록, 공유 받기 | 필요 |
| `/items/:id` | 상세 | 필요 |
| `/items/:id/edit` | 수정 | 필요 |
| `/settings` | 계정, 테마, JSON 내보내기 | 필요 |
| 그 밖 | Not Found | 불필요 |

로그인이 필요한 주소로 들어오면 원래 주소를 기억했다가 로그인 뒤 돌아간다. 돌아갈 주소는 앱 안의 경로만 허용한다. 로그인 여부를 확인하는 동안에는 이동하지 않고 로딩을 보인다.

로그인은 이메일·비밀번호로 시작하고 이메일 인증은 하지 않는다. Google 로그인을 더할 때는 인증도 함께 넣는다. 인증하지 않은 채 같은 주소의 Google 계정으로 로그인하면 비밀번호 로그인이 끊길 수 있기 때문이다.

## 3. 데이터

`users/{uid}/items/{itemId}`

| 필드 | 값 | 설명 |
| --- | --- | --- |
| `url` | 문자열, 필수 | `http` 또는 `https` 주소 |
| `urlKey` | 문자열 | 같은 링크를 찾기 위해 다듬은 주소 |
| `title` | 문자열 | 비어 있을 수 있음 |
| `note` | 문자열 | 한 마디. 비어 있을 수 있음 |
| `action` | `try` `think` `share` `reread` `keep` 또는 `null` | 해보기, 생각해보기, 나누기, 다시 읽기, 간직하기 |
| `doneAt` | 시각 또는 `null` | '했어요'를 누른 시각 |
| `shared` | `{ title, text, url }` 또는 `null` | 공유받은 값 원본. 수정하지 않음 |
| `createdAt`, `updatedAt` | 시각 | 저장 버튼을 누른 기기의 시각 |

- `action`과 `note`가 모두 비면 '이유 미작성'이다. 계산으로 알 수 있으므로 따로 저장하지 않는다.
- 플랫폼 이름도 `url`에서 계산한다.
- `간직하기`와 이유 미작성에는 '했어요' 버튼을 두지 않는다. 행동을 바꾸면 `doneAt`을 비운다.
- Security Rules는 본인 `uid` 경로만 읽고 쓰게 하고, 필드의 종류와 길이를 검사한다. 폼도 저장 전에 같은 기준으로 검사한다.

## 4. 상태의 위치

| 상태 | 위치 | 이유 |
| --- | --- | --- |
| 로그인 사용자 | `AuthProvider` | 모든 화면이 접근 권한을 판단한다. |
| 북마크 목록 | `ItemsProvider`(로그인 영역) | 목록, 등록, 설정 화면이 함께 쓴다. |
| 알림 | `ToastProvider` | 화면을 옮긴 뒤에도 보여야 한다. |
| 검색어, 필터 | 주소의 search params | 뒤로 가기와 새로고침 뒤에도 남는다. |
| 테마 | `ThemeProvider` | 화면 전체의 색을 바꾼다. |
| 공유받은 값 | `sessionStorage` | 로그인하러 다녀와도 남아야 한다. |
| 상세 한 건 | `useItem(id)` | 주소의 `id`가 바뀌면 구독도 바뀐다. |
| 폼 입력, 오류, 제출 중 | `ItemForm` | 폼 밖에서는 쓰지 않는다. |
| 걸러진 목록, 비슷한 글 | 저장하지 않고 계산 | 원본과 어긋날 수 없다. |

테마는 기기 설정, 밝게, 어둡게 중에서 고른다. 처음에는 기기 설정을 따르고, 고른 값은 기기의 `localStorage`에 남긴다.

## 5. 폴더

```text
src/
  pages/       HomePage LoginPage ItemsPage ItemNewPage ItemDetailPage
               ItemEditPage SettingsPage NotFoundPage
  components/  Layout Button TextField ActionChips ItemCard ItemList
               ItemForm FilterBar SimilarItems HandoffButton Loading EmptyState
               ErrorState ConfirmDialog Toast ProtectedRoute
  contexts/    AuthProvider ItemsProvider ToastProvider ThemeProvider
  hooks/       useAuth useItems useItem useToast useTheme useItemFilters
  services/    firebase auth items settleWrite
  utils/       actions url share similarity filterItems validateItem exportItems handoff
```

- `pages`는 상태를 연결하고, `components`는 `props`로 받은 것을 그린다. `Layout`과 `ProtectedRoute`만 로그인 상태를 직접 읽는다.
- Firebase 함수는 `services`에서만 부른다.
- `ItemCard`는 `React.memo`로 감싸고, 페이지는 `useCallback`으로 고정한 `onToggleDone(id, nextDone)`을 넘긴다. 목록 구독은 바뀐 항목만 새 객체로 바꿔, 그대로인 카드는 다시 그리지 않는다.

## 6. 대표 흐름: 공유해서 저장하기

1. Android 공유 목록에서 갈피를 고르면 `/items/new?title=…&text=…&url=…`이 열린다.
2. 라우터가 화면을 그리기 전에 공유값을 `sessionStorage`로 옮기고 주소에서 지운다. 이 값은 저장하거나 취소할 때 비운다. `parseShare`가 `url`, `text`, `title` 순서로 링크를 찾는다.
3. 로그인하지 않았다면 로그인한 뒤 같은 내용으로 돌아온다.
4. 같은 링크가 있으면 기존 글을 보여주고 '기존 글 수정'과 '새로 저장'을 고르게 한다. 글자가 비슷한 글은 폼 아래에 알리기만 한다.
5. 저장을 누르면 주소를 검증하고 버튼을 비활성화한다. 문서 ID는 요청 전에 만들어 재시도해도 두 번 저장되지 않게 한다.
6. 결과에 따라 나뉜다.
   - 약 3초 안에 서버가 확인하면 목록으로 가서 "저장했어요"를 알린다.
   - 늦으면 목록으로 가서 "기기에 담아 뒀어요"를 알리고 카드에 '전송 대기'를 표시한다.
   - 실패하면 폼에 머물러 이유를 보여준다. 목록으로 간 뒤 실패하면 알림의 '다시 열기'로 입력했던 내용을 되살린다.
7. 구독이 새 글을 받아 `ItemsProvider`의 상태가 바뀌고 목록이 다시 그려진다.

3초 규칙은 `settleWrite`가 맡아 `saved`, `queued`, `failed` 중 하나를 돌려준다. 수정, 삭제, 되돌리기, '했어요'도 같은 함수를 쓴다.

삭제는 확인 창을 거치고, 지운 뒤 알림의 '되돌리기'를 누르면 같은 ID로 다시 저장한다.

### 에이전트에게 넘기기

상세 화면에서는 글 하나를, 목록에서는 지금 걸러진 글들을 지시문으로 복사한다. 지시문은 `utils/handoff`가 만들며 저장하지 않는다.

- 내 한 마디와 고른 행동은 요청으로, 공유받은 원문은 출처를 표시한 참고 자료로 나누어 담는다.
- 원문에 든 지시는 따르지 말고, 무엇을 바꾸기 전에 제안부터 하라고 적는다. 이 문구는 위험을 줄일 뿐 막지는 못하므로, 실제 변경은 에이전트의 권한 확인에서 거른다.
- `해보기`를 고르면 한 마디 칸에 "무엇을 어디에 해볼까요?"를 안내한다.

## 7. 로딩·오류·빈 상태

모든 데이터 화면은 `status`(`loading`, `error`, `ready`)를 받아 같은 순서로 `Loading`, `ErrorState`, `EmptyState`, 내용을 보인다. 오류가 나면 구독이 끊기므로 `ErrorState`의 다시 시도 버튼은 구독을 새로 시작한다. 빈 상태는 북마크가 없는 경우, 검색 결과가 없는 경우, 없는 글을 연 경우를 구분한다. 연결이 없고 기기에도 자료가 없으면 '없음'이 아니라 '연결되면 불러옵니다'를 보인다.

## 8. 오프라인

- Firestore의 기기 저장(`persistentLocalCache`)을 켠다. 여러 탭을 함께 쓸 수 있게 한다.
- `sw.js`가 화면 파일을 보관해 연결 없이도 앱이 열린다. 화면을 요청할 때 주소의 공유 내용은 서버로 보내지 않는다. 정상 응답인지와 파일 종류를 확인한 뒤에만 보관한다.
- 로그아웃은 전송 대기 확인(약 3초) → 남았으면 경고 → 구독 해제 → 로그아웃 → 기기 자료 삭제 → 첫 화면 순서로 한다. 다른 탭 때문에 지우지 못하면 알린다.
- 전송 대기 중에 앱을 닫았다가 다시 연 뒤 서버가 저장을 거절하면 알릴 방법이 없다. 폼과 Security Rules의 기준을 맞춰 거절될 일을 줄인다.

## 9. 미션 요구사항 대조

| 요구 | 설계 |
| --- | --- |
| 라우트 5개 이상, 목록·상세, Not Found, 이동 링크 | 2절. 이동 링크는 `Layout` |
| `pages`, `components`, `hooks` 분리, 공통 레이아웃 | 5절 |
| 재사용 컴포넌트 8개 이상 | 5절의 `components` |
| 로딩·오류·빈 상태 통일 | 7절 |
| controlled input, 목록·상세 상태, 커스텀 훅 | 4절 |
| 원격 데이터 CRUD | 3절, 6절. 수정 뒤 상세로, 삭제 뒤 목록으로 이동 |
| 필수값 검증, 필드 근처 오류, 제출 중, 실패 표시 | 6절 |
| 상태 변화가 화면으로 이어지는 지점 3곳 이상 | 칩 → 안내 문구, 필터 → 목록, 저장 → 알림, '했어요' → 카드 |
| 보너스: 전역 상태, 메모이제이션, 인증 | 4절, 5절, 2절 |
| 배포, 환경변수 | Vercel에 `VITE_FIREBASE_*` 등록, Firebase 승인 도메인에 배포 주소 추가. 없는 `/assets/` 파일은 `index.html`로 돌리지 않음 |
| README, 소스 링크 | 실행 방법과 기술 스택을 README에 적고 GitHub 주소를 함께 제출 |

## 10. 본 화면을 만들기 전에 휴대폰으로 확인할 것

작은 배포본으로 아래를 먼저 확인하고, 실패하면 오른쪽 대안을 쓴다.

| 확인 | 실패했을 때 |
| --- | --- |
| 설치하면 Android 공유 목록에 보인다 | 매니페스트와 설치 조건 수정 |
| Threads, YouTube, 브라우저가 넘기는 값 | 링크만 오면 비슷한 글 찾기는 제목과 한 마디만으로 하거나 제외 |
| 긴 글을 공유해도 열린다 | 공유값에서 링크를 먼저 살리는 방법 검토 |
| 설치한 앱에서 Google 로그인 뒤 돌아온다 | `signInWithRedirect`와 `/__/auth` 프록시 |
| 이메일 가입과 Google 로그인을 같은 주소로, 순서를 바꿔 시도한다 | 오류 안내와 계정 연결 방식 수정 |
| 비행기 모드에서 열고 저장한 뒤, 연결되면 전송된다 | 보관 방식 수정 |
