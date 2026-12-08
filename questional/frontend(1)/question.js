// ============ 答题页面逻辑 ============
const API_BASE = 'http://localhost:3000';
const TOTAL_QUESTIONS = 5;

// 状态
let state = {
    responseId: null,
    currentIndex: 0,     // 当前第几题 (0-based)
    totalAnswered: 0,    // 已答完的题数
    selectedOptionId: null,
};

// DOM 元素
const $ = (id) => document.getElementById(id);
const questionText = $('questionText');
const optionsEl = $('options');
const progressLabel = $('progressLabel');
const progressPercent = $('progressPercent');
const progressFill = $('progressFill');
const qcard = $('qcard');
const nextBtn = $('nextBtn');
const nextLabel = $('nextLabel');
const submitError = $('submitError');

// ============ 启动 ============
start();

async function start() {
    setLoading(true);
    hideError();
    try {
        const res = await fetch(`${API_BASE}/question/first`);
        if (!res.ok) throw new Error('网络异常');
        const data = await res.json();

        state.responseId = data.response_id;
        state.currentIndex = 0;
        state.totalAnswered = 0;

        renderQuestion(data.current, data.options);
        updateProgress();
    } catch (err) {
        console.error(err);
        questionText.textContent = '题目加载失败，请稍后重试';
    } finally {
        setLoading(false);
    }
}

// ============ 渲染一道题 ============
function renderQuestion(question, options) {
    state.selectedOptionId = null;
    hideError();
    nextBtn.disabled = true;

    // 题号卡入动画
    qcard.classList.remove('is-anim');
    // 触发重排以重播动画
    void qcard.offsetWidth;
    qcard.classList.add('is-anim');

    questionText.textContent = question.title;
    questionText.dataset.qid = question.id;

    optionsEl.innerHTML = '';
    optionsEl.classList.remove('is-locked');

    options.forEach((opt) => {
        const label = document.createElement('label');
        label.className = 'option';
        label.innerHTML = `
            <span class="option__badge">${opt.label}</span>
            <span class="option__text">${opt.content}</span>
            <span class="option__radio"></span>
            <input type="radio" name="qoption" value="${opt.id}" hidden>
        `;
        label.addEventListener('click', () => handleSelect(opt.id));
        optionsEl.appendChild(label);
    });
}

// ============ 选择选项 ============
function handleSelect(optionId) {
    state.selectedOptionId = optionId;
    // 找到对应的 input 并设置 checked（这样 :has(input:checked) 的 CSS 就能生效）
    const radios = optionsEl.querySelectorAll('input[type="radio"]');
    radios.forEach((r) => {
        r.checked = Number(r.value) === optionId;
    });
    nextBtn.disabled = false;
}

// ============ 点击下一题 / 提交 ============
nextBtn.addEventListener('click', async () => {
    if (!state.selectedOptionId || !state.responseId) return;

    // 最后一题 → submit 接口；否则 → next 接口
    const isLast = state.currentIndex + 1 >= TOTAL_QUESTIONS;
    setLoading(true);
    hideError();
    optionsEl.classList.add('is-locked'); // 锁定选项防重复点击

    try {
        const body = {
            response_id: state.responseId,
            question_id: questionText.dataset.qid || getCurrentQuestionId(),
            option_id: state.selectedOptionId,
        };

        let res, data;
        if (isLast) {
            // 提交最后一题并计算得分
            res = await fetch(`${API_BASE}/question/submit`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });
            if (!res.ok) throw new Error('提交失败');
            data = await res.json();

            // 跳转到结果页并传分
            const params = new URLSearchParams({
                score: data.total_score,
                correct: data.correct_count,
                total: data.total_questions,
            });
            location.href = `./result.html?${params.toString()}`;
            return;
        } else {
            res = await fetch(`${API_BASE}/question/next`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });
            if (!res.ok) throw new Error('获取下一题失败');
            data = await res.json();
        }

        if (data.done) {
            // 兜底：后端说没题了也跳到结果
            location.href = './result.html';
            return;
        }

        state.currentIndex += 1;
        renderQuestion(data.current, data.options);
        updateProgress();
    } catch (err) {
        console.error(err);
        showError();
        optionsEl.classList.remove('is-locked');
    } finally {
        setLoading(false);
    }
});

// ============ 辅助 ============
function getCurrentQuestionId() {
    // 从当前 questionText 的 dataset 取，或者遍历 options 找一个
    const labels = optionsEl.querySelectorAll('.option');
    if (labels.length === 0) return null;
    // 这里我们需要在 render 时存下来，简单做法：取第一个 input 以外的方式
    // 更稳妥：在 state 里保存；但当前版本用 data-qid
    return questionText.dataset.qid || null;
}

function updateProgress() {
    const cur = state.currentIndex + 1;
    const pct = Math.round((cur / TOTAL_QUESTIONS) * 100);
    progressLabel.textContent = `第 ${cur} / ${TOTAL_QUESTIONS} 题`;
    progressPercent.textContent = `${pct}%`;
    progressFill.style.transform = `scaleX(${pct / 100})`;
    progressFill.parentElement.setAttribute('aria-valuenow', cur);
}

function setLoading(loading) {
    if (loading) {
        nextBtn.classList.add('is-loading');
        nextLabel.textContent = '提交中';
        nextBtn.disabled = true;
    } else {
        nextBtn.classList.remove('is-loading');
        // 按钮可用性由 selectedOptionId 控制
        nextBtn.disabled = !state.selectedOptionId;
        nextLabel.textContent = state.currentIndex + 1 >= TOTAL_QUESTIONS ? '提交答卷' : '下一题';
    }
}

function showError() {
    submitError.hidden = false;
}

function hideError() {
    submitError.hidden = true;
}
