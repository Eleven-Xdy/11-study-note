// 首页：加载题目统计 + 开始答题跳转
const API_BASE = 'http://localhost:3000';

const startBtn = document.getElementById('startBtn');
const startLabel = document.getElementById('startLabel');
const createError = document.getElementById('createError');
const createRetry = document.getElementById('createRetry');

// 加载题目数量
fetch(`${API_BASE}/home`)
  .then((response) => response.json())
  .then((data) => {
    document.querySelector('.totalCount').textContent = data.total;
    const scorePerQ = Math.round(100 / data.question_list_count);
    document.querySelectorAll('.questionScore').forEach((el) => (el.textContent = scorePerQ));
    document.querySelectorAll('.questionCount').forEach((el) => (el.textContent = data.question_list_count));
  })
  .catch((err) => {
    console.error('加载首页数据失败:', err);
    showError();
  });

function showError() {
  createError.hidden = false;
}

function hideError() {
  createError.hidden = true;
}

function goQuiz() {
  hideError();
  startBtn.classList.add('is-loading');
  startLabel.textContent = '正在进入…';
  // 保持前端相对路径，从 index.html -> question.html
  setTimeout(() => {
    window.location.href = './question.html';
  }, 200);
}

startBtn.addEventListener('click', goQuiz);
createRetry.addEventListener('click', goQuiz);
