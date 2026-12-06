

const get = id => document.getElementById(id);
const groqApiKeyStorageKey = 'groq-api-key';
const groqModelStorageKey = 'groq-model';
const defaultGroqModel = 'llama-3.3-70b-versatile';
const groqHistoryKey = 'ccarp-groq-conversations-v1';
get('groq-model').value = defaultGroqModel;
try {
  get('groq-api-key').value = localStorage.getItem(groqApiKeyStorageKey) || '';
  get('groq-model').value = localStorage.getItem(groqModelStorageKey) || defaultGroqModel;
  if (get('groq-api-key').value) get('groq-key-status').textContent = 'Đã lưu API key trong trình duyệt này; key không được đồng bộ lên Gist.';
} catch {
  get('groq-key-status').textContent = 'Không đọc được cấu hình Groq từ trình duyệt.';
}
get('groq-save').onclick = () => {
  const apiKey = get('groq-api-key').value.trim();
  const model = get('groq-model').value.trim();
  if (!model) {
    get('groq-key-status').textContent = 'Hãy nhập tên model Groq.';
    get('groq-model').focus();
    return;
  }
  try {
    if (apiKey) localStorage.setItem(groqApiKeyStorageKey, apiKey);
    else localStorage.removeItem(groqApiKeyStorageKey);
    localStorage.setItem(groqModelStorageKey, model);
    get('groq-key-status').textContent = apiKey
      ? 'Đã lưu cấu hình Groq trong trình duyệt này; key không được đồng bộ lên Gist.'
      : 'Đã xóa API key và lưu tên model.';
  } catch (error) {
    get('groq-key-status').textContent = 'Không lưu được cấu hình Groq: ' + error.message;
  }
};
const jump = get('jump');
const instant = get('instant');
const sound = get('sound');
const themeButton = get('theme-toggle');
function displayTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  themeButton.setAttribute('aria-label', dark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối');
  themeButton.title = dark ? 'Giao diện sáng' : 'Giao diện tối';
  themeButton.setAttribute('aria-pressed', String(dark));
}
displayTheme(document.documentElement.dataset.theme === 'dark');
themeButton.onclick = () => {
  displayTheme(document.documentElement.dataset.theme !== 'dark');
  try { localStorage.setItem('ccarp-theme', document.documentElement.dataset.theme); } catch {}
};
const shuffleAnswers = get('shuffle-answers');
try { shuffleAnswers.checked = localStorage.getItem('ccarp-shuffle-answers') !== 'off'; } catch {}
shuffleAnswers.onchange = () => {
  try { localStorage.setItem('ccarp-shuffle-answers', shuffleAnswers.checked ? 'on' : 'off'); } catch {}
};
const showExplanations = get('show-explanations');
try { showExplanations.checked = localStorage.getItem('ccarp-show-explanations') !== 'off'; } catch {}
function applyExplanationSetting() {
  document.body.classList.toggle('hide-explanations', !showExplanations.checked);
}
applyExplanationSetting();
showExplanations.onchange = () => {
  applyExplanationSetting();
  try { localStorage.setItem('ccarp-show-explanations', showExplanations.checked ? 'on' : 'off'); } catch {}
};
function explanationNode(card, i) {
  const text = card.explanations?.[i];
  if (!text) return null;
  const why = document.createElement('span');
  why.className = 'why';
  const label = document.createElement('b');
  label.textContent = card.correct.includes(card.options[i]) ? 'Vì sao đúng: ' : 'Vì sao sai: ';
  why.append(label, text);
  return why;
}
function explainOptions(card, container) {
  for (const input of container.querySelectorAll('input')) {
    const why = explanationNode(card, Number(input.value));
    if (why) input.parentElement.querySelector('.option-text').append(why);
  }
}
let audioContext;
try { sound.checked = localStorage.getItem('ccarp-answer-sound') !== 'off'; } catch {}
sound.onchange = () => {
  try { localStorage.setItem('ccarp-answer-sound', sound.checked ? 'on' : 'off'); } catch {}
};
async function playAnswerSound(passed) {
  if (!sound.checked || !window.AudioContext) return;
  try {
    audioContext ??= new AudioContext();
    if (audioContext.state === 'suspended') await audioContext.resume();
    if (!sound.checked || audioContext.state !== 'running') return;
    const start = audioContext.currentTime;
    const notes = passed ? [523, 784] : [330, 220];
    notes.forEach((frequency, i) => {
      const time = start + i * 0.12;
      const tone = audioContext.createOscillator();
      const gain = audioContext.createGain();
      tone.frequency.value = frequency;
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(0.09, time + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);
      tone.connect(gain).connect(audioContext.destination);
      tone.onended = () => { tone.disconnect(); gain.disconnect(); };
      tone.start(time);
      tone.stop(time + 0.15);
    });
  } catch { /* Grading also works when audio output is unavailable. */ }
}
instant.checked = true;
try { instant.checked = localStorage.getItem('ccarp-instant-grading') !== 'off'; } catch {}
function instantGrading() {
  return instant.checked && mode !== 'test' && mode !== 'flashcards';
}
let storageKey = 'ccarp-study-progress-v1';
let reloading = false;
let marked = new Set(), learned = new Set(), wrong = new Set(), studied = new Set();
let attempts = new Map();
let mistakeCounts = new Map();
let notes = new Map(), pendingHints = new Set();
function editHint(number) {
  get('hint-editor').hidden = false;
  get('hint-note').value = notes.get(number) || '';
}
get('hint-note').oninput = () => {
  const number = deck[index].number, note = get('hint-note').value.trim();
  if (note) { notes.set(number,note); pendingHints.add(number); }
  else { notes.delete(number); pendingHints.delete(number); }
  save();
};
get('show-hints').onclick = () => {
  const list = get('hint-list');
  list.replaceChildren();
  const count = card => mistakeCounts.get(card.number) || 0;
  const rows = active.filter(card => count(card) || notes.has(card.number))
    .sort((a,b) => count(b)-count(a) || a.number-b.number);
  get('mistake-summary').textContent = rows.filter(card=>count(card)>0).length+' câu từng trả lời sai · '+rows.reduce((sum,card)=>sum+count(card),0)+' lượt sai đã ghi nhận';
  for (const card of rows) {
    const heading = document.createElement('h3'), question = document.createElement('p');
    heading.textContent = 'Câu '+card.number+' · '+count(card)+' lần sai';
    question.textContent = card.question.filter(part=>typeof part === 'string').join(' ');
    list.append(heading,question);
    if (notes.has(card.number)) {
      const note = document.createElement('p');
      note.textContent = 'Gợi ý: '+notes.get(card.number);
      list.append(note);
    }
  }
  if (!rows.length) list.textContent = 'Bộ đề này chưa ghi nhận câu sai hoặc gợi ý.';
  get('hint-report').showModal();
};
let active = cards;
function record(number, passed, answered = true) {
  if (!passed && answered) {
    const count = (mistakeCounts.get(number) || 0) + 1;
    mistakeCounts.set(number, count);
    if (count >= 2) marked.add(number);
  }
  if (!passed && notes.has(number)) pendingHints.add(number);
  studied.add(number);
  if (passed) { wrong.delete(number); learned.add(number); }
  else { wrong.add(number); learned.delete(number); }
}
let mode = 'practice', starredOnly = false, order = [...cards], deck = order;
let index = 0;
let responses = new Map(), submitted = false;
let questionTranslationController = null, groqExplainController = null;
const modes = ['practice','flashcards','test','review','cycle'];
let cycleQueue = null;
let cycleRemaining = new Map();
let cycleFrom = 1, cycleTo = cards.length;
const groupSize = 20;
function advanceCycle(number, passed) {
  cycleQueue.shift();
  const remaining = passed ? (cycleRemaining.get(number) || 1) - 1 : 5;
  if (!remaining) {
    cycleRemaining.delete(number);
    return;
  }
  cycleRemaining.set(number, remaining);
  const slots = Math.min(groupSize - 1, cycleQueue.length);
  const delay = slots ? 1 + Math.floor(Math.random() * slots) : 0;
  cycleQueue.splice(delay,0,number);
}
const fromInput = get('cycle-from'), toInput = get('cycle-to');
function startCycle() {
  toInput.setCustomValidity('');
  if (!fromInput.reportValidity() || !toInput.reportValidity()) return;
  const from = fromInput.valueAsNumber, to = toInput.valueAsNumber;
  if (from > to) {
    toInput.setCustomValidity('Câu kết thúc phải lớn hơn hoặc bằng câu bắt đầu.');
    toInput.reportValidity();
    return;
  }
  const changed = from !== cycleFrom || to !== cycleTo;
  if (!changed && mode === 'cycle' && deck.length) return;
  if (changed || !cycleQueue?.length) {
    cycleFrom = from; cycleTo = to;
    cycleRemaining.clear();
    cycleQueue = active.filter(card=>card.number >= from && card.number <= to).map(card=>card.number);
  }
  mode = 'cycle'; starredOnly = false; submitted = false; responses.clear();
  showCycleCard();
}
function showCycleCard() {
  index = 0;
  deck = active.filter(card => card.number === cycleQueue[0]);
  render();
}
function save() {
  if (reloading) return;
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      marked:[...marked], learned:[...learned], wrong:[...wrong], studied:[...studied], attempts:[...attempts], currentQuestion:deck[index]?.number,
      mistakeCounts:[...mistakeCounts],mockDraft,mockHistory,
      notes:[...notes], pendingHints:[...pendingHints], cycleQueue, cycleFrom, cycleTo, cycleRemaining:[...cycleRemaining], session:{mode, starredOnly, order:order.map(c=>c.number), current:deck[index]?.number,
        responses:[...responses], submitted, summary:submitted ? get('summary').textContent : ''}
    }));
    localStorage.setItem('ccarp-last-set', selector.value);
    get('save-warning').textContent = '';
  } catch { get('save-warning').textContent = 'Trình duyệt chưa lưu được tiến độ trên thiết bị.'; }
}

