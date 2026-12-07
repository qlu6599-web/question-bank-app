'use strict';

window.mountEnglishStudy = (options={}) => {
  let words=[];
  let wordInfo={};
  let vocabulary;
  let dictionaryLoad;
  let vocabularyLoad;
  let vocabularyFailed=false;
  let coach;
  let coachLoad;
  let coachFailed=false;
  const host=options.host || document;
  const integrated=Boolean(options.host);
  const main=host.querySelector('#degree-main');
  const becCoach=integrated?options.track==='bec':new URLSearchParams(location.search).get('track')==='bec';
  let disposed=false;
  if (becCoach && !integrated) {
    document.title='BEC 拆词拼句 · 每天一点英语';
    document.querySelector('.degree-brand').textContent='BEC 起步';
    document.querySelector('.degree-nav').remove();
  }
  const beginnerStages = window.DEGREE_BEGINNER;
  const defaultQuizSize = 3;
  const daysPerStage = 7;
  const beginnerQuestions = beginnerStages.flatMap((stage, level) =>
    stage.questions.map((q, index) => ({
      ...q, beginner:true, group:'零基础', kind:stage.title, n:index+1, level,
      stem:q.lines.map(([en]) => en).join(' ')
    }))
  );
  const byId = new Map(beginnerQuestions.map(q => [q.id, q]));
  const bankKinds = [
    ['communication','交际用语'], ['grammar','词汇与语法'], ['reading','阅读理解'],
    ['cloze','语篇完形'], ['translation','英译汉'], ['writing','写作']
  ];
  const fullBank = [];
  window.DEGREE_BANK_PARTS = window.DEGREE_BANK_PARTS || {};
  let bankLoad;
  let bankFailed = false;
  let draftTimer;
  const storageKey = becCoach?'bec-coach-study-v1':'degree-study-v1';
  let state = {coach:{mode:'guided',kind:'phrases',sessions:{},completed:{}}, bankSize:10, quizSize:defaultQuizSize, quizLanguage:'zh', history:{}, savedWords:{}, beginnerDays:{}, vocabulary:{progress:{},saved:[],session:null}, parked:{}, session:null};
  let storageFailed = false;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved) state = {...state,...saved};
  } catch (_) { storageFailed = true; }
  let wordSearch = '';
  let wordLimit = 40;
  let focusOnQuestion = false;
  let glossDictionary;
  let glossPress;
  let glossAnchor;
  let glossPopup;
  let heldOption;

  const day = () => new Date().toLocaleDateString('sv-SE', {timeZone:'Asia/Shanghai'});
  const indexOfDay = () => Math.max(0, (Date.parse(day()) - Date.parse('2026-12-02')) / 86400000);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const letter = n => 'ABCDEFGHIJKL'[n];
  const action = (name,label,cls='',attrs='') => `<button type="button" data-action="${name}" class="${cls}" ${attrs}>${label}</button>`;
  const card = html => `<section class="degree-card">${html}</section>`;
  let sectionRoute=options.initialRoute || 'beginner';
  const route = () => becCoach?'coach':integrated?sectionRoute:location.hash.slice(1) || 'beginner';
  const assetBase=options.assetBase || document.baseURI;
  const getWrong = () => [...byId.values()].filter(q => state.history[q.id]?.status === 'wrong');
  const sessions = { beginner:'零基础练习', wrong:'错题重练' };
  function save() {
    try { localStorage.setItem(storageKey,JSON.stringify(state)); }
    catch (_) { storageFailed = true; }
  }
  function go(page) {
    if (integrated) {
      sectionRoute=page;
      render();
      window.scrollTo(0,0);
    } else if (route() === page) render();
    else location.hash=page;
  }
  function roundsOf(record) {
    return record ? [record,...(record.extraRounds || [])] : [];
  }
  function completedRounds(record) {
    return roundsOf(record).filter(round => Number.isInteger(round.score));
  }
  function passedDay(record) {
    return completedRounds(record).some(round => round.score*3 >= round.ids.length*2);
  }
  function beginnerProgress(date) {
    const passed = Object.entries(state.beginnerDays).filter(([key,record]) => key < date && passedDay(record)).length;
    return {passed,level:Math.min(Math.floor(passed/daysPerStage),beginnerStages.length-1)};
  }
  function makeDeck(level, amount, completed=[]) {
    const lastRound = new Map();
    completed.forEach((round,index)=>round.ids.forEach(id=>lastRound.set(id,index)));
    return beginnerQuestions.slice().sort((a,b)=>{
      const left = state.history[a.id];
      const right = state.history[b.id];
      return (lastRound.get(a.id) ?? -1)-(lastRound.get(b.id) ?? -1)
        || (Boolean(left)-Boolean(right))
        || Math.abs(a.level-level)-Math.abs(b.level-level)
        || (left?.at || 0)-(right?.at || 0)
        || (left?.attempts || 0)-(right?.attempts || 0);
    }).slice(0,amount).map(q => q.id);
  }
  function getBeginnerRecord(date) {
    if (!state.beginnerDays[date]) {
      const {level} = beginnerProgress(date);
      state.beginnerDays[date] = {level,ids:makeDeck(level,defaultQuizSize)};
    }
    return state.beginnerDays[date];
  }
  function recordBeginnerSession(s) {
    if (s.mode !== 'beginner') return;
    const round = roundsOf(state.beginnerDays[s.date])[s.round || 0];
    if (!round || Number.isInteger(round.score) || !s.ids.every(id => Number.isInteger(s.responses[id]))) return;
    round.score = s.ids.filter(id => s.responses[id] === byId.get(id).answer).length;
    round.responses = {...s.responses};
  }
  function quizSize(level) {
    return Math.max(1,Math.min(beginnerStages[level].questions.length,Math.round(Number(state.quizSize)) || defaultQuizSize));
  }
  function sizePicker(level,label='每轮题量') {
    const max = beginnerStages[level].questions.length;
    const count = quizSize(level);
    return `<label class="degree-round-size">${esc(label)}
      <select data-quiz-size>
        ${Array.from({length:max},(_,i)=>`<option value="${i+1}" ${i+1===count?'selected':''}>${i+1} 题</option>`).join('')}
      </select>
    </label>`;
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
  function loadScript(path,retry) {
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      const url=new URL(path,assetBase);
      if (retry) url.searchParams.set('retry',String(Date.now()));
      script.src=url.href;
      const timeout=setTimeout(fail,15000);
      function fail() {
        clearTimeout(timeout);
        script.remove();
        reject(new Error(path));
      }
      script.onload=()=>{clearTimeout(timeout);resolve();};
      script.onerror=fail;
      document.head.append(script);
    });
  }
  function loadDictionary(retry=false) {
    if (words.length) return Promise.resolve({words,wordInfo});
    if (dictionaryLoad) return dictionaryLoad;
    const assets=[['DEGREE_DATA','degree-words.js'],['DEGREE_WORD_SUPPLEMENTS','degree-words-zh.js']];
    dictionaryLoad=Promise.all(assets.map(([key,path])=>window[key]?Promise.resolve():loadScript(path,retry)))
      .then(()=>{
        words=window.DEGREE_DATA.words;
        wordInfo={...window.DEGREE_DATA.wordInfo,...window.DEGREE_WORD_SUPPLEMENTS};
        return {words,wordInfo};
      }).finally(()=>{dictionaryLoad=null;});
    return dictionaryLoad;
  }
  function loadVocabulary(retry=false) {
    if (vocabulary || vocabularyLoad) return;
    vocabularyFailed=false;
    const dependencies=[
      ['DEGREE_VOCABULARY','degree-vocabulary-data.js'],
      ['createDegreeVocabulary','degree-vocabulary.js?v=7']
    ];
    vocabularyLoad=Promise.all([loadDictionary(retry),...dependencies.map(([global,path])=>
      window[global]?Promise.resolve():loadScript(path,retry)
    )]).then(()=>{
      vocabulary=window.createDegreeVocabulary({
        state,today:day,questionIds:date=>getBeginnerRecord(date).ids,
        words,wordInfo,esc,card,action,go,save,render
      });
    }).catch(()=>{vocabularyFailed=true;}).finally(()=>{vocabularyLoad=null;render();});
  }
  function loadBecDictionary(retry=false) {
    const shards=[1,2,3];
    return Promise.all(shards.map(i=>window['BEC_COACH_WORDS_'+i]?Promise.resolve():loadScript('bec-coach-words-'+i+'.js?v=1',retry)))
      .then(()=>{
        const rows=shards.flatMap(i=>window['BEC_COACH_WORDS_'+i]);
        return {
          words:rows.map(([word])=>word),
          wordInfo:Object.fromEntries(rows.map(([word,zh,ipa,example,exampleZh])=>
            [word.toLowerCase(),{zh,ipa,example,exampleZh}]))
        };
      });
  }
  const glossKey = word => word.toLowerCase().replace(/’/g,"'");
  function glossText(text,tiles=[],insideOption=false) {
    const meanings=new Map(tiles.filter(([,zh])=>zh).map(([en,zh])=>[glossKey(en),zh]));
    const tag=insideOption?'span':'button';
    return String(text ?? '').split(/([A-Za-z]+(?:['’\-][A-Za-z]+)*)/).map((piece,i)=>{
      if (i%2===0) return esc(piece);
      return `<${tag}${insideOption?'':' type="button"'} class="degree-gloss-word" data-gloss-word="${esc(piece)}" data-gloss-meaning="${esc(meanings.get(glossKey(piece)))}">${esc(piece)}</${tag}>`;
    }).join('');
  }
  const commonGlosses = {
    a:'一个；一位',an:'一个；一位',the:'这；那（定冠词）',i:'我',am:'是（跟 I 连用）',is:'是；在',
    are:'是；在',was:'是；在（过去式）',were:'是；在（过去式）',my:'我的',your:'你的；你们的',
    his:'他的',her:'她；她的',our:'我们的',their:'他们的',it:'它；这件事',its:'它的',to:'到；朝；也用在动词前',
    of:'……的',and:'和；并且',or:'或者；还是',in:'在……里',on:'在……上；在（某天）',at:'在（时间或地点）',
    "i'm":'我是；我在',"i've":'我已经',"you're":'你是；你们是',"it's":'它是；这件事是',"that's":'那是',
    "what's":'是什么（what is）',"i'll":'我会（I will）',"don't":'不（do not）',"doesn't":'不（does not）',
    "can't":'不能（cannot）',did:'做（do 的过去式）；也用于一般过去时的疑问句',
    went:'去（go 的过去式）',gone:'去了（go 的过去分词）',bought:'买（buy 的过去式或过去分词）',
    wore:'穿；戴（wear 的过去式）',taken:'拿；带走（take 的过去分词）',won:'赢（win 的过去式或过去分词）',
    got:'得到；变得（get 的过去式或过去分词）',cheaper:'更便宜（cheap 的比较级）'
  };
  function clearGlossPress() {
    clearTimeout(glossPress?.timer);
    glossPress=undefined;
  }
  function closeGloss() {
    clearGlossPress();
    glossAnchor?.removeAttribute('aria-describedby');
    glossPopup?.remove();
    glossAnchor=glossPopup=undefined;
  }
  function showGloss(anchor) {
    if ((glossAnchor===anchor && !glossPopup.dataset.retry) || !main.contains(anchor)) return;
    closeGloss();
    const popup=document.createElement('span');
    popup.id='degree-word-gloss';
    popup.className='degree-word-gloss';
    popup.lang='zh-CN';
    popup.setAttribute('role','status');
    main.append(popup);
    glossAnchor=anchor;
    glossPopup=popup;
    anchor.setAttribute('aria-describedby',popup.id);
    const show=meaning=>{
      if (glossPopup!==popup || !main.contains(anchor)) return;
      popup.textContent=meaning;
      const rect=anchor.getBoundingClientRect();
      popup.style.left=Math.max(8,Math.min(rect.left,window.innerWidth-popup.offsetWidth-8))+'px';
      popup.style.top=rect.bottom+5+'px';
    };
    const word=glossKey(anchor.dataset.glossWord);
    const known=anchor.dataset.glossMeaning || (Object.hasOwn(commonGlosses,word)?commonGlosses[word]:'');
    if (known) { show(known); return; }
    show('正在查词…');
    glossDictionary ||= (becCoach?loadBecDictionary:loadDictionary)(true)
      .then(({wordInfo})=>wordInfo).catch(error=>{glossDictionary=undefined;throw error;});
    glossDictionary.then(info=>{
      const candidates=[word,word.replace(/ies$/,'y'),word.replace(/('s|es|s)$/,''),
        word.replace(/s$/,''),word.replace(/(ed|ing)$/,''),word.replace(/(ed|ing)$/,'e')];
      const meaning=candidates.map(key=>Object.hasOwn(info,key)?info[key]?.zh:'').find(Boolean);
      show(meaning || '词库暂未收录这个词的中文释义');
    }).catch(()=>{
      popup.dataset.retry='true';
      show('词库加载失败，重新点这个词可再试');
    });
  }
  function loadCoach(retry=false) {
    if (coach || coachLoad) return;
    coachFailed=false;
    const lessons=becCoach?[['BEC_COACH_LESSONS','bec-coach-lessons.js?v=1']]:[
      ['DEGREE_COACH_LESSONS','degree-coach-lessons.js?v=1'],
      ['DEGREE_COACH_EXTRA_PHRASES','degree-coach-extra.js?v=1']
    ];
    const assets=[...lessons,['createDegreeCoach','degree-coach.js?v=6']];
    coachLoad=Promise.all(assets.map(([key,path])=>window[key]?Promise.resolve():loadScript(path,retry)))
      .then(()=>{
        coach=window.createDegreeCoach({
          state,esc,action,card,save,render,glossText,
          loadDictionary:becCoach?loadBecDictionary:loadDictionary,
          base:becCoach?window.BEC_COACH_LESSONS:window.DEGREE_COACH_LESSONS,
          extras:becCoach?[]:window.DEGREE_COACH_EXTRA_PHRASES,
          name:becCoach?'BEC 拆词拼句':'拆词拼句',
          sourceLabel:becCoach?'学习内容':'题库来源'
        });
      })
      .catch(()=>{coachFailed=true;}).finally(()=>{coachLoad=null;render();});
  }
  function coachPage() {
    if (coach) return coach.view();
    if (!coachFailed) loadCoach();
    return (becCoach?'<h1>BEC 拆词拼句</h1>':'<h1>拆词拼句</h1>')+card(coachFailed
      ? `<p>练习没加载出来。</p>${action('load-coach','重新加载','primary')}`
      : '<p role="status">正在打开练习…</p>');
  }
  function vocabularyPage(asWords) {
    if (vocabulary) return asWords?wordView():vocabulary.view();
    if (!vocabularyFailed) loadVocabulary();
    return `<h1>${asWords?'学位英语词库':'学位英语记词'}</h1>${vocabularyFailed
      ? card(`<h2>词库加载失败</h2><p>连接恢复后可以重试，或先做今日练习。</p>
          <div class="degree-actions">${action('load-vocabulary','重新加载词库','primary')}<a class="chip" href="#beginner">回到今日练习</a></div>`)
      : card('<p role="status">正在打开词库…</p>')}`;
  }
  function loadBank(retry=false) {
    if (bankLoad || fullBank.length) return;
    bankFailed=false;
    bankLoad=Promise.all(bankKinds.map(([key])=>{
      if (Array.isArray(window.DEGREE_BANK_PARTS[key])) return Promise.resolve();
      return loadScript('bank/'+key+'.js?v=1',retry);
    })).then(()=>{
      const questions=bankKinds.flatMap(([key])=>window.DEGREE_BANK_PARTS[key] || []);
      if (questions.length!==631 || new Set(questions.map(q=>q.id)).size!==questions.length) {
        for (const [key] of bankKinds) delete window.DEGREE_BANK_PARTS[key];
        throw new Error('Invalid bank');
      }
      fullBank.push(...questions);
      for (const q of fullBank) byId.set(q.id,q);
    }).catch(()=>{bankFailed=true;}).finally(()=>{bankLoad=null;render();});
  }
  function bankStatus() {
    return bankFailed ? card(`<h2>题库暂时没加载出来</h2><p>请检查网络后再试。</p>${action('load-bank','重新加载题库','primary')}`)
      : card('<p role="status">正在打开完整题库…</p>');
  }
  function bankPage() {
    if (!fullBank.length) {
      if (!bankFailed) loadBank();
      return '<h1>完整题库</h1>'+bankStatus();
    }
    const practiced=fullBank.filter(q=>state.history[q.id]).length;
    return `<h1>学位英语完整题库</h1>
      ${card(`<h2>631 道题 · 6 个题型</h2><p>按题型选练，已练 ${practiced} 题。题目保留原文，做完可看中文解析。</p>
        <label class="degree-round-size">每轮题量<select data-bank-size>
        ${Array.from({length:21},(_,i)=>`<option value="${i+1}" ${state.bankSize===i+1?'selected':''}>${i+1} 题</option>`).join('')}
        </select></label>`)}
      <div class="degree-grid">${bankKinds.map(([key,kind])=>{
        const pool=fullBank.filter(q=>q.kind===kind);
        return card(`<h2>${esc(kind)}</h2><p class="degree-meta">共 ${pool.length} 题 · 已练 ${pool.filter(q=>state.history[q.id]).length} 题</p>
          ${action('start-bank',bankSession(key)?'继续练习':'开始练习','',`data-index="${key}"`)}`);
      }).join('')}</div>
      ${card(`<h2>学校样卷</h2><p>完整 71 题，含参考答案与解析。计时模拟为 120 分钟，主观题对照答案自评。</p>
        <div class="degree-actions">${action('start-bank',bankSession('sample')?'继续逐题练':'样卷逐题练','', 'data-index="sample"')}
        ${action('start-bank',bankSession('mock')?'继续模拟':'计时模拟','primary','data-index="mock"')}</div>`)}
      <p class="degree-meta">零基础练习可以切换「带中文／不带中文」。完整题库的题干和选项按原文展示。</p>`;
  }
  function bankSession(key) {
    const slot='bank:'+key;
    const s=state.session;
    return s && !s.done && sessionSlot(s)===slot ? s : state.parked[slot];
  }
  function startBank(key) {
    const resume=bankSession(key);
    if (resume) { openSession(resume); return; }
    const kind=bankKinds.find(([id])=>id===key)?.[1];
    const sample=key==='sample' || key==='mock';
    if (!kind && !sample) return;
    const pool=sample?fullBank.filter(q=>q.group==='学校样卷').sort((a,b)=>a.n-b.n):fullBank.filter(q=>q.kind===kind);
    if (!sample) {
      pool.sort((a,b)=>{
        const left=state.history[a.id]; const right=state.history[b.id];
        return (Boolean(left)-Boolean(right)) || (a.group==='学校样卷')-(b.group==='学校样卷')
          || (left?.at || 0)-(right?.at || 0);
      });
    }
    const size=sample?pool.length:Math.min(21,Math.max(1,Number(state.bankSize) || 10));
    const name=key==='mock'?'学校样卷 · 计时模拟':sample?'学校样卷 · 逐题练习':kind+'专项';
    openSession({mode:'bank',bankKey:key,name,ids:pool.slice(0,size).map(q=>q.id),cursor:0,
      responses:{},shown:{},done:false,started:Date.now()});
  }
  function beginner() {
    const date = day();
    const current = state.beginnerDays[date];
    const progress = beginnerProgress(date);
    const level = current?.level ?? progress.level;
    const rounds = completedRounds(current);
    const active = parkedSession('beginner');
    const pending = active && !active.ids.every(id=>Number.isInteger(active.responses[id]));
    const count = Object.keys(active?.responses || {}).length;
    const total = rounds.reduce((sum,round)=>sum+round.ids.length,0);
    const towardNext = Math.min(daysPerStage,progress.passed - level*daysPerStage + Number(passedDay(current)));
    const title = beginnerStages[level].title;
    const path = beginnerStages.map((stage,i) => `<li${i===level?' aria-current="step"':''}>${esc(stage.title)}${i===level?' · 当前阶段':''}</li>`).join('');
    return `<section class="degree-card degree-hero">
        <div class="degree-meta">学位英语 · 自选题量</div>
        <h1>零基础模式</h1>
        <p>每轮可以自己选题量。新一轮优先选今天没做过的题，当前阶段的题不够时会从其他零基础阶段补题。</p>
        ${languagePicker()}
        ${sizePicker(level,pending?'下轮题量':'每轮题量')}
        <div class="degree-actions">${pending?action('beginner','继续本轮练习','primary')
          : rounds.length?action('more-beginner','继续练新一轮','primary')
          : action('beginner',`开始今日 ${quizSize(level)} 题`,'primary')}
        ${rounds.length&&!pending?action('beginner','查看上一轮结果','secondary'):''}
        <a class="degree-vocab-link" href="#vocab">练习记词</a><a class="degree-vocab-link" href="#bank">刷完整题库</a><a class="degree-vocab-link" href="#coach">拆词拼句</a></div>
        ${pending?`<progress aria-label="本轮练习进度" max="${active.ids.length}" value="${count}"></progress>`:''}
        <div class="degree-meta">今天已完成 ${total} 题${pending?` · 本轮已答 ${count} / ${active.ids.length} 题`:''} · ${esc(title)}</div>
      </section>
      ${card(`<h2>按你的掌握情况进阶</h2><ol class="degree-path-list">${path}</ol>
      ${level < beginnerStages.length-1
        ? `<p>当天任意一轮答对三分之二或以上，就记为一个达标日。这个阶段累积 ${daysPerStage} 个达标日后升一级。</p><p class="degree-meta">本阶段已达标 ${towardNext} / ${daysPerStage} 天</p>`
        : '<p>每天继续用短通知、留言和小短文练理解。继续用词库和错题本复习。</p>'}`)}
      ${card('<h2>做完就可以休息</h2><p>做完一轮可以休息，也可以接着练。做错的题可以再看一次讲解，或到错题本重做。</p><a href="#review">查看错题本</a>')}`;
  }
  function startBeginner(extra=false) {
    const date = day();
    const active = parkedSession('beginner');
    if (active && !active.ids.every(id=>Number.isInteger(active.responses[id]))) {
      openSession(active);
      return;
    }
    const record = getBeginnerRecord(date);
    const completed = completedRounds(record);
    if (completed.length && !extra) {
      const last = completed[completed.length-1];
      openSession({mode:'beginner',name:sessions.beginner,date,ids:last.ids,cursor:0,
        responses:{...last.responses},done:true});
      return;
    }
    const ids = makeDeck(record.level,quizSize(record.level),completed);
    let round = 0;
    if (completed.length) {
      const extraRounds=record.extraRounds || (record.extraRounds=[]);
      round = extraRounds.push({ids});
    } else {
      record.ids = ids;
    }
    openSession({mode:'beginner',name:sessions.beginner,date,ids,cursor:0,responses:{},done:false,round});
  }
  function dateScoped(mode) {
    return mode === 'beginner';
  }
  function sessionSlot(s) {
    if (s.mode==='bank') return 'bank:'+s.bankKey;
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
    openSession({mode,name:name || sessions[mode],date:day(),ids:deck.map(q => q.id),cursor:0,responses:{},shown:{},done:false});
  }
  function report(q, response, status) {
    const previous = state.history[q.id];
    state.history[q.id] = {status,attempts:(previous?.attempts || 0)+1,at:Date.now(),response};
  }
  function review() {
    if (!fullBank.length && Object.keys(state.history).some(id=>!byId.has(id) && state.history[id].status==='wrong')) {
      if (!bankFailed) loadBank();
      return '<h1>错题本</h1>'+bankStatus();
    }
    const wrong = getWrong();
    return `<h1>错题本</h1>${card(wrong.length ? `<h2>待重做 ${wrong.length} 题</h2><p>重做对后会自动移出待重做列表。英译汉和写作可以对照参考后自评。</p>${action('wrong','开始重练','primary')}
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
    ${card('<h2>记词和复习</h2><p>词库里的词会自动安排进记词。点「加入记词」可以优先练这个词。</p><a class="chip" href="#vocab">打开今日记词</a>')}
    ${card(`<label for="degree-search"><strong>查找附件中的 ${words.length.toLocaleString('zh-CN')} 个词</strong></label><input id="degree-search" type="search" value="${esc(wordSearch)}" placeholder="输入英文单词或短语" autocomplete="off"><div id="degree-results">${searchResult()}</div><p class="degree-meta">可搜索英文单词或短语，查看中文释义并点读。</p>`)}
    ${card(`<h2>今日 10 词</h2><ul class="degree-words">${wordRows(todays)}</ul>`)}
    ${marked.length ? card(`<h2>已标记 ${marked.length} 词</h2><ul class="degree-words">${wordRows(marked)}</ul>`) : ''}`;
  }
  function bilingual(en,zh,display='span',lookup=false) {
    return `<${display} class="degree-bilingual"><span lang="en">${lookup?glossText(en):esc(en)}</span><span class="degree-translation" lang="zh-CN">${esc(zh)}</span></${display}>`;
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
      ${bilingual(q.options[q.answer],q.optionsZh[q.answer],'p',true)}
      <h3>逐句看意思</h3>
      <ul class="degree-sentence-list">${q.lines.map(([en,zh]) => `<li>${bilingual(en,zh,'span',true)}</li>`).join('')}</ul>
      <h3>为什么选 ${correct}</h3>
      <p>${esc(q.explain)}</p>`;
    if (showChinese) {
      return `<div class="degree-feedback" role="status">
        <strong>${answer === q.answer ? '答对了' : '这题再看一遍'} · 正确选项 ${correct}</strong>
        ${explanation}
      </div>`;
    }
    return `<div class="degree-feedback">
      <p role="status" lang="en"><strong>${answer === q.answer?'Correct.':'Review this one.'} Answer ${correct}.</strong> ${glossText(q.options[q.answer])}</p>
      <details><summary>查看中文解析</summary>${explanation}</details>
    </div>`;
  }
  function bankFeedback(q,answer,s) {
    if (q.options) {
      const label = letter(q.answer)+'. '+q.options[q.answer];
      return `<div class="degree-feedback" role="status">
        <strong>${answer===q.answer?'答对了':answer===undefined?'未作答':'这题再看一遍'} · 正确选项</strong>
        <p lang="en">${esc(label)}</p><p>${esc(q.explain)}</p>
      </div>`;
    }
    const verdict=s.shown?.[q.id];
    return `<section class="degree-feedback">
      <h3>${esc(q.referenceLabel || (q.kind==='写作'?'参考范文':'参考译文'))}</h3>
      ${q.reference?`<p class="degree-reference">${esc(q.reference)}</p>`:''}
      <p>${esc(q.explain)}</p>
      <div class="degree-actions">
        ${action('judge-good',verdict==='good'?'已标记理解':'我理解了',verdict==='good'?'primary':'')}
        ${action('judge-wrong',verdict==='wrong'?'已放进错题本':'需要重做',verdict==='wrong'?'primary':'')}
      </div></section>`;
  }
  function attemptedQuestion(s,id) {
    const answer=s.responses[id];
    return Number.isInteger(answer) || (typeof answer==='string' && Boolean(answer.trim())) || Boolean(s.shown?.[id]);
  }
  function result(s) {
    const attempted = s.ids.filter(id => attemptedQuestion(s,id));
    const objective=attempted.filter(id=>byId.get(id).options);
    const correct = objective.filter(id => s.responses[id] === byId.get(id).answer);
    const isBeginner = s.mode === 'beginner';
    const isMock=s.mode==='bank' && s.bankKey==='mock';
    const heading = isMock?'学校样卷成绩':isBeginner?'本轮练习结果':s.mode==='wrong'?'错题重练结果':'专项练习结果';
    const scores = {阅读理解:2};
    const score = isMock ? `客观题 ${correct.reduce((sum,id)=>sum+(scores[byId.get(id).kind] || 1),0)} / 80 分`
      : objective.length ? `答对 ${correct.length} / ${objective.length} 题` : '已完成本轮';
    return `<h1>${heading}</h1>
      ${card(`<h2>${score}</h2>
      <p>已作答或自评 ${attempted.length} / ${s.ids.length} 题。${isMock?' 英译汉和写作共 20 分，可对照参考答案自评。':''}</p>
      ${isBeginner?`<div class="degree-actions">${sizePicker(state.beginnerDays[s.date]?.level ?? byId.get(s.ids[0]).level,'下轮题量')}
        ${action('more-beginner','继续练新一轮','primary')}</div>`:''}
      <div class="degree-actions">${isBeginner?'<a class="chip degree-vocab-cta" href="#vocab">记今天的词</a>':''}
      <a class="chip" href="#${isBeginner?'beginner':'bank'}">${isBeginner?'回到今日':'回到完整题库'}</a>
      ${isBeginner?'<a class="chip" href="#bank">继续刷别的题型</a>':''}
      <a class="chip" href="#review">去错题本</a></div>`)}
      ${card(`<h2>查看答案和解析</h2><ul class="degree-materials">${s.ids.map((id,i)=>{
        const q=byId.get(id);
        const answer=s.responses[id];
        const outcome=q.options?(answer===q.answer?'正确':answer===undefined?'未答':'错误'):(attemptedQuestion(s,id)?'可对照自评':'未答');
        return `<li>${action('inspect',`第 ${i+1} 题 · ${esc(q.kind)} · ${outcome}`,'',`data-index="${i}"`)}</li>`;
      }).join('')}</ul>`)}`;
  }
  function renderPassage(q) {
    if (!q.context) return '';
    const raw=esc(q.context);
    const text=q.kind==='语篇完形'?raw.split('['+q.n+']').join(`<mark>[${q.n}]</mark>`):raw;
    const open=q.kind==='阅读理解'||q.kind==='语篇完形';
    return `<details class="degree-passage" ${open?'open':''}><summary>查看原文</summary><p lang="en">${text}</p></details>`;
  }
  function quiz() {
    const s=state.session;
    if (!s) return '<h1>练习</h1><p><a href="#beginner">从今日练习开始</a></p>';
    if (s.ids.some(id=>!byId.has(id))) {
      if (!bankFailed) loadBank();
      return '<h1>继续练习</h1>'+bankStatus();
    }
    if (s.done && !s.inspect) return result(s);
    const q=byId.get(s.ids[s.cursor]);
    const answer=s.responses[q.id];
    const isBeginner=s.mode==='beginner';
    const timed=s.mode==='bank' && s.bankKey==='mock' && !s.done;
    const revealed=s.done || (!timed && (q.options ? Number.isInteger(answer) : Boolean(s.shown?.[q.id])));
    const showChinese=q.beginner && state.quizLanguage!=='en';
    const options=q.options?`<div class="degree-options ${q.options.length>4?'bank':''}">${q.options.map((en,i)=>{
      const cls=revealed ? (i===q.answer?'choice-correct':i===answer?'choice-wrong':'') : i===answer?'choice-selected':'';
      const label = `${letter(i)}. ${en}`;
      const english=q.beginner?`${letter(i)}. ${glossText(en,[],true)}`:esc(label);
      const content=showChinese?`<span class="degree-bilingual"><span lang="en">${english}</span>
        <span class="degree-translation" lang="zh-CN">${esc(q.optionsZh[i])}</span></span>`:`<span lang="en">${english}</span>`;
      const locked=revealed?(q.beginner?'aria-disabled="true"':'disabled'):'';
      return action('answer',content,cls,`data-index="${i}" aria-pressed="${i===answer}" ${locked}`);
    }).join('')}</div>`:`<label for="degree-response"><strong>${q.kind==='写作'?'英文草稿':'我的译文'}</strong></label>
      <textarea id="degree-response" maxlength="20000" ${s.done?'readonly':''}>${esc(answer)}</textarea>
      ${q.kind==='写作'?'<p class="degree-meta" id="degree-wordcount"></p>':''}
      ${!timed&&!revealed?action('reveal',q.kind==='写作'?'查看参考范文':'查看参考译文'):''}`;
    const title=q.beginner?(showChinese?q.prompt:englishPrompt(q)):q.stem;
    const lines=q.beginner?`<div class="degree-question-lines">${q.lines.map(([en,zh])=>showChinese?bilingual(en,zh,'p',true):`<p class="degree-bilingual"><span lang="en">${glossText(en)}</span></p>`).join('')}</div>
      <p class="degree-meta">长按题干或选项里的生词可看中文。</p>`:renderPassage(q);
    const last=s.cursor===s.ids.length-1;
    const ready=!isBeginner || s.ids.every(id=>Number.isInteger(s.responses[id]));
    const finishLabel=timed?'交卷':last?'看本轮结果':'结束本轮';
    return `<h1>${esc(s.name)}</h1>
      ${card(`<div class="degree-meta">${esc(q.kind)} · 进度 ${s.cursor+1} / ${s.ids.length}${q.beginner?'':` · ${esc(q.group)}第 ${q.n} 题`}</div>
        ${timed?'<p class="degree-meta" id="degree-clock"></p>':''}
        <progress max="${s.ids.length}" value="${s.cursor+1}" aria-label="练习进度"></progress>
        ${q.beginner?languagePicker():''}
        <h2 id="degree-question" tabindex="-1" lang="${showChinese||/[㐀-鿿]/.test(title)?'zh-CN':'en'}">${esc(title)}</h2>
        ${lines}${options}${revealed?(q.beginner?beginnerFeedback(q,answer,showChinese):bankFeedback(q,answer,s)):''}
        <div class="degree-actions">
          ${action('prev','上一题','',s.cursor===0?'disabled':'')}
          ${last?'':action('next','下一题','primary',isBeginner&&!revealed?'disabled':'')}
          ${s.done?action('results','返回本轮结果'):last||!isBeginner?action('finish',finishLabel,last?'primary':'',ready?'':'disabled'):''}
        </div>`)}`;
  }
  function updateDraftCount() {
    const label=main.querySelector('#degree-wordcount');
    if (!label) return;
    const value=main.querySelector('#degree-response').value;
    const count=(value.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || []).length;
    label.textContent=`约 ${count} 个英文词`;
  }
  function finishSession(s) {
    if (s.mode==='bank' && s.bankKey==='mock') {
      for (const id of s.ids) {
        const q=byId.get(id);
        const answer=s.responses[id];
        if (q.options && Number.isInteger(answer)) report(q,answer,answer===q.answer?'good':'wrong');
      }
    }
    s.done=true;
    s.inspect=false;
    save();
    render();
    main.querySelector('h1')?.scrollIntoView({block:'start'});
  }
  function updateClock() {
    const clock=main.querySelector('#degree-clock');
    if (!clock) return;
    const s=state.session;
    const remaining=Math.max(0,7200-Math.floor((Date.now()-s.started)/1000));
    if (!remaining) { finishSession(s); return; }
    clock.textContent=`剩余 ${Math.floor(remaining/60)}:${String(remaining%60).padStart(2,'0')}`;
  }
  function render() {
    if (disposed) return;
    closeGloss();
    const page=route();
    const views={beginner,bank:bankPage,coach:coachPage,review,words:()=>vocabularyPage(true),vocab:()=>vocabularyPage(false),quiz};
    host.querySelectorAll('.degree-nav a').forEach(a=>{
      if (a.getAttribute('href') === '#'+page) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    main.innerHTML=(views[page] || beginner)()+(storageFailed ? '<p class="degree-meta" role="status">当前浏览器无法保存进度，本次练习记录只会保留到页面关闭。</p>' : '');
    updateDraftCount();
    updateClock();
    if (focusOnQuestion) {
      main.querySelector('#degree-question')?.focus();
      focusOnQuestion=false;
    }
  }
  main.addEventListener('input',e=>{
    if (e.target.id==='degree-coach-answer') coach?.setDraft(e.target.value);
    if (e.target.id==='degree-coach-search') coach?.setSearch(e.target.value);
    if (e.target.matches('[data-vocab-size]')) e.target.setCustomValidity('');
    if (e.target.id==='degree-search') {
      wordSearch=e.target.value;
      wordLimit=40;
      main.querySelector('#degree-results').innerHTML=searchResult();
    } else if (e.target.id==='degree-response' && state.session && !state.session.done) {
      state.session.responses[state.session.ids[state.session.cursor]]=e.target.value;
      updateDraftCount();
      clearTimeout(draftTimer);
      draftTimer=setTimeout(save,200);
    }
  });
  main.addEventListener('submit',e=>{
    if (e.target.id!=='degree-coach-form') return;
    e.preventDefault();
    coach?.handle('coach-submit');
  });
  main.addEventListener('change',e=>{
    if (e.target.matches('[data-vocab-size]')) {
      vocabulary.setRoundSize(e.target.value);
      return;
    }
    if (e.target.matches('[data-bank-size]')) {
      state.bankSize=Number(e.target.value);
      save();
      return;
    }
    if (!e.target.matches('[data-quiz-size]')) return;
    state.quizSize=Number(e.target.value);
    save();
    render();
    main.querySelector('[data-quiz-size]')?.focus({preventScroll:true});
  });
  const onVisibility=()=>{if (document.hidden) save();};
  document.addEventListener('visibilitychange',onVisibility);
  main.addEventListener('pointerdown',event=>{
    if (!event.isPrimary || event.button!==0) return;
    heldOption=undefined;
    const anchor=event.target.closest('[data-gloss-word]');
    if (!anchor) return;
    clearGlossPress();
    glossPress={x:event.clientX,y:event.clientY,timer:setTimeout(()=>{
      heldOption=anchor.closest('button[data-action="answer"]');
      showGloss(anchor);
    },480)};
  });
  main.addEventListener('pointermove',event=>{
    if (glossPress && Math.hypot(event.clientX-glossPress.x,event.clientY-glossPress.y)>10) clearGlossPress();
  });
  for (const eventName of ['pointerup','pointercancel']) main.addEventListener(eventName,clearGlossPress);
  main.addEventListener('contextmenu',event=>{
    if (event.target.closest('[data-gloss-word]')) event.preventDefault();
  });
  main.addEventListener('keydown',event=>{
    heldOption=undefined;
    if (event.key==='Escape') closeGloss();
  });
  window.addEventListener('scroll',closeGloss,true);
  main.addEventListener('click',event=>{
    const button=event.target.closest('button[data-action]');
    const glossWord=event.target.closest('[data-gloss-word]');
    if (button && button===heldOption) {
      heldOption=undefined;
      event.preventDefault();
      return;
    }
    if (glossWord && (!button || button.getAttribute('aria-disabled')==='true')) {
      showGloss(glossWord);
      return;
    }
    closeGloss();
    if (!button || button.getAttribute('aria-disabled')==='true') return;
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
    if (a==='load-bank') { loadBank(true); render(); return; }
    if (a==='load-coach') { loadCoach(true); render(); return; }
    if (a.startsWith('coach-')) { coach?.handle(a,index); return; }
    if (a==='load-vocabulary') { loadVocabulary(true); render(); return; }
    if (a==='start-bank') { startBank(index); return; }
    if (a.startsWith('vocab-')) { vocabulary.handle(a,word); return; }
    if (a==='beginner' || a==='more-beginner') {
      startBeginner(a==='more-beginner');
      return;
    }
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
    const timed=s.mode==='bank' && s.bankKey==='mock' && !s.done;
    if (a==='answer' && !s.done && (timed || s.responses[q.id]===undefined)) {
      const n=Number(index);
      s.responses[q.id]=n;
      if (!timed) report(q,n,n===q.answer?'good':'wrong');
      recordBeginnerSession(s);
    } else if (a==='reveal') {
      (s.shown || (s.shown={}))[q.id]='seen';
      if (s.responses[q.id]?.trim()) report(q,s.responses[q.id],'seen');
    } else if (a==='judge-good' || a==='judge-wrong') {
      const verdict=a==='judge-good'?'good':'wrong';
      if (s.shown?.[q.id]!==verdict) report(q,s.responses[q.id] || '',verdict);
      (s.shown || (s.shown={}))[q.id]=verdict;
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
      if (timed) {
        const unanswered=s.ids.filter(id=>!attemptedQuestion(s,id)).length;
        if (unanswered && !window.confirm(`还有 ${unanswered} 题未答，确定交卷？`)) return;
      }
      finishSession(s);
      return;
    }
    save();
    render();
  });
  const onLink=event=>{
    const path=event.target.closest('a')?.getAttribute('href');
    if (path?.startsWith('#')) {
      event.preventDefault();
      go(path.slice(1) || 'beginner');
    }
  };
  if (integrated) host.addEventListener('click',onLink);
  else window.addEventListener('hashchange',render);
  const clock=setInterval(updateClock,1000);
  render();
  return {
    route,
    dispose() {
      disposed=true;
      clearInterval(clock);
      clearTimeout(draftTimer);
      closeGloss();
      window.removeEventListener('scroll',closeGloss,true);
      document.removeEventListener('visibilitychange',onVisibility);
      if (integrated) host.removeEventListener('click',onLink);
      else window.removeEventListener('hashchange',render);
      save();
    }
  };
};
