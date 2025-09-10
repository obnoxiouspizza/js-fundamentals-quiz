/* ============ questions ============ */
const QUESTIONS = [
  {
    question: "Which array method adds an element to the end?",
    options: ["push()", "pop()", "shift()", "unshift()"],
    answer: 0,
    explanation: "push() appends to the end; pop() removes from end; shift()/unshift() operate at the start."
  },
  {
    question: "What does === check in JavaScript?",
    options: ["Value only", "Type only", "Value and type", "Reference only"],
    answer: 2,
    explanation: "=== is strict equality: both value AND type must match."
  },
  {
    question: "What is the type of NaN?",
    options: ["number", "NaN", "undefined", "object"],
    answer: 0,
    explanation: "Quirk alert: typeof NaN is 'number'."
  },
  {
    question: "const person = {name:'Ada'}; What is true?",
    options: [
      "person cannot be reassigned",
      "person.name cannot be changed",
      "You must freeze const objects",
      "const objects are immutable"
    ],
    answer: 0,
    explanation: "const prevents reassignment of the binding; object properties remain mutable."
  },
  {
    question: "Which method returns a NEW array without mutating?",
    options: ["splice()", "sort()", "slice()", "reverse()"],
    answer: 2,
    explanation: "slice() is non-mutating. splice/sort/reverse mutate the original array."
  },
  {
    question: "Template literals are enclosed by:",
    options: ["''", "\"\"", "``", "()"],
    answer: 2,
    explanation: "Backticks (``) enable interpolation and multi-line strings."
  },
  {
    question: "Which is NOT falsy in JS?",
    options: ["0", "\"\"", "null", "\"false\""],
    answer: 3,
    explanation: "The string \"false\" is truthy. Falsy: 0, '', null, undefined, NaN, false."
  },
  {
    question: "Which is true about let vs var?",
    options: [
      "Both are function-scoped",
      "let is block-scoped, var is function-scoped",
      "var is block-scoped, let is function-scoped",
      "They are identical"
    ],
    answer: 1,
    explanation: "let/const are block-scoped; var is function-scoped and hoisted (with undefined)."
  },
  {
    question: "What does event.preventDefault() do?",
    options: [
      "Stops the event from bubbling",
      "Prevents default browser behavior",
      "Stops JS execution",
      "Cancels async tasks"
    ],
    answer: 1,
    explanation: "It cancels the default action (e.g., form submit navigation)."
  },
  {
    question: "Spread vs Rest syntax (...) difference?",
    options: [
      "Spread collects items; Rest expands",
      "Both collect items into arrays",
      "Spread expands iterables; Rest collects args",
      "They are unrelated"
    ],
    answer: 2,
    explanation: "Spread expands (e.g., [...arr]); Rest collects (e.g., function f(...args){})."
  }
];

/* ============ state ============ */
const state = {
  i: 0,
  score: 0,
  answered: false,
  selected: null,
  seconds: 15,
  useTimer: false,   // set to true to enable timer
  timerId: null
};

/* ============ elements ============ */
const el = {
  quiz: document.getElementById('quiz'),
  results: document.getElementById('results'),

  questionText: document.getElementById('questionText'),
  options: document.getElementById('options'),
  explanation: document.getElementById('explanation'),

  nextBtn: document.getElementById('nextBtn'),

  progressFill: document.getElementById('progressFill'),
  questionCounter: document.getElementById('questionCounter'),
  scoreBadge: document.getElementById('scoreBadge'),
  timer: document.getElementById('timer'),

  finalScore: document.getElementById('finalScore'),
  finalMessage: document.getElementById('finalMessage'),
  statCorrect: document.getElementById('statCorrect'),
  statWrong: document.getElementById('statWrong'),
  bestBox: document.getElementById('bestBox'),
  bestScore: document.getElementById('bestScore'),

  restartBtn: document.getElementById('restartBtn')
};

/* ============ init ============ */
init();

function init(){
  // shuffle(QUESTIONS); // optional for replay variety

  el.options.addEventListener('keydown', (e) => {
    const buttons = [...el.options.querySelectorAll('button')];
    const idx = buttons.indexOf(document.activeElement);
    if(e.key === 'ArrowDown' || e.key === 'ArrowRight'){
      buttons[(idx + 1) % buttons.length]?.focus();
    }
    if(e.key === 'ArrowUp' || e.key === 'ArrowLeft'){
      buttons[(idx - 1 + buttons.length) % buttons.length]?.focus();
    }
  });

  el.nextBtn.addEventListener('click', onNext);
  el.restartBtn.addEventListener('click', restart);

  render();
}

