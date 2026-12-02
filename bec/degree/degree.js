(() => {
  'use strict';
  const {words, wordInfo} = window.DEGREE_DATA;
  const main = document.querySelector('#degree-main');
  const beginnerStages = window.DEGREE_BEGINNER;
  const practiceSize = 3;
  const daysPerStage = 7;
  const passScore = 2;
  const beginnerQuestions = beginnerStages.flatMap((stage, level) =>
    stage.questions.map((q, index) => ({
      ...q, beginner:true, group:'零基础', kind:stage.title, n:index+1, level,
      stem:q.lines.map(([en]) => en).join(' ')
    }))
  );
  const byId = new Map(beginnerQuestions.map(q => [q.id, q]));
  const storageKey = 'degree-study-v1';
  let state = {quizLanguage:'zh', history:{}, savedWords:{}, beginnerDays:{}, vocabulary:{progress:{},saved:[],session:null}, parked:{}, session:null};
  let storageFailed = false;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved) state = {...state,...saved};
  } catch (_) { storageFailed = true; }
  let wordSearch = '';
  let wordLimit = 40;
  let focusOnQuestion = false;

  const day = () => new Date().toLocaleDateString('sv-SE', {timeZone:'Asia/Shanghai'});
  const indexOfDay = () => Math.max(0, (Date.parse(day()) - Date.parse('2026-12-02')) / 86400000);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const letter = n => 'ABCDEFGHIJKL'[n];
  const action = (name,label,cls='',attrs='') => `<button type="button" data-action="${name}" class="${cls}" ${attrs}>${label}</button>`;
  const card = html => `<section class="degree-card">${html}</section>`;
  const route = () => location.hash.slice(1) || 'beginner';
  const vocabulary = window.createDegreeVocabulary({
    state, today:day, questionIds:date => getBeginnerRecord(date).ids,
    words, wordInfo, esc, card, action, go, save, render
  });
  const getWrong = () => beginnerQuestions.filter(q => state.history[q.id]?.status === 'wrong');
  const sessions = { beginner:'零基础 · 每日三题', wrong:'错题重练' };
  function save() {
    try { localStorage.setItem(storageKey,JSON.stringify(state)); }
    catch (_) { storageFailed = true; }
  }
  function go(page) {
    if (route() === page) render();
    else location.hash = page;
  }
  function beginnerProgress(date) {
    const records = Object.entries(state.beginnerDays).filter(([key]) => key < date);
    const passed = records.filter(([,record]) => record.score >= passScore).length;
    const level = Math.min(Math.floor(passed/daysPerStage), beginnerStages.length-1);
    return { records, passed, level };
  }
  function getBeginnerRecord(date) {
    const existing = state.beginnerDays[date];
    if (existing) return existing;
    const {level,records} = beginnerProgress(date);
    const stage = beginnerStages[level];
    const rounds = records.filter(([,record]) => record.level === level && record.score !== undefined).length;
    const offset = (rounds * practiceSize) % stage.questions.length;
    const ids = stage.questions.slice(offset,offset+practiceSize).map(q => q.id);
    const record = {level,ids};
    state.beginnerDays[date] = record;
    return record;
  }
  function recordBeginnerSession(s) {
    if (s.mode !== 'beginner') return;
    const record = state.beginnerDays[s.date];
    if (!record || record.score !== undefined || !s.ids.every(id => Number.isInteger(s.responses[id]))) return;
    record.score = s.ids.filter(id => s.responses[id] === byId.get(id).answer).length;
    record.responses = {...s.responses};
  }
  function languagePicker() {
    const choices = [['zh','带中文'],['en','不带中文']];
    return `<div class="degree-language" role="group" aria-label="练习语言">
      <span class="degree-language-label">练习语言</span>
      ${choices.map(([mode,label]) => action('set-language',label,
        state.quizLanguage===mode?'is-current':'',
        `data-index="${mode}" aria-pressed="${state.quizLanguage===mode}"`)).join('')}
    </div>`;
  }
  function beginner() {
    const date = day();
    const current = state.beginnerDays[date];
    const progress = beginnerProgress(date);
    const level = current?.level ?? progress.level;
    const completed = current?.score !== undefined;
    const active = parkedSession('beginner');
    const count = completed ? practiceSize : Object.keys(active?.responses || {}).length;
    const towardNext = Math.min(daysPerStage,progress.passed - level*daysPerStage + (current?.score >= passScore ? 1 : 0));
    const title = beginnerStages[level].title;
    const path = beginnerStages.map((stage,i) => `<li${i===level?' aria-current="step"':''}>${esc(stage.title)}${i===level?' · 当前阶段':''}</li>`).join('');
    return `<section class="degree-card degree-hero">
        <div class="degree-meta">学位英语 · 每日三题</div>
        <h1>零基础模式</h1>
        <p>先选是否显示中文，再开始今天的 3 道题。答完可以看中文解析。</p>
        ${languagePicker()}
        <div class="degree-actions">${action('beginner',completed?'复习今日三题':active?'继续今日三题':'开始今日 3 题','primary')}
        <a class="degree-vocab-link" href="#vocab">练习记词</a></div>
        <progress aria-label="零基础今日进度" max="${practiceSize}" value="${count}"></progress>
        <div class="degree-meta">${completed?`今天答对 ${current.score} / ${practiceSize} 题`:`今天已答 ${count} / ${practiceSize} 题`} · ${esc(title)}</div>
      </section>
      ${card(`<h2>按你的掌握情况进阶</h2><ol class="degree-path-list">${path}</ol>
      ${level < beginnerStages.length-1
        ? `<p>当天答对至少 ${passScore} 题，记为 1 个达标日。这个阶段累积 ${daysPerStage} 个达标日，下一次练习升一级。</p><p class="degree-meta">本阶段已达标 ${towardNext} / ${daysPerStage} 天</p>`
        : '<p>每天继续用短通知、留言和小短文练理解。继续用词库和错题本复习。</p>'}`)}
      ${card('<h2>做完就可以休息</h2><p>今天做完 3 道就够了。遇到做错的题，可以再看一次讲解，或者改天到错题本重做。</p><a href="#review">查看错题本</a>')}`;
  }
  function startBeginner() {
    const date = day();
    const active = parkedSession('beginner');
    if (active && state.beginnerDays[date]?.score === undefined) {
      openSession(active);
      return;
    }
    const record = getBeginnerRecord(date);
    if (record.score !== undefined) {
      openSession({mode:'beginner',name:sessions.beginner,date,ids:record.ids,cursor:0,
        responses:{...record.responses},shown:{},done:true,started:Date.now()});
      return;
    }
    start('beginner',record.ids.map(id => byId.get(id)));
  }
  function dateScoped(mode) {
    return mode === 'beginner';
  }
  function sessionSlot(s) {
    return dateScoped(s.mode) ? s.mode+':'+s.date : s.mode;
  }
  function parkedSession(mode) {
    const s=state.session;
    const slot=dateScoped(mode) ? mode+':'+day() : mode;
    if (s && !s.done && sessionSlot(s) === slot) return s;
    return state.parked[slot];
  }
  function openSession(next) {
    const previous=state.session;
    if (previous && previous !== next && !previous.done && sessionSlot(previous) !== sessionSlot(next)
        && (!dateScoped(previous.mode) || previous.date === day())) {
      state.parked[sessionSlot(previous)] = previous;
    }
    delete state.parked[sessionSlot(next)];
    for (const key of Object.keys(state.parked)) {
      const parked = state.parked[key];
      if (dateScoped(parked.mode) && parked.date !== day()) delete state.parked[key];
    }
    state.session = next;
    save();
    focusOnQuestion = true;
    go('quiz');
  }
  function start(mode,deck,name) {
    if (!deck.length) return;
    openSession({mode,name:name || sessions[mode],date:day(),ids:deck.map(q => q.id),cursor:0,responses:{},shown:{},done:false,started:Date.now()});
  }
  function report(q, response, status) {
    const previous = state.history[q.id];
    state.history[q.id] = {status,attempts:(previous?.attempts || 0)+1,at:Date.now(),response};
  }
  function review() {
    const wrong = getWrong();
    return `<h1>错题本</h1>${card(wrong.length ? `<h2>待重做 ${wrong.length} 题</h2><p>重做对后会自动移出待重做列表。主观题可对照答案后标记。</p>${action('wrong','开始重练','primary')}
    <ul class="degree-materials">${wrong.map(q => `<li><strong>${esc(q.kind)}</strong> · ${esc(q.group)} 第 ${q.n} 题<br>${esc(q.stem)}</li>`).join('')}</ul>` : '<h2>目前没有待重做的题</h2><p>练习时答错的题会自动出现在这里。</p><a href="#beginner">去做今日练习</a>')}`;
  }
  function wordRows(list) {
    return list.map(w=>{
      const info=wordInfo[w.toLowerCase()] || {};
      return `<li><div class="degree-word"><div><strong lang="en">${esc(w)}</strong> ${esc(info.ipa || '')}
        ${info.zh ? `<div>${esc(info.zh)}</div>` : ''}</div>
        <div class="degree-actions">${action('speakWord','读音','',`data-word="${esc(w)}"`)}
        ${action('saveWord',state.savedWords[w] ? '取消标记' : '标记','',`data-word="${esc(w)}" aria-pressed="${Boolean(state.savedWords[w])}"`)}
        ${vocabulary.addControl(w)}</div></div></li>`;
    }).join('');
  }
  function searchResult() {
    const query = wordSearch.trim().toLowerCase();
    if (!query) return '';
    const matches = words.filter(w=>w.toLowerCase().includes(query));
    return `<p aria-live="polite">找到 ${matches.length} 个词</p><ul class="degree-words">${wordRows(matches.slice(0,wordLimit))}</ul>
      ${matches.length > wordLimit ? action('moreWords','显示更多') : ''}`;
  }
  function wordView() {
    const start = (indexOfDay() * 10) % words.length;
    const todays = Array.from({length:10},(_,i)=>words[(start+i)%words.length]);
    const marked = Object.keys(state.savedWords).filter(w=>state.savedWords[w]);
    return `<h1>学位英语词库</h1>
    ${card('<h2>记词和复习</h2><p>在有中文词义的条目点「加入记词」，系统会把它放进后续练习。</p><a class="chip" href="#vocab">打开今日记词</a>')}
    ${card(`<label for="degree-search"><strong>查找附件中的 ${words.length.toLocaleString('zh-CN')} 个词</strong></label><input id="degree-search" type="search" value="${esc(wordSearch)}" placeholder="输入英文单词或短语" autocomplete="off"><div id="degree-results">${searchResult()}</div><p class="degree-meta">词目来自附件。已有释义沿用原学习系统；部分词条只有原始拼写。</p>`)}
    ${card(`<h2>今日 10 词</h2><ul class="degree-words">${wordRows(todays)}</ul>`)}
    ${marked.length ? card(`<h2>已标记 ${marked.length} 词</h2><ul class="degree-words">${wordRows(marked)}</ul>`) : ''}`;
  }
  function bilingual(en,zh,display='span') {
    return `<${display} class="degree-bilingual"><span lang="en">${esc(en)}</span><span class="degree-translation" lang="zh-CN">${esc(zh)}</span></${display}>`;
  }
  function englishPrompt(q) {
    if (q.prompt.startsWith('选一句打招呼')) return 'Choose the best greeting.';
    if (q.prompt.startsWith('选一个词填空')) return 'Choose the word or phrase that fills the blank.';
    if (q.prompt.startsWith('选词填空')) return 'Choose the word or phrase that connects the ideas.';
    if (q.prompt.startsWith('选一句和原文')) return 'Choose the sentence with the same meaning.';
    if (q.prompt.startsWith('看对话')) return 'Choose the best reply.';
    return 'Read the text and choose the best answer.';
  }
  function beginnerFeedback(q,answer,showChinese) {
    const correct = letter(q.answer);
    const explanation = `
      ${bilingual(q.options[q.answer],q.optionsZh[q.answer],'p')}
      <h3>逐句看意思</h3>
      <ul class="degree-sentence-list">${q.lines.map(([en,zh]) => `<li>${bilingual(en,zh)}</li>`).join('')}</ul>
      <h3>为什么选 ${correct}</h3>
      <p>${esc(q.explain)}</p>`;
    if (showChinese) {
      return `<div class="degree-feedback" role="status">
        <strong>${answer === q.answer ? '答对了' : '这题再看一遍'} · 正确选项 ${correct}</strong>
        ${explanation}
      </div>`;
    }
    return `<div class="degree-feedback">
      <p role="status" lang="en"><strong>${answer === q.answer?'Correct.':'Review this one.'} Answer ${correct}.</strong> ${esc(q.options[q.answer])}</p>
      <details><summary>查看中文解析</summary>${explanation}</details>
    </div>`;
  }
  function result(s) {
    const attempted = s.ids.filter(id => Number.isInteger(s.responses[id]));
    const correct = attempted.filter(id => s.responses[id] === byId.get(id).answer);
    const isBeginner = s.mode === 'beginner';
    return `<h1>${isBeginner?'今日三题复盘':'错题重练结果'}</h1>
      ${card(`<h2>答对 ${correct.length} / ${attempted.length} 题</h2>
      <p>已作答 ${attempted.length} / ${s.ids.length} 题。</p>
      <div class="degree-actions"><a class="chip degree-vocab-cta" href="#vocab">记今天的词</a>
      <a class="chip" href="#beginner">回到今日</a><a class="chip" href="#review">去错题本</a></div>`)}
      ${card(`<h2>查看答案和解析</h2><ul class="degree-materials">${s.ids.map((id,i)=>{
        const q=byId.get(id);
        const answer=s.responses[id];
        const outcome=answer===q.answer?'正确':answer===undefined?'未答':'错误';
        return `<li>${action('inspect',`第 ${i+1} 题 · ${esc(q.kind)} · ${outcome}`,'',`data-index="${i}"`)}</li>`;
      }).join('')}</ul>`)}`;
  }
  function quiz() {
    const s=state.session;
    if (!s) return '<h1>练习</h1><p><a href="#beginner">从今日练习开始</a></p>';
    if (s.done && !s.inspect) return result(s);
    const q=byId.get(s.ids[s.cursor]);
    const answer=s.responses[q.id];
    const isBeginner=s.mode==='beginner';
    const revealed=s.done || Number.isInteger(answer);
    const showChinese=state.quizLanguage!=='en';
    const options=q.options.map((en,i)=>{
      const cls=revealed ? (i===q.answer?'choice-correct':i===answer?'choice-wrong':'') : '';
      const label = `${letter(i)}. ${en}`;
      return action('answer',showChinese?bilingual(label,q.optionsZh[i]):`<span lang="en">${esc(label)}</span>`,cls,
        `data-index="${i}" aria-pressed="${i===answer}" ${revealed?'disabled':''}`);
    }).join('');
    const last=s.cursor===s.ids.length-1;
    return `<h1>${esc(s.name)}</h1>
      ${card(`<div class="degree-meta">${esc(q.kind)} · 进度 ${s.cursor+1} / ${s.ids.length}</div>
        <progress max="${s.ids.length}" value="${s.cursor+1}" aria-label="练习进度"></progress>
        ${languagePicker()}
        <h2 id="degree-question" tabindex="-1" lang="${showChinese?'zh-CN':'en'}">${esc(showChinese?q.prompt:englishPrompt(q))}</h2>
        <div class="degree-question-lines">${q.lines.map(([en,zh])=>showChinese?bilingual(en,zh,'p'):`<p class="degree-bilingual"><span lang="en">${esc(en)}</span></p>`).join('')}</div>
        <div class="degree-options">${options}</div>${revealed?beginnerFeedback(q,answer,showChinese):''}
        <div class="degree-actions">
          ${action('prev','上一题','',s.cursor===0?'disabled':'')}
          ${last?'':action('next','下一题','primary',isBeginner&&!revealed?'disabled':'')}
          ${s.done?action('results','返回本轮结果'):last||!isBeginner?action('finish',last?'看本轮结果':'结束本轮',last?'primary':'',isBeginner&&!revealed?'disabled':''):''}
        </div>`)}`;
  }
  function render() {
    const page=route();
    const views={beginner,review,words:wordView,vocab:vocabulary.view,quiz};
    document.querySelectorAll('.degree-nav a').forEach(a=>{
      if (a.getAttribute('href') === '#'+page) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    main.innerHTML=(views[page] || beginner)()+(storageFailed ? '<p class="degree-meta" role="status">当前浏览器无法保存进度，本次练习记录只会保留到页面关闭。</p>' : '');
    if (focusOnQuestion) {
      document.querySelector('#degree-question')?.focus();
      focusOnQuestion=false;
    }
  }
  main.addEventListener('input',e=>{
    if (e.target.id==='degree-search') {
      wordSearch=e.target.value;
      wordLimit=40;
      document.querySelector('#degree-results').innerHTML=searchResult();
    }
  });
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) save(); });
  main.addEventListener('click',event=>{
    const button=event.target.closest('button[data-action]');
    if (!button) return;
    const {action:a,index,word}=button.dataset;
    const s=state.session;
    const q=s && byId.get(s.ids[s.cursor]);
    if (a==='set-language') {
      if (index===state.quizLanguage) return;
      state.quizLanguage=index==='en'?'en':'zh';
      save();
      render();
      main.querySelector('[data-action="set-language"][aria-pressed="true"]')?.focus({preventScroll:true});
      return;
    }
    if (a.startsWith('vocab-')) { vocabulary.handle(a,word); return; }
    if (a==='beginner') { startBeginner(); return; }
    if (a==='wrong') { start('wrong',getWrong().slice(0,15)); return; }
    if (a==='saveWord') { state.savedWords[word]=!state.savedWords[word]; save(); render(); return; }
    if (a==='moreWords') { wordLimit+=40; render(); return; }
    if (a==='speakWord') {
      if ('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window) {
        speechSynthesis.cancel();
        const line=new SpeechSynthesisUtterance(word);
        line.lang='en-US';
        line.rate=.85;
        speechSynthesis.speak(line);
      }
      return;
    }
    if (!s || !q) return;
    if (a==='answer' && !s.done && s.responses[q.id]===undefined) {
      const n=Number(index);
      s.responses[q.id]=n;
      report(q,n,n===q.answer?'good':'wrong');
      recordBeginnerSession(s);
    } else if (a==='prev' || a==='next') {
      s.cursor=Math.min(s.ids.length-1,Math.max(0,s.cursor+(a==='next'?1:-1)));
      focusOnQuestion=true;
    } else if (a==='inspect') {
      s.cursor=Number(index);
      s.inspect=true;
      focusOnQuestion=true;
    } else if (a==='results') {
      s.inspect=false;
    } else if (a==='finish') {
      if (s.mode==='beginner' && !s.ids.every(id => Number.isInteger(s.responses[id]))) return;
      s.done=true;
      s.inspect=false;
    }
    save();
    render();
  });
  window.addEventListener('hashchange',render);
  render();
})();
