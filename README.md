# Swagger Merge Tool

Swagger/OpenAPI 명세를 하나의 YAML 파일로 병합하는 웹 기반 도구입니다.

## 주요 기능

- ✅ **다양한 입력 방식 지원**: URL, 파일 업로드, 직접 입력
- ✅ **프레임워크별 관리**: 여러 마이크로서비스의 API를 독립적으로 관리
- ✅ **시각적 YAML 뷰어**: 접기/펴기 가능한 계층 구조
- ✅ **즉시 다운로드**: 병합된 결과를 api.yaml 파일로 다운로드
- ✅ **반응형 디자인**: 데스크톱, 태블릿, 모바일 모두 지원

## 기술 스택

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **Libraries**: 
  - `js-yaml`: YAML 파싱 및 생성
  - `@apidevtools/swagger-parser`: Swagger 검증
  - `react-syntax-highlighter`: 구문 강조

## 설치 방법

### 사전 요구사항
- Node.js 18.17 이상
- npm 9.0 이상 또는 yarn 1.22 이상

### 설치 단계

1. **저장소 클론**
```bash
git clone https://github.com/your-username/swagger-merge.git
cd swagger-merge
```

2. **의존성 설치**
```bash
npm install
# 또는
yarn install
```

3. **개발 서버 실행**
```bash
npm run dev
# 또는
yarn dev
```

4. **브라우저에서 열기**
```
http://localhost:3000
```

## 사용 방법

### 1. Swagger 소스 추가

#### URL로 추가
```
1. URL 탭 선택
2. Framework Name, Version, Base URL 입력
3. Swagger URL 입력
4. Add 버튼 클릭
```

#### 파일로 추가
```
1. File 탭 선택
2. Framework 정보 입력
3. Swagger 파일 선택 (.json, .yaml, .yml)
4. Add 버튼 클릭
```

#### 직접 입력
```
1. Text 탭 선택
2. Framework 정보 입력
3. Swagger 내용을 Textarea에 붙여넣기
4. Add 버튼 클릭
```

### 2. 병합 및 다운로드

```
1. 여러 소스 추가
2. Merge 버튼 클릭
3. 우측 뷰어에서 결과 확인
4. Download api.yaml 버튼으로 다운로드
```

### 3. 소스 관리

- **수정**: Change 버튼으로 Framework 정보 수정
- **삭제**: Delete 버튼으로 소스 제거

## 출력 형식

병합된 YAML 파일은 다음과 같은 구조를 가집니다:

```yaml
services:
  UserService:
    version: 1.0.0
    baseurl: https://user-api.example.com
    auth:
      type: basic
      username: admin
      password: password

serviceActions:
  UserService:
    getUsers:
      method: GET
      resourcePath: /users
    createUser:
      method: POST
      resourcePath: /users
```

## 프로젝트 구조

```
swagger-merge/
├── src/
│   ├── app/                # Next.js App Router
│   │   ├── page.tsx       # 메인 페이지
│   │   ├── layout.tsx     # 레이아웃
│   │   └── globals.css    # 전역 스타일
│   ├── components/         # React 컴포넌트
│   │   ├── SwaggerInput.tsx
│   │   ├── SwaggerList.tsx
│   │   ├── YamlViewer.tsx
│   │   ├── MergeControls.tsx
│   │   └── ui/            # shadcn/ui 컴포넌트
│   └── lib/               # 유틸리티 및 로직
│       ├── types.ts
│       ├── swaggerParser.ts
│       ├── swaggerMerger.ts
│       └── utils.ts
├── docs/                   # 프로젝트 문서
│   ├── 계획_01.md
│   ├── 기능명세_02.md
│   ├── 사용방법_03.md
│   ├── 테스트시나리오_04.md
│   ├── 구현단계_05.md
│   ├── 작업_로그_06.md
│   └── 프롬프트_템플릿_07.md
└── public/                 # 정적 파일
```

## 문서

상세한 문서는 `docs/` 폴더를 참조하세요:

- **[계획_01.md](docs/계획_01.md)**: 프로젝트 개요 및 아키텍처
- **[기능명세_02.md](docs/기능명세_02.md)**: 상세 기능 명세
- **[사용방법_03.md](docs/사용방법_03.md)**: 사용자 가이드
- **[테스트시나리오_04.md](docs/테스트시나리오_04.md)**: 테스트 시나리오
- **[구현단계_05.md](docs/구현단계_05.md)**: 구현 단계 및 체크리스트
- **[작업_로그_06.md](docs/작업_로그_06.md)**: AI와의 작업 과정 기록
- **[프롬프트_템플릿_07.md](docs/프롬프트_템플릿_07.md)**: 재현 가능한 프롬프트 가이드

## 스크립트

```bash
# 개발 서버 실행
npm run dev

# 프로덕션 빌드
npm run build

# 프로덕션 서버 실행
npm start

# 린트 검사
npm run lint

# TypeScript 타입 체크
npx tsc --noEmit
```

## 브라우저 지원

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 알려진 제한사항

- **CORS 제한**: 일부 URL은 CORS 정책으로 접근이 제한될 수 있습니다. 이 경우 파일 업로드나 직접 입력을 사용하세요.
- **대용량 파일**: 매우 큰 Swagger 파일(10MB 이상)은 성능 저하가 발생할 수 있습니다.
- **클라이언트 저장소**: 현재 버전은 데이터를 클라이언트 메모리에만 저장하므로, 새로고침 시 데이터가 초기화됩니다.

## 향후 개선 사항

- [ ] 다크모드 지원
- [ ] LocalStorage 데이터 저장
- [ ] 병합 히스토리 관리
- [ ] 템플릿 저장/불러오기
- [ ] API 검색 기능
- [ ] 드래그 앤 드롭 파일 업로드
- [ ] 자동화 테스트 추가

## 기여하기

버그 리포트, 기능 제안, Pull Request를 환영합니다!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 코딩 스타일

- 들여쓰기: 2칸
- 따옴표: 작은따옴표 (')
- 세미콜론: 필수
- 변수명: camelCase
- 함수/컴포넌트: 한글/영문 병기 주석

## 라이선스

MIT License

## 문의

프로젝트 관련 문의사항은 GitHub Issues를 통해 남겨주세요.

## 감사의 글

- [Next.js](https://nextjs.org/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Swagger Parser](https://github.com/APIDevTools/swagger-parser)

---

**Built with ❤️ using Next.js, TypeScript, and Tailwind CSS**
