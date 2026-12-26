(function(global){
"use strict";
const STORE="bec-learning-path-v1",BATCH=5,GOAL=2;
const priority=("hello hi i you we my your name am is are have do work office company business job help time day week meeting email send receive reply customer client contact call phone message visit appointment confirm schedule arrange cancel order product service price quotation quote discount quantity total amount contract agreement sign signature payment pay invoice tax account receipt bank delivery acceptance project software hardware renewal renew deadline support training report team manager colleague sales cost budget profit revenue expense purchase supplier purchase order purchase agreement negotiate negotiate price offer proposal request approve approval reject check review change update complete finish follow up due date overdue balance deposit installment annual monthly annual report customer service sales representative sales director marketing market research target performance strategy finance financial statement cash flow turnover revenue assets liability budget forecast accountancy accountant credit debit audit interest investment economy competition distributor distribution negotiation tender invoice payment term installment leverage operation operations efficiency productivity profitability").split(" ");
const examples={
hello:["Hello, I am Lu Qian.","你好，我叫卢钱。"],work:["I work in Shanghai.","我在上海工作。"],office:["The office is open today.","办公室今天开放。"],meeting:["The meeting starts at nine.","会议九点开始。"],email:["Please check your email.","请查看你的电子邮件。"],customer:["The customer needs help.","客户需要帮助。"],price:["Please confirm the price.","请确认价格。"],quotation:["Please send me the quotation.","请把报价单发给我。"],contract:["We need to sign the contract.","我们需要签署合同。"],invoice:["Please send me the invoice.","请把发票发给我。"],payment:["We received the payment today.","我们今天收到了款项。"],service:["The service starts next week.","服务下周开始。"],order:["Please confirm the order.","请确认订单。"],report:["I have finished the report.","我已经完成了报告。"],discount:["Can we get a discount?","我们可以获得折扣吗？"],renewal:["The renewal is due next month.","续约下个月到期。"],budget:["We need to check the budget.","我们需要核对预算。"],supplier:["Please contact the supplier.","请联系供应商。"],delivery:["The delivery is on Monday.","周一交付。"],profit:["The company made a profit.","公司实现了盈利。"]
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
function lesson(pool,t,review=false){
 const unlearned=pool.filter(w=>!t.learned[w.id]);
 const batch=(review?pool.filter(w=>t.wrong[w.id]>0):unlearned).slice(0,BATCH);
 if(!batch.length)return null;
 const queue=[];
 if(!review)for(const w of batch)queue.push({type:"learn",id:w.id});
 for(const w of batch)queue.push({type:"meaning",id:w.id});
 for(const w of batch)queue.push({type:"listen",id:w.id});
 for(const w of batch)queue.push({type:"spell",id:w.id});
 const sample=batch.find(w=>Array.isArray(w.example)&&w.example[0]?.trim().split(/\s+/).length>=3&&w.example[0]?.trim().split(/\s+/).length<=12&&w.example[1]);
 if(sample)queue.push({type:"sentence",id:sample.id});
 return {words:batch,queue,index:0,firstTotal:queue.filter(q=>q.type!=="learn").length,correct:0,attempts:0,retries:0,feedback:null,review,track:"",started:Date.now()};
}
function distractors(w,pool,type,seed){
 const field=type==="meaning"?"zh":"en",right=w[field],decoys=[],seen=new Set([key(right)]);
 for(const x of shuffled(pool,seed)){let v=x[field];if(x.id===w.id||seen.has(key(v)))continue;seen.add(key(v));decoys.push(v);if(decoys.length===3)break}
 return shuffled([right,...decoys],seed+"options")
}
function questionAnswer(q,w){return q.type==="meaning"?w.zh:q.type==="sentence"?w.example[0].trim().replace(/\s+/g," "):w.en}
function same(a,b){return key(a).replace(/[.!?,;:]+$/,"")===key(b).replace(/[.!?,;:]+$/,"")}
function answer(s,t,q,w,value){
 if(s.feedback)return s.feedback;
 const right=questionAnswer(q,w),ok=same(value,right);
 s.attempts++;if(ok){s.correct++;if(s.review&&t.wrong[w.id])t.wrong[w.id]--}
 else{t.wrong[w.id]=(t.wrong[w.id]||0)+1;s.retries++;s.queue.push({...q,retry:true})}
 return s.feedback={ok,right,value};
}
function finish(state){
 const s=state.active;if(!s||s.index<s.queue.length)return null;const t=state.tracks[s.track];
 const earned=s.review?10:20;const item={day:day(),xp:earned,words:s.words.map(w=>w.id),review:s.review,attempts:s.attempts,retries:s.retries,track:s.track};
 if(!s.review)for(const w of s.words)t.learned[w.id]=true;
 t.lessons.push(item);state.active=null;return item;
}
function mount({host,dialog,preliminary,middle,speak,stop,record,activateMiddle,storage=localStorage}){
 let state=load(storage),pools={},pool=[],ticket=0,sequence=[];
 const el=(tag,text,cls)=>{let e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
 const add=(parent,tag,text,cls)=>{let e=el(tag,text,cls);parent.append(e);return e};
 const btn=(parent,text,action,cls="lp-btn")=>{let b=add(parent,"button",text,cls);b.type="button";b.onclick=action;return b};
 const save=()=>{try{storage.setItem(STORE,JSON.stringify(state))}catch(e){console.warn("Path progress could not be saved",e);if(dialog.open)status.textContent="浏览器存储不足，进度无法保存。"}};
 const title=dialog.querySelector("#lpTitle"),progress=dialog.querySelector("#lpProgress"),body=dialog.querySelector("#lpBody"),foot=dialog.querySelector("#lpFoot"),status=dialog.querySelector("#lpStatus");
 const levelName=()=>state.selected==="preliminary"?"初级":"中级";
 function renderHome(){host.replaceChildren();let top=add(host,"div",undefined,"lp-top");let group=add(top,"div");add(group,"small","BEC 学习路线","lp-overline");add(group,"h2","每天进步一点");let pill=add(top,"div",undefined,"lp-pill");add(pill,"b",String(streak(state)));add(pill,"small","连续学习天");
 let stats=add(host,"div",undefined,"lp-stats");for(let [v,l] of [[daily(state)+"/"+GOAL,"今日关卡"],[xp(state),"经验值"],[Object.keys(state.tracks[state.selected].learned).length,"已练词汇"]]){let x=add(stats,"div");add(x,"b",String(v));add(x,"small",l)}
 let switcher=add(host,"div",undefined,"lp-switch");for(let [k,label] of [["preliminary","初级 Preliminary"],["vantage","中级 Vantage"]]){let b=btn(switcher,label,()=>{state.selected=k;save();renderHome();loadPool(k)},"lp-toggle");b.setAttribute("aria-pressed",String(k===state.selected))}
 let track=state.tracks[state.selected],done=track.lessons.filter(l=>!l.review).length,route=add(host,"div",undefined,"lp-route");
 for(let j=-Math.min(done,1);j<3;j++){const n=done+j+1,row=add(route,"div",undefined,"lp-step");add(row,"span",j<0?"✓":String(n),j===0?"lp-dot lp-now":"lp-dot");let t=add(row,"div");add(t,"b",j<0?"上一关已完成":j===0?(state.active?.track===state.selected?"继续本关":"下一关 · 5 个词"):"完成上一关后解锁");add(t,"small",j<0?"可在复习错词中巩固":j===0?"认识 · 词义 · 听力 · 拼写":"循序渐进");if(j===0)btn(row,"开始",()=>open(false),"lp-small")}
 let actions=add(host,"div",undefined,"lp-actions");btn(actions,state.active?.track===state.selected?"继续今日闯关":"开始今日闯关",()=>open(false),"lp-btn lp-primary");let review=btn(actions,"复习错词",()=>open(true));review.disabled=!Object.values(track.wrong).some(v=>v>0);
 }
 async function loadPool(track){const mine=++ticket;try{const rows=track==="preliminary"?await preliminary():await middle();if(mine!==ticket)return null;const list=ordered(rows);pools[track]=list;return list}catch(_){return null}}
 async function open(review){
  const track=state.selected; if(!dialog.open)dialog.showModal();title.textContent=levelName()+"闯关";status.textContent="正在准备课程…";body.replaceChildren();foot.replaceChildren();progress.value=0;
  const list=await loadPool(track);if(!dialog.open||state.selected!==track)return;
  if(!list?.length){status.textContent="当前级别的资料未加载。";if(track==="vantage")btn(foot,"激活中级资料",()=>{dialog.close();activateMiddle?.()},"lp-btn lp-primary");return}
  pool=list;status.textContent="";
  if(state.active&&state.active.track!==track){status.textContent="另一个级别还有未完成的关卡。";btn(foot,"继续之前的关卡",()=>{state.selected=state.active.track;save();open(false)},"lp-btn lp-primary");return}
  if(state.active&&state.active.review!==review){status.textContent="先完成当前关卡，学习进度已保存。"}
  if(!state.active){const s=lesson(pool,state.tracks[track],review);if(!s){status.textContent=review?"目前没有需要复习的错词。":"本级词汇已全部完成！";return}s.track=track;state.active=s;save()}
  renderQuestion();
 }
 function play(text,slow=false){status.textContent="正在播放…";speak(text,slow,{onStatus:(s)=>{if(s==="playing")status.textContent="正在播放发音…";else if(s==="ended")status.textContent="";else if(s==="failed")status.textContent="播放失败，请稍候重试。"}})}
 function renderQuestion(){
  stop?.();sequence=[];body.replaceChildren();foot.replaceChildren();status.textContent="";
  const s=state.active;if(!s)return;const q=s.queue[s.index];progress.max=s.queue.length;progress.value=s.index;title.textContent=levelName()+" · "+(s.review?"错词复习":"第 "+(state.tracks[s.track].lessons.filter(l=>!l.review).length+1)+" 关");
  if(!q){const result=finish(state);save();renderHome();progress.value=progress.max;title.textContent="闯关完成";add(body,"div","✓","lp-celebrate");add(body,"h2","本关完成！");add(body,"p","获得 "+result.xp+" XP · "+result.words.length+" 个词已练习");add(body,"p","共作答 "+result.attempts+" 次，错题已重新练习。");btn(foot,"继续下一关",()=>open(false),"lp-btn lp-primary");btn(foot,"返回路线",()=>dialog.close());for(const id of result.words){const w=s.words.find(x=>x.id===id);if(w)record?.(w)}return}
  const w=s.words.find(x=>x.id===q.id);if(!w){status.textContent="该词条不存在";return}
  add(body,"p",(s.index+1)+" / "+s.queue.length+(q.retry?" · 错题再练":""),"lp-overline");
  if(q.type==="learn"){add(body,"h2","认识这个词");add(body,"div",w.en,"lp-word");add(body,"p",w.zh,"lp-meaning");let audio=add(body,"div",undefined,"lp-play");btn(audio,"🔊 朗读",()=>play(w.en));btn(audio,"慢速",()=>play(w.en,true));if(w.example){add(body,"p",w.example[0],"lp-example");if(w.example[1])add(body,"p",w.example[1],"lp-muted");btn(body,"朗读例句",()=>play(w.example[0]))}btn(foot,"记住了，继续",next,"lp-btn lp-primary");return}
  const t=state.tracks[s.track],seed=s.started+":"+s.index,feedback=s.feedback;
  const check=value=>{if(!String(value).trim()){status.textContent="请选择或输入答案。";return}answer(s,t,q,w,value);save();renderQuestion()};
  if(q.type==="meaning"){add(body,"h2","选择正确的中文含义");add(body,"div",w.en,"lp-word");btn(body,"🔊 听发音",()=>play(w.en));let options=add(body,"div",undefined,"lp-options");for(const v of distractors(w,pool,"meaning",seed)){let b=btn(options,v,()=>check(v),"lp-option");if(feedback){b.disabled=true;if(same(v,feedback.right))b.classList.add("lp-right");if(same(v,feedback.value)&&!feedback.ok)b.classList.add("lp-wrong")}}}
  if(q.type==="listen"){add(body,"h2","听发音，选出对应英文");let a=add(body,"div",undefined,"lp-play");btn(a,"🔊 点我播放",()=>play(w.en),"lp-btn lp-primary");btn(a,"慢速",()=>play(w.en,true));let options=add(body,"div",undefined,"lp-options");for(const v of distractors(w,pool,"listen",seed)){let b=btn(options,v,()=>check(v),"lp-option");if(feedback){b.disabled=true;if(same(v,feedback.right))b.classList.add("lp-right");if(same(v,feedback.value)&&!feedback.ok)b.classList.add("lp-wrong")}}}
  if(q.type==="spell"){add(body,"h2","根据中文和发音拼写");add(body,"p",w.zh,"lp-meaning");btn(body,"🔊 听发音",()=>play(w.en));let input=add(body,"input",undefined,"lp-input");input.type="text";input.placeholder="输入英文";input.autocapitalize="none";input.autocomplete="off";input.spellcheck=false;input.lang="en";input.value=feedback?.value||"";input.disabled=!!feedback;input.onkeydown=e=>{if(e.key==="Enter"&&!s.feedback)check(input.value)};if(!feedback)btn(foot,"检查答案",()=>check(input.value),"lp-btn lp-primary")}
  if(q.type==="sentence"){add(body,"h2","按顺序组成商务句子");add(body,"p",w.example[1],"lp-meaning");let result=add(body,"div",undefined,"lp-tiles lp-selected"),tiles=add(body,"div",undefined,"lp-tiles");const words=w.example[0].trim().split(/\s+/).map((x,i)=>({x,i}));if(feedback)add(result,"p",feedback.value);else {let available=shuffled(words,seed);const update=()=>{result.replaceChildren();tiles.replaceChildren();for(const part of sequence)btn(result,part.x,()=>{sequence=sequence.filter(x=>x.i!==part.i);update()},"lp-tile");for(const part of available)if(!sequence.some(x=>x.i===part.i))btn(tiles,part.x,()=>{sequence.push(part);update()},"lp-tile")};update();btn(foot,"检查句子",()=>check(sequence.map(x=>x.x).join(" ")),"lp-btn lp-primary")}}
  if(feedback){add(body,"div",feedback.ok?"回答正确！":"再记一次： "+feedback.right,feedback.ok?"lp-feedback lp-right":"lp-feedback lp-wrong");if(!feedback.ok)add(body,"p","这道题稍后会再次出现。","lp-muted");btn(foot,"继续",next,"lp-btn lp-primary")}
 }
 function next(){const s=state.active;s.index++;s.feedback=null;save();renderQuestion()}
 dialog.querySelector("#lpClose").onclick=()=>dialog.close();dialog.addEventListener("close",()=>{stop?.();renderHome();});
 renderHome();
 return {show:open,select:(track)=>{state.selected=track;save();renderHome();open(false)}};
}
global.BECLearningPath={mount,ordered,lesson,distractors,answer,finish,blank,daily,streak,xp,key,same};
})(typeof window!=="undefined"?window:globalThis);