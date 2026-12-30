# LIKELION KWU · 15th

광운대학교 멋쟁이사자처럼 15기 지원자를 위한 정적 사이트입니다. npm workspaces로 화면과 운영 데이터를 나눕니다.

## 실행

Node.js 24와 npm을 사용합니다. 저장소 루트에서 실행하세요.

```sh
npm ci
npm run dev
```

## 모집 공고 게시

[packages/content/index.ts](packages/content/index.ts)의 `team`과 `gallery`에 운영진과 활동 사진을 추가합니다. `recruit`의 `schedule`과 `eligibility`에 일정과 지원 자격을, `notice`에 접수 기간과 선발 안내를 작성하고 `form`에 실제 지원서 HTTPS 주소를 넣습니다. 지원 자격과 세션 일정이 확정되면 같은 파일의 `faq`와 `tracks`도 업데이트하세요. 접수가 끝나면 `form`을 null로 돌리고 [index.astro](apps/web/src/pages/index.astro)의 모집 상태 문구와 공지를 마감 안내로 바꿉니다. 현재 사이트는 지원자 정보를 수집하지 않습니다.

## 구성

- [apps/web](apps/web) — Astro 정적 페이지, 인형뽑기 애니메이션과 프로젝트 대화상자. 제공받은 캐릭터 레퍼런스를 바탕으로 이미지 소재를 만들고 SVG 집게와 결합했습니다. 모션 감소 설정 시 정지 화면으로 표시합니다.
- [packages/content](packages/content) — 파트, FAQ, 모집 정보와 기수별 프로젝트. 13기 프로젝트와 14기 중앙해커톤 자료는 [기존 홈페이지](https://github.com/likelion-kwu/14th-official-homepage-frontend/tree/6ec2a05)의 프로젝트 데이터와 매거진에서 가져왔습니다. 피싱가드의 중복 설명은 포스터 기준으로 수정했습니다.
- [tests](tests) — 6개 화면 크기에서 탐색과 모션 설정, 기수 필터, 상세 보기, FAQ, 모집 링크를 검증합니다.

## 빌드와 테스트

```sh
npm run check
npm run build
npx playwright install chromium
npm test
npm run preview
```

빌드 결과는 `apps/web/dist`입니다. 테스트는 로컬 4321 포트의 서버를 재사용하므로 다른 사이트가 이 포트를 사용하는 경우 먼저 종료하세요. 배포 시 루트에서 `npm ci && npm run build`를 실행하고 정적 호스팅의 게시 경로를 `apps/web/dist`로 설정합니다.
