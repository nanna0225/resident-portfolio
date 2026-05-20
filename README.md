# Resident Training Portfolio Manager

신경외과·척추 전공의 수련 포트폴리오 관리 시스템

## 기술 스택

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **Auth**: NextAuth.js v5 + Google OAuth
- **Database**: Google Sheets API (Mock 모드 포함)
- **Storage**: Google Drive API (Mock 모드 포함)

## 빠른 시작 (Mock 모드)

Node.js가 설치되어 있지 않다면 먼저 설치하세요.

```bash
# 1. Node.js 설치 (nvm 권장)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
nvm install 20
nvm use 20

# 2. 프로젝트 폴더로 이동
cd /Users/nannawoo/Desktop/resident-portfolio

# 3. 의존성 설치
npm install

# 4. 환경 변수 설정
cp .env.local.example .env.local
# .env.local 파일에서 NEXTAUTH_SECRET을 설정:
# openssl rand -base64 32

# 5. 개발 서버 실행
npm run dev
```

브라우저에서 http://localhost:3000 접속 → Mock 모드로 Google 로그인 없이 바로 사용 가능

## Google OAuth 설정 (실제 배포 시)

### 1. Google Cloud Console 프로젝트 생성

1. [Google Cloud Console](https://console.cloud.google.com/) 접속
2. 새 프로젝트 생성 (예: `resident-portfolio`)

### 2. OAuth 2.0 설정

1. **APIs & Services** → **Credentials** → **Create Credentials** → **OAuth client ID**
2. Application type: **Web application**
3. Authorized redirect URIs:
   - 개발: `http://localhost:3000/api/auth/callback/google`
   - 프로덕션: `https://your-domain.com/api/auth/callback/google`
4. Client ID와 Client Secret을 `.env.local`에 입력

### 3. Google Sheets API 활성화

1. **APIs & Services** → **Library** → **Google Sheets API** 검색 → Enable
2. **Google Drive API** 검색 → Enable

### 4. 서비스 계정 생성

1. **APIs & Services** → **Credentials** → **Create Credentials** → **Service account**
2. 서비스 계정 생성 후 **키 추가** → JSON 다운로드
3. JSON 파일을 한 줄로 변환:
   ```bash
   cat service-account.json | jq -c . 
   ```
4. `.env.local`의 `GOOGLE_SERVICE_ACCOUNT_KEY`에 붙여넣기

### 5. Google Sheets 설정

1. Google Sheets에서 새 스프레드시트 생성
2. 서비스 계정 이메일에 편집 권한 부여
3. URL에서 Sheets ID 복사 → `.env.local`의 `GOOGLE_SHEETS_ID`에 입력

### 6. Google Drive 설정

1. Google Drive에서 포트폴리오 폴더 생성
2. 서비스 계정 이메일에 편집 권한 부여
3. 폴더 ID 복사 (URL의 folders/ 뒤 부분) → `.env.local`의 `GOOGLE_DRIVE_FOLDER_ID`에 입력

## 환경 변수

`.env.local.example`을 참고하여 `.env.local` 파일을 생성하세요.

| 변수 | 설명 |
|------|------|
| `NEXTAUTH_URL` | 앱 URL (로컬: http://localhost:3000) |
| `NEXTAUTH_SECRET` | NextAuth 암호화 키 (필수) |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret |
| `GOOGLE_SHEETS_ID` | Google Sheets 문서 ID |
| `GOOGLE_DRIVE_FOLDER_ID` | Drive 업로드 폴더 ID |
| `GOOGLE_SERVICE_ACCOUNT_KEY` | 서비스 계정 JSON (한 줄) |
| `ALLOWED_EMAILS` | 접근 허용 이메일 (콤마 구분) |
| `NEXT_PUBLIC_USE_MOCK` | `true`이면 Mock 모드 |

## 프로젝트 구조

```
resident-portfolio/
├── app/
│   ├── (auth)/login/          # 로그인 페이지
│   ├── (app)/                 # 인증된 앱 레이아웃
│   │   ├── dashboard/         # 전공의 현황 대시보드
│   │   ├── daily-log/         # 일일 로그 CRUD
│   │   ├── operations/        # 수술/시술 기록
│   │   ├── research/          # 연구 진행 현황
│   │   ├── presentations/     # 학술 발표
│   │   ├── vacation/          # 휴가/공가
│   │   ├── feedback/          # 피드백 & 월간 평가
│   │   └── files/             # Google Drive 파일
│   └── api/                   # REST API 라우트
├── components/
│   ├── ui/                    # 기본 UI 컴포넌트
│   ├── layout/                # MobileNav, TopBar, PageHeader
│   ├── dashboard/             # ResidentCard
│   ├── daily-log/             # DailyLogForm, DailyLogList
│   ├── operations/            # OperationForm, ProcedureForm
│   └── shared/                # FeedbackBox, FileUpload, DataTable, etc.
├── lib/
│   ├── googleSheets.ts        # Sheets API 추상화 + Mock
│   ├── googleDrive.ts         # Drive API 추상화 + Mock
│   ├── auth.ts                # NextAuth 설정
│   ├── seed.ts                # 샘플 데이터 (전공의 4명)
│   └── utils.ts               # 유틸리티 함수
└── types/index.ts             # TypeScript 인터페이스
```

## 사용자 계정 (Mock 모드)

| 역할 | 이메일 |
|------|--------|
| Resident A | resident.a@hospital.com |
| Resident B | resident.b@hospital.com |
| Resident C | resident.c@hospital.com |
| Resident D | resident.d@hospital.com |
| Professor | professor@hospital.com |

Mock 모드(`NEXT_PUBLIC_USE_MOCK=true`)에서는 실제 Google 계정 없이도 접근 가능합니다.

## 배포

### Vercel

```bash
npm install -g vercel
vercel --prod
```

Vercel 환경 변수에 `.env.local`의 내용을 모두 추가하세요.

## Google Sheets를 실제 DB로 교체하는 방법

현재 `lib/googleSheets.ts`는 Mock 어댑터를 사용합니다.
실제 Google Sheets API로 교체하려면:

1. `googleapis` 패키지로 실제 어댑터 구현
2. `lib/googleSheets.ts` 하단의 `export const db = ...` 부분에서 `mockAdapter` → `realAdapter`로 교체
3. Google Sheets에 각 탭(Residents, DailyLogs, Operations, ...) 생성
4. 환경 변수 설정 후 `NEXT_PUBLIC_USE_MOCK` 제거 또는 `false`로 설정
