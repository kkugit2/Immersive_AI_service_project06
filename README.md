# MBTI 성격 유형 테스트

12개의 질문에 답하면 16가지 MBTI 유형 중 하나의 결과를 보여주는 웹사이트입니다.
별도의 빌드 도구나 서버 없이 순수 HTML/CSS/JavaScript로 동작합니다.

## 주요 기능

- 총 12개의 질문(E/I, S/N, T/F, J/P 각 3문항)으로 구성된 테스트
- 진행 상황을 보여주는 프로그레스 바 및 이전 질문으로 이동 기능
- 결과 페이지에서 해당 MBTI 유형의 설명, 강점, 약점, 추천 직업 표시
- 결과를 이미지(PNG)로 저장하거나 공유하는 기능
- 지금까지 테스트한 사람들의 유형 분포를 보여주는 통계 화면

## 실행 방법

빌드 과정이 필요 없으므로 `index.html`을 브라우저로 바로 열어도 되지만,
`fetch`/localStorage 관련 동작이 파일 프로토콜에서 일부 제한될 수 있으므로
로컬 서버로 여는 것을 권장합니다.

```bash
# 프로젝트 루트에서
python -m http.server 5173
# 이후 브라우저에서 http://localhost:5173 접속
```

## 프로젝트 구조

```
index.html            화면 마크업 (시작 / 퀴즈 / 결과 / 통계)
css/style.css          전체 스타일
js/questions.js        12개 질문 데이터
js/types.js             16개 MBTI 유형별 설명 데이터
js/app.js               화면 전환, 채점, 통계, 이미지 저장/공유 로직
js/vendor/html-to-image.js   결과 카드를 이미지로 캡처하는 라이브러리
```

## 통계 데이터에 대한 안내

통계는 별도의 서버나 데이터베이스 없이 각 사용자의 브라우저 `localStorage`에
누적됩니다. 따라서 통계 화면에 표시되는 분포는 전체 방문자가 아니라
**해당 브라우저에서 테스트를 진행한 이력** 기준입니다.

## 사용 라이브러리

- [html-to-image](https://github.com/bubkoo/html-to-image) — 결과 카드를 PNG 이미지로 변환 (`js/vendor/html-to-image.js`에 포함)
