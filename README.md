# 지구별 동물병원 | EARTH STAR

## 홈페이지 관리
- 최초 설정: https://earthstarvet.vercel.app/admin 을 최초 등록한 브라우저에서 열고 ‘이 기기로 시작하기’ → ‘비밀번호 설정’. 설정 후에는 휴대폰이나 다른 브라우저에서도 비밀번호로 로그인합니다. 초기 설정 전에 사이트 데이터를 지우지 마세요. 비밀번호 설정 시 기기 인증은 비활성화됩니다. 관리자 계정은 병원 공용 1개이며 로그인 유효기간은 8시간입니다. 비밀번호를 바꾸면 다른 세션은 종료됩니다.
- 병원 정보, 진료 안내, 예약 링크, SNS, 사진, 케어노트를 수정하고 ‘미리보기’로 확인합니다. 저장을 확인하면 홈페이지에 공개됩니다. 별도 배포가 필요 없으며 캐시가 반영되기까지 수십 초가 걸릴 수 있습니다. 저장하지 않은 글은 브라우저를 새로고침하면 사라집니다. 올린 사진은 저장 전에도 비공개 저장소에 들어갑니다. 사진을 교체하거나 글을 삭제하면 공개 목록에서 제외되지만 원본 객체는 즉시 삭제되지 않습니다. 사용하지 않는 사진은 Vercel Blob 관리자가 참조 여부를 확인한 후 정리해야 합니다. 이전에 공개된 사진은 캐시에 남을 수 있습니다.
- 내용은 공개용입니다. 환자·보호자 개인정보나 진료기록을 올리지 마세요. 확인된 정보와 이용 권한이 있는 사진만 등록하세요. 미입력 항목은 원래 홈페이지의 기본 문구를 사용합니다. 사진은 JPEG/PNG/WebP 20MB 이내, 케어노트 최대 30개. 검색 노출 제한 유지.

## 코드와 편집 데이터 분리
- 이 저장소만 수정: https://github.com/daeok27/earthstarvet (main → Vercel tt-family/earthstarvet). 기존 다른 프로젝트·DNS는 변경하지 마세요. 구입한 도메인은 earthstarvet.com, www는 루트로 308 이동. HTTPS 상태는 별도 확인하세요.
- Node.js 24, npm install, npm run build. build.mjs가 허용된 정적 파일만 public/에 복사합니다. api/cms.js는 server.mjs를 사용하는 Vercel Function입니다. 프런트는 index.html, styles.css, config.js, app.js / 관리자 화면은 admin.html, admin.css, editor.js, auth.css, admin.js. Vercel은 vercel.json으로 /admin을 연결합니다. 새 정적 파일을 추가할 때 빌드 목록도 검토하세요.
- Vercel Private Blob earthstarvet-cms (ICN1, Production 전용, OIDC). site/live.json은 공개 사이트 내용, images/는 변환된 사진, private/는 인증용으로 전용 분리. 저장소 내용을 GitHub에 복사하지 마세요. GET /api/cms는 공개본만 반환하며 편집기는 인증 후 POST로 최신본을 확인하고 revision/ETag로 충돌을 방지합니다. 서버에서 운영 도메인과 환경을 제한합니다. 개발·Preview에서는 운영 저장소를 연결하지 마세요.
- 브라우저의 최초 기기 키는 추출 불가이며 공개 검증키만 코드에 있습니다. 로그인 수단을 모두 잃으면 프로젝트 소유자가 새 기기를 신뢰 등록하고 서버의 검증 키 교체와 기존 인증 세션 폐기를 관리해야 합니다. 복구 과정에서 공개 콘텐츠나 이미지 저장소를 지우지 마세요. 비밀번호, 키, 쿠키, .env를 소스나 채팅에 넣지 마세요. 다른 AI에는 필요한 코드만 전달하고 셀프 호스팅 인증·권한 검증, 비공개 저장소, 렌더러, 기본값, CSP와 noindex를 보존하세요.
- 첫 화면, 동물별 카드, FAQ와 메뉴는 기본 콘텐츠가 있어 CMS가 잠시 중단되어도 표시됩니다. 365일 대표원장 근무는 24시간 진료가 아닙니다. 실제 운영 준비 전까지 검색 노출 제한을 유지합니다.

## 폰트
- Pretendard 1.3.9 (Copyright (c) 2021 Kil Hyung-jin, SIL Open Font License 1.1). 상업적 사용·재배포 가능, 폰트 파일 단독 판매 금지. 공식 npm 패키지의 가변 다이나믹 서브셋을 수정 없이 빌드 때 public/fonts/pretendard-1.3.9/에 복사하고 LICENSE.txt를 함께 배포합니다. 폰트 파일을 직접 자르거나 고치지 마세요(고치면 이름을 바꿔야 합니다).
- 굵기: 400 본문, 500 메뉴·보조, 600 소제목·버튼, 700 제목·강조, 300 큰 숫자. 간판 그림(exterior/interior.svg)의 글씨는 Pretendard 윤곽선입니다.

## 로고
- 병원이 제공한 공식 로고 파일을 그대로 사용합니다. PC 왼쪽 메뉴 logo-vertical.svg(세로형), 모바일 상단 logo.svg(한 줄형), 하단 logo-sign-white.svg(간판형 흰색), 의료진 자리 icon-dog.svg, 탭 아이콘 favicon.svg/favicon.ico/apple-touch-icon.png, 공유 이미지 og-image.png. 색과 비율을 바꾸지 마세요.