// Flush the current question and answers when mobile browsers background or unload the page.
window.addEventListener('pagehide', save);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') save();
});
const progressGroups = [['Đã ôn',()=>studied],['Đã đánh dấu',()=>marked],['Đúng',()=>learned],['Sai',()=>wrong]].map(([name,values]) => {
  const section = document.createElement('details');
  const heading = document.createElement('summary');
  const list = document.createElement('div');
  section.append(heading,list); get('progress-groups').append(section);
  return {name,values,heading,list};
});
get('progress-groups').onclick = event => {
  const button = event.target.closest('button');
  const number = Number(button?.value);
  if (!number || mode === 'test') return;
  const group = progressGroups.find(item=>item.list.contains(button));
  mode = group?.values() === wrong ? 'review' : 'practice';
  starredOnly = group?.values() === marked;
  submitted = false;
  deck = order.filter(card=>mode === 'review' ? wrong.has(card.number) : !starredOnly || marked.has(card.number));
  index = deck.findIndex(card => card.number === number);
  get('progress-panel').open = false;
  render();
};
function updateStats() {
  const current = deck[index]?.number;
  const starred = marked.has(current);
  get('star').setAttribute('aria-label', starred ? 'Bỏ đánh dấu câu' : 'Đánh dấu câu');
  get('star').title = starred ? 'Bỏ đánh dấu câu' : 'Đánh dấu câu';
  get('star').setAttribute('aria-pressed', String(starred));
  const cycling = mode === 'cycle';
  const first = cycling ? cycleFrom : 1;
  const total = cycling ? cycleTo-cycleFrom+1 : active.length;
  const pending = cycling ? new Set(cycleQueue) : null;
  const done = cycling ? total-pending.size : learned.size;
  const bar = get('learn-progress');
  bar.setAttribute('aria-valuemax',total);
  bar.setAttribute('aria-valuenow',done);
  bar.querySelector('output').textContent = done;
  bar.querySelector('span').textContent = total;
  const segments = [];
  for (let offset=0; offset<total; offset+=groupSize) {
    const length = Math.min(groupSize,total-offset);
    let correct = 0;
    for (let n=first+offset;n<first+offset+length;n++) if (cycling ? !pending.has(n) : learned.has(n)) correct++;
    const segment = document.createElement('i');
    segment.style.flexGrow = length;
    segment.style.setProperty('--filled',(100*correct/length)+'%');
    segment.title = 'Câu '+(first+offset)+'–'+(first+offset+length-1)+' · '+correct+'/'+length+' đúng';
    segments.push(segment);
  }
  bar.querySelector('.segments').replaceChildren(...segments);
  for (const group of progressGroups) {
    const values = [...group.values()].sort((a,b)=>a-b);
    group.heading.textContent = group.name + ' (' + values.length + ')';
    group.list.replaceChildren(...values.map(number => {
      const button = document.createElement('button');
      button.type = 'button'; button.value = number; button.textContent = 'Câu ' + number;
      if (wrong.has(number)) {
        button.className = 'incorrect';
        button.textContent += ' · Sai';
      }
      button.disabled = mode === 'test'; return button;
    }));
    if (!values.length) group.list.textContent = 'Chưa có câu nào.';
  }
  get('card-status').textContent = current && !cycling ? 'Câu ' + current + ' · ' + (studied.has(current) ? 'Đã ôn' : 'Chưa ôn') +
    (mode !== 'test' || submitted ? learned.has(current) ? ' · Đúng' : wrong.has(current) ? ' · Sai' : '' : '') +
    (marked.has(current) ? ' · Đã đánh dấu' : '') : '';
  get('stats').textContent = mode === 'cycle'
    ? 'Đã thuộc '+done+' / '+total+' câu'
    : mode === 'test'
    ? responses.size + ' / ' + deck.length + ' câu đã lưu đáp án'
    : learned.size + ' / ' + active.length + ' câu đã làm đúng · ' + marked.size + ' câu đã đánh dấu · ' + wrong.size + ' câu cần ôn';
}
function updateDeck() {
  const number = deck[index]?.number;
  deck = order.filter(card => mode === 'review' ? wrong.has(card.number) : !starredOnly || marked.has(card.number));
  index = Math.max(0, deck.findIndex(card => card.number === number));
  render();
}
async function translateQuestion(card) {
  const text = card.question.filter(part => typeof part === 'string').join('\n').trim();
  if (!text) return;
  const target = document.createElement('p');
  target.className = 'question-translation';
  target.lang = 'vi';
  const cacheKey = 'ccarp-question-translation-v1:' + hashText(text);
  let cached;
  try { cached = JSON.parse(localStorage.getItem(cacheKey) || 'null'); }
  catch {
    target.textContent = 'Không đọc được bản dịch đã lưu trên thiết bị.';
    get('question').append(target);
    return;
  }
  if (cached?.text === text && typeof cached.translation === 'string' && cached.translation.trim()) {
    target.textContent = 'Dịch câu hỏi: ' + cached.translation;
    get('question').append(target);
    return;
  }
  target.textContent = 'Đang dịch câu hỏi…';
  get('question').append(target);
  const controller = new AbortController();
  questionTranslationController = controller;
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    if (new TextEncoder().encode(text).length > 500)
      throw Error('Câu hỏi vượt giới hạn 500 byte để dịch tự động.');
    const response = await fetch('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(text) + '&langpair=en%7Cvi', {
      signal:controller.signal, credentials:'omit', referrerPolicy:'no-referrer'
    });
    if (!response.ok) throw Error('Dịch vụ trả lỗi HTTP ' + response.status + '.');
    const result = await response.json();
    if (Number(result.responseStatus) !== 200 || result.quotaFinished)
      throw Error(result.quotaFinished ? 'Đã hết hạn mức dịch miễn phí hôm nay.' : 'Dịch vụ không dịch được.');
    const translated = result.responseData?.translatedText;
    if (typeof translated !== 'string' || !translated.trim()) throw Error('Dịch vụ trả về bản dịch trống.');
    if (questionTranslationController === controller) {
      target.textContent = 'Dịch câu hỏi: ' + translated;
      try { localStorage.setItem(cacheKey, JSON.stringify({text, translation:translated})); }
      catch { target.textContent += ' (Không lưu được; lần sau sẽ cần dịch lại.)'; }
    }
  } catch (error) {
    if (questionTranslationController === controller)
      target.textContent = (controller.signal.aborted ? 'Dịch câu hỏi quá thời gian chờ.' : 'Chưa dịch được câu hỏi: ' + error.message);
  } finally {
    clearTimeout(timeout);
    if (questionTranslationController === controller) questionTranslationController = null;
  }
}
