'use strict';

window.createDegreeCoach = ({state, esc, action, card, save, render, loadDictionary, base, extras, name, sourceLabel}) => {
  const data=state.coach;
  const modes=[['guided','带辅助'],['solo','独立练习']];
  const kinds=[['phrases','短语和句子'],['words','单词拼写']];
  const phases=[['learn','拆解'],['listen','听读'],['build','拼一拼'],['write','写一遍']];
  const normalize=text=>text.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9'\s]/g,' ').trim().replace(/\s+/g,' ');
  const currentKey=()=>data.mode+':'+data.kind;
  const phraseLessons=[...base.phrases,...extras];
  const phraseOrder=phraseLessons.map((_,i)=>i).sort((a,b)=>{
    if (a<5 || b<5) return a<5&&b<5?a-b:a<5?-1:1;
    const size=i=>phraseLessons[i].answer.split(/\s+/).length;
    return size(a)-size(b) || phraseLessons[a].answer.length-phraseLessons[b].answer.length || a-b;
  });
  let wordLessons;
  let wordOrder;
  let wordsLoad;
  let wordsFailed=false;
  let search='';
  let revealedSession;
  const lessons=()=>data.kind==='phrases'?phraseLessons:wordLessons;
  const orderFor=()=>data.kind==='phrases'?phraseOrder:wordOrder;
  const starter='a i am is are you we he she it me my your they be do go come see say get have can will at in on to from for of by with and or but not yes no this that what when where who how now here there day time work home school book pen desk bag bus car tea milk water eat drink walk read write speak hear listen help call talk look want like need take give make know learn study live play open close start stop good bad new old big small long short hot cold happy sorry today name friend teacher student morning night week month year money cheap price room shop food lunch dinner meet visit office phone thanks please wait buy train hotel class test easy hard early late after before'.split(' ');
  const priority=new Map(starter.map((word,i)=>[word,i]));
  function dictionaryLesson(word,info) {
    const tiles=(word.match(/[A-Za-z]{1,2}|[^\sA-Za-z]/g) || [word]).map(piece=>[piece,'']);
    return {
      answer:word,zh:info.zh,ipa:info.ipa,example:info.example,exampleZh:info.exampleZh,tiles,dictionary:true,
      note:'这是拼写练习。把字母块按原词顺序拼起来，再听一遍完整发音。'
    };
  }
  function loadWordLessons(retry=false) {
    if (wordLessons || wordsLoad) return;
    wordsFailed=false;
    wordsLoad=loadDictionary(retry).then(({words,wordInfo})=>{
      const existing=new Set(base.words.map(q=>q.answer.toLowerCase()));
      const key=word=>word.toLowerCase();
      const remaining=words.filter(word=>!existing.has(key(word)));
      wordLessons=[...base.words,...remaining.map(word=>dictionaryLesson(word,wordInfo[key(word)] || {zh:'词库词条'}))];
      const rank=w=>priority.has(key(w))?priority.get(key(w)):starter.length;
      wordOrder=wordLessons.map((_,i)=>i).sort((a,b)=>{
        if (!a || !b) return a-b;
        const left=wordLessons[a].answer;
        const right=wordLessons[b].answer;
        return rank(left)-rank(right) || left.length-right.length || a-b;
      });
    }).catch(()=>{wordsFailed=true;}).finally(()=>{wordsLoad=null;render();});
  }
  function sourceLine(q) {
    return q.source?`<p class="degree-meta">${esc(sourceLabel)} ${esc(q.source)}</p>`:'';
  }
  function searchResults() {
    const needle=search.trim().toLowerCase();
    if (!needle) return '';
    const matches=lessons().map((q,index)=>({q,index})).filter(({q})=>
      q.answer.toLowerCase().includes(needle) || q.zh.includes(needle));
    return `<p class="degree-meta">找到 ${matches.length} 条${matches.length>12?'，显示前 12 条':''}</p>
      <ul class="degree-materials">${matches.slice(0,12).map(({q,index})=>`<li>${action('coach-jump',
        esc(data.mode==='guided'?q.answer+' · '+q.zh:q.zh),'',`data-index="${index}"`)}</li>`).join('')}</ul>`;
  }
  function setSearch(value) {
    search=value;
    const target=document.querySelector('#degree-coach-search-results');
    if (target) target.innerHTML=searchResults();
  }
  const speak=(en,label='听英文')=>action('speakWord',label,'',`data-word="${esc(en)}"`);

  function choose(label,actionName,choices,selected) {
    return `<div class="degree-language" role="group" aria-label="${label}">
      <span class="degree-language-label">${label}</span>
      ${choices.map(([key,name])=>action(actionName,name,key===selected?'is-current':'',
        `data-index="${key}" aria-pressed="${key===selected}"`)).join('')}
    </div>`;
  }
  function example(q) {
    if (!q.example) return '';
    return `<div class="degree-vocab-example"><p lang="en">${esc(q.example)}</p>
      <p class="degree-translation">${esc(q.exampleZh)}</p>${speak(q.example,'听例句')}</div>`;
  }
  function studyParts(q) {
    return `<ul class="degree-coach-parts">${q.tiles.map(([en,zh])=>
      `<li><strong lang="en">${esc(en)}</strong>${zh?`<span>${esc(zh)}</span>`:''}</li>`).join('')}</ul>`;
  }
  function steps(phase) {
    return `<ol class="degree-coach-steps" aria-label="学习步骤">${phases.map(([key,label])=>
      `<li>${action('coach-phase',label,'',`data-index="${key}" ${key===phase?'aria-current="step"':''}`)}</li>`).join('')}</ol>`;
  }
  function changePhase(s,phase) {
    if (s.phase===phase) return;
    const feedback=s.phaseFeedback || (s.phaseFeedback={});
    feedback[s.phase]=s.feedback;
    s.phase=phase;
    s.feedback=feedback[phase] || '';
    revealedSession=undefined;
  }
  function prompt(s,q,guided) {
    const canReveal=guided && (s.phase==='build' || s.phase==='write');
    const visible=canReveal && revealedSession===s;
    const label=visible?'收起答案':'显示答案';
    const eye='<span class="degree-coach-eye-icon" aria-hidden="true"></span>';
    return `<div class="degree-coach-prompt-row">
      <h2 class="degree-coach-prompt">${esc(q.zh)}</h2>
      ${canReveal?action('coach-reveal',eye,'degree-coach-eye',
        `id="degree-coach-reveal" aria-label="${label}" title="${label}" aria-expanded="${visible}" aria-controls="degree-coach-preview"`):''}
      </div>
      ${canReveal?`<p id="degree-coach-preview" class="degree-coach-tip" ${visible?'':'hidden'}>参考答案 <strong lang="en">${esc(q.answer)}</strong></p>`:''}`;
  }
  function wordTiles(s,q) {
    const name=data.kind==='words'?'拼写块':'英文词块';
    const display=s.selected.length
      ? s.selected.map((i,pos)=>action('coach-undo',esc(q.tiles[i][0]),'degree-coach-tile chosen',
        `data-index="${pos}" lang="en" aria-label="移除 ${esc(q.tiles[i][0])}"`)).join('')
      : '<span class="degree-meta">点下方词块，你拼出来的答案会出现在这里。</span>';
    return `<h3>我的答案</h3><div class="degree-coach-selection">${display}</div>
      <div class="degree-actions" aria-label="${name}">${s.order.map(i=>
        action('coach-tile',esc(q.tiles[i][0]),'degree-coach-tile',
        `data-index="${i}" lang="en" ${s.selected.includes(i)?'disabled':''}`)).join('')}</div>
      ${s.hint && s.selected.length<q.tiles.length
        ? `<p class="degree-coach-tip">下一个可试试 <strong lang="en">${esc(q.tiles[s.selected.length][0])}</strong>。${esc(q.tiles[s.selected.length][1])}。</p>` : ''}
      ${s.feedback==='wrong'?'<p class="degree-coach-notice" role="status">再看看顺序。点上方已经选的块可以移除。</p>':''}
      ${s.feedback==='correct'?'<p class="degree-coach-tip" role="status">拼对了！</p>':''}
      <div class="degree-actions">
        ${s.feedback==='correct'?action('coach-write','试着写一遍','primary'):action('coach-check','检查顺序','primary',s.selected.length===q.tiles.length?'':'disabled')}
        ${s.feedback==='correct'?action('coach-next','下一条'):action('coach-hint','给我一点提示','',s.selected.length===q.tiles.length?'disabled':'')}
      </div>`;
  }
  function typed(s,q,guided) {
    const checked=s.feedback==='correct'||s.feedback==='wrong';
    const message=s.feedback==='correct'?'写对了！':q.dictionary?'和本题目标词不同，看看参考词。':'对照参考答案，再试一次。';
    return `<form id="degree-coach-form" class="degree-coach-form">
      <label for="degree-coach-answer">我的英文</label>
      <input id="degree-coach-answer" lang="en" type="text" autocomplete="off" autocorrect="off" autocapitalize="none"
        spellcheck="false" maxlength="250" required ${checked?'readonly':''} value="${esc(s.draft)}">
      ${checked?'': '<button type="submit" class="primary">检查英文</button>'}
      </form>
      ${checked?`<div class="degree-feedback" role="status">
        <strong>${message}</strong>
        <p>参考答案 <strong lang="en">${esc(q.answer)}</strong></p>
        <p>${esc(q.note)}</p>${sourceLine(q)}
        ${!guided&&s.feedback==='wrong'?'<p class="degree-meta">也可能有其他正确的英文表达。这题按收录的参考写法核对。</p>':''}
        <div class="degree-actions">${speak(q.answer)}${s.feedback==='wrong'?action('coach-retry','再写一次'):''}
        </div></div>`:''}
      <div class="degree-actions">
        ${checked?action('coach-next','下一条','primary'):guided?action('coach-next','跳过手写，学下一条'):''}
      </div>`;
  }
  function guidedBody(s,q) {
    if (s.phase==='learn') {
      return `<h3>${data.kind==='words'?'拆开看拼写':'拆开看意思'}</h3>${studyParts(q)}
        ${q.ipa?`<p class="degree-meta">${esc(q.ipa)}</p>`:''}
        ${!q.example?`<div class="degree-vocab-example"><p lang="en">${esc(q.answer)}</p>${speak(q.answer)}</div>`:''}
        <p>${esc(q.note)}</p>${example(q)}${sourceLine(q)}
        <div class="degree-actions">${action('coach-listen','进入听读','primary')}</div>`;
    }
    if (s.phase==='listen') {
      return `<h3>听完整英文，跟读一遍</h3><p class="degree-coach-answer" lang="en">${esc(q.answer)}</p>
        <div class="degree-actions">${speak(q.answer)}${action('coach-build','开始拼一拼','primary')}</div>`;
    }
    if (s.phase==='build') return wordTiles(s,q);
    return typed(s,q,true);
  }
  function view() {
    const key=currentKey();
    const s=data.sessions[key];
    const list=lessons();
    const guided=data.mode==='guided';
    const done=(data.completed[key] || []).length;
    const intro=guided?'可以点击任一步骤。拼写或手写时，点小眼睛看答案。':'先看中文，自己写英文。提交后看参考答案和讲解。';
    const selectors=card(`${choose('练习模式','coach-mode',modes,data.mode)}
      ${choose('练习内容','coach-kind',kinds,data.kind)}
      <p class="degree-meta">${intro}</p>`);
    if (!list) {
      if (!wordsFailed) loadWordLessons();
      return `<h1>${esc(name)}</h1>`+selectors+card(wordsFailed
        ? `<h2>词库没有加载出来</h2>${action('coach-reload-words','重新加载词库','primary')}`
        : '<p role="status">正在打开词库…</p>');
    }
    const find=`<details class="degree-coach-search" ${search?'open':''}><summary>查找练习</summary>
      <label for="degree-coach-search">输入中文或英文</label>
      <input id="degree-coach-search" type="search" value="${esc(search)}" autocomplete="off">
      <div id="degree-coach-search-results">${searchResults()}</div></details>`;
    const sequence=orderFor();
    return `<h1>${esc(name)}</h1>${selectors}
      ${s?(()=>{
        const q=list[s.index];
        const position=sequence?sequence.indexOf(s.index):s.index;
        return card(`${guided?steps(s.phase):''}
          <div class="degree-meta">第 ${position+1} / ${list.length} 条 · 本模式已完成 ${done} 条</div>
          ${prompt(s,q,guided)}
          ${guided?guidedBody(s,q):typed(s,q,false)}`);
      })():card(`<h2>${guided?'开始带辅助学习':'开始独立练习'}</h2>
        <p>共 ${list.length.toLocaleString('zh-CN')} 条，按由易到难的顺序开始。也可以直接查找想练的内容。</p>
        ${action('coach-start','开始练习','primary')}`)}
      ${card(find)}`;
  }
  function begin(index) {
    revealedSession=undefined;
    const key=currentKey();
    const list=lessons();
    const position=index%list.length;
    const tiles=list[position].tiles;
    const order=Array.from({length:tiles.length},(_,i)=>i);
    for (let i=order.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [order[i],order[j]]=[order[j],order[i]];
    }
    if (order.every((id,i)=>tiles[id][0]===tiles[i][0])) order.push(order.shift());
    data.sessions[key]={index:position,phase:data.mode==='guided'?'learn':'write',
      order,selected:[],draft:'',feedback:'',hint:false};
  }
  function complete(s) {
    const key=currentKey();
    const completed=data.completed[key] || (data.completed[key]=[]);
    if (!completed.includes(s.index)) completed.push(s.index);
  }
  function setDraft(text) {
    const s=data.sessions[currentKey()];
    if (!s) return;
    s.draft=text;
    save();
  }
  function handle(name,index) {
    const key=currentKey();
    const s=data.sessions[key];
    const guided=data.mode==='guided';
    if (name==='coach-mode' && modes.some(([mode])=>mode===index)) {data.mode=index;revealedSession=undefined;}
    else if (name==='coach-kind' && kinds.some(([kind])=>kind===index)) {data.kind=index;search='';revealedSession=undefined;}
    else if (name==='coach-reload-words') loadWordLessons(true);
    else if (name==='coach-start' && lessons()) begin(orderFor()?.[0] || 0);
    else if (name==='coach-jump' && lessons()?.[Number(index)]) {search='';begin(Number(index));}
    else if (!s) return;
    else {
      const q=lessons()[s.index];
      const i=Number(index);
      if (name==='coach-phase' && guided && phases.some(([phase])=>phase===index)) changePhase(s,index);
      if (name==='coach-listen' && guided && s.phase==='learn') changePhase(s,'listen');
      if (name==='coach-build' && guided && s.phase==='listen') changePhase(s,'build');
      if (name==='coach-reveal' && guided && (s.phase==='build' || s.phase==='write')) {
        revealedSession=revealedSession===s?undefined:s;
        render();
        document.getElementById('degree-coach-reveal')?.focus({preventScroll:true});
        return;
      }
      if (name==='coach-tile' && s.phase==='build' && s.feedback!=='correct' && s.order.includes(i) && !s.selected.includes(i)) {
        s.selected.push(i); s.feedback=''; s.hint=false;
      }
      if (name==='coach-undo' && s.phase==='build' && s.feedback!=='correct') {s.selected.splice(i,1); s.feedback=''; s.hint=false;}
      if (name==='coach-hint' && s.phase==='build') s.hint=true;
      if (name==='coach-check' && s.phase==='build') {
        s.feedback=s.selected.length===q.tiles.length && s.selected.every((id,pos)=>q.tiles[id][0]===q.tiles[pos][0])?'correct':'wrong';
        if (s.feedback==='correct') complete(s);
      }
      if (name==='coach-write' && s.phase==='build' && s.feedback==='correct') changePhase(s,'write');
      if (name==='coach-submit' && s.phase==='write' && s.draft.trim()) {
        const answer=normalize(s.draft);
        s.feedback=[q.answer,...(q.alts || [])].some(x=>normalize(x)===answer)?'correct':'wrong';
        if (s.feedback==='correct') complete(s);
      }
      if (name==='coach-retry') {s.feedback='';s.draft='';}
      if (name==='coach-next') {
        const order=orderFor();
        begin(order?order[(order.indexOf(s.index)+1)%order.length]:s.index+1);
      }
    }
    save();
    render();
    if (name==='coach-phase') document.querySelector('.degree-coach-steps [aria-current="step"]')?.focus({preventScroll:true});
  }
  return {view,handle,setDraft,setSearch};
};

