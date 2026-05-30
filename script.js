const screens = ['splash', 'home', 'analysis', 'loading', 'result', 'tips'];
function goTo(screenId) {
  screens.forEach(id => {
    document.getElementById(id).classList.toggle('active', id === screenId);
  });
}
const onboardingSteps = ['step1', 'step2', 'step3', 'step4'];
function nextOnboardingStep() {
  const current = onboardingSteps.find(id => document.getElementById(id).classList.contains('active'));
  const currentIndex = onboardingSteps.indexOf(current);
  const nextIndex = Math.min(onboardingSteps.length - 1, currentIndex + 1);
  onboardingSteps.forEach((id, index) => {
    document.getElementById(id).classList.toggle('active', index === nextIndex);
  });
}
function startApp() {
  goTo('home');
}

let _logoAnimating = false;
function logoClick(e) {
  const wrapper = document.getElementById('logoWrapper');
  const text = document.getElementById('textStep1');
  const contentGrid = document.getElementById('splashContent');
  if (!wrapper || _logoAnimating) return;
  _logoAnimating = true;
  // quick pop visual feedback
  wrapper.classList.add('pop');
  // after pop, slide to left and reveal text + enable interactions
  setTimeout(() => {
    // move logo slightly down so it sits above the title
    wrapper.classList.add('position-above');
    if (contentGrid) contentGrid.classList.remove('hidden');
    // small delay to let content appear
    setTimeout(() => {
      if (text) text.classList.add('reveal');
      if (contentGrid) contentGrid.classList.add('revealed');
    }, 80);
  }, 320);
  // allow re-trigger after animation completes
  setTimeout(() => {
    wrapper.classList.remove('pop');
    _logoAnimating = false;
    // focus start button if visible
    const startBtn = document.querySelector('.start-action-btn');
    if (startBtn) startBtn.focus();
  }, 1100);
}

function triggerLoading() {
  // start loading screen with animated progress then go to home
  goTo('loading');
  const fill = document.querySelector('.progress-bar-fill');
  if (!fill) return;
  // animate progress
  fill.style.transition = 'width 1700ms linear';
  setTimeout(() => fill.style.width = '100%', 50);
  setTimeout(() => {
    fill.style.transition = '';
    fill.style.width = '0%';
    goTo('home');
    // reset splash look for next time
    const wrapper = document.getElementById('logoWrapper');
    const text = document.getElementById('textStep1');
    if (wrapper) {
      wrapper.classList.remove('position-left');
      wrapper.classList.remove('position-above');
    }
    if (text) text.classList.remove('reveal');
  }, 1900);
}
function startAnalysis() {
  const text = document.getElementById('messageInput').value.trim();
  const allowed = "Hi, I'm trying to figure out some communication styles... 555";
  if (!text) {
    alert('Please enter a message to analyze.');
    return;
  }
  if (text !== allowed) {
    alert('Analysis is enabled only for the sample message: "Hi, I\'m trying to figure out some communication styles... 555"');
    return;
  }
  goTo('loading');
  setTimeout(() => {
    const result = analyzeMessage(text);
    showResult(result);
    goTo('result');
  }, 1700);
}
function analyzeMessage(text) {
  const normalized = text.toLowerCase();
  const score = { thai: 35, viet: 35 };
  const reasons = [];
  const interpretation = [];
  if (normalized.includes('555')) {
    score.thai += 40;
    reasons.push('Detected "555" — a Thai laughter marker.');
  }
  const hasSmile = normalized.includes(':))') || normalized.includes(':)');
  if (hasSmile) {
    score.viet += 25;
    reasons.push('Contains a friendly smile (":))" or ":)"), common in Vietnamese chats.');
  }
  if (normalized.includes('???') || (normalized.includes('?') && !normalized.includes("who"))) {
    reasons.push('Questioning punctuation can indicate surprise or a request for confirmation, not necessarily anger.');
  }
  if (normalized.includes('not sure') || normalized.includes("i'm not sure") || normalized.includes('really?')) {
    score.thai += 10;
    reasons.push('Indirect wording or uncertainty detected — can align with more indirect styles.');
  }
  if (normalized.includes('straightforward') || normalized.includes('need') || normalized.includes('please')) {
    score.viet += 15;
    reasons.push('Direct phrasing or clear request, leaning toward more direct communication.');
  }
  if (normalized.includes('kreng jai')) {
    score.thai += 30;
    reasons.push('Contains "kreng jai" — indicates Thai politeness and conflict avoidance.');
  }
  if (normalized.includes('5555')) {
    score.thai += 10;
  }
  const thaiScore = Math.min(100, score.thai);
  const vietScore = Math.min(100, score.viet);
  if (thaiScore > vietScore) {
    interpretation.push('This message shows Thai-style cues: polite, indirect, and uses laughter to soften tone.');
  } else if (vietScore > thaiScore) {
    interpretation.push('This message leans toward Vietnamese-style: direct, practical, and explicit.');
  } else {
    interpretation.push('The message shows a mix of styles—respond with cultural sensitivity.');
  }
  interpretation.push('Differences are not rudeness — match your reply to the cultural context.');
  return {
    thaiScore,
    vietScore,
    reasons: reasons.length ? reasons : ['Analysis used general cues: indirect vs direct language and emotive markers.'],
    interpretation: interpretation.join(' ')
  };
}
function showResult({ thaiScore, vietScore, reasons, interpretation }) {
  document.getElementById('thaiScore').textContent = `${thaiScore}%`;
  document.getElementById('vietScore').textContent = `${vietScore}%`;
  document.getElementById('thaiBar').style.width = `${thaiScore}%`;
  document.getElementById('vietBar').style.width = `${vietScore}%`;
  const list = document.getElementById('reasonsList');
  list.innerHTML = reasons.map(reason => `<li>${reason}</li>`).join('');
  document.getElementById('interpretationText').textContent = interpretation;
}
window.addEventListener('load', () => {
  goTo('splash');
  // attach logo click listener if not set via HTML
  const wrapper = document.getElementById('logoWrapper');
  if (wrapper) wrapper.addEventListener('click', logoClick);
});
