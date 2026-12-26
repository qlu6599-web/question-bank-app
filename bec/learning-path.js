(function(global){
"use strict";
const STORE="bec-learning-path-v1",BATCH=5,GOAL=2,A=global.BECAdvanced;if(!A)return;
const priority=("hello hi i you we my your name am is are have do work office company business job help time day week meeting email send receive reply customer client contact call phone message visit appointment confirm schedule arrange cancel order product service price quotation quote discount quantity total amount contract agreement sign signature payment pay invoice tax account receipt bank delivery acceptance project software hardware renewal renew deadline support training report team manager colleague sales cost budget profit revenue expense purchase supplier purchase order purchase agreement negotiate negotiate price offer proposal request approve approval reject check review change update complete finish follow up due date overdue balance deposit installment annual monthly annual report customer service sales representative sales director marketing market research target performance strategy finance financial statement cash flow turnover revenue assets liability budget forecast accountancy accountant credit debit audit interest investment economy competition distributor distribution negotiation tender invoice payment term installment leverage operation operations efficiency productivity profitability").split(" ");
const examples={
hello:["Hello, I am Alex.","你好，我叫Alex。"],work:["I work in Shanghai.","我在上海工作。"],office:["The office is open today.","办公室今天开放。"],meeting:["The meeting starts at nine.","会议九点开始。"],email:["Please check your email.","请查看你的电子邮件。"],customer:["The customer needs help.","客户需要帮助。"],price:["Please confirm the price.","请确认价格。"],quotation:["Please send me the quotation.","请把报价单发给我。"],contract:["We need to sign the contract.","我们需要签署合同。"],invoice:["Please send me the invoice.","请把发票发给我。"],payment:["We received the payment today.","我们今天收到了款项。"],service:["The service starts next week.","服务下周开始。"],order:["Please confirm the order.","请确认订单。"],report:["I have finished the report.","我已经完成了报告。"],discount:["Can we get a discount?","我们可以获得折扣吗？"],renewal:["The renewal is due next month.","续约下个月到期。"],budget:["We need to check the budget.","我们需要核对预算。"],supplier:["Please contact the supplier.","请联系供应商。"],delivery:["The delivery is on Monday.","周一交付。"],profit:["The company made a profit.","公司实现了盈利。"]
};
const key=s=>String(s||"").normalize("NFKC").toLowerCase().replace(/[‘’]/g,"'").replace(/\s+/g," ").trim();
const clean=s=>String(s||"").replace(/\s+/g," ").trim();
const valid=w=>w&&w.id&&/[a-z]/i.test(w.id)&&/[\u3400-\u9fff]/.test(w.zh)&&!/(中文释义待补|暂无释义|释义待补)/.test(w.zh);
function normalize(rows){const map=new Map();for(const r of rows||[]){let w={id:key(r.en),en:clean(r.en),zh:clean(r.zh),example:r.example||examples[key(r.en)]};if(valid(w)&&!map.has(w.id))map.set(w.id,w)}return [...map.values()]}
function ordered(rows){const a=normalize(rows),rank=new Map();priority.forEach((w,i)=>{if(!rank.has(w))rank.set(w,i)});return a.sort((x,y)=>(rank.get(x.id)??99999)-(rank.get(y.id)??99999)||x.en.length-y.en.length||x.en.localeCompare(y.en))}
function day(offset=0){let d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
function blank(){return{selected:"preliminary",tracks:{preliminary:{learned:{},lessons:[],wrong:{}},vantage:{learned:{},lessons:[],wrong:{}}},active:null}}
function load(storage){try{let s=JSON.parse(storage.getItem(STORE));if(s?.tracks?.preliminary?.learned&&s?.tracks?.vantage?.learned)return s}catch(_){}return blank()}
function daily(s,d=day()){return Object.values(s.tracks).flatMap(t=>t.lessons).filter(x=>x.day===d&&!x.review).length}
function streak(s){let n=0,start=daily(s)?0:-1;while(daily(s,day(start-n)))n++;return n}
function xp(s){return Object.values(s.tracks).flatMap(t=>t.lessons).reduce((n,l)=>n+l.xp,0)}
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function shuffled(list,seed){let a=list.slice(),r=hash(seed)||1;for(let i=a.length-1;i>0;i--){r^=r<<13;r^=r>>>17;r^=r<<5;const j=(r>>>0)%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function addAdvanced(s,track,index,kind="lesson"){
 if(s.advanced)return;
 const sample=s.words.find(w=>Array.isArray(w.example)&&w.example[0]&&w.example[0].trim().split(/\s+/).length<=12)||s.words[0];
 if(kind==="speaking"){s.queue=s.words.map(w=>({type:"speak",id:w.id,target:w.example?.[0]||w.en}));}
 else if(kind==="dialogue"){s.queue=[];}
 else if(!s.review&&sample)s.queue.push({type:"speak",id:sample.id,target:sample.example?.[0]||sample.en});
 if(kind==="dialogue"||kind==="lesson"&&!s.review){
  const scene=A.sceneFor(track,index);
  scene.turns.forEach((turn,i)=>s.queue.push({type:"dialogue",id:sample?.id||"",scene:scene.title,role:scene.role,turn,i,total:scene.turns.length}));
 }
 s.advanced=true;
}
function addMixed(s,track,index){
 if(s.mixed||s.review||!s.words.length)return;s.mixed=true;const id=s.words[0].id;
 const pairs=s.words.filter((w,i,a)=>a.findIndex(x=>key(x.zh)===key(w.zh))===i).slice(0,5);
 if(pairs.length>=2)s.queue.push({type:"pair",id,pairs:pairs.map(w=>({en:w.en,zh:w.zh,id:w.id}))});
 const turn=A.sceneFor(track,index).turns[0],target=turn[2],translation=turn[3];
 const parts=target.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g)||[];
 const focus=parts.filter(x=>x.length>=4).sort((a,b)=>b.length-a.length)[0];
 if(focus)s.queue.push({type:"fill",id,target:target.replace(focus,"____"),right:focus,options:[focus,...["meeting","office","payment","tomorrow","confirm"].filter(x=>key(x)!==key(focus)&&!parts.some(p=>key(p)===key(x))).slice(0,3)],translation});
 s.queue.push({type:"listenSentence",id,target,translation});
 const lessons=[["Please send the invoice.","请|发送|发票"],["The meeting starts at nine.","会议|九点|开始"],["I work in Shanghai.","我|在|上海|工作"],["Please confirm the price.","请|确认|价格"],["We need a new contract.","我们|需要|一份|新合同"],["The service starts next week.","服务|下周|开始"],["We received the payment.","我们|收到了|款项"]];
 const tr=lessons[index%lessons.length];s.queue.push({type:"translate",id,target:tr[0],parts:tr[1].split("|"),right:tr[1].replaceAll("|","")});
}
function lesson(pool,t,review=false){
 const due=new Set(A.dueIds(t));
 const dueList=pool.filter(w=>due.has(w.id)).sort((a,b)=>t.memory[a.id].due.localeCompare(t.memory[b.id].due)||(t.wrong[b.id]||0)-(t.wrong[a.id]||0));
 const fresh=review?[]:pool.filter(w=>!t.learned[w.id]).slice(0,BATCH);
 const repeats=review?dueList.slice(0,BATCH):dueList.filter(w=>!fresh.some(x=>x.id===w.id)).slice(0,2);
 const batch=[...fresh,...repeats];
 if(!batch.length)return null;
 const queue=[];
 for(const w of fresh)queue.push({type:"learn",id:w.id});
 for(const w of fresh)queue.push({type:"meaning",id:w.id});
 for(const w of fresh)queue.push({type:"listen",id:w.id});
 for(const w of fresh)queue.push({type:"spell",id:w.id});
 for(const w of repeats){queue.push({type:"listen",id:w.id});queue.push({type:"spell",id:w.id})}
 const sample=fresh.find(w=>Array.isArray(w.example)&&w.example[0]?.trim().split(/\s+/).length>=3&&w.example[0]?.trim().split(/\s+/).length<=12&&w.example[1]);
 if(sample)queue.push({type:"sentence",id:sample.id});
 return {words:batch,newIds:fresh.map(w=>w.id),queue,index:0,firstTotal:queue.filter(q=>q.type!=="learn").length,correct:0,attempts:0,retries:0,feedback:null,review,track:"",started:Date.now(),missed:{}};
}
function distractors(w,pool,type,seed){
 const field=type==="meaning"?"zh":"en",right=w[field],decoys=[],seen=new Set([key(right)]);
 for(const x of shuffled(pool,seed)){let v=x[field];if(x.id===w.id||seen.has(key(v)))continue;seen.add(key(v));decoys.push(v);if(decoys.length===3)break}
 return shuffled([right,...decoys],seed+"options")
}
function questionAnswer(q,w){return q.type==="fill"||q.type==="translate"?q.right:q.type==="listenSentence"?q.target:q.type==="dialogue"?q.turn[2]:q.type==="speak"?q.target:q.type==="meaning"?w.zh:q.type==="sentence"?w.example[0].trim().replace(/\s+/g," "):w.en}
function same(a,b){return key(a).replace(/[.!?,;:]+$/,"")===key(b).replace(/[.!?,;:]+$/,"")}
function answer(s,t,q,w,value){
 if(s.feedback)return s.feedback;
 const right=questionAnswer(q,w),ok=same(value,right);
 s.attempts++;if(ok){s.correct++;if(s.review&&!["dialogue","fill","translate","listenSentence"].includes(q.type)&&w?.id&&t.wrong[w.id])t.wrong[w.id]--}
 else{if(q.type!=="dialogue"&&w?.id){s.missed??={};s.missed[w.id]=true;t.wrong[w.id]=(t.wrong[w.id]||0)+1;}s.retries++;s.queue.push({...q,retry:true})}
 return s.feedback={ok,right,value};
}
function finish(state,quick=false){
 const s=quick?state.quick:state.active;if(!s||s.index<s.queue.length)return null;const t=state.tracks[s.track];
 const earned=s.kind==="speaking"||s.kind==="dialogue"?10:s.review?10:20;
 const newIds=s.newIds||(!s.review?s.words.map(w=>w.id):[]);
 const item={day:day(),xp:earned,words:s.words.map(w=>w.id),newCount:newIds.length,review:s.review||quick,attempts:s.attempts,retries:s.retries,track:s.track,kind:s.kind||"lesson"};
 if(!quick||s.kind==="review"){for(const w of s.words){const missed=!!s.missed?.[w.id];A.update(t,w.id,missed);if(!missed)delete t.wrong[w.id]}for(const id of newIds)t.learned[id]=true}
 t.lessons.push(item);if(quick)state.quick=null;else state.active=null;return item;
}
function mount({host,dialog,preliminary,middle,speak,stop,record,activateMiddle,lookupPron,storage=localStorage}){
 let state=load(storage),pools={},pool=[],ticket=0,sequence=[],quickMode=false,micCleanup=null;const session=()=>quickMode?state.quick:state.active;
 const el=(tag,text,cls)=>{let e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
 const add=(parent,tag,text,cls)=>{let e=el(tag,text,cls);parent.append(e);return e};
 const btn=(parent,text,action,cls="lp-btn")=>{let b=add(parent,"button",text,cls);b.type="button";b.onclick=action;return b};
 const save=()=>{try{storage.setItem(STORE,JSON.stringify(state))}catch(e){console.warn("Path progress could not be saved",e);if(dialog.open)status.textContent="浏览器存储不足，进度无法保存。"}};
 const title=dialog.querySelector("#lpTitle"),progress=dialog.querySelector("#lpProgress"),body=dialog.querySelector("#lpBody"),foot=dialog.querySelector("#lpFoot"),status=dialog.querySelector("#lpStatus");
 const levelName=()=>state.selected==="preliminary"?"初级":"中级";
 function renderHome(){
 host.replaceChildren();let top=add(host,"div",undefined,"lp-top");let group=add(top,"div");add(group,"small","BEC 每日学习","lp-overline");add(group,"h2","学习路线");let pill=add(top,"div",undefined,"lp-pill");add(pill,"b",String(streak(state))+" 天");add(pill,"small","连续学习");
 let stats=add(host,"div",undefined,"lp-stats");for(let [v,l] of [[daily(state)+"/"+GOAL,"今日关卡"],[xp(state),"XP"],[Object.keys(state.tracks[state.selected].learned).length,"已练词"]]){let x=add(stats,"div");add(x,"b",String(v));add(x,"small",l)}
 let switcher=add(host,"div",undefined,"lp-switch");for(let [k,label] of [["preliminary","BEC 初级"],["vantage","BEC 中级"]]){let b=btn(switcher,label,()=>{state.selected=k;save();renderHome()},"lp-toggle");b.setAttribute("aria-pressed",String(k===state.selected))}
 let track=state.tracks[state.selected],done=track.lessons.filter(l=>!l.review).length,due=A.dueIds(track).length;
 let route=add(host,"div",undefined,"lp-route");
 for(let j=-Math.min(done,1);j<2;j++){const n=done+j+1,row=add(route,"div",undefined,"lp-step");add(row,"span",j<0?"✓":String(n),j===0?"lp-dot lp-now":"lp-dot");let t=add(row,"div");add(t,"b",j<0?"已完成":j===0?(state.active?.track===state.selected?"继续第 "+n+" 关":"第 "+n+" 关 · 5 个新词"):"第 "+n+" 关");if(j===0)add(t,"small",due?"含到期复习词 · 听说读写":"听说读写 · 商务情景");else if(j>0)add(t,"small","完成当前关卡后解锁")}
 btn(host,state.active?.track===state.selected?"继续学习":"开始今日学习",()=>open(false),"lp-btn lp-primary lp-main-start");
 const tools=add(host,"div",undefined,"lp-tools");for(const [kind,label,icon,sub] of [["review","智能复习","↻",due+" 词待复习"],["speaking","跟读","♪",Object.keys(track.pronunciation||{}).length?Object.keys(track.pronunciation||{}).length+" 词待练":"发音练习"],["dialogue","情景对话","…","商务实战"]]){let b=btn(tools,"",()=>openQuick(kind),"lp-tool");add(b,"span",icon,"lp-tool-icon");add(b,"b",label);add(b,"small",sub)}
 }
 async function loadPool(track){const mine=++ticket;try{const rows=track==="preliminary"?await preliminary():await middle();if(mine!==ticket)return null;const list=ordered(rows);pools[track]=list;return list}catch(_){return null}}
 async function open(review){
  quickMode=false;const track=state.selected; if(!dialog.open)dialog.showModal();title.textContent=levelName()+"闯关";status.textContent="正在准备课程…";body.replaceChildren();foot.replaceChildren();progress.value=0;
  const list=await loadPool(track);if(!dialog.open||state.selected!==track)return;
  if(!list?.length){status.textContent="当前级别的资料未加载。";if(track==="vantage")btn(foot,"激活中级资料",()=>{dialog.close();activateMiddle?.()},"lp-btn lp-primary");return}
  pool=list;status.textContent="";
  if(state.active&&state.active.track!==track){status.textContent="另一个级别还有未完成的关卡。";btn(foot,"继续之前的关卡",()=>{state.selected=state.active.track;save();open(false)},"lp-btn lp-primary");return}
  if(state.active&&state.active.review!==review){status.textContent="先完成当前关卡，学习进度已保存。"}
  if(!state.active){const s=lesson(pool,state.tracks[track],review);if(!s){status.textContent=review?"今天没有到期复习词。":"本级新词已全部完成，可使用智能复习。";return}s.track=track;state.active=s;} addAdvanced(state.active,track,state.tracks[track].lessons.filter(l=>!l.review).length);addMixed(state.active,track,state.tracks[track].lessons.filter(l=>!l.review).length);save();renderQuestion();
 }
 async function openQuick(kind){
  quickMode=true;const track=state.selected;if(!dialog.open)dialog.showModal();title.textContent=kind==="review"?"智能复习":kind==="speaking"?"语音跟读":"商务情景对话";status.textContent="正在准备练习…";body.replaceChildren();foot.replaceChildren();progress.value=0;
  const list=await loadPool(track);if(!dialog.open||!quickMode||state.selected!==track)return;
  if(!list?.length){status.textContent="请先激活当前级别资料。";if(track==="vantage")btn(foot,"激活中级资料",()=>{dialog.close();activateMiddle?.()},"lp-btn lp-primary");return}
  pool=list;const t=state.tracks[track];
  state.quickSessions??={};
  const practiceKey=track+"/"+kind;
  if(state.quick&&(state.quick.kind!==kind||state.quick.track!==track)){state.quickSessions[state.quick.track+"/"+state.quick.kind]=state.quick;state.quick=null}
  if(!state.quick&&state.quickSessions[practiceKey]){state.quick=state.quickSessions[practiceKey];delete state.quickSessions[practiceKey];save()}
  if(!state.quick){
   let s=kind==="review"?lesson(pool,t,true):{words:(()=>{const list=[...pool.filter(w=>t.learned[w.id]),...pool.filter(w=>!t.learned[w.id])],offset=t.lessons.filter(l=>l.kind==="speaking").length*3%list.length;return [...list.slice(offset),...list.slice(0,offset)].slice(0,3)})(),queue:[],index:0,review:true,newIds:[],correct:0,attempts:0,retries:0,feedback:null,missed:{},started:Date.now()};
   if(!s){status.textContent="今天没有到期复习词，学习新词后会自动安排复习。";btn(foot,"开始新课",()=>open(false),"lp-btn lp-primary");return}
   s.track=track;s.kind=kind;addAdvanced(s,track,t.lessons.filter(l=>l.kind==="dialogue").length,kind);if(kind==="speaking"&&s.words.length){const weak=Object.values(t.pronunciation||{}).sort((a,b)=>b.count-a.count).slice(0,3);s.queue.unshift(...weak.map(x=>({type:"speak",id:s.words[0].id,target:x.word,coach:true})))}state.quick=s;save()
  }
  renderQuestion();
 }
 function play(text,slow=false){status.textContent="正在播放…";speak(text,slow,{onStatus:(s)=>{if(s==="playing")status.textContent="正在播放发音…";else if(s==="ended")status.textContent="";else if(s==="failed")status.textContent="播放失败，请稍候重试。"}})}
 function speechQuestion(s,q,w){
  add(body,"h2","听一遍，然后跟读");
  add(body,"div",q.target,"lp-word");
  if(w.zh&&!q.coach)add(body,"p",w.example?.[0]===q.target?w.example[1]:q.target===w.en?w.zh:"","lp-muted"); if(q.coach){const p=lookupPron?.(q.target)||{},c=A.coach(q.target,p.ipa);if(c.ipa)add(body,"p",c.ipa,"lp-ipa");add(body,"p",c.tip,"lp-muted")}
  let player=add(body,"div",undefined,"lp-play");btn(player,"🔊 示范发音",()=>play(q.target));btn(player,"慢速",()=>play(q.target,true));
  const feedback=s.feedback;
  if(feedback){
   if(feedback.skipped)add(body,"div","已跳过本次语音评分。","lp-feedback lp-neutral");
   else if(feedback.self)add(body,"div","已完成录音自评（未生成自动评分）。","lp-feedback lp-neutral");
   else {
    const r=A.score(q.target,feedback.recognized||feedback.value);
    let card=add(body,"div",undefined,"lp-coach-summary");add(card,"strong",r.value+"% 识别匹配");add(card,"p","听到："+r.recognized,"lp-muted");
    if(r.extras.length)add(card,"small","额外识别："+r.extras.join(" "));
    let words=add(body,"div",undefined,"lp-coach-words"),detail=add(body,"div",undefined,"lp-coach-detail");
    function showWord(item){detail.replaceChildren();let pron=lookupPron?.(item.word)||{},guide=A.coach(item.word,pron.ipa);add(detail,"h3",item.word);if(guide.ipa)add(detail,"p",guide.ipa,"lp-ipa");if(pron.zh)add(detail,"small",pron.zh);add(detail,"p",item.status==="matched"?"已识别匹配；仍可练习标准读法。":item.heard.length?"识别为 "+item.heard.join(" ")+"，建议重点练习。":"未识别到这个词，建议单独重读。");add(detail,"p",guide.tip);let buttons=add(detail,"div",undefined,"lp-play");btn(buttons,"🔊 正常",()=>play(item.word));btn(buttons,"慢速",()=>play(item.word,true));btn(detail,"单独跟读这个词",()=>{s.queue.splice(s.index+1,0,{type:"speak",id:q.id,target:item.word,coach:true});next()},"lp-btn lp-primary");}
    for(const item of r.words){let b=btn(words,item.word,()=>showWord(item),"lp-coach-chip "+(item.status==="matched"?"lp-matched":"lp-needs"));b.setAttribute("aria-label",item.word+(item.status==="matched"?" 已识别":" 需再练"))}
    add(body,"small","绿色＝识别匹配；橙色＝建议重练。点击单词学习音标和口型。","lp-muted");
    const first=r.words.find(x=>x.status!=="matched");if(first)showWord(first);
    add(body,"small","匹配率来自语音转文字，不是音素准确度。提示为标准读法和常见难点，不能确认实际哪一个音发错。","lp-muted");
   }
   btn(foot,"继续",next,"lp-btn lp-primary");return
  }
  add(body,"p","点击麦克风后，优先设备本地识别。Safari / Chrome 在本地不可用时可能通过 Apple / Google 语音服务处理你主动录制的语音；本站不上传或保存录音。","lp-muted lp-privacy");
  const area=add(body,"div",undefined,"lp-mic"),result=add(area,"p","准备好后开始跟读。","lp-mic-text");
  let recognition=null,recorder=null,stream=null,url=null,timer=null,alive=true,recorded=false,busy=false,recording=false;
  const candidate=global.SpeechRecognition||global.webkitSpeechRecognition;
  const ua=navigator.userAgent||"",vendor=navigator.vendor||"";
  const iosChrome=/CriOS\//.test(ua),chrome=(/Chrome\//.test(ua)&&/Google Inc/.test(vendor)&&!/(Edg|OPR|Opera|SamsungBrowser|Vivaldi|HuaweiBrowser)\//i.test(ua))||iosChrome;
  const safari=/Version\/[\d.]+.*Safari\//.test(ua)&&/Apple/.test(vendor)&&!/(CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|YaBrowser)\//i.test(ua);
  const cloudAllowed=chrome||safari;
  const localCapable=!!candidate&&"processLocally" in candidate.prototype&&typeof candidate.available==="function";
  const recogCtor=candidate&&(cloudAllowed||localCapable)?candidate:null;
  let localReady=false;
  const setBusy=(flag)=>{busy=flag;start.disabled=flag||!recogCtor||(!cloudAllowed&&!localReady);local.disabled=flag&&!recording};
  const clear=()=>{if(timer!==null){clearTimeout(timer);timer=null}};
  const stopTracks=()=>{if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}};
  micCleanup=()=>{alive=false;clear();try{recognition?.abort()}catch(_){}try{if(recorder&&recorder.state!=="inactive")recorder.stop()}catch(_){}stopTracks();if(url)URL.revokeObjectURL(url)};
  function accept(text){
   if(!alive||s.feedback)return;
   const r=A.score(q.target,text);const ok=r.missed.length===0&&r.extras.length===0;const track=state.tracks[s.track];track.pronunciation??={};for(const item of r.words){const k=key(item.word);if(item.status!=="matched"){const previous=track.pronunciation[k]||{count:0};track.pronunciation[k]={word:item.word,count:previous.count+1};}else if(q.coach&&track.pronunciation[k])delete track.pronunciation[k];}
   s.attempts++;if(ok)s.correct++;else if(!q.retry){s.retries++;s.queue.push({...q,retry:true})}
   s.feedback={ok,right:q.target,value:text,score:r.value,recognized:r.recognized,missed:r.missed};save();renderQuestion();
  }
  const start=btn(area,recogCtor?"🎙 开始跟读评分":"当前浏览器不支持自动评分",()=>{
   if(busy||!recogCtor||(!cloudAllowed&&!localReady))return;stop?.();setBusy(true);result.textContent="正在听，请清楚地读出英文…";
   try{
    const r=recognition=new recogCtor();r.lang="en-GB";if(localReady){r.processLocally=true;if(r.processLocally!==true)throw Error("Local-only recognition unavailable")}else if(!cloudAllowed)throw Error("Remote recognition disabled");r.interimResults=false;r.continuous=false;r.maxAlternatives=3;
    r.onresult=e=>{if(!alive||recognition!==r)return;clear();const alternatives=Array.from(e.results[e.resultIndex||0]||[]).map(x=>x.transcript).filter(Boolean);if(!alternatives.length){result.textContent="没有识别到文字，请重新跟读。";setBusy(false);return}accept(alternatives[0])};
    r.onerror=e=>{if(!alive||recognition!==r)return;clear();result.textContent=e.error==="not-allowed"||e.error==="service-not-allowed"?"麦克风或语音识别未获授权，可使用本地录音。":e.error==="no-speech"?"没有听到声音，请再试一次。":"识别服务暂不可用，可使用本地录音自评。";setBusy(false)};
    r.onend=()=>{if(!alive||recognition!==r)return;clear();if(busy&&!s.feedback){result.textContent="未识别到完整内容，可重新跟读。";setBusy(false)}};
    r.start();timer=setTimeout(()=>{try{r.stop()}catch(_){}},15000)
   }catch(e){clear();result.textContent="无法启动语音评分，可使用本地录音。";setBusy(false)}
  },"lp-btn lp-primary");start.disabled=!recogCtor||!cloudAllowed;if(localCapable)candidate.available({langs:["en-GB"],processLocally:true}).then(v=>{if(!alive)return;localReady=v==="available";start.disabled=busy||(!cloudAllowed&&!localReady);if(localReady)start.textContent="🎙 开始本地跟读评分";else if(!cloudAllowed)start.textContent="当前设备不支持本地评分"}).catch(()=>{});
  const local=btn(area,"本地录音自评",async()=>{
   if(recording){try{recorder.stop()}catch(_){}return}
   if(busy)return;if(!navigator.mediaDevices?.getUserMedia||!global.MediaRecorder){result.textContent="此浏览器无法录音，可听示范后跳过。";return}
   setBusy(true);stop?.();result.textContent="请允许使用麦克风…";
   try{
    const acquired=await navigator.mediaDevices.getUserMedia({audio:true});
    if(!alive){acquired.getTracks().forEach(t=>t.stop());return}stream=acquired;
    const chunks=[];recorder=new MediaRecorder(stream);recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)};
    recorder.onstop=()=>{clear();stopTracks();if(!alive)return;recording=false;setBusy(false);start.disabled=!recogCtor||(!cloudAllowed&&!localReady);local.textContent="重新录音";if(!chunks.length){result.textContent="没有录到内容，请重试。";return}if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(new Blob(chunks,{type:recorder.mimeType||chunks[0].type}));recorded=true;result.replaceChildren();add(result,"span","录音完成，播放并与示范比较。");const a=add(result,"audio");a.controls=true;a.src=url;done.disabled=false;};
    recorder.onerror=()=>{stopTracks();recording=false;setBusy(false);start.disabled=!recogCtor||(!cloudAllowed&&!localReady);result.textContent="录音失败，请重试。"};
    recorder.start();recording=true;local.disabled=false;local.textContent="结束录音";result.textContent="正在录音，请朗读…";timer=setTimeout(()=>{if(recording&&recorder.state!=="inactive")recorder.stop()},15000)
   }catch(e){stopTracks();recording=false;setBusy(false);start.disabled=!recogCtor||(!cloudAllowed&&!localReady);result.textContent="麦克风权限或设备不可用。"}
  },"lp-btn");
  const done=btn(area,"我已听录音并自评",()=>{if(recorded){s.feedback={self:true};save();renderQuestion()}},"lp-btn");done.disabled=true;
  btn(foot,"暂时跳过",()=>{s.feedback={skipped:true};save();renderQuestion()},"lp-btn");
 }
 function renderQuestion(){
  micCleanup?.();micCleanup=null;stop?.();sequence=[];body.replaceChildren();foot.replaceChildren();status.textContent="";
  const s=session();if(!s)return;const q=s.queue[s.index];progress.max=s.queue.length;progress.value=s.index;title.textContent=quickMode?(s.kind==="review"?"智能复习":s.kind==="speaking"?"语音跟读":"商务情景对话"):levelName()+" · 第 "+(state.tracks[s.track].lessons.filter(l=>!l.review).length+1)+" 关";
  if(!q){const completedQuick=quickMode;const result=finish(state,completedQuick);save();renderHome();progress.value=progress.max;title.textContent="练习完成";add(body,"div","✓","lp-celebrate");add(body,"h2","完成得很好！");add(body,"p","获得 "+result.xp+" XP"+(result.newCount?" · "+result.newCount+" 个新词":""));add(body,"p","共作答 "+result.attempts+" 次"+(result.retries?"，错题已重练。":"。"));if(result.kind==="speaking"||result.kind==="dialogue")btn(foot,"继续练习",()=>openQuick(result.kind),"lp-btn lp-primary");else if(!completedQuick)btn(foot,"继续下一关",()=>open(false),"lp-btn lp-primary");else btn(foot,"开始新课",()=>open(false),"lp-btn lp-primary");btn(foot,"返回路线",()=>dialog.close());if(!completedQuick||result.kind==="review")for(const id of result.words){const w=s.words.find(x=>x.id===id);if(w)record?.(w)}return}
  const w=s.words.find(x=>x.id===q.id)||{};if(!w.id&&q.type!=="dialogue"){status.textContent="该词条不存在";return}
  add(body,"p",(s.index+1)+" / "+s.queue.length+(q.retry?" · 错题再练":""),"lp-overline");
  if(q.type==="learn"){add(body,"h2","认识这个词");add(body,"div",w.en,"lp-word");add(body,"p",w.zh,"lp-meaning");let audio=add(body,"div",undefined,"lp-play");btn(audio,"🔊 朗读",()=>play(w.en));btn(audio,"慢速",()=>play(w.en,true));if(w.example){add(body,"p",w.example[0],"lp-example");if(w.example[1])add(body,"p",w.example[1],"lp-muted");btn(body,"朗读例句",()=>play(w.example[0]))}btn(foot,"记住了，继续",next,"lp-btn lp-primary");return}
  const t=state.tracks[s.track],seed=s.started+":"+s.index,feedback=s.feedback;
  const check=value=>{if(!String(value).trim()){status.textContent="请选择或输入答案。";return}answer(s,t,q,w,value);save();renderQuestion()};
  if(q.type==="speak"){speechQuestion(s,q,w);return}
  if(q.type==="pair"){
   add(body,"h2","中英词汇配对");add(body,"p","先选一侧，再选对应词。","lp-muted");
   q.done??=[];let selected=null;const grid=add(body,"div",undefined,"lp-pair-grid"),left=add(grid,"div"),right=add(grid,"div");
   function choose(item,side){if(q.done.includes(item.id))return;if(!selected||selected.side===side){selected={item,side};draw();return}if(selected.item.id===item.id){q.done.push(item.id);s.attempts++;s.correct++;status.textContent="配对成功！";if(q.done.length===q.pairs.length){save();renderQuestion();return}}else{s.attempts++;s.retries++;status.textContent="这两个词不匹配，再试一次。";s.missed[item.id]=true;t.wrong[item.id]=(t.wrong[item.id]||0)+1;}selected=null;save();draw()}
   function draw(){left.replaceChildren();right.replaceChildren();for(const [parent,side,items] of [[left,"zh",q.pairs],[right,"en",shuffled(q.pairs,seed+"pair")]])for(const item of items){let b=btn(parent,item[side],()=>choose(item,side),"lp-option lp-pair");b.disabled=q.done.includes(item.id);if(b.disabled)b.classList.add("lp-pair-done");if(selected?.item.id===item.id&&selected.side===side)b.classList.add("lp-pair-selected")}}
   draw();if(q.done.length===q.pairs.length){add(body,"div","配对全部完成！","lp-feedback lp-right");btn(foot,"继续",next,"lp-btn lp-primary")}return
  }
  if(q.type==="fill"){add(body,"h2","选择合适的单词");add(body,"div",q.target,"lp-bubble lp-conversation");add(body,"p",q.translation,"lp-muted");let options=add(body,"div",undefined,"lp-options");for(const v of shuffled(q.options,seed)){let b=btn(options,v,()=>check(v),"lp-option");if(feedback){b.disabled=true;if(v===feedback.right)b.classList.add("lp-right");if(v===feedback.value&&!feedback.ok)b.classList.add("lp-wrong")}}if(feedback)btn(body,"🔊 听完整句子",()=>play(q.target.replace("____",q.right)))}
  if(q.type==="listenSentence"||q.type==="translate"){
   const listening=q.type==="listenSentence";add(body,"h2",listening?"听句子，选词组成答案":"把句子翻译成中文");if(!listening)add(body,"div",q.target,"lp-bubble lp-conversation");let audio=add(body,"div",undefined,"lp-play");btn(audio,"🔊 播放",()=>play(q.target),"lp-btn lp-primary");btn(audio,"慢速",()=>play(q.target,true));
   let result=add(body,"div",undefined,"lp-tiles lp-selected"),tiles=add(body,"div",undefined,"lp-tiles");const words=(listening?q.target.trim().split(/\s+/):q.parts).map((x,i)=>({x,i}));
   if(feedback){add(result,"p",feedback.value);if(listening)add(body,"p",q.translation,"lp-muted")}
   else {let available=shuffled(words,seed+"mixed");const update=()=>{result.replaceChildren();tiles.replaceChildren();if(!sequence.length)add(result,"small","点击下方词块","lp-muted");for(const part of sequence)btn(result,part.x,()=>{sequence=sequence.filter(x=>x.i!==part.i);update()},"lp-tile");for(const part of available)if(!sequence.some(x=>x.i===part.i))btn(tiles,part.x,()=>{sequence.push(part);update()},"lp-tile")};update();btn(foot,"检查答案",()=>check(sequence.map(x=>x.x).join(listening?" ":"")),"lp-btn lp-primary")}
  }
  if(q.type==="dialogue"){
   add(body,"h2",q.scene);add(body,"small",q.role+" · 对话 "+(q.i+1)+"/"+q.total,"lp-overline");
   const bubble=add(body,"div",undefined,"lp-bubble");add(bubble,"p",q.turn[0],"lp-conversation");add(bubble,"small",q.turn[1]);btn(bubble,"🔊 听对方",()=>play(q.turn[0]),"lp-btn");
   add(body,"h3","你会怎么回复？");const options=add(body,"div",undefined,"lp-options");
   for(const v of shuffled([q.turn[2],...q.turn[4]],seed)){const b=btn(options,v,()=>check(v),"lp-option");if(feedback){b.disabled=true;if(same(v,feedback.right))b.classList.add("lp-right");if(same(v,feedback.value)&&!feedback.ok)b.classList.add("lp-wrong")}}
   if(feedback){add(body,"p",q.turn[3],"lp-muted");btn(body,"🔊 听正确回复",()=>play(q.turn[2]));}
  }
  if(q.type==="meaning"){add(body,"h2","选择正确的中文含义");add(body,"div",w.en,"lp-word");btn(body,"🔊 听发音",()=>play(w.en));let options=add(body,"div",undefined,"lp-options");for(const v of distractors(w,pool,"meaning",seed)){let b=btn(options,v,()=>check(v),"lp-option");if(feedback){b.disabled=true;if(same(v,feedback.right))b.classList.add("lp-right");if(same(v,feedback.value)&&!feedback.ok)b.classList.add("lp-wrong")}}}
  if(q.type==="listen"){add(body,"h2","听发音，选出对应英文");let a=add(body,"div",undefined,"lp-play");btn(a,"🔊 点我播放",()=>play(w.en),"lp-btn lp-primary");btn(a,"慢速",()=>play(w.en,true));let options=add(body,"div",undefined,"lp-options");for(const v of distractors(w,pool,"listen",seed)){let b=btn(options,v,()=>check(v),"lp-option");if(feedback){b.disabled=true;if(same(v,feedback.right))b.classList.add("lp-right");if(same(v,feedback.value)&&!feedback.ok)b.classList.add("lp-wrong")}}}
  if(q.type==="spell"){add(body,"h2","根据中文和发音拼写");add(body,"p",w.zh,"lp-meaning");btn(body,"🔊 听发音",()=>play(w.en));let input=add(body,"input",undefined,"lp-input");input.type="text";input.placeholder="输入英文";input.autocapitalize="none";input.autocomplete="off";input.spellcheck=false;input.lang="en";input.value=feedback?.value||"";input.disabled=!!feedback;input.onkeydown=e=>{if(e.key==="Enter"&&!s.feedback)check(input.value)};if(!feedback)btn(foot,"检查答案",()=>check(input.value),"lp-btn lp-primary")}
  if(q.type==="sentence"){add(body,"h2","按顺序组成商务句子");add(body,"p",w.example[1],"lp-meaning");let result=add(body,"div",undefined,"lp-tiles lp-selected"),tiles=add(body,"div",undefined,"lp-tiles");const words=w.example[0].trim().split(/\s+/).map((x,i)=>({x,i}));if(feedback)add(result,"p",feedback.value);else {let available=shuffled(words,seed);const update=()=>{result.replaceChildren();tiles.replaceChildren();for(const part of sequence)btn(result,part.x,()=>{sequence=sequence.filter(x=>x.i!==part.i);update()},"lp-tile");for(const part of available)if(!sequence.some(x=>x.i===part.i))btn(tiles,part.x,()=>{sequence.push(part);update()},"lp-tile")};update();btn(foot,"检查句子",()=>check(sequence.map(x=>x.x).join(" ")),"lp-btn lp-primary")}}
  if(feedback){add(body,"div",feedback.ok?"回答正确！":"再记一次： "+feedback.right,feedback.ok?"lp-feedback lp-right":"lp-feedback lp-wrong");if(!feedback.ok)add(body,"p","这道题稍后会再次出现。","lp-muted");btn(foot,"继续",next,"lp-btn lp-primary")}
 }
 function next(){const s=session();s.index++;s.feedback=null;save();renderQuestion()}
 dialog.querySelector("#lpClose").onclick=()=>dialog.close();dialog.addEventListener("close",()=>{micCleanup?.();micCleanup=null;stop?.();quickMode=false;renderHome();});
 renderHome();
 return {show:open,practice:openQuick,select:(track)=>{state.selected=track;save();renderHome();open(false)}};
}
global.BECLearningPath={mount,ordered,lesson,distractors,answer,finish,blank,daily,streak,xp,key,same,addAdvanced,addMixed};
})(typeof window!=="undefined"?window:globalThis);