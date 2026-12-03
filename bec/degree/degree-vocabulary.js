'use strict';

window.createDegreeVocabulary = ({
  state, today, questionIds, words, wordInfo, esc, card, action, go, save, render
}) => {
  const defaultRoundSize = 20;
  const intervals = [1, 3, 7, 14, 30];
  const data = state.vocabulary;
  const catalog = new Map();
  const questionWords = new Map();
  const keyFor = word => 'w:'+word.normalize('NFKC').replace(/’/g,"'").trim().toLowerCase();
  const shiftDate = (date, days) => new Date(Date.parse(date) + days*86400000).toISOString().slice(0,10);

  for (const entry of window.DEGREE_VOCABULARY) {
    const key = keyFor(entry.en);
    catalog.set(key,entry);
    questionWords.set(entry.question,key);
  }
  for (const word of words) {
    const key = keyFor(word);
    const info = wordInfo[word.toLowerCase()];
    if (!info?.zh?.trim()) continue;
    const curated = catalog.get(key);
    catalog.set(key,{en:word,zh:info.zh,...curated,ipa:curated?.ipa || info.ipa});
  }
  const hasProgress = key => Object.prototype.hasOwnProperty.call(data.progress,key);
  const pool = words.map(keyFor).filter(key => catalog.has(key));
  const validSize = size => Number.isSafeInteger(size) && size > 0;
  const roundSize = () => validSize(data.roundSize) ? data.roundSize : defaultRoundSize;
  const hasPractice = date => dueKeys(date).length > 0 || pool.some(key => !hasProgress(key));

  function roundSizePicker(label) {
    return `<label class="degree-round-size degree-vocab-amount">${label}
      <input type="number" data-vocab-size min="1" step="1" required inputmode="numeric"
        value="${roundSize()}"> 个
    </label>`;
  }

  function setRoundSize(value) {
    const size = Number(value);
    if (!validSize(size)) return false;
    data.roundSize = size;
    save();
    return true;
  }

  function practicedToday(date) {
    const keys = new Set(Object.entries(data.progress)
      .filter(([,record])=>record.lastPracticed===date).map(([key])=>key));
    const session=data.session;
    if (session?.date===date) {
      for (const item of session.items.slice(0,session.cursor)) keys.add(item.key);
    }
    return keys.size;
  }
  function dueKeys(date) {
    return Object.entries(data.progress)
      .filter(([key,progress]) => progress.due <= date && catalog.has(key))
      .sort((a,b) => a[1].due.localeCompare(b[1].due) || a[1].streak-b[1].streak)
      .map(([key]) => key);
  }
  function buildSession(date) {
    const limit = roundSize();
    const due = dueKeys(date).slice(0,limit);
    const linked = questionIds(date).map(id => questionWords.get(id)).filter(Boolean);
    const candidates = new Set([...data.saved,...linked,...pool]);
    const fresh = [...candidates]
      .filter(key => catalog.has(key) && !hasProgress(key))
      .slice(0,limit-due.length);
    return {
      date,
      items:[...due.map(key => ({key, fresh:false})), ...fresh.map(key => ({key, fresh:true}))],
      cursor:0,
      phase:due.length ? 'recall' : 'learn',
      ratings:[]
    };
  }
  function activeSession() {
    return data.session?.date === today() ? data.session : null;
  }
  function addControl(word) {
    const key = keyFor(word);
    if (!catalog.has(key)) return '';
    const added = hasProgress(key) || data.saved.includes(key);
    return action('vocab-add',added?'已加入记词':'加入记词','',added?'disabled':`data-word="${esc(word)}"`);
  }
  function overview(date) {
    const due = dueKeys(date).length;
    const total = Object.keys(data.progress).length;
    const queued = data.saved.filter(key => !hasProgress(key)).length;
    return `<section class="degree-card degree-hero">
      <h1>记住学位英语词汇</h1>
      <p>想记多少就填多少。先复习到期旧词，再从词库补入新词。练完可以继续下一轮。</p>
      <div class="degree-actions">${roundSizePicker('这轮记多少')}${action('vocab-start','开始今日记词','primary')}</div>
      <div class="degree-meta">今天已练 ${practicedToday(date)} 个 · 到期 ${due} 个 · 累计已学 ${total} 个${queued?` · 待学自选词 ${queued} 个`:''}</div>
    </section>${card(`<h2>每个词怎么练</h2>
      <ol class="degree-path-list"><li>读英文和中文词义。有例句时，连着句子一起读。</li><li>盖住英文，只看中文，开口说出英文。</li><li>翻卡核对。想不起来，明天再练。能想起来，就过几天再考一次。</li></ol>
      <p>先学今天题里的常用表达。也可以在词库挑词加入记词。</p><a href="#words">去词库选词</a>`) }`;
  }
  function wordFace(entry) {
    return `<div class="degree-vocab-word">
      <strong lang="en">${esc(entry.en)}</strong>
      ${entry.ipa ? `<span class="degree-meta">${esc(entry.ipa)}</span>` : ''}
      ${action('speakWord','听发音','',`data-word="${esc(entry.en)}"`)}
      <p>${esc(entry.zh)}</p></div>
      ${entry.example ? `<div class="degree-vocab-example"><div lang="en">${esc(entry.example)}</div><div class="degree-translation">${esc(entry.exampleZh)}</div></div>` : ''}`;
  }
  function summary(s) {
    const right = s.ratings.filter(Boolean).length;
    const pending = dueKeys(s.date).length;
    if (!s.items.length) return `<h1>记住学位英语词汇</h1>${card('<h2>今天没有待练的词</h2><p>下次到了复习时间再来。</p><a href="#words">浏览词库</a>')}`;
    const nextRound = hasPractice(s.date)
      ? `<div class="degree-actions">${roundSizePicker('下轮记多少')}${action('vocab-start','继续下一轮','primary')}</div>`
      : '';
    return `<h1>本轮记词完成</h1>${card(`<h2>本轮想起 ${right} / ${s.items.length} 个</h2>
      <p>${s.items.length-right ? `${s.items.length-right} 个没想起来的词已安排到明天。` : '这轮都想起来了。系统已排好下次复习。'}</p>
      ${pending ? `<p class="degree-meta">还有 ${pending} 个到期的旧词，后面的练习会优先安排。</p>` : ''}
      <p class="degree-meta">今天已练 ${practicedToday(s.date)} 个</p>
      ${nextRound}
      <ul class="degree-materials">${s.items.map(({key},i)=>{
        const w = catalog.get(key);
        return `<li><strong lang="en">${esc(w.en)}</strong> · ${esc(w.zh)}<br>
          <span class="degree-meta">${s.ratings[i]?'想起来了':'明天再练'} · 下次复习 ${data.progress[key].due}</span></li>`;
      }).join('')}</ul>
      <div class="degree-actions"><a class="chip" href="#beginner">回到零基础</a><a class="chip" href="#words">浏览词库</a></div>`) }`;
  }
  function view() {
    const s = activeSession();
    if (!s) return overview(today());
    if (s.cursor >= s.items.length) return summary(s);
    const item = s.items[s.cursor];
    const entry = catalog.get(item.key);
    const phases = {
      learn: [`<h2>先读一遍</h2>${wordFace(entry)}`, action('vocab-hide','盖住英文，试着回想','primary')],
      recall: [`<h2>只看中文，想一想英文</h2><p class="degree-vocab-cue">${esc(entry.zh)}</p>`, action('vocab-reveal','我想过了，翻开看看','primary')],
      check: [`<h2>和你刚才想的一样吗？</h2>${wordFace(entry)}`, action('vocab-again','没想起来') + action('vocab-known','想起来了','primary')]
    };
    const [body,buttons] = phases[s.phase];
    return `<h1>学位英语记词</h1>${card(`<div class="degree-meta">${item.fresh?'新词':'到期复习'} · 第 ${s.cursor+1} / ${s.items.length} 个</div>
      <progress max="${s.items.length}" value="${s.cursor}" aria-label="今日记词进度"></progress>
      <div class="degree-vocab-content">${body}</div><div class="degree-actions">${buttons}</div>`) }`;
  }
  function handle(name,word) {
    if (name === 'vocab-add') {
      const key = keyFor(word);
      if (catalog.has(key) && !data.saved.includes(key) && !hasProgress(key)) data.saved.push(key);
    } else if (name === 'vocab-start') {
      const input=document.querySelector('[data-vocab-size]');
      if (input && !setRoundSize(input.value)) {
        input.setCustomValidity('请输入大于零的整数。');
        input.reportValidity();
        input.focus();
        return;
      }
      const session = activeSession();
      if (!session || session.cursor >= session.items.length) data.session = buildSession(today());
    } else {
      const s = activeSession();
      if (!s || s.cursor >= s.items.length) return;
      if (name === 'vocab-hide' && s.phase === 'learn') s.phase = 'recall';
      if (name === 'vocab-reveal' && s.phase === 'recall') s.phase = 'check';
      if ((name === 'vocab-known' || name === 'vocab-again') && s.phase === 'check') {
        const {key} = s.items[s.cursor];
        const known = name === 'vocab-known';
        const previous = data.progress[key]?.streak || 0;
        const streak = known ? Math.min(intervals.length,previous+1) : 0;
        data.progress[key] = {streak, due:shiftDate(s.date,known ? intervals[streak-1] : 1), lastPracticed:s.date};
        s.ratings.push(known);
        s.cursor += 1;
        s.phase = s.items[s.cursor]?.fresh ? 'learn' : 'recall';
      }
    }
    save();
    if (name === 'vocab-start') go('vocab');
    else render();
  }
  return {view, handle, addControl, setRoundSize};
};

