const STORAGE_KEY = "mbti_stats_v1";

const state = {
  currentIndex: 0,
  answers: new Array(QUESTIONS.length).fill(null), // 각 질문에서 선택한 type 문자 ('E','I',...)
  resultType: null,
};

// ---------- 화면 전환 ----------
function showScreen(id) {
  document.querySelectorAll(".screen").forEach((el) => el.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

// ---------- 퀴즈 진행 ----------
function startQuiz() {
  state.currentIndex = 0;
  state.answers.fill(null);
  showScreen("screen-quiz");
  renderQuestion();
}

function renderQuestion() {
  const q = QUESTIONS[state.currentIndex];
  document.getElementById("question-text").textContent = q.text;
  document.getElementById("option-a").textContent = q.options[0].text;
  document.getElementById("option-b").textContent = q.options[1].text;

  const percent = (state.currentIndex / QUESTIONS.length) * 100;
  document.getElementById("progress-fill").style.width = percent + "%";
  document.getElementById("progress-label").textContent =
    (state.currentIndex + 1) + " / " + QUESTIONS.length;

  document.getElementById("btn-prev").style.visibility =
    state.currentIndex === 0 ? "hidden" : "visible";
}

function selectOption(optionIndex) {
  const q = QUESTIONS[state.currentIndex];
  state.answers[state.currentIndex] = q.options[optionIndex].type;

  if (state.currentIndex < QUESTIONS.length - 1) {
    state.currentIndex += 1;
    renderQuestion();
  } else {
    finishQuiz();
  }
}

function goPrev() {
  if (state.currentIndex === 0) return;
  state.currentIndex -= 1;
  renderQuestion();
}

// ---------- 결과 계산 ----------
function finishQuiz() {
  document.getElementById("progress-fill").style.width = "100%";

  const counts = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
  state.answers.forEach((letter) => {
    if (letter) counts[letter] += 1;
  });

  const type =
    (counts.E >= counts.I ? "E" : "I") +
    (counts.S >= counts.N ? "S" : "N") +
    (counts.T >= counts.F ? "T" : "F") +
    (counts.J >= counts.P ? "J" : "P");

  state.resultType = type;
  recordStat(type);
  renderResult(type);
  showScreen("screen-result");
}

function renderResult(type) {
  const data = MBTI_TYPES[type];

  document.getElementById("result-type").textContent = type;
  document.getElementById("result-nickname").textContent = data.nickname;
  document.getElementById("result-description").textContent = data.description;

  const strengthsEl = document.getElementById("result-strengths");
  strengthsEl.innerHTML = "";
  data.strengths.forEach((s) => {
    const li = document.createElement("li");
    li.textContent = s;
    strengthsEl.appendChild(li);
  });

  const weaknessesEl = document.getElementById("result-weaknesses");
  weaknessesEl.innerHTML = "";
  data.weaknesses.forEach((w) => {
    const li = document.createElement("li");
    li.textContent = w;
    weaknessesEl.appendChild(li);
  });

  const careersEl = document.getElementById("result-careers");
  careersEl.innerHTML = "";
  data.careers.forEach((c) => {
    const span = document.createElement("span");
    span.textContent = c;
    careersEl.appendChild(span);
  });
}

// ---------- 통계 (localStorage) ----------
function loadStats() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function recordStat(type) {
  const stats = loadStats();
  stats[type] = (stats[type] || 0) + 1;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
}

function renderStats() {
  const stats = loadStats();
  const total = Object.values(stats).reduce((a, b) => a + b, 0);
  const chartEl = document.getElementById("stats-chart");
  const emptyEl = document.getElementById("stats-empty");
  const totalEl = document.getElementById("stats-total");

  chartEl.innerHTML = "";

  if (total === 0) {
    emptyEl.style.display = "block";
    totalEl.textContent = "";
    return;
  }
  emptyEl.style.display = "none";

  const allTypes = Object.keys(MBTI_TYPES);
  allTypes
    .slice()
    .sort((a, b) => (stats[b] || 0) - (stats[a] || 0))
    .forEach((type) => {
      const count = stats[type] || 0;
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;

      const row = document.createElement("div");
      row.className = "stats-row";
      row.innerHTML =
        '<span class="stats-code">' + type + "</span>" +
        '<span class="stats-bar-track"><span class="stats-bar-fill" style="width:' + pct + '%"></span></span>' +
        '<span class="stats-count">' + count + "명</span>";
      chartEl.appendChild(row);
    });

  totalEl.textContent = "지금까지 총 " + total + "명이 테스트에 참여했습니다.";
}

// ---------- 이미지 저장 / 공유 ----------
function saveResultImage() {
  const node = document.getElementById("result-capture");
  htmlToImage
    .toPng(node, { backgroundColor: "#ffffff", pixelRatio: 2 })
    .then((dataUrl) => {
      const link = document.createElement("a");
      link.download = "mbti-result-" + state.resultType + ".png";
      link.href = dataUrl;
      link.click();
    })
    .catch(() => {
      alert("이미지 저장에 실패했습니다. 다시 시도해주세요.");
    });
}

async function shareResult() {
  const type = state.resultType;
  const data = MBTI_TYPES[type];
  const shareText =
    "나의 MBTI는 " + type + " (" + data.nickname + ")! 당신의 MBTI도 확인해보세요.";

  if (navigator.share) {
    try {
      await navigator.share({
        title: "MBTI 성격 유형 테스트 결과",
        text: shareText,
        url: location.href,
      });
      return;
    } catch (e) {
      // 사용자가 공유를 취소한 경우 등은 무시
      return;
    }
  }

  try {
    await navigator.clipboard.writeText(shareText + " " + location.href);
    alert("결과 문구가 클립보드에 복사되었습니다.");
  } catch (e) {
    alert(shareText);
  }
}

// ---------- 이벤트 바인딩 ----------
document.getElementById("btn-start").addEventListener("click", startQuiz);
document.getElementById("btn-view-stats").addEventListener("click", () => {
  renderStats();
  showScreen("screen-stats");
});
document.getElementById("btn-view-stats-2").addEventListener("click", () => {
  renderStats();
  showScreen("screen-stats");
});
document.getElementById("btn-back-home").addEventListener("click", () => {
  showScreen("screen-intro");
});
document.getElementById("btn-retry").addEventListener("click", startQuiz);
document.getElementById("btn-prev").addEventListener("click", goPrev);
document.getElementById("option-a").addEventListener("click", () => selectOption(0));
document.getElementById("option-b").addEventListener("click", () => selectOption(1));
document.getElementById("btn-save-image").addEventListener("click", saveResultImage);
document.getElementById("btn-share").addEventListener("click", shareResult);