/* ============ render question ============ */
function render(){
  const total = QUESTIONS.length;
  const q = QUESTIONS[state.i];

  el.questionText.textContent = q.question;
  el.options.innerHTML = '';
  el.explanation.classList.add('hidden');
  el.explanation.textContent = '';
  el.nextBtn.disabled = true;

  q.options.forEach((text, idx) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = text;
    btn.setAttribute('role','option');
    btn.setAttribute('aria-selected', 'false');
    btn.addEventListener('click', () => onSelect(idx));
    li.appendChild(btn);
    el.options.appendChild(li);
  });

  // progress
  const pct = (state.i / total) * 100;
  el.progressFill.style.width = `${pct}%`;
  el.questionCounter.textContent = `Q ${state.i + 1}/${total}`;
  el.scoreBadge.textContent = `Score: ${state.score}`;

  // timer
  if(state.useTimer){
    startTimer();
  } else {
    el.timer.classList.add('hidden');
  }
}

/* ============ select answer ============ */
function onSelect(idx){
  if(state.answered) return;
  state.answered = true;
  state.selected = idx;
  stopTimer();

  const q = QUESTIONS[state.i];
  const buttons = [...el.options.querySelectorAll('button')];

  buttons.forEach((btn, i) => {
    btn.disabled = true;
    btn.setAttribute('aria-selected', i === idx ? 'true' : 'false');
    if(i === q.answer) btn.classList.add('correct');
    if(i === idx && i !== q.answer) btn.classList.add('wrong');
  });

  if(idx === q.answer) state.score++;

  el.explanation.textContent = q.explanation;
  el.explanation.classList.remove('hidden');

  el.nextBtn.disabled = false;
  el.scoreBadge.textContent = `Score: ${state.score}`;
}

/* ============ next / results ============ */
function onNext(){
  if(!state.answered) return;
  state.i++;
  state.answered = false;
  state.selected = null;

  if(state.i >= QUESTIONS.length){
    showResults();
  } else {
    render();
  }
}

/* ============ results ============ */
function showResults(){
  el.progressFill.style.width = '100%';

  const total = QUESTIONS.length;
  const correct = state.score;
  const wrong = total - correct;

  el.finalScore.textContent = `You scored ${correct} out of ${total}`;
  el.statCorrect.textContent = correct;
  el.statWrong.textContent = wrong;

  el.finalMessage.textContent =
    correct === total ? "Perfect! 🏆"
    : correct / total >= .8 ? "Great job! 🌟"
    : correct / total >= .5 ? "Nice effort. Keep practicing! 💪"
    : "Keep going — practice makes progress! 🚀";

  try{
    const key = 'js-quiz-best';
    const prev = Number(localStorage.getItem(key) || 0);
    if(correct > prev) localStorage.setItem(key, String(correct));
    const best = Number(localStorage.getItem(key) || correct);
    el.bestScore.textContent = `${best}/${total}`;
    el.bestBox.classList.remove('hidden');
  }catch(e){}

  el.quiz.classList.add('hidden');
  el.results.classList.remove('hidden');
}

/* ============ restart ============ */
function restart(){
  stopTimer();
  state.i = 0;
  state.score = 0;
  state.answered = false;
  state.selected = null;

  el.results.classList.add('hidden');
  el.quiz.classList.remove('hidden');

  // shuffle(QUESTIONS); // optional
  render();
}

/* ============ timer (optional) ============ */
function startTimer(){
  state.seconds = 15;
  el.timer.textContent = `${state.seconds}s`;
  el.timer.classList.remove('hidden');
  stopTimer();
  state.timerId = setInterval(() => {
    state.seconds--;
    el.timer.textContent = `${state.seconds}s`;
    if(state.seconds <= 0){
      stopTimer();
      onSelect(-1); // time’s up: reveal and lock
    }
  }, 1000);
}
function stopTimer(){
  if(state.timerId){
    clearInterval(state.timerId);
    state.timerId = null;
  }
}

/* ============ utils ============ */
function shuffle(arr){
  for(let i=arr.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
