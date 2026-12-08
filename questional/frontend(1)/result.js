// 结果页：从 URL 参数读取得分，渲染到页面
const params = new URLSearchParams(location.search);
const score = Number(params.get('score')) || 0;
const correct = Number(params.get('correct')) || 0;
const total = Number(params.get('total')) || 5;

// DOM
const resultScore = document.getElementById('resultScore');
const ringValue = document.getElementById('ringValue');
const resultCorrect = document.getElementById('resultCorrect');
const resultAccuracy = document.getElementById('resultAccuracy');
const resultFeedback = document.getElementById('resultFeedback');
const retestBtn = document.getElementById('retestBtn');
const retestLabel = document.getElementById('retestLabel');
const homeBtn = document.getElementById('homeBtn');

// 分数动画
function animateScore() {
  // 圆环进度：总分 100，score/100 * 100
  const offset = 100 - score;
  ringValue.style.strokeDashoffset = offset;

  // 数字递增
  let cur = 0;
  const step = Math.max(1, Math.round(score / 30));
  const timer = setInterval(() => {
    cur = Math.min(cur + step, score);
    resultScore.textContent = cur;
    if (cur >= score) clearInterval(timer);
  }, 20);
}

function render() {
  resultScore.textContent = '0';
  resultCorrect.textContent = `你答对了 ${correct} / ${total} 题`;

  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
  resultAccuracy.textContent = `正确率 ${accuracy}%`;

  let feedback = '';
  if (score >= 100) feedback = '满分！你的生活常识储备非常扎实 🏆';
  else if (score >= 80) feedback = '很棒！大部分生活常识你都掌握了。';
  else if (score >= 60) feedback = '及格了，还有一些小常识可以再巩固一下。';
  else feedback = '别灰心，很多题目都是容易忽略的细节，再来一次吧！';
  resultFeedback.textContent = feedback;

  // 等页面渲染完再播动画
  requestAnimationFrame(animateScore);
}

render();

// 再测一次 → 回到答题页（question.js 会自动重新请求第一题）
retestBtn.addEventListener('click', () => {
  retestBtn.classList.add('is-loading');
  retestLabel.textContent = '准备中…';
  setTimeout(() => {
    window.location.href = './question.html';
  }, 200);
});

homeBtn.addEventListener('click', () => {
  window.location.href = './index.html';
});
