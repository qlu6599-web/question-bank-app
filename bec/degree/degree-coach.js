'use strict';

window.createDegreeCoach = ({state, esc, action, card, save, render}) => {
  const data=state.coach;
  const modes=[['guided','带辅助'],['solo','独立练习']];
  const kinds=[['phrases','短语和句子'],['words','单词拼写']];
  const normalize=text=>text.toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9'\s]/g,' ').trim().replace(/\s+/g,' ');
  const currentKey=()=>data.mode+':'+data.kind;
  const lessons=()=>window.DEGREE_COACH_LESSONS[data.kind];
  const speak=(en,label='听英文')=>action('speakWord',label,'',`data-word="${esc(en)}"`);

  function choose(label,actionName,choices,selected) {
    return `<div class="degree-language" role="group" aria-label="${label}">
      <span class="degree-language-label">${label}</span>
      ${choices.map(([key,name])=>action(actionName,name,key===selected?'is-current':'',
        `data-index="${key}" aria-pressed="${key===selected}"`)).join('')}
    </div>`;
  }
  function example(q) {
    return `<div class="degree-vocab-example"><p lang="en">${esc(q.example)}</p>
      <p class="degree-translation">${esc(q.exampleZh)}</p>${speak(q.example,'听例句')}</div>`;
  }
  function studyParts(q) {
    return `<ul class="degree-coach-parts">${q.tiles.map(([en,zh])=>
      `<li><strong lang="en">${esc(en)}</strong><span>${esc(zh)}</span></li>`).join('')}</ul>`;
  }
  function steps(phase) {
    const names=[['learn','拆解'],['listen','听读'],['build','拼一拼'],['write','写一遍']];
    return `<ol class="degree-coach-steps" aria-label="学习步骤">${names.map(([key,label])=>
      `<li${key===phase?' aria-current="step"':''}>${label}</li>`).join('')}</ol>`;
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
    const message=s.feedback==='correct'?'写对了！':'对照参考答案，再试一次。';
    return `<form id="degree-coach-form" class="degree-coach-form">
      <label for="degree-coach-answer">我的英文</label>
      <input id="degree-coach-answer" lang="en" type="text" autocomplete="off" autocorrect="off" autocapitalize="none"
        spellcheck="false" maxlength="250" required ${checked?'readonly':''} value="${esc(s.draft)}">
      ${checked?'': '<button type="submit" class="primary">检查英文</button>'}
      </form>
      ${checked?`<div class="degree-feedback" role="status">
        <strong>${message}</strong>
        <p>参考答案 <strong lang="en">${esc(q.answer)}</strong></p>
        <p>${esc(q.note)}</p>
        <div class="degree-actions">${speak(q.answer)}${s.feedback==='wrong'?action('coach-retry','再写一次'):''}
        </div></div>`:''}
      <div class="degree-actions">
        ${checked?action('coach-next','下一条','primary'):guided?action('coach-next','跳过手写，学下一条'):''}
      </div>`;
  }
  function guidedBody(s,q) {
    if (s.phase==='learn') {
      return `<h3>${data.kind==='words'?'拆开看拼写':'拆开看意思'}</h3>${studyParts(q)}
        <p>${esc(q.note)}</p>${example(q)}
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
    const intro=guided?'先拆开学习和听读，再点击词块拼写。最后可以试着自己写。':'先看中文，自己写英文。提交后看参考答案和讲解。';
    return `<h1>拆词拼句</h1>
      ${card(`${choose('练习模式','coach-mode',modes,data.mode)}
        ${choose('练习内容','coach-kind',kinds,data.kind)}
        <p class="degree-meta">${intro}</p>`)}
      ${s?(()=>{
        const q=list[s.index];
        return card(`${guided?steps(s.phase):''}
          <div class="degree-meta">第 ${s.index+1} / ${list.length} 条 · 本模式已完成 ${done} 条</div>
          <h2 class="degree-coach-prompt">${esc(q.zh)}</h2>
          ${guided?guidedBody(s,q):typed(s,q,false)}`);
      })():card(`<h2>${guided?'开始带辅助学习':'开始独立练习'}</h2>
        <p>有 ${list.length} 条练习，可以随时切换模式。</p>
        ${action('coach-start','开始练习','primary')}`)}`;
  }
  function begin(index) {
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
    if (name==='coach-mode' && modes.some(([mode])=>mode===index)) data.mode=index;
    else if (name==='coach-kind' && kinds.some(([kind])=>kind===index)) data.kind=index;
    else if (name==='coach-start') begin(0);
    else if (!s) return;
    else {
      const q=lessons()[s.index];
      const i=Number(index);
      if (name==='coach-listen' && guided && s.phase==='learn') s.phase='listen';
      if (name==='coach-build' && guided && s.phase==='listen') s.phase='build';
      if (name==='coach-tile' && s.phase==='build' && s.feedback!=='correct' && s.order.includes(i) && !s.selected.includes(i)) {
        s.selected.push(i); s.feedback=''; s.hint=false;
      }
      if (name==='coach-undo' && s.phase==='build' && s.feedback!=='correct') {s.selected.splice(i,1); s.feedback=''; s.hint=false;}
      if (name==='coach-hint' && s.phase==='build') s.hint=true;
      if (name==='coach-check' && s.phase==='build') {
        s.feedback=s.selected.length===q.tiles.length && s.selected.every((id,pos)=>q.tiles[id][0]===q.tiles[pos][0])?'correct':'wrong';
        if (s.feedback==='correct') complete(s);
      }
      if (name==='coach-write' && s.phase==='build' && s.feedback==='correct') {s.feedback='';s.phase='write';}
      if (name==='coach-submit' && s.phase==='write' && s.draft.trim()) {
        const answer=normalize(s.draft);
        s.feedback=[q.answer,...(q.alts || [])].some(x=>normalize(x)===answer)?'correct':'wrong';
        if (s.feedback==='correct') complete(s);
      }
      if (name==='coach-retry') {s.feedback='';s.draft='';}
      if (name==='coach-next') begin(s.index+1);
    }
    save();
    render();
  }
  return {view,handle,setDraft};
};

