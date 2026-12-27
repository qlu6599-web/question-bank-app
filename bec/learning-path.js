(function(global){
"use strict";
const G=global.BECGloss;
const STORE="bec-learning-path-v1",BATCH=5,GOAL=2,A=global.BECAdvanced;if(!A)return;
const priority=("meeting email send receive reply customer client contact call phone message visit appointment confirm schedule arrange cancel order product service price quotation quote discount quantity total amount contract agreement sign signature payment pay invoice tax account receipt bank delivery acceptance project software hardware renewal renew deadline support training report team manager colleague sales cost budget profit revenue expense purchase supplier purchase order purchase agreement negotiate negotiate price offer proposal request approve approval reject check review change update complete finish follow up due date overdue balance deposit installment annual monthly annual report customer service sales representative sales director marketing market research target performance strategy finance financial statement cash flow turnover revenue assets liability budget forecast accountancy accountant credit debit audit interest investment economy competition distributor distribution negotiation tender invoice payment term installment leverage operation operations efficiency productivity profitability").split(" ");

const contextStages=[{"track":"preliminary","title":"1 办公与商务沟通","rows":[{"focus":"appointment","en":"make an appointment","zh":"预约"},{"focus":"meeting","en":"attend a meeting","zh":"参加会议"},{"focus":"agenda","en":"prepare the agenda","zh":"准备会议议程"},{"focus":"schedule","en":"confirm the schedule","zh":"确认日程"},{"focus":"colleague","en":"contact a colleague","zh":"联系同事"},{"focus":"department","en":"contact the sales department","zh":"联系销售部门"},{"focus":"email","en":"reply to an email","zh":"回复电子邮件"},{"focus":"attachment","en":"open the attachment","zh":"打开附件"},{"focus":"message","en":"leave a message","zh":"留言"},{"focus":"deadline","en":"meet the deadline","zh":"按时完成"}]},{"track":"preliminary","title":"2 询价、报价与订单","rows":[{"focus":"quotation","en":"request a quotation","zh":"索取报价单"},{"focus":"price","en":"confirm the price","zh":"确认价格"},{"focus":"discount","en":"offer a discount","zh":"提供折扣"},{"focus":"quantity","en":"check the quantity","zh":"核对数量"},{"focus":"order","en":"place an order","zh":"下订单"},{"focus":"product","en":"launch a product","zh":"推出产品"},{"focus":"supplier","en":"contact the supplier","zh":"联系供应商"},{"focus":"purchase","en":"make a purchase","zh":"进行采购"},{"focus":"customer","en":"contact the customer","zh":"联系客户"},{"focus":"stock","en":"check the stock","zh":"检查库存"}]},{"track":"preliminary","title":"3 合同与商务条款","rows":[{"focus":"contract","en":"sign a contract","zh":"签订合同"},{"focus":"agreement","en":"reach an agreement","zh":"达成协议"},{"focus":"terms","en":"agree on the terms","zh":"商定条款"},{"focus":"signature","en":"check the signature","zh":"核对签名"},{"focus":"approval","en":"obtain approval","zh":"获得批准"},{"focus":"proposal","en":"submit a proposal","zh":"提交提案"},{"focus":"negotiate","en":"negotiate a price","zh":"协商价格"},{"focus":"cancel","en":"cancel the order","zh":"取消订单"},{"focus":"renew","en":"renew the contract","zh":"续签合同"},{"focus":"expire","en":"the contract will expire","zh":"合同将到期"}]},{"track":"preliminary","title":"4 开票、付款与财务","rows":[{"focus":"invoice","en":"issue an invoice","zh":"开具发票"},{"focus":"payment","en":"receive the payment","zh":"收到款项"},{"focus":"deposit","en":"pay a deposit","zh":"支付定金"},{"focus":"balance","en":"pay the balance","zh":"支付余款"},{"focus":"receipt","en":"keep the receipt","zh":"保留收据"},{"focus":"tax","en":"include tax","zh":"包含税费"},{"focus":"account","en":"open a bank account","zh":"开立银行账户"},{"focus":"expense","en":"claim an expense","zh":"报销费用"},{"focus":"budget","en":"prepare a budget","zh":"编制预算"},{"focus":"overdue","en":"an overdue payment","zh":"逾期款项"}]},{"track":"preliminary","title":"5 交付、物流与服务","rows":[{"focus":"delivery","en":"arrange delivery","zh":"安排交付"},{"focus":"shipment","en":"track the shipment","zh":"跟踪货运"},{"focus":"goods","en":"inspect the goods","zh":"检查货物"},{"focus":"warehouse","en":"rent a warehouse","zh":"租用仓库"},{"focus":"package","en":"check the package","zh":"检查包裹"},{"focus":"transport","en":"arrange transport","zh":"安排运输"},{"focus":"delay","en":"report a delay","zh":"报告延误"},{"focus":"quality","en":"check the quality","zh":"检查质量"},{"focus":"service","en":"provide a service","zh":"提供服务"},{"focus":"complaint","en":"handle a complaint","zh":"处理投诉"}]},{"track":"preliminary","title":"6 销售、市场与客户","rows":[{"focus":"sales","en":"increase sales","zh":"提高销售额"},{"focus":"marketing","en":"develop a marketing plan","zh":"制定营销计划"},{"focus":"advertising","en":"increase advertising expenditure","zh":"增加广告支出"},{"focus":"market","en":"enter a new market","zh":"进入新市场"},{"focus":"research","en":"conduct market research","zh":"开展市场调研"},{"focus":"competitor","en":"identify a competitor","zh":"识别竞争对手"},{"focus":"target","en":"meet the sales target","zh":"达成销售目标"},{"focus":"demand","en":"meet customer demand","zh":"满足客户需求"},{"focus":"promotion","en":"launch a promotion","zh":"开展促销"},{"focus":"client","en":"retain a client","zh":"留住客户"}]},{"track":"preliminary","title":"7 企业运营与人事","rows":[{"focus":"manager","en":"report to the manager","zh":"向经理汇报"},{"focus":"employee","en":"hire an employee","zh":"雇用员工"},{"focus":"training","en":"provide staff training","zh":"提供员工培训"},{"focus":"interview","en":"arrange an interview","zh":"安排面试"},{"focus":"applicant","en":"contact the applicant","zh":"联系求职者"},{"focus":"salary","en":"negotiate a salary","zh":"协商薪资"},{"focus":"staff","en":"recruit new staff","zh":"招聘新员工"},{"focus":"project","en":"manage a project","zh":"管理项目"},{"focus":"report","en":"submit a report","zh":"提交报告"},{"focus":"performance","en":"review performance","zh":"评估绩效"}]},{"track":"preliminary","title":"8 成本、经营与增长","rows":[{"focus":"costs","en":"reduce costs","zh":"降低成本"},{"focus":"profit","en":"make a profit","zh":"实现盈利"},{"focus":"revenue","en":"increase revenue","zh":"增加收入"},{"focus":"loss","en":"make a loss","zh":"出现亏损"},{"focus":"investment","en":"attract investment","zh":"吸引投资"},{"focus":"interest","en":"pay interest","zh":"支付利息"},{"focus":"bank","en":"contact the bank","zh":"联系银行"},{"focus":"cash","en":"pay in cash","zh":"现金付款"},{"focus":"forecast","en":"prepare a sales forecast","zh":"编制销售预测"},{"focus":"annual","en":"publish an annual report","zh":"发布年度报告"}]},{"track":"vantage","title":"1 合同谈判与风险","rows":[{"focus":"negotiation","en":"enter into negotiation","zh":"开始谈判"},{"focus":"clause","en":"amend a contract clause","zh":"修改合同条款"},{"focus":"obligation","en":"fulfil an obligation","zh":"履行义务"},{"focus":"liability","en":"limit our liability","zh":"限制我方责任"},{"focus":"breach","en":"a breach of contract","zh":"违约"},{"focus":"compensation","en":"claim compensation","zh":"要求赔偿"},{"focus":"settlement","en":"reach a settlement","zh":"达成和解"},{"focus":"compliance","en":"ensure compliance","zh":"确保合规"},{"focus":"binding","en":"a legally binding agreement","zh":"具有法律约束力的协议"},{"focus":"termination","en":"early termination of the contract","zh":"提前终止合同"}]},{"track":"vantage","title":"2 财务与商业分析","rows":[{"focus":"turnover","en":"increase annual turnover","zh":"提高年度营业额"},{"focus":"margin","en":"improve the profit margin","zh":"提高利润率"},{"focus":"assets","en":"manage company assets","zh":"管理公司资产"},{"focus":"depreciation","en":"calculate depreciation","zh":"计算折旧"},{"focus":"expenditure","en":"control expenditure","zh":"控制支出"},{"focus":"credit","en":"extend credit","zh":"提供信用额度"},{"focus":"debt","en":"reduce corporate debt","zh":"减少企业债务"},{"focus":"liquidity","en":"improve liquidity","zh":"改善流动性"},{"focus":"audit","en":"conduct an audit","zh":"开展审计"},{"focus":"forecast","en":"revise the financial forecast","zh":"修订财务预测"}]},{"track":"vantage","title":"3 国际贸易与供应链","rows":[{"focus":"distributor","en":"appoint a distributor","zh":"指定经销商"},{"focus":"consignment","en":"track the consignment","zh":"跟踪托运货物"},{"focus":"customs","en":"clear customs","zh":"办理清关"},{"focus":"tariff","en":"impose a tariff","zh":"征收关税"},{"focus":"freight","en":"pay the freight charges","zh":"支付运费"},{"focus":"insurance","en":"arrange cargo insurance","zh":"办理货运保险"},{"focus":"inspection","en":"conduct an inspection","zh":"开展检验"},{"focus":"inventory","en":"manage inventory","zh":"管理库存"},{"focus":"procurement","en":"streamline procurement","zh":"简化采购流程"},{"focus":"capacity","en":"increase production capacity","zh":"提高生产能力"}]},{"track":"vantage","title":"4 市场战略","rows":[{"focus":"segmentation","en":"market segmentation","zh":"市场细分"},{"focus":"positioning","en":"brand positioning","zh":"品牌定位"},{"focus":"penetration","en":"increase market penetration","zh":"提高市场渗透率"},{"focus":"strategy","en":"implement a strategy","zh":"实施战略"},{"focus":"retention","en":"improve customer retention","zh":"提高客户留存率"},{"focus":"benchmark","en":"establish a benchmark","zh":"建立基准"},{"focus":"competitive","en":"maintain a competitive advantage","zh":"保持竞争优势"},{"focus":"distribution","en":"expand distribution channels","zh":"扩大分销渠道"},{"focus":"campaign","en":"launch a marketing campaign","zh":"启动营销活动"},{"focus":"sustainable","en":"achieve sustainable growth","zh":"实现可持续增长"}]},{"track":"vantage","title":"5 管理与组织","rows":[{"focus":"productivity","en":"improve productivity","zh":"提高生产率"},{"focus":"efficiency","en":"improve operational efficiency","zh":"提高运营效率"},{"focus":"delegation","en":"effective delegation of tasks","zh":"有效分配任务"},{"focus":"assessment","en":"conduct a risk assessment","zh":"开展风险评估"},{"focus":"resources","en":"allocate resources","zh":"分配资源"},{"focus":"recruitment","en":"develop a recruitment strategy","zh":"制定招聘策略"},{"focus":"appraisal","en":"conduct a performance appraisal","zh":"开展绩效考核"},{"focus":"restructure","en":"restructure the business","zh":"重组企业"},{"focus":"implement","en":"implement a new policy","zh":"实施新政策"},{"focus":"objectives","en":"set business objectives","zh":"设定商业目标"}]}];
const contextCatalogs={};
const contextId=r=>r.id||r.focus;
const contextTerm=r=>r.blank||r.focus;
const contextZh=r=>typeof r.zh==="string"&&/[\u3400-\u9fff]/.test(r.zh)&&!/(中文释义待补|暂无释义|释义待补)/.test(r.zh);
const simpleTokens=e=>G?.tokens(e)||String(e||"").match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g)||[];
const contextBasic=new Set("hello hi i you he she it we they me him her us them my your am is are be was were have has had do did does a an the can will shall may would should could to of for on in at with and or but this that these those what when where who how why very not no yes".split(" "));
const pickBlank=e=>[...simpleTokens(e)].sort((a,b)=>Number(contextBasic.has(key(a)))-Number(contextBasic.has(key(b)))||b.length-a.length)[0]||e;
function contextCatalog(track){
 if(contextCatalogs[track])return contextCatalogs[track];
 const stages=contextStages.filter(s=>s.track===track).map(s=>({...s,kind:"core"})),corpus=fullCorpora[track];
 if(!corpus)return {stages,words:0,wordContexts:0,isolated:0,phrases:0,translatedPhrases:0,missingPhraseZh:0,missingWords:0,numbered:0,readings:0};
 const pool=ordered(corpus.words),curated=new Map(stages.flatMap(s=>s.rows).map(r=>[r.focus,r])),phrases=allPhrases(track),numbered=corpus.common900||[],phraseIndex=new Map(),phraseKey=e=>key(e).replace(/[.!?。！？]+$/,"");
 for(const p of phrases){if(!contextZh(p)||simpleTokens(p.en).length<2)continue;for(const token of simpleTokens(p.en)){const k=key(token),old=phraseIndex.get(k);if(!old||simpleTokens(p.en).length<simpleTokens(old.en).length)phraseIndex.set(k,p)}}
 let wordContexts=0,isolated=0;const extra=[],basics=[];
 for(const w of pool){if(curated.has(w.id)){wordContexts++;continue}
  const ex=w.example,sourceExample=Array.isArray(ex)&&contextZh({zh:ex[1]})&&simpleTokens(ex[0]).length>=2&&simpleTokens(ex[0]).some(x=>key(x)===w.id)?{en:ex[0],zh:ex[1]}:null,p=sourceExample||phraseIndex.get(w.id);
  let r;
  if(p){wordContexts++;r={focus:w.id,en:p.en,zh:p.zh,meaning:w.zh,source:w.source,blank:w.id}}
  else if(simpleTokens(w.en).length>1){r={focus:w.id,en:w.en,zh:w.zh,meaning:w.zh,source:w.source,blank:pickBlank(w.en),standalonePhrase:true}}
  else{isolated++;r={focus:w.id,en:w.en,zh:w.zh,meaning:w.zh,source:w.source,blank:pickBlank(w.en),isolated:true}}
  (contextBasic.has(w.id)?basics:extra).push(r);
 }
 function groupRows(rows,title,kind,size=100){for(let i=0;i<rows.length;i+=size)stages.push({track,title:title+" "+(Math.floor(i/size)+1),kind,rows:rows.slice(i,i+size)})}
 groupRows(extra,"BEC 资料词汇","words");
 const numberedKeys=new Set(numbered.filter(contextZh).map(p=>phraseKey(p.en))),bilingual=phrases.filter(p=>contextZh(p)&&!numberedKeys.has(phraseKey(p.en)));
 const rowsOf=(p,id)=>({id,focus:p.en,en:p.en,zh:p.zh,meaning:p.zh,blank:pickBlank(p.en),source:p.source,phrase:true,number:p.number});
 groupRows(bilingual.map(p=>rowsOf(p,"phrase:"+phraseKey(p.en))),"BEC 原资料短语与句型","phrases");
 groupRows(numbered.filter(contextZh).map(p=>rowsOf(p,"900:"+p.number)),"900句 · 原文跟读与翻译","common900");
 groupRows(basics,"基础词汇补全","words");
 const report={stages,words:pool.length,wordContexts,isolated,standalonePhrases:pool.length-wordContexts-isolated,phrases:phrases.length,translatedPhrases:phrases.filter(contextZh).length,missingPhraseZh:phrases.filter(p=>!contextZh(p)).length,missingWords:corpus.pending?.length||0,numbered:numbered.length,numberedReady:numbered.filter(contextZh).length,readings:corpus.readings?.length||0};
 contextCatalogs[track]=report;return report;
}
function contextData(track,t){
 const {stages}=contextCatalog(track),mastered=t.contextMastered||{};
 const stage=stages.find(s=>s.rows.some(r=>!mastered[contextId(r)]))||stages[stages.length-1];
 return {stages,stage,mastered,complete:stages.every(s=>s.rows.every(r=>mastered[contextId(r)]))};
}
const unitTypes=[
 ["becSpeak","跟读","听示范，开口跟读","♪"],
 ["becFill","选词填空","把重点词放进搭配","▤"],
 ["becChoice","选择正确翻译","认识商务词义","✓"],
 ["becTranslate","翻译与拼句","组合词块或手动输入","≋"],
 ["becDialogue","商务情景对话","在实际场景中应用","◇"],
 ["becListen","听力听写","听音、拼句或输入","◉"],
 ["becRecall","中文回忆英文","主动回忆表达","↻"]
];
const unitTypeKeys=new Set(unitTypes.map(x=>x[0]));
const unitKind=q=>q.unitType||q.type;
function initUnit(s){
 if(!s?.contextVersion||!s.queue?.length||s.kind==="wrong"||!s.queue.every(q=>q.context&&unitTypeKeys.has(unitKind(q))))return false;
 if(s.unitMode)return true;
 const oldIndex=s.index||0;
 for(const [i,q] of s.queue.entries()){q.unitType=unitKind(q);q.unitDone=i<oldIndex}
 if(s.queue[oldIndex]&&s.feedback)s.queue[oldIndex].unitFeedback=s.feedback;
 s.unitMode=1;s.unitActive="menu";s.feedback=null;s.unitPairs=null;s.unitMatched={};return true;
}
function unitStats(s,type){
 const list=(s?.queue||[]).filter(q=>unitKind(q)===type),base=list.filter(q=>!q.retry);
 return {total:base.length,done:base.filter(q=>q.unitDone).length,remaining:list.filter(q=>!q.unitDone).length,complete:base.length>0&&list.every(q=>q.unitDone)};
}
function unitComplete(s){return unitTypes.every(([type])=>unitStats(s,type).complete)}
function unitStash(s){const q=s?.queue?.[s.index];if(s&&unitTypeKeys.has(s.unitActive)&&q&&!q.unitDone)q.unitFeedback=s.feedback||null;if(s)s.feedback=null}
function unitSelect(s,type){
 unitStash(s);
 if(type==="pair"&&unitComplete(s)){s.unitActive="pair";return true}
 if(!unitTypeKeys.has(type))return false;
 const i=s.queue.findIndex(q=>unitKind(q)===type&&!q.unitDone);
 if(i<0)return false;
 s.unitActive=type;s.index=i;s.feedback=s.queue[i].unitFeedback||null;return true;
}
function unitAdvance(s,q,wrong){
 if(wrong){const clone=bankQuestion(q);clone.retry=true;clone.unitType=unitKind(q);clone.unitDone=false;delete clone.unitFeedback;s.queue.push(clone)}
 q.unitDone=true;delete q.unitFeedback;s.feedback=null;
 const i=s.queue.findIndex(x=>unitKind(x)===s.unitActive&&!x.unitDone);
 if(i>=0){s.index=i;s.feedback=s.queue[i].unitFeedback||null}else{s.unitLast=s.unitActive;s.unitActive="menu"}
}
function unitPairs(s){
 if(s.unitPairs)return s.unitPairs;
 const seenEn=new Set(),seenZh=new Set(),rows=[];
 for(const q of s.queue){if(q.retry||unitKind(q)!=="becSpeak")continue;const r=q.context,en=clean(r.en),zh=clean(r.zh);
  if(!en||!zh||seenEn.has(key(en))||seenZh.has(key(zh)))continue;seenEn.add(key(en));seenZh.add(key(zh));rows.push({id:String(rows.length),en,zh,wordId:q.id})}
 s.unitPairs=rows;return rows
}
function unitPairMatch(s,left,right){if(left!==right)return false;s.unitMatched??={};s.unitMatched[left]=true;return true}
function contextLesson(pool,t,track,review=false,batchSize=BATCH,subset=null){
 let {stages,stage,mastered,complete}=contextData(track,t); if(subset){stages=stages.filter(x=>x.kind===subset);stage=stages.find(x=>x.rows.some(r=>!mastered[contextId(r)]))||stages.at(-1);complete=!stage||stages.every(x=>x.rows.every(r=>mastered[contextId(r)]))} const known=stages.flatMap(s=>s.rows),due=new Set(A.dueIds(t));
 const fresh=review||complete?[]:stage.rows.filter(r=>!mastered[contextId(r)]).slice(0,batchSize);
 const stored=Object.values(t.contextItems||{}),repeat=(review?[...new Map([...stored,...known.filter(r=>mastered[contextId(r)])].map(r=>[contextId(r),r])).values()]:stored).filter(r=>mastered[contextId(r)]&&due.has(contextId(r))&&!fresh.some(f=>contextId(f)===contextId(r))).slice(0,review?batchSize:2);
 const batch=[...fresh,...(subset?repeat.filter(r=>known.some(x=>contextId(x)===contextId(r))):repeat)];if(!batch.length)return null;
 const words=batch.map(r=>{const base=pool.find(w=>w.id===r.focus),g=G?.lookup(r.focus)||{};return {...(base||{}),id:contextId(r),en:r.focus,zh:r.meaning||base?.zh||g.zh||r.zh,ph:g.ipa||base?.ph||"",example:[r.en,r.zh]}});
 const queue=[];
 for(const type of ["becSpeak","becFill","becChoice","becTranslate","becDialogue","becListen","becRecall"]){
  for(const r of batch){const other=batch.filter(x=>contextId(x)!==contextId(r));const backup=known.filter(x=>contextId(x)!==contextId(r)&&x.phrase===r.phrase&&!other.some(y=>contextId(y)===contextId(x)));
   const decoys=[...other,...backup].slice(0,3);queue.push({type,id:contextId(r),context:r,decoys});}
 }
 return {contextVersion:2,baseTotal:queue.length,contextStage:review?"智能复习":stage.title,contextNew:fresh,words,newIds:fresh.map(contextId),queue,index:0,correct:0,attempts:0,retries:0,feedback:null,review,track,started:Date.now(),missed:{},advanced:true,mixed:true,phraseVersion:1};
}

const examples={
hello:["Hello, I am Alex.","你好，我叫Alex。"],work:["I work in Shanghai.","我在上海工作。"],office:["The office is open today.","办公室今天开放。"],meeting:["The meeting starts at nine.","会议九点开始。"],email:["Please check your email.","请查看你的电子邮件。"],customer:["The customer needs help.","客户需要帮助。"],price:["Please confirm the price.","请确认价格。"],quotation:["Please send me the quotation.","请把报价单发给我。"],contract:["We need to sign the contract.","我们需要签署合同。"],invoice:["Please send me the invoice.","请把发票发给我。"],payment:["We received the payment today.","我们今天收到了款项。"],service:["The service starts next week.","服务下周开始。"],order:["Please confirm the order.","请确认订单。"],report:["I have finished the report.","我已经完成了报告。"],discount:["Can we get a discount?","我们可以获得折扣吗？"],renewal:["The renewal is due next month.","续约下个月到期。"],budget:["We need to check the budget.","我们需要核对预算。"],supplier:["Please contact the supplier.","请联系供应商。"],delivery:["The delivery is on Monday.","周一交付。"],profit:["The company made a profit.","公司实现了盈利。"]
};
const key=s=>String(s||"").normalize("NFKC").toLowerCase().replace(/[‘’]/g,"'").replace(/\s+/g," ").trim();
const clean=s=>String(s||"").replace(/\s+/g," ").trim();
const valid=w=>w&&w.id&&/[a-z]/i.test(w.id)&&/[\u3400-\u9fff]/.test(w.zh)&&!/(中文释义待补|暂无释义|释义待补)/.test(w.zh);
function normalize(rows){const map=new Map();for(const r of rows||[]){let w={id:key(r.en),en:clean(r.en),zh:clean(r.zh),example:r.example||examples[key(r.en)],source:r.source||[],ph:r.ph||"",aliases:r.aliases||[]};if(valid(w)&&!map.has(w.id))map.set(w.id,w)}return [...map.values()]}
function ordered(rows){const a=normalize(rows),rank=new Map();priority.forEach((w,i)=>{if(!rank.has(w))rank.set(w,i)});return a.sort((x,y)=>(rank.get(x.id)??99999)-(rank.get(y.id)??99999)||x.en.length-y.en.length||x.en.localeCompare(y.en))}
function day(offset=0){let d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
function blank(){return{selected:"preliminary",tracks:{preliminary:{learned:{},lessons:[],wrong:{}},vantage:{learned:{},lessons:[],wrong:{}}},active:null}}
function load(storage){try{let s=JSON.parse(storage.getItem(STORE));if(s?.tracks?.preliminary?.learned&&s?.tracks?.vantage?.learned)return s}catch(_){}return blank()}
function daily(s,d=day()){return Object.values(s.tracks).flatMap(t=>t.lessons).filter(x=>x.day===d&&!x.review).length}
function streak(s){let n=0,start=daily(s)?0:-1;while(daily(s,day(start-n)))n++;return n}
function xp(s){return Object.values(s.tracks).flatMap(t=>t.lessons).reduce((n,l)=>n+l.xp,0)}
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function shuffled(list,seed){let a=list.slice(),r=hash(seed)||1;for(let i=a.length-1;i>0;i--){r^=r<<13;r^=r>>>17;r^=r<<5;const j=(r>>>0)%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}

// Original business collocations; each phrase has a natural example.
const phraseGroups={
 preliminary:[
 ["初次见面",["nice to meet you","很高兴认识你","Nice to meet you, too."],["work for","为……工作","I work for a software company."],["my name is","我的名字是……","My name is Alex."]],
 ["安排会议",["make an appointment","预约","Can I make an appointment?"],["attend a meeting","参加会议","I will attend a meeting."],["send a meeting link","发送会议链接","Please send a meeting link."]],
 ["询价与报价",["ask for a quotation","索取报价单","I would like to ask for a quotation."],["include tax","含税","Does the price include tax?"],["offer a discount","提供折扣","We can offer a discount."]],
 ["合同确认",["sign a contract","签署合同","We need to sign a contract."],["confirm the amount","确认金额","Please confirm the amount."],["check the details","核对明细","I will check the details."]],
 ["开票与回款",["issue an invoice","开具发票","Could you issue an invoice?"],["make a payment","付款","We will make a payment tomorrow."],["check the payment","核对回款","I will check the payment."]],
 ["续约服务",["renew the contract","续签合同","We need to renew the contract."],["expire next month","下个月到期","The service will expire next month."],["send a quotation","发送报价单","I will send a quotation."]],
 ["验收与交付",["arrange a test","安排测试","We can arrange a test."],["deliver the goods","交付货物","We will deliver the goods on Monday."],["confirm the results","确认结果","Please confirm the results."]],
 ["邮件沟通",["reply to an email","回复邮件","I will reply to an email."],["attach a file","添加附件","Please attach a file."],["keep in touch","保持联系","Let's keep in touch."]],
 ["办公协作",["check with finance","与财务确认","I will check with finance."],["follow up","跟进","I will follow up tomorrow."],["prepare a report","准备报告","We need to prepare a report."]],
 ["客户服务",["solve a problem","解决问题","We can solve a problem together."],["provide support","提供支持","We provide support to clients."],["answer a question","回答问题","May I answer a question?"]]],
 vantage:[
 ["付款条款协商",["extend the payment period","延长付款期限","Could we extend the payment period?"],["make an advance payment","支付预付款","We can make an advance payment."],["revise the schedule","修订时间表","We will revise the schedule."]],
 ["续约谈判",["review the pricing","审查定价","We need to review the pricing."],["provide a breakdown","提供分项明细","Could you provide a breakdown?"],["negotiate the terms","协商条款","We are ready to negotiate the terms."]],
 ["交付延期",["meet the deadline","按时完成","We are working to meet the deadline."],["manage the risk","管理风险","We need to manage the risk."],["provide an update","提供进展更新","Please provide an update."]],
 ["商务往来",["reach an agreement","达成协议","We hope to reach an agreement."],["raise a concern","提出疑虑","I would like to raise a concern."],["follow up on the proposal","跟进方案","I will follow up on the proposal."]]]
};
const fullCorpora={};
function setCorpus(track,corpus){delete contextCatalogs[track];fullCorpora[track]=corpus||{words:[],phrases:[],readings:[],pending:[]};return fullCorpora[track]}
function allPhrases(track){const map=new Map();for(const x of [...(fullCorpora[track]?.phrases||[]),...phraseGroups[track].flatMap(([theme,...list])=>list.map(([en,zh,example])=>({id:en,en,zh,example,theme,source:["基础商务专项"]})))]){let k=key(x.id||x.en).replace(/[.!?。！？]+$/,"");if(!map.has(k))map.set(k,{...x,id:k});else{let v=map.get(k);if(!v.zh&&x.zh)v.zh=x.zh;if(!v.example&&x.example)v.example=x.example;v.source=[...new Set([...(v.source||[]),...(x.source||[])])];}}return [...map.values()]}
function sourceMix(list,n){const groups=new Map();for(const x of list){const k=x.source?.[0]||x.theme||"资料";if(!groups.has(k))groups.set(k,[]);groups.get(k).push(x)}const iter=[...groups.values()];let out=[];while(out.length<n&&iter.some(x=>x.length))for(const l of iter){if(l.length&&out.length<n)out.push(l.shift())}return out}
function readingState(t){return t.readings??={}}
function addReadings(s,t,track,count=1){const items=(fullCorpora[track]?.readings||[]).filter(x=>!readingState(t)[x.id]);const selected=items.slice(0,count);for(const reading of selected)s.queue.push({type:"reading",id:reading.id,reading});return selected.length}

function phraseState(t){return t.phrases??={learned:{},wrong:{},memory:{}}}
function commonState(t){return t.common900??={learned:{},wrong:{},memory:{}}}
function addCommon900(s,t,size=5){const all=fullCorpora.preliminary?.common900||[],m=commonState(t);const due=new Set(A.dueIds(m));let fresh=all.filter(x=>!m.learned[x.id]).slice(0,size),repeats=all.filter(x=>due.has(x.id)&&!fresh.some(f=>f.id===x.id)).slice(0,Math.min(2,size));if(!fresh.length&&!repeats.length)repeats=all.slice(0,size);const batch=[...fresh,...repeats];s.phraseIds=batch.map(x=>x.id);s.phraseNew=fresh.map(x=>x.id);s.phraseMissed={};for(const item of batch)s.queue.push({type:"phraseLearn",id:item.id,phrase:item});for(const item of batch)s.queue.push({type:item.zh?"phraseBuild":"phraseListen",id:item.id,phrase:item});for(const item of batch)s.queue.push({type:"phraseDictation",id:item.id,phrase:item});for(const item of batch)s.queue.push({type:"speak",id:item.id,phrase:item,target:item.en});return batch.length}
function themeFor(track,index){return phraseGroups[track][index%phraseGroups[track].length][0]}
function phraseSession(){return {words:[],queue:[],index:0,review:true,newIds:[],correct:0,attempts:0,retries:0,feedback:null,missed:{},started:Date.now()}}
function addPhrases(s,t,track,index,mode="lesson",size=5){
 if(s.phraseVersion)return;s.phraseVersion=1;if(mode==="lesson"&&(s.index>0||s.feedback))return;
 const memory=phraseState(t),all=allPhrases(track),due=new Set(A.dueIds(memory));
 const current=all.filter(x=>x.theme===themeFor(track,index)),fresh=mode==="review"?[]:sourceMix(all.filter(x=>!memory.learned[x.id]),size);
 let repeated=all.filter(x=>due.has(x.id)&&!fresh.some(f=>f.id===x.id)).sort((a,b)=>memory.memory[a.id].due.localeCompare(memory.memory[b.id].due)).slice(0,mode==="review"?size:2);
 if(mode==="phrases"&&!fresh.length&&!repeated.length)repeated=current;
 const block=[];const push=(phrase,type)=>block.push({type,phrase,id:phrase.id});
 for(const x of fresh)push(x,"phraseLearn");
 for(const x of fresh.filter(x=>x.zh))push(x,"phraseMeaning");
 for(const x of [...fresh,...repeated].filter(x=>x.zh))push(x,"phraseBuild");
 for(const x of [...fresh,...repeated])push(x,"phraseListen");
 s.phraseIds=[...fresh,...repeated].map(x=>x.id);s.phraseNew=fresh.map(x=>x.id);s.phraseMissed={};
 // Introduce short phrases between vocabulary rounds, rather than adding a long separate lecture.
 if(mode==="lesson"&&s.index===0&&!s.feedback){const first=Math.min(5,s.queue.length);s.queue.splice(first,0,...block.splice(0,fresh.length));const midpoint=Math.min(s.queue.length,first+fresh.length+4);s.queue.splice(midpoint,0,...block.splice(0,fresh.filter(x=>x.zh).length));s.queue.push(...block)}else s.queue.push(...block);
}
function finishPhrases(s,t){if(!s.phraseIds?.length)return;const memory=s.kind==="common900"?commonState(t):phraseState(t);for(const id of s.phraseIds){const missed=!!s.phraseMissed?.[id];A.update(memory,id,missed);if(!missed)delete memory.wrong[id]}for(const id of s.phraseNew||[])memory.learned[id]=true}

function addAdvanced(s,track,index,kind="lesson"){
 if(s.advanced)return;
 const sample=s.words.find(w=>Array.isArray(w.example)&&w.example[0]&&w.example[0].trim().split(/\s+/).length<=12)||s.words[0];
 if(kind==="speaking"){s.queue=s.words.map(w=>({type:"speak",id:w.id,target:w.example?.[0]||w.en}));}
 else if(kind==="dialogue"){s.queue=[];}
 else if(!s.review&&sample)s.queue.push({type:"speak",id:sample.id,target:sample.example?.[0]||sample.en});
 if(kind==="dialogue"||kind==="lesson"&&!s.review){
  const scene=A.sceneFor(track,index);
  const turns=kind==="lesson"?[scene.turns[index%scene.turns.length]]:scene.turns;turns.forEach((turn,i)=>s.queue.push({type:"dialogue",id:sample?.id||"",scene:scene.title,role:scene.role,turn,i,total:turns.length}));
 }
 s.advanced=true;
}
function addMixed(s,track,index){
 if(s.mixed||s.review||!s.words.length)return;s.mixed=true;const id=s.words[0].id;
 const pairs=s.words.filter((w,i,a)=>a.findIndex(x=>key(x.zh)===key(w.zh))===i).slice(0,5);
 if(pairs.length>=2)s.queue.push({type:"pair",id,pairs:pairs.map(w=>({en:w.en,zh:w.zh,id:w.id}))});
 if(s.layout2)return;const turn=A.sceneFor(track,index).turns[0],target=turn[2],translation=turn[3];
 const parts=target.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g)||[];
 const focus=parts.filter(x=>x.length>=4).sort((a,b)=>b.length-a.length)[0];
 if(focus)s.queue.push({type:"fill",id,target:target.replace(focus,"____"),right:focus,options:[focus,...["meeting","office","payment","tomorrow","confirm"].filter(x=>key(x)!==key(focus)&&!parts.some(p=>key(p)===key(x))).slice(0,3)],translation});
 s.queue.push({type:"listenSentence",id,target,translation});
 const lessons=[["Please send the invoice.","请|发送|发票"],["The meeting starts at nine.","会议|九点|开始"],["I work in Shanghai.","我|在|上海|工作"],["Please confirm the price.","请|确认|价格"],["We need a new contract.","我们|需要|一份|新合同"],["The service starts next week.","服务|下周|开始"],["We received the payment.","我们|收到了|款项"]];
 const tr=lessons[index%lessons.length];s.queue.push({type:"translate",id,target:tr[0],parts:tr[1].split("|"),right:tr[1].replaceAll("|","")});
}
function lesson(pool,t,review=false,batchSize=BATCH){
 const due=new Set(A.dueIds(t));
 const dueList=pool.filter(w=>due.has(w.id)).sort((a,b)=>t.memory[a.id].due.localeCompare(t.memory[b.id].due)||(t.wrong[b.id]||0)-(t.wrong[a.id]||0));
 const fresh=review?[]:pool.filter(w=>!t.learned[w.id]).slice(0,batchSize);
 const repeats=review?dueList.slice(0,batchSize):dueList.filter(w=>!fresh.some(x=>x.id===w.id)).slice(0,2);
 const batch=[...fresh,...repeats];
 if(!batch.length)return null;
 const queue=[];
 for(const w of fresh){queue.push({type:"learn",id:w.id});queue.push({type:"meaning",id:w.id})}
 for(const [i,w] of shuffled(fresh,"interleave"+fresh.map(x=>x.id).join("|")).entries()){queue.push({type:i%2===0?"listen":/^[a-z]{2,12}$/i.test(w.en)?"wordBuild":"spell",id:w.id})}
 for(const w of repeats){queue.push({type:"listen",id:w.id});queue.push({type:"spell",id:w.id})}
 const sample=fresh.find(w=>Array.isArray(w.example)&&w.example[0]?.trim().split(/\s+/).length>=3&&w.example[0]?.trim().split(/\s+/).length<=12&&w.example[1]);
 if(sample)queue.push({type:"sentence",id:sample.id});
 return {layout2:true,words:batch,newIds:fresh.map(w=>w.id),queue,index:0,firstTotal:queue.filter(q=>q.type!=="learn").length,correct:0,attempts:0,retries:0,feedback:null,review,track:"",started:Date.now(),missed:{}};
}
function distractors(w,pool,type,seed){
 const field=type==="meaning"?"zh":"en",right=w[field],decoys=[],seen=new Set([key(right)]);
 for(const x of shuffled(pool,seed)){let v=x[field];if(x.id===w.id||seen.has(key(v)))continue;seen.add(key(v));decoys.push(v);if(decoys.length===3)break}
 return shuffled([right,...decoys],seed+"options")
}
function questionAnswer(q,w){return q.type==="fill"||q.type==="translate"?q.right:q.type==="listenSentence"?q.target:q.type==="dialogue"?q.turn[2]:q.type==="speak"?q.target:q.type==="meaning"?w.zh:q.type==="sentence"?w.example[0].trim().replace(/\s+/g," "):w.en}
function same(a,b){return key(a).replace(/[.!?,;:]+$/,"")===key(b).replace(/[.!?,;:]+$/,"")}

function cardDirection(s,q,w){
 if(q.type==="meaning"||q.type==="phraseMeaning")return "zh";
 if(q.type==="spell")return "en";
 if(!w.zh)return "listen";
 if(!q.direction)q.direction=s.queue.slice(0,s.index).filter(x=>x.type==="learn"||x.type==="phraseLearn").length%2?"en":"zh";
 return q.direction;
}
const cardNorm=v=>key(v).replace(/[\s\p{P}\p{S}]/gu,"");
function cardMatch(value,right,dir,isWord=false){
 if(!String(value).trim()||!String(right).trim())return false;
 if(dir!=="zh")return same(value,right)||A.score(right,value).value===100;
 const v=cardNorm(value),r=cardNorm(right);if(!v)return false;if(v===r)return true;
 if(isWord){const options=String(right).replace(/\b(?:n|v|adj|adv|pron|prep|conj|num|vt|vi)\.?\s*/gi,"").replace(/[（(][^）)]*[）)]/g,"").split(/[；;、，,\/\n]/).map(cardNorm).filter(Boolean);return options.includes(v)}
 return false;
}

const isDualCard=q=>["learn","phraseLearn","meaning","phraseMeaning","spell"].includes(q?.type);
const strictText=q=>isDualCard(q)||["phraseDictation","translate","contextFill","contextListen","contextRecall"].includes(q?.type);
function speechPassed(target,f){if(f?.assessment)return f.ok===true&&f.right===target;if(!f?.ok||!f.recognized)return false;const r=A.score(target,f.recognized);return r.words.length>0&&r.missed.length===0&&r.extras.length===0}
function typedPassed(s,q,w){const dir=cardDirection(s,q,w),right=dir==="zh"?w.zh:w.en;return !!s.feedback?.ok&&cardMatch(s.feedback.value,right,dir,!q.phrase)}
function dualPassed(s,q,w){return typedPassed(s,q,w)||speechPassed(w.en,q.cardSpeech)}
function speechDeferred(f){return f?.deferred===true&&!f.ok}
function checkedMistake(s,q){
 const typed=s.feedback,spoken=q?.cardSpeech;
 return !!((typed?.ok===false&&!typed.deferred&&!typed.skipped&&String(typed.value??"").trim())||(spoken?.ok===false&&!spoken.deferred&&!spoken.skipped&&String(spoken.recognized||"").trim()));
}
function dualCanAdvance(s,q,w){return dualPassed(s,q,w)||checkedMistake(s,q)}
function canAdvanceAfterCheck(s,q,w){
 if(q.type==="becSpeak"||q.type==="becRecall")return !!s.feedback?.ok||speechPassed(q.type==="becSpeak"?q.context.en:q.context.focus,q.cardSpeech)||checkedMistake(s,q);
 if(isDualCard(q)||q.type==="speak")return dualCanAdvance(s,q,w);
 if(q.type==="pair")return !!q.pairMistake||q.done?.length===q.pairs?.length;
 if(q.type==="reading")return true;
 return !!s.feedback?.ok||checkedMistake(s,q);
}
function deferSpeech(s,t,q,w){const k=key(q.target);t.speechPending??={};s.deferredSpeech??={};t.speechPending[k]={target:q.target,phrase:q.phrase||null,id:w?.id||q.id,ts:Date.now(),count:(t.speechPending[k]?.count||0)+1};s.deferredSpeech[k]=true;return {deferred:true,ok:false,right:q.target}}
function resolveSpeech(s,t,target){const k=key(target);if(t.speechPending)delete t.speechPending[k];if(s.deferredSpeech)delete s.deferredSpeech[k]}
function pendingSpeechQuestions(t,limit=10){return Object.values(t.speechPending||{}).sort((a,b)=>a.ts-b.ts).slice(0,limit).map(x=>({type:"speak",id:x.id||key(x.target),target:x.target,phrase:x.phrase||undefined,coach:true,pending:true}))}
const bankOf=t=>t.errorBank??={};
const bankLabels={becSpeak:"语音跟读",becFill:"图片选词填空",becChoice:"词汇翻译选择",becTranslate:"短语翻译拼词",becDialogue:"商务情景对话",becListen:"听力拼句",becRecall:"中文回忆英文",contextFill:"商务搭配填空",contextListen:"听音填词",contextRecall:"中文转英文",phraseLearn:"短语翻译",phraseMeaning:"短语释义",phraseBuild:"短语拼句",phraseListen:"听音拼句",phraseDictation:"听写",learn:"单词翻译",meaning:"单词释义",spell:"拼写",listen:"听音识词",wordBuild:"单词拼写",sentence:"商务句子",speak:"跟读识别",dialogue:"商务对话",fill:"选择填空",translate:"句子翻译",listenSentence:"听句子拼句"};
function bankQuestion(q){
 const copy=JSON.parse(JSON.stringify(q));
 for(const name of ["cardSpeech","draft","reveal","lastMode","done","retry","bankId","pairMistake","inputMode","unitDone","unitFeedback"])delete copy[name];
 return copy;
}
function bankKey(q,w){
 return JSON.stringify([q.type,q.id||w?.id||"",q.direction||"",q.context?.en||q.phrase?.en||q.turn?.[0]||(!isDualCard(q)?q.target:"")||"",q.right||""]);
}
function putBankError(s,t,q,w){
 const bank=bankOf(t),id=q.bankId||bankKey(q,w);
 let row=bank[id];
 if(!row)row=bank[id]={id,question:bankQuestion(q),word:JSON.parse(JSON.stringify(w||{})),wrongCount:0,cleanPasses:0,lastWrong:0,mastered:false};
 row.wrongCount++;row.lastWrong=Date.now();row.cleanPasses=0;row.mastered=false;
 if(s.kind==="wrong"){s.bankFailed??={};s.bankFailed[id]=true}
 return row;
}
function bankRows(t,history=false){
 return Object.values(bankOf(t)).filter(r=>history||!r.mastered).sort((a,b)=>Number(a.mastered)-Number(b.mastered)||(a.lastPracticed||0)-(b.lastPracticed||0)||b.wrongCount-a.wrongCount||b.lastWrong-a.lastWrong);
}
function bankLabel(r){const q=r.question,w=r.word;return q.context?.focus||q.phrase?.en||q.target||q.turn?.[2]||w.en||q.id||"商务练习";}
function bankSession(rows,track){
 const s=phraseSession();s.track=track;s.kind="wrong";s.bankIds=rows.map(r=>r.id);s.bankFailed={};const words=new Map();
 for(const r of rows){const q=bankQuestion(r.question);q.bankId=r.id;q.retry=true;s.queue.push(q);if(r.word?.id&&!words.has(r.word.id))words.set(r.word.id,r.word)}
 s.words=[...words.values()];
 return s;
}
function bankFinish(s,t){
 if(s.kind!=="wrong")return;
 for(const id of new Set(s.bankIds||[])){const r=bankOf(t)[id];if(!r)continue;r.lastPracticed=Date.now();if(!s.bankFailed?.[id]){r.cleanPasses=(r.cleanPasses||0)+1;r.mastered=r.cleanPasses>=2}}
}
function seedLegacyErrors(t,track,pool){
 const bank=bankOf(t),before=Object.keys(bank).length,known=[...contextData(track,t).stages.flatMap(x=>x.rows),...Object.values(t.contextItems||{})];
 const already=(id)=>Object.values(bank).some(r=>r.question.id===id);
 const insert=(q,w,n)=>{if(!n||already(q.id))return;const id=bankKey(q,w);bank[id]={id,question:bankQuestion(q),word:JSON.parse(JSON.stringify(w)),wrongCount:n,cleanPasses:0,lastWrong:0,mastered:false};};
 for(const [id,n] of Object.entries(t.wrong||{})){
  if(!(n>0))continue;const row=known.find(r=>r.focus===id),w=pool.find(x=>x.id===id);
  if(row){const g=G?.lookup(id)||{};insert({type:"contextFill",id,context:row},w||{id,en:id,zh:g.zh||row.zh,ph:g.ipa||""},n)}
  else if(w)insert({type:"spell",id},w,n);
 }
 for(const [items,m] of [[allPhrases(track),t.phrases],[fullCorpora[track]?.common900||[],t.common900]])for(const [id,n] of Object.entries(m?.wrong||{})){
  const p=items.find(x=>x.id===id);if(p&&n>0)insert({type:p.zh?"phraseBuild":"phraseDictation",id,phrase:p},p,n)
 }
 return Object.keys(bank).length!==before;
}
function noteMistake(s,t,q,w){putBankError(s,t,q,w);s.retries++;if(q.phrase){const m=q.phrase.number?commonState(t):phraseState(t);s.phraseMissed??={};s.phraseMissed[q.phrase.id]=true;m.wrong[q.phrase.id]=(m.wrong[q.phrase.id]||0)+1;}else if(!["dialogue","fill","translate","listenSentence"].includes(q.type)&&w?.id){s.missed??={};s.missed[w.id]=true;t.wrong[w.id]=(t.wrong[w.id]||0)+1;}}
function strictCardAnswer(s,t,q,w,value){const dir=cardDirection(s,q,w),right=dir==="zh"?w.zh:w.en,ok=cardMatch(value,right,dir,!q.phrase);s.attempts++;if(ok)s.correct++;else noteMistake(s,t,q,w);return s.feedback={ok,right,value}}
function typedDiff(right,value,dir){if(dir!=="zh"){const r=A.score(right,value);const mismatch=r.words.filter(x=>x.status!=="matched").map(x=>x.word+(x.heard.length?"（输入："+x.heard.join(" ")+"）":"（遗漏）"));return [...mismatch,...r.extras.map(x=>"多输入："+x)]}const a=Array.from(cardNorm(right)),b=Array.from(cardNorm(value));let start=0,end=0;while(start<Math.min(a.length,b.length)&&a[start]===b[start])start++;while(end<Math.min(a.length,b.length)-start&&a[a.length-1-end]===b[b.length-1-end])end++;const exp=a.slice(start,a.length-end).join(""),got=b.slice(start,b.length-end).join("");return ["参考不同部分："+(exp||"无"),"你的不同部分："+(got||"漏写")]}
function answer(s,t,q,w,value){
 if(isDualCard(q))return strictCardAnswer(s,t,q,w,value);
 if(s.feedback)return s.feedback;
 const activeCard=["learn","phraseLearn","meaning","phraseMeaning","spell"].includes(q.type),dir=activeCard?cardDirection(s,q,w):null;const right=activeCard?(dir==="zh"?w.zh:w.en):q.phrase?(q.type==="phraseMeaning"?q.phrase.zh:q.phrase.en):questionAnswer(q,w),ok=activeCard?cardMatch(value,right,dir,!q.phrase):q.type==="phraseDictation"?A.score(right,value).value===100:same(value,right);
 s.attempts++;if(ok){s.correct++;if(s.review&&!q.phrase&&!["dialogue","fill","translate","listenSentence"].includes(q.type)&&w?.id&&t.wrong[w.id])t.wrong[w.id]--}
 else{noteMistake(s,t,q,w)}
 return s.feedback={ok,right,value};
}
function finish(state,quick=false){
 const s=quick?state.quick:state.active;if(!s||s.index<s.queue.length)return null;const t=state.tracks[s.track];
 const earned=s.kind==="speaking"||s.kind==="dialogue"?10:s.review?10:20;bankFinish(s,t);finishPhrases(s,t);
 const newIds=s.newIds||(!s.review?s.words.map(w=>w.id):[]);
 const item={day:day(),xp:earned,words:s.words.map(w=>w.id),newCount:s.contextVersion?(s.contextNew||[]).filter(r=>!r.phrase).length:newIds.length,phraseCount:s.contextVersion?(s.contextNew||[]).filter(r=>r.phrase).length:s.phraseNew?.length||0,review:s.review||quick,attempts:s.attempts,retries:s.retries,track:s.track,kind:s.kind||"lesson",deferredSpeech:Object.keys(s.deferredSpeech||{}).length};
 if(!quick||s.kind==="review"||s.contextVersion){for(const w of s.words){const missed=!!s.missed?.[w.id];A.update(t,w.id,missed);if(!missed)delete t.wrong[w.id]}for(const id of newIds)if(!s.contextVersion||!s.contextNew?.some(r=>r.phrase&&contextId(r)===id))t.learned[id]=true}
 if(s.contextVersion){t.contextMastered??={};t.contextItems??={};for(const r of s.contextNew||[]){t.contextMastered[contextId(r)]=true;t.contextItems[contextId(r)]=r;if(r.phrase){const m=r.number?commonState(t):phraseState(t),k=r.number?"c900-"+r.number:key(r.en).replace(/[.!?。！？]+$/,"");m.learned[k]=true;A.update(m,k,!!s.missed?.[contextId(r)])}}} t.lessons.push(item);if(quick)state.quick=null;else state.active=null;return item;
}
function mount({host,dialog,preliminary,middle,speak,stop,record,activateMiddle,lookupPron,readingAsset,storage=localStorage}){
 let state=load(storage),pools={},loading={},pool=[],ticket=0,sequence=[],quickMode=false,micCleanup=null;state.settings??={words:5,phrases:5};const session=()=>quickMode?state.quick:state.active;
 const el=(tag,text,cls)=>{let e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
 const add=(parent,tag,text,cls)=>{let e=el(tag,text,cls);parent.append(e);return e};
 const btn=(parent,text,action,cls="lp-btn")=>{let b=add(parent,"button",text,cls);b.type="button";b.onclick=action;return b};
 const save=()=>{try{storage.setItem(STORE,JSON.stringify(state))}catch(e){console.warn("Path progress could not be saved",e);if(dialog.open)status.textContent="浏览器存储不足，进度无法保存。"}};
 const title=dialog.querySelector("#lpTitle"),progress=dialog.querySelector("#lpProgress"),body=dialog.querySelector("#lpBody"),foot=dialog.querySelector("#lpFoot"),status=dialog.querySelector("#lpStatus");
 const levelName=()=>state.selected==="preliminary"?"初级":"中级";
 function renderHome(){
 host.replaceChildren();let track=state.tracks[state.selected],done=track.lessons.filter(l=>!l.review).length,due=A.dueIds(track).length,phraseDue=A.dueIds(phraseState(track)).length,ctx=contextData(state.selected,track),theme=ctx.complete?"商务词汇拓展":ctx.stage.title,active=state.active?.track===state.selected;
 const top=add(host,"div",undefined,"lp-dashboard-top");
 const badge=add(top,"div",undefined,"lp-brand-mark");add(badge,"span","B");add(badge,"b","商务英语");
 const mini=add(top,"div",undefined,"lp-mini-stats");add(mini,"span","🔥 "+streak(state)+" 天");add(mini,"span","✦ "+xp(state)+" XP");
 const switcher=add(host,"div",undefined,"lp-switch");for(let [k,label] of [["preliminary","BEC 初级"],["vantage","BEC 中级"]]){let b=btn(switcher,label,()=>{state.selected=k;save();renderHome()},"lp-toggle");b.setAttribute("aria-pressed",String(k===state.selected))}
 const hero=add(host,"div",undefined,"lp-hero");const heroTop=add(hero,"div",undefined,"lp-hero-top");add(heroTop,"small","第 "+(done+1)+" 关");add(heroTop,"span",daily(state)+"/"+GOAL+" 今日目标");add(hero,"h2",theme);add(hero,"p",state.settings.words+" 个重点词 · 7 个小课 + 趣味连连");
 const meter=add(hero,"div",undefined,"lp-hero-meter");let bar=add(meter,"i");bar.style.width=(Math.min(1,daily(state)/GOAL)*100)+"%";
 btn(hero,active?"继续学习":"开始本关",()=>open(false),"lp-btn lp-hero-button");
 const route=add(host,"div",undefined,"lp-unit-home");const activeUnit=active&&state.active.unitMode?state.active:null;
 for(const [type,label,desc,icon] of unitTypes){const info=activeUnit?unitStats(activeUnit,type):null,b=btn(route,"",()=>open(false,type),"lp-unit-home-card");add(b,"span",icon,"lp-unit-icon");const detail=add(b,"span",undefined,"lp-unit-home-label");add(detail,"b",label);add(detail,"small",info?.complete?"已完成":info&&info.done?info.done+"/"+info.total+" · 可继续":desc);add(b,"span",info?.complete?"✓":"›","lp-unit-state");b.disabled=!!info?.complete}
 const match=btn(route,"",()=>open(false,"pair"),"lp-unit-home-card lp-unit-match-home");add(match,"span","↔","lp-unit-icon");const matchLabel=add(match,"span",undefined,"lp-unit-home-label");add(matchLabel,"b","趣味连连");add(matchLabel,"small",activeUnit&&unitComplete(activeUnit)?"已解锁 · 中英配对":"完成七个小课解锁");add(match,"span",activeUnit&&unitComplete(activeUnit)?"›":"🔒","lp-unit-state");match.disabled=!(activeUnit&&unitComplete(activeUnit));
 const nextUnit=add(host,"div",undefined,"lp-next-unit");add(nextUnit,"span","下一关");add(nextUnit,"b",ctx.complete?"资料拓展":(ctx.stages[ctx.stages.indexOf(ctx.stage)+1]?.title||"商务词汇拓展"));add(nextUnit,"small","完成本阶段解锁");const stageList=add(host,"details",undefined,"lp-corpus-settings");add(stageList,"summary","BEC 阶段词汇进度");for(const st of ctx.stages){const n=st.rows.filter(r=>ctx.mastered[contextId(r)]).length;add(stageList,"p",st.title+" · "+n+"/"+st.rows.length+" 词"+(n===st.rows.length?" ✓":""));}
 const counts=add(host,"div",undefined,"lp-corpus-counts");const corpus=fullCorpora[state.selected];if(corpus&&!corpus.words.length){add(counts,"small","当前级别资料未激活，请先打开学习资料。")}else if(corpus){const wc=pools[state.selected]?.length||0,pc=allPhrases(state.selected).length;add(counts,"b",wc.toLocaleString()+" 词汇");add(counts,"b",pc.toLocaleString()+" 短语 / 句型");add(counts,"small",corpus.readings.length+" 份原文 / 原页 · 已学习 "+Object.keys(track.learned).length+" 词、"+Object.keys(phraseState(track).learned).length+" 短语");if(state.selected==="preliminary"){const total=corpus.common900?.length||0;add(counts,"small","常用语900句："+total+" / 900 条已整理 · "+Object.keys(commonState(track).learned).length+" 已学"+(corpus.common900Report?" · 原资料缺 83–300":""));}if(corpus.activated===false)add(counts,"small","个人资料尚未激活，当前仅显示已有词库。");if(corpus.pending.length)add(counts,"small",corpus.pending.length+" 个缺中文词条保留在原资料中");}else{add(counts,"small","正在统计全部资料…");const selected=state.selected;getCorpus(selected).then(()=>{if(state.selected===selected)renderHome()}).catch(()=>{if(state.selected===selected)counts.textContent="资料暂未加载，可点击开始学习重试。"})} const tools=add(host,"div",undefined,"lp-tools");for(const [kind,label,icon,sub] of [["wrong","错题库","✎",bankRows(track).length+" 项未掌握"],["review","复习","↻",due+phraseDue+" 项待练"],["phrases","短语","≋",Object.keys(phraseState(track).learned).length+" 已学"],["speaking","跟读","♪",Object.keys(track.speechPending||{}).length?Object.keys(track.speechPending).length+" 项待补练":Object.keys(track.pronunciation||{}).length?Object.keys(track.pronunciation).length+" 词待练":"发音"],["dialogue","对话","…","商务实战"],["readings","资料","▤","原文 / 原页"],...(state.selected==="preliminary"?[["common900","900句","◉","跟读·听写"]]:[])]){let b=btn(tools,"",()=>kind==="wrong"?openWrongBank():openQuick(kind),"lp-tool");add(b,"span",icon,"lp-tool-icon");add(b,"b",label);add(b,"small",sub)}
 global.BECCloudSpeech?.settings(host);
 if(corpus&&G){
  const audit=contextCatalog(state.selected),coverage=add(host,"details",undefined,"lp-corpus-settings");add(coverage,"summary","七种题型 · 资料覆盖核查");
  add(coverage,"p","资料词汇 "+audit.words.toLocaleString()+" / "+audit.words.toLocaleString()+" 已纳入七题循环（"+audit.wordContexts+" 有商务搭配或例句，"+audit.standalonePhrases+" 条直接练原词组，"+audit.isolated+" 暂无可靠搭配，独立练习）。");
  add(coverage,"p","双语短语与句型 "+audit.translatedPhrases.toLocaleString()+" / "+audit.phrases.toLocaleString()+" 已纳入七题循环；"+audit.missingPhraseZh+" 条缺可靠中文，仍保留在短语专项。");
  if(audit.numbered)add(coverage,"p","900句："+audit.numberedReady+" / "+audit.numbered+" 已整理句子纳入七题循环；原资料缺失编号不伪造。");
  if(audit.missingWords)add(coverage,"p",audit.missingWords+" 条原词缺中文释义，暂待补全，未计算作七题覆盖。");
  add(coverage,"p",audit.readings+" 份原文 / 原页保留阅读，未把整份文档视作已生成题目。");
  const sources=new Map();const srcRow=k=>{if(!sources.has(k))sources.set(k,{words:0,phrases:0,pending:0});return sources.get(k)};
  for(const w of ordered(corpus.words))for(const k of new Set(w.source||[]))srcRow(k).words++;
  for(const p of allPhrases(state.selected))for(const k of new Set(p.source||[])){const row=srcRow(k);if(contextZh(p))row.phrases++;else row.pending++}
  const bySource=add(coverage,"details",undefined,"lp-corpus-settings");add(bySource,"summary","按资料来源查看覆盖");
  for(const [k,v] of [...sources.entries()].sort((a,b)=>b[1].words-a[1].words||b[1].phrases-a[1].phrases))add(bySource,"p",k+"：词汇 "+v.words+" · 双语短语 "+v.phrases+" · 缺中文 "+v.pending);
  add(bySource,"small","同一词条可能来自多份资料，按来源统计不能直接相加。","lp-muted");

  const check=add(host,"details",undefined,"lp-corpus-settings");add(check,"summary","检查音标和逐词释义");
  const report=add(check,"section");check.ontoggle=()=>{
   if(!check.open||report.childElementCount)return;
   const collect=list=>list.flatMap(x=>[x.en,Array.isArray(x.example)?x.example[0]:x.example].filter(Boolean));
   const groups=[["单词与例句",collect(corpus.words)],["短语与例句",collect(allPhrases(state.selected))],["常用语",collect(corpus.common900||[])]];
   for(const [label,lines] of groups){if(!lines.length)continue;const r=G.audit(lines);
    add(report,"p",label+" · "+r.count.toLocaleString()+" 个词次，"+(r.missing.length?r.missing.length+" 个词待补":"音标和释义齐全"));
    if(r.missing.length)add(report,"p",r.missing.join(" · "),"lp-muted");
   }
   add(report,"small","按当前已载入资料统计。标「美」的为美式读音，中文为常见词义。","lp-muted");
  };
 }
 const config=add(host,"details",undefined,"lp-corpus-settings");add(config,"summary","每关学习数量");const fields=add(config,"div");for(const [key,label,values] of [["words","新词",[5,10,15,20]],["phrases","短语",[3,5,8,10]]]){let field=add(fields,"label",label),select=add(field,"select");for(const n of values){let o=add(select,"option",String(n));o.value=String(n);o.selected=n===state.settings[key]}select.onchange=()=>{state.settings[key]=Number(select.value);save();renderHome()}};
 }
 function getCorpus(track){if(pools[track])return Promise.resolve(pools[track]);if(loading[track])return loading[track];loading[track]=(async()=>{const raw=track==="preliminary"?await preliminary():await middle(),corpus=Array.isArray(raw)?{words:raw,phrases:[],readings:[],pending:[]}:raw||{words:[],phrases:[],readings:[],pending:[]};if(G){for(const row of [...corpus.words,...corpus.phrases,...(corpus.common900||[])]){
    row.en=G.clean(row.en);if(Array.isArray(row.example)&&row.example[0])row.example=[G.clean(row.example[0]),row.example[1]];else if(typeof row.example==="string")row.example=G.clean(row.example);
   }}setCorpus(track,corpus);const list=ordered(corpus.words);if(list.length){pools[track]=list;if(seedLegacyErrors(state.tracks[track],track,list))save()}return list})().finally(()=>delete loading[track]);return loading[track]}
 async function loadPool(track){const mine=++ticket;try{const list=await getCorpus(track);return mine===ticket?list:null}catch(_){return null}}
 async function open(review,unitType=null){
  quickMode=false;const track=state.selected; if(!dialog.open)dialog.showModal();title.textContent=levelName()+"闯关";status.textContent="正在准备课程…";body.replaceChildren();foot.replaceChildren();progress.value=0;
  const list=await loadPool(track);if(!dialog.open||state.selected!==track)return;
  if(!list?.length){status.textContent="当前级别的资料未加载。";if(track==="vantage")btn(foot,"激活中级资料",()=>{dialog.close();activateMiddle?.()},"lp-btn lp-primary");return}
  pool=list;status.textContent="";
  if(state.active&&state.active.contextVersion!==2){state.archivedActive??={};state.archivedActive[state.active.track]=state.active;state.active=null;save()}
  if(state.active&&state.active.track!==track){status.textContent="另一个级别还有未完成的关卡。";btn(foot,"继续之前的关卡",()=>{state.selected=state.active.track;save();open(false)},"lp-btn lp-primary");return}
  if(state.active&&state.active.review!==review){status.textContent="先完成当前关卡，学习进度已保存。"}
  if(!state.active){const s=contextLesson(pool,state.tracks[track],track,review,state.settings.words);if(!s){status.textContent=review?"今天没有到期复习词。":"本级新词已全部完成，可使用智能复习。";return}s.track=track;state.active=s;} addAdvanced(state.active,track,state.tracks[track].lessons.filter(l=>!l.review).length);addMixed(state.active,track,state.tracks[track].lessons.filter(l=>!l.review).length);addPhrases(state.active,state.tracks[track],track,state.tracks[track].lessons.filter(l=>!l.review).length,"lesson",state.settings.phrases);if(initUnit(state.active)){unitStash(state.active);state.active.unitActive="menu";if(unitType)unitSelect(state.active,unitType)}save();renderQuestion();
 }
 async function openWrongBank(){
  quickMode=true;const track=state.selected;if(!dialog.open)dialog.showModal();title.textContent="错题库";status.textContent="正在读取错题…";body.replaceChildren();foot.replaceChildren();progress.value=0;
  const list=await loadPool(track);if(!dialog.open||!quickMode||state.selected!==track)return;
  if(!list?.length){status.textContent="当前级别资料未载入，请返回后重试。";return}
  pool=list;const t=state.tracks[track];status.textContent="";
  const pending=bankRows(t),all=bankRows(t,true),mastered=all.filter(r=>r.mastered),practiceKey=track+"/wrong";
  state.quickSessions??={};const resume=(state.quick?.kind==="wrong"&&state.quick.track===track)?state.quick:state.quickSessions[practiceKey];
  add(body,"h2",levelName()+"错题库");
  add(body,"p",pending.length+" 项未掌握 · "+mastered.length+" 项已掌握","lp-overline");
  add(body,"p","错误自动保留；错题重练连续两轮首次答对，才标记为已掌握。已掌握的题也可以随时再练。","lp-muted");
  function begin(rows){
   if(!rows?.length&&!resume)return;
   if(state.quick&&(state.quick.kind!=="wrong"||state.quick.track!==track)){state.quickSessions[state.quick.track+"/"+state.quick.kind]=state.quick;state.quick=null}
   if(resume){state.quick=resume;delete state.quickSessions[practiceKey]}else state.quick=bankSession(rows,track);
   save();renderQuestion();
  }
  if(resume)btn(foot,"继续上次错题练习",()=>begin(null),"lp-btn lp-primary");
  else{
   if(pending.length)btn(foot,"重练未掌握（"+Math.min(pending.length,state.settings.words)+"题）",()=>begin(pending.slice(0,state.settings.words)),"lp-btn lp-primary");
   if(mastered.length)btn(foot,"重练已掌握",()=>begin(mastered.slice(0,state.settings.words)),"lp-btn");
  }
  if(!all.length)add(body,"p","还没有错题。做错的题会自动加入这里。","lp-feedback lp-neutral");
  function section(label,rows,open){
   if(!rows.length)return;const detail=add(body,"details",undefined,"lp-corpus-settings");detail.open=open;add(detail,"summary",label+"（"+rows.length+"）");const list=add(detail,"div");
   let shown=0;function more(){const end=Math.min(shown+12,rows.length);for(;shown<end;shown++){const r=rows[shown],line=add(list,"div",undefined,"lp-feedback lp-neutral");add(line,"strong",bankLabel(r));add(line,"small",(bankLabels[r.question.type]||"练习")+" · 错 "+r.wrongCount+" 次 · "+Math.min(r.cleanPasses||0,2)+"/2");if(!resume)btn(line,"单题重练",()=>begin([r]),"lp-btn");}if(shown>=rows.length)moreButton?.remove()}
   let moreButton=btn(detail,"查看更多",()=>more(),"lp-btn");more();
  }
  section("未掌握",pending,true);section("已掌握 · 历史错题",mastered,false);
  btn(foot,"返回路线",()=>dialog.close(),"lp-btn");
 }
 async function openQuick(kind){
  quickMode=true;const track=state.selected;if(!dialog.open)dialog.showModal();title.textContent=kind==="review"?"智能复习":kind==="speaking"?"语音跟读":kind==="phrases"?"短语训练":kind==="readings"?"资料闯关":kind==="common900"?"常用语900句":"商务情景对话";status.textContent="正在准备练习…";body.replaceChildren();foot.replaceChildren();progress.value=0;
  const list=await loadPool(track);if(!dialog.open||!quickMode||state.selected!==track)return;
  if(!list?.length){status.textContent="请先激活当前级别资料。";if(track==="vantage")btn(foot,"激活中级资料",()=>{dialog.close();activateMiddle?.()},"lp-btn lp-primary");return}
  pool=list;const t=state.tracks[track];
  state.quickSessions??={};
  const practiceKey=track+"/"+kind;
  if(state.quick&&(state.quick.kind!==kind||state.quick.track!==track)){state.quickSessions[state.quick.track+"/"+state.quick.kind]=state.quick;state.quick=null}
  if(!state.quick&&state.quickSessions[practiceKey]){state.quick=state.quickSessions[practiceKey];delete state.quickSessions[practiceKey];save()}
  // Old unopened sessions can safely adopt the new seven-mode route. Preserve partially answered ones.
  if(["phrases","common900"].includes(kind)&&state.quick&&!state.quick.contextVersion&&state.quick.index===0){state.archivedQuick??={};state.archivedQuick[practiceKey]=state.quick;state.quick=null;save()}

  if(!state.quick){
   let s=kind==="review"?(contextLesson(pool,t,track,true,state.settings.words)||lesson(pool,t,true,state.settings.words)||phraseSession()):["phrases","common900"].includes(kind)?(contextLesson(pool,t,track,false,state.settings.phrases,kind)||phraseSession()):kind==="readings"?phraseSession():{words:(()=>{const list=[...pool.filter(w=>t.learned[w.id]),...pool.filter(w=>!t.learned[w.id])],offset=t.lessons.filter(l=>l.kind==="speaking").length*3%list.length;return [...list.slice(offset),...list.slice(0,offset)].slice(0,3)})(),queue:[],index:0,review:true,newIds:[],correct:0,attempts:0,retries:0,feedback:null,missed:{},started:Date.now()};
   if(!s){status.textContent="今天没有到期复习词，学习新词后会自动安排复习。";btn(foot,"开始新课",()=>open(false),"lp-btn lp-primary");return}
   s.track=track;s.kind=kind;addAdvanced(s,track,t.lessons.filter(l=>l.kind==="dialogue").length,kind);if(kind==="review"||kind==="phrases")addPhrases(s,t,track,t.lessons.filter(l=>!l.review).length,kind,state.settings.phrases);if(kind==="readings")addReadings(s,t,track,3);if(kind==="common900"&&!s.contextVersion)addCommon900(s,t,state.settings.phrases);if(!s.queue.length){status.textContent=kind==="readings"?"当前级别原文阅读已全部完成。":kind==="common900"?"常用语资料暂未载入，请先激活原学习资料并刷新。":"今天没有到期复习内容。";btn(foot,"开始新课",()=>open(false),"lp-btn lp-primary");return;}if(kind==="speaking"){const pending=pendingSpeechQuestions(t),weak=Object.values(t.pronunciation||{}).sort((a,b)=>b.count-a.count).slice(0,3).map(x=>({type:"speak",id:s.words[0]?.id||key(x.word),target:x.word,coach:true}));const queue=[...pending,...weak,...s.queue];s.queue=queue.filter((q,i)=>queue.findIndex(x=>key(x.target)===key(q.target))===i)}state.quick=s;save()
  }
  renderQuestion();
  if(["phrases","common900"].includes(kind)&&state.quick&&!state.quick.contextVersion&&state.quick.index>0&&contextCatalog(track).stages.some(x=>x.kind===kind)){
   btn(body,"切换新版七种题型（保留旧关记录）",()=>{state.archivedQuick??={};state.archivedQuick[practiceKey]=state.quick;state.quick=null;save();openQuick(kind)},"lp-mode-toggle");
  }
 } 

 let playId=0,pauseTimer=null,highlight=null,resetPlayer=null;
 function stopReading(){global.BECCloudSpeech?.stop();
  playId++;clearTimeout(pauseTimer);highlight?.classList.remove("reading-now");highlight=null;
  resetPlayer?.();resetPlayer=null;stop?.();status.textContent="";
 }
 const basic={
  i:["/aɪ/","我"],am:["/æm/","是（与 I 连用）"],from:["/frɒm/","来自"],china:["/ˈtʃaɪnə/","中国"],"i'm":["/aɪm/","我是"],"it's":["/ɪts/","它是"],a:["/eɪ/","一个"],an:["/æn/","一个"],the:["/ðə/，/ðiː/","这／那（特指）"],alex:["/ˈælɪks/","亚历克斯"],hello:["/həˈləʊ/","你好"],hi:["/haɪ/","你好"],nice:["/naɪs/","愉快的"],to:["/tuː/","到／用于动词前"],meet:["/miːt/","见到"],you:["/juː/","你／你们"],too:["/tuː/","也"],student:["/ˈstjuːdənt/","学生"],please:["/pliːz/","请"],send:["/send/","发送"],me:["/miː/","我（宾格）"],invoice:["/ˈɪnvɔɪs/","发票"],we:["/wiː/","我们"],are:["/ɑː/","是"],is:["/ɪz/","是"],my:["/maɪ/","我的"],name:["/neɪm/","名字"],for:["/fɔː/","为了／给"],and:["/ænd/","和"],in:["/ɪn/","在……里"],of:["/ɒv/","……的"],on:["/ɒn/","在……上"],at:["/æt/","在"],can:["/kæn/","能／可以"],company:["/ˈkʌmpəni/","公司"],shanghai:["/ˌʃæŋˈhaɪ/","上海"]
 };
 function pronInfo(word){
  const gloss=G?.lookup(word);if(gloss?.ipa&&gloss.zh)return gloss;
  const k=key(word),base=k==="termination"?["/ˌtɜːmɪˈneɪʃən/","终止"]:basic[k],entry=lookupPron?.(word)||{},item=pool.find(x=>x.id===k);
  return {ipa:base?.[0]||A.coach(k,entry.ipa||item?.ph||"").ipa,zh:base?.[1]||entry.zh||item?.zh||""}
 }
 function partsOf(text){return G?.tokens(text)||String(text).match(/\d+(?:[.,:]\d+)*(?:%|st|nd|rd|th)?|[A-Za-z]+(?:['’][A-Za-z]+)*/gi)||[]}
 function teachingClip(word){const k=key(G?.clean(word)||word);return global.BEC_SYLLABLES?.[k]&&global.BEC_CONTEXT_AUDIO?.["bec-guide:"+k]?"bec-guide:"+k:null}
 function phraseClip(text){const k="bec-slow:"+key(G?.clean(text)||text);return global.BEC_CONTEXT_AUDIO?.[k]?k:null}
 function showSyllables(panel,word){
  const guide=global.BEC_SYLLABLES?.[key(G?.clean(word)||word)];if(!guide||!teachingClip(word))return false;
  panel.replaceChildren();panel.hidden=false;
  add(panel,"small","音节拆读 · 美式示范","lp-teach-label");
  const row=add(panel,"div",undefined,"lp-teach-spelling");const parts=guide.spelling?.length?guide.spelling:[word];
  for(const [i,part] of parts.entries()){if(i)add(row,"span","–","lp-teach-separator");add(row,"strong",part)}
  add(panel,"div","/"+guide.chunks.join(".")+"/","lp-teach-ipa");
  add(panel,"small",guide.chunks.length===1?"单音节：慢读一次，再完整读一次。":"每个音节慢读一次，再完整读整个单词。","lp-teach-label");
  const b=btn(panel,"🔊 音节拆读＋整词",()=>b.dataset.playing?stopReading():play(word,true,[],b,false,true),"lp-btn lp-primary lp-teach-button");
  return true;
 }
 function play(text,slow=false,chips=[],control=null,backup=false,teach=false){
  stopReading();const id=playId,parts=slow?partsOf(text):[G?.clean(text)||text];if(!parts.length)parts.push(text);
  if(control){const old=control.textContent;control.textContent="■ 停止";control.dataset.playing="1";resetPlayer=()=>{control.textContent=old;delete control.dataset.playing}}
  // The prerecorded Microsoft MP3 is played inside the same trusted tap.
  const az=global.BecAzureSpeech,azMode=slow?(parts.length>1?"words":"slow"):"normal";
  const azClip=!backup&&!teach&&az?.clip(text,az.voice(),azMode);
  if(azClip){status.textContent="英式标准朗读";speak(text,false,{azureClip:azClip,onStatus:(v,d)=>{
    if(id!==playId)return;
    if(v==="playing")status.textContent=d?.source==="azure"?"正在播放英式标准朗读":"正在使用备用朗读";
    if(v==="ended"||v==="failed"){stopReading();if(v==="failed")status.textContent="未能播放，请检查音量。"}
   }});return;}
  if(!backup&&!teach&&global.BECCloudSpeech?.ttsReady?.()){cloudPlay(text,azMode);return}
  // A single prerecorded clip with gaps avoids delayed autoplay restrictions on iPhone.
  const guided=teach&&teachingClip(text),directKey=guided||(slow&&parts.length>1&&phraseClip(text));
  if(directKey){
   const message=guided?"音节拆读 → 完整单词":"逐词慢读 → 完整短语";
   status.textContent=message;
   speak(G?.clean(text)||text,false,{clipKey:directKey,preferVoice:false,onStatus:v=>{
    if(id!==playId)return;
    if(v==="playing")status.textContent=message;
    if(v==="ended"||v==="failed"){stopReading();if(v==="failed")status.textContent="未能播放，请再点一次喇叭。"}
   }});
   return;
  }
  const ios=/iPad|iPhone|iPod/i.test(navigator.userAgent||"")||(/Mac/i.test(navigator.platform||"")&&navigator.maxTouchPoints>1);
  if(ios&&slow&&parts.length>1){
   status.textContent="逐词慢读…";
   speak(parts.join(", "),true,{preferLocal:true,onStatus:v=>{if(id!==playId)return;if(v==="ended"||v==="failed"){stopReading();if(v==="failed")status.textContent="未能播放，请点备用朗读。"}}});return
  }
  function step(i){
   if(id!==playId)return;
   status.textContent=slow?"慢读 "+(i+1)+" / "+parts.length:"正在朗读…";
   let done=false;
   speak((slow||parts.length===1&&!text.includes(" "))&&G?.lookup(parts[i]).spoken||parts[i],slow,{preferVoice:false,preferLocal:backup,forceFallback:backup,onStatus:v=>{
    if(id!==playId||done)return;
    if(v==="playing"){status.textContent=slow?"正在慢读 "+(i+1)+" / "+parts.length:"正在播放声音";highlight?.classList.remove("reading-now");highlight=chips[i];highlight?.classList.add("reading-now");highlight?.scrollIntoView?.({block:"nearest"})}
    if(v==="failed"||v==="ended"){
     done=true;
     if(v==="ended"&&i+1<parts.length){pauseTimer=setTimeout(()=>step(i+1),530);return}
     stopReading();if(v==="failed")status.textContent="未能播放，请点备用朗读，或检查媒体音量。";
    }
   }})
  }
  step(0)
 }
 function cloudPlay(text,mode){
  stopReading();const id=playId,C=global.BECCloudSpeech;C.setVoice(global.BecAzureSpeech.voice());
  const timeout=setTimeout(()=>{if(id===playId){stopReading();status.textContent="云端超时，请点备用朗读"}},15000);
  C.speak(text,mode==="words"?"word":mode,(v,d)=>{
   if(id!==playId)return;if(v!=="loading")clearTimeout(timeout);
   status.textContent=v==="loading"?"正在生成英式语音…":v==="playing"?"正在朗读":v==="failed"?(d.message||"云端无法播放")+"，请点备用朗读":"";
  });
 }
 function azureControls(parent,text,hidden=false){
  const az=global.BecAzureSpeech;if(!az||!text)return false;const online=global.BECCloudSpeech?.ttsReady?.()&&text.length<=700; if(!online&&!az.valid(text))return false;
  if(!az.has(text)&&!online){
   if(!hidden)btn(parent,"英式男女声 · 云端",()=>{stopReading();if(!az.portal(text))status.textContent="此内容不支持英式云端朗读。"},"lp-btn");
   return false;
  }
  const wrap=add(parent,"div",undefined,"lp-play lp-azure-controls");
  const select=add(wrap,"select");select.setAttribute("aria-label","英式朗读声音");for(const [v,label] of [["female","Sonia 女声"],["male","Ryan 男声"]]){const o=add(select,"option",label);o.value=v;o.selected=v===az.voice()}
  const note=add(wrap,"small","英式 MP3 · 手机电脑一致","lp-muted");const buttons=[];
  function prepare(){
   const v=select.value;az.setVoice(v);if(online&&!az.has(text)){note.textContent="微软云端朗读";return}
   for(const x of buttons){x.b.disabled=true;x.b.textContent=x.label+"（加载）";az.prepare(text,v,x.mode).then(raw=>{if(select.value!==v)return;x.b.disabled=!raw&&!online;x.b.textContent=x.label;if(!raw)note.textContent="音频未载入，请使用备用朗读。"}).catch(()=>{if(select.value===v){x.b.disabled=!online;x.b.textContent=x.label;note.textContent="音频未载入，请使用备用朗读。"}});}
  }
  for(const [mode,label] of [["normal","🔊 正常读"],["slow","慢速读"],["words","逐词＋整读"]]){
   const b=btn(wrap,label,()=>{
    if(b.dataset.playing){stopReading();return}
    const raw=az.clip(text,select.value,mode);if(!raw&&online){cloudPlay(text,mode);return}if(!raw){note.textContent="音频未载入，请稍后重试。";return}
    stopReading();const id=playId,old=b.textContent;b.dataset.playing="1";b.textContent="■ 停止";resetPlayer=()=>{b.textContent=old;delete b.dataset.playing};
    status.textContent="正在播放英式朗读";speak(text,false,{azureClip:raw,onStatus:(v,d)=>{if(id!==playId)return;if(v==="playing")status.textContent=d?.source==="azure"?"正在播放英式朗读":"正在使用备用朗读";if(v==="ended"||v==="failed"){stopReading();if(v==="failed")status.textContent="播放失败，请检查媒体音量。"}}});
   });buttons.push({b,label,mode});
  }
  select.onchange=()=>{stopReading();prepare()};prepare();return true
 }
 function reader(parent,text,hide=false){
  const controls=add(parent,"div",undefined,"lp-play"),words=partsOf(text),chips=[];
  const normal=btn(controls,"🔊 正常朗读",()=>normal.dataset.playing?stopReading():play(text,false,[],normal));
  const slow=btn(controls,words.length>1?(phraseClip(text)?"逐词慢读＋整句":"逐词慢读"):(teachingClip(text)?"音节拆读＋整词":"慢速朗读"),()=>{if(slow.dataset.playing){stopReading();return}if(strip&&!hide)strip.hidden=false;if(words.length===1)showSyllables(guidePanel,text);play(text,true,chips,slow,false,words.length===1)});
  btn(controls,"备用朗读",()=>play(text,false,[],null,true));
  azureControls(parent,text,hide);
  const strip=add(parent,"div",undefined,"word-strip");strip.hidden=hide||!words.length;const guidePanel=add(parent,"div",undefined,"lp-teach-box");guidePanel.hidden=true;const glossPanel=add(parent,"div",undefined,"lp-context-meaning");glossPanel.hidden=true;
  for(const [index,word] of words.entries()){const contextual=G?.explain?.(words,index),info=contextual?.ipa&&contextual?.zh?contextual:pronInfo(word),b=btn(strip,"",()=>{showSyllables(guidePanel,word);play(word,true,[b],null,false,true)},"word-tile");chips.push(b);add(b,"strong",word);if(info.ipa)add(b,"span",info.ipa);if(info.zh)add(b,"small",info.zh);holdMeaning(b,glossPanel,word+" "+info.ipa+" · "+info.zh,()=>{showSyllables(guidePanel,word);play(word,false,[b])});b.setAttribute("aria-label","点击发音，长按查词义 "+word+" "+info.ipa)}
  return strip
 }
 function speechItem(q,w){
  if(q.type!=="speak")return w;
  const en=q.target,info=pronInfo(en),zh=key(w.en)===key(en)?w.zh:Array.isArray(w.example)&&w.example[0]===en?w.example[1]:info.zh;
  return {id:q.id,en,zh:zh||"",ph:info.ipa}
 }
 function speechQuestion(s,q,w,inline=null){
  const B=inline?.area||body,F=inline?.mic||foot;const getFeedback=()=>inline?inline.parent.cardSpeech:s.feedback;const putFeedback=value=>{if(inline)inline.parent.cardSpeech=value;else s.feedback=value};
  const feedback=inline?.hideFeedback||speechDeferred(getFeedback())?null:getFeedback();
  if(feedback){
   if(feedback.skipped||feedback.self)add(B,"div","尚未自动识别通过，请重新跟读。","lp-feedback lp-neutral");
   else {
    const r=A.score(q.target,feedback.recognized||feedback.value);
    let card=add(B,"div",undefined,"lp-coach-summary");add(card,"p","原文："+q.target);add(card,"strong",r.value+"% 识别匹配"+(feedback.engine?" · "+feedback.engine:""));add(card,"p","听到："+r.recognized,"lp-muted");
    if(r.extras.length)add(card,"small","额外识别："+r.extras.join(" "));
    let words=add(B,"div",undefined,"lp-coach-words"),detail=add(B,"div",undefined,"lp-coach-detail");
    function showWord(item){detail.replaceChildren();let pron=pronInfo(item.word),guide=A.coach(item.word,pron.ipa);add(detail,"h3",item.word);if(guide.ipa)add(detail,"p",guide.ipa,"lp-ipa");if(pron.zh)add(detail,"small",pron.zh);add(detail,"p",item.status==="matched"?"已识别匹配；仍可练习标准读法。":item.heard.length?"识别为 "+item.heard.join(" ")+"，建议重点练习。":"未识别到这个词，建议单独重读。");add(detail,"p",guide.tip);let buttons=add(detail,"div",undefined,"lp-play");btn(buttons,"🔊 正常",()=>play(item.word));btn(buttons,"慢速",()=>play(item.word,true));}
    for(const item of r.words){let b=btn(words,item.word,()=>showWord(item),"lp-coach-chip "+(item.status==="matched"?"lp-matched":"lp-needs"));b.setAttribute("aria-label",item.word+(item.status==="matched"?" 已识别":" 需再练"))}
    add(B,"small","绿色＝识别匹配；橙色＝建议重练。点击单词学习音标和口型。","lp-muted");
    const first=r.words.find(x=>x.status!=="matched");if(first)showWord(first);
    add(B,"small","匹配率来自语音转文字，不是音素准确度。提示为标准读法和常见难点，不能确认实际哪一个音发错。","lp-muted");
   }
   add(B,"div","识别内容与原文不同。可以重读，也可以直接打字。","lp-feedback lp-wrong");
  }
  const area=add(B,"div",undefined,inline?"lp-mic lp-inline-mic":"lp-mic"),result=add(area,"p",inline?"点击麦克风后录音，也可直接打字。":"准备好后开始跟读。","lp-mic-text");
  let recognition=null,recorder=null,stream=null,timer=null,alive=true,busy=false,recording=false,preparing=false,waitTimer=null;
  const candidate=global.SpeechRecognition||global.webkitSpeechRecognition;
  const ua=navigator.userAgent||"",vendor=navigator.vendor||"";
  const iosChrome=/CriOS\//.test(ua),chrome=(/Chrome\//.test(ua)&&/Google Inc/.test(vendor)&&!/(Edg|OPR|Opera|SamsungBrowser|Vivaldi|HuaweiBrowser)\//i.test(ua))||iosChrome;
  const safari=/Version\/[\d.]+.*Safari\//.test(ua)&&/Apple/.test(vendor)&&!/(CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|YaBrowser)\//i.test(ua);
  const cloudAllowed=chrome||safari;
  const localCapable=!!candidate&&"processLocally" in candidate.prototype&&typeof candidate.available==="function";
  const nativeReady=()=>!!candidate&&(cloudAllowed||localReady);
  let localReady=false,preferOffline=!candidate||!cloudAllowed||global.BECLocalSpeech?.ready();
  const offlineSupported=()=>!!global.BECLocalSpeech?.supported();
  const offlineMode=()=>preferOffline||!nativeReady();
  const clear=()=>{if(timer!==null){clearTimeout(timer);timer=null}};
  const stopTracks=()=>{if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}};
  const readyLabel=()=>inline?(feedback?"🎙 重读":"🎙 跟读"):(feedback?"🎙 重新跟读评分":"🎙 开始跟读评分");
  function updateButtons(){
   const offline=offlineMode(),modelReady=global.BECLocalSpeech?.ready();
   start.textContent=recording?(inline?"■ 停止":"■ 结束录音并评分"):preparing?"加载中…":busy?"识别中…":offline&&!modelReady?(inline?"🎙 启用AI":"🎙 启用本地AI识别"):readyLabel();
   start.disabled=preparing||(busy&&!recording)||(!nativeReady()&&!offlineSupported());
   mode.hidden=(!nativeReady()||!offlineSupported()||busy||recording||preparing);mode.textContent=offline?"切换系统语音识别":"系统识别不稳定？改用本地AI";
   if(!busy&&!recording&&!preparing)hint.textContent=offline?(modelReady?"本地AI评分 · 录音不上传 · 再按结束":"本地AI评分：首次下载约50–80MB，建议连接Wi-Fi；完成后可反复使用。"):"系统语音识别 · 点击后直接跟读";
  }
  const clearWait=()=>{if(waitTimer!==null){clearTimeout(waitTimer);waitTimer=null}};
  const watchWait=()=>{clearWait();waitTimer=setTimeout(()=>{if(alive){showTypingFallback();result.textContent+=" 若一直未出结果，可直接打字。"}},20000)};
  const setBusy=flag=>{busy=flag;if(flag)watchWait();else clearWait();updateButtons()};
  const showTypingFallback=()=>{status.textContent="本次未评分，可直接打字作答。"};
  let cloudMic=null,cloudTimer,request,detachPortal;
  micCleanup=()=>{alive=false;detachPortal?.();clearTimeout(cloudTimer);cloudMic?.cancel();request?.abort();clear();clearWait();try{recognition?.abort()}catch(_){}try{if(recorder&&recorder.state!=="inactive")recorder.stop()}catch(_){}stopTracks()};
  function accept(text,engine){
   if(!alive||speechPassed(q.target,getFeedback()))return;
   if(!String(text||"").trim()||!/[a-z0-9]/i.test(text)){showTypingFallback();result.textContent="未识别到英文，请靠近麦克风重新跟读。";setBusy(false);return}
   const r=A.score(q.target,text),ok=r.words.length>0&&r.missed.length===0&&r.extras.length===0,track=state.tracks[s.track];track.pronunciation??={};
   for(const item of r.words){const k=key(item.word);if(item.status!=="matched"){const previous=track.pronunciation[k]||{count:0};track.pronunciation[k]={word:item.word,count:previous.count+1};}else if(q.coach&&track.pronunciation[k])delete track.pronunciation[k]}
   s.attempts++;if(ok){s.correct++;resolveSpeech(s,track,q.target)}else noteMistake(s,track,q,w);
   if(inline)inline.parent.lastMode="voice";putFeedback({ok,right:q.target,value:text,score:r.value,recognized:r.recognized,missed:r.missed,engine});save();renderQuestion()
  }
  function showEnglish(){if(inline){inline.parent.reveal=true;inline.showEnglish?.()}}
  function useNative(){
   if(!nativeReady()||busy)return;stopReading();setBusy(true);result.textContent="正在听，请清楚地读出英文…";
   try{showEnglish();const r=recognition=new candidate();r.lang="en-GB";if(localReady){r.processLocally=true;if(r.processLocally!==true)throw Error("Local-only recognition unavailable")}else if(!cloudAllowed)throw Error("Remote recognition disabled");
    r.interimResults=false;r.continuous=false;r.maxAlternatives=3;
    r.onresult=e=>{if(!alive||recognition!==r)return;clear();const options=Array.from(e.results[e.resultIndex||0]||[]).map(x=>x.transcript).filter(Boolean);accept(options[0],localReady?"系统本地":"系统语音识别")};
    r.onerror=e=>{if(!alive||recognition!==r)return;clear();showTypingFallback();recognition=null;if(e.error!=="no-speech"&&offlineSupported())preferOffline=true;result.textContent=e.error==="no-speech"?"没有听到声音，请再次跟读。":e.error==="not-allowed"?"麦克风权限未获授权，请允许麦克风后再试。":"系统识别不可用，可点击启用本地AI评分。";setBusy(false)};
    r.onend=()=>{if(!alive||recognition!==r)return;clear();recognition=null;if(busy&&!speechPassed(q.target,getFeedback())){showTypingFallback();result.textContent="未识别到完整内容，请重新跟读。";setBusy(false)}};
    r.start();timer=setTimeout(()=>{try{r.stop()}catch(_){}},15000)
   }catch(e){clear();showTypingFallback();recognition=null;if(offlineSupported())preferOffline=true;result.textContent="系统识别无法启动，请尝试本地AI评分。";setBusy(false)}
  }
  async function useOffline(){
   if(!offlineSupported()){showTypingFallback();result.textContent="当前浏览器缺少本地识别所需的录音或WebAssembly功能，请检查浏览器版本与麦克风权限。";return}
   if(recording){try{recorder.stop()}catch(_){}return}
   if(busy||preparing)return;stopReading();
   if(!global.BECLocalSpeech.ready()){
    preparing=true;watchWait();updateButtons();result.textContent="正在加载本地识别模型，请保持页面打开…";
    try{await global.BECLocalSpeech.prepare(p=>{if(alive)result.textContent=p.percent==null?"正在准备 "+p.file:"正在下载 "+p.file+" · "+p.percent+"%"});
     if(!alive)return;result.textContent="本地AI已就绪。点击麦克风开始跟读。"
    }catch(e){if(alive){showTypingFallback();result.textContent="模型下载或初始化失败。请检查网络、存储空间后点击重试。"+(nativeReady()?"也可切回系统识别。":"")}}
    finally{preparing=false;clearWait();if(alive)updateButtons()}return
   }
   setBusy(true);showEnglish();result.textContent="请允许使用麦克风…";
   try{
    const acquired=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
    if(!alive){acquired.getTracks().forEach(t=>t.stop());return}stream=acquired;
    const chunks=[];recorder=new MediaRecorder(stream);recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)};
    recorder.onstop=async()=>{clear();stopTracks();if(!alive)return;recording=false;updateButtons();if(!chunks.length){showTypingFallback();result.textContent="没有录到声音，请重试。";setBusy(false);return}
     result.textContent="正在本地识别，请稍候…";
     try{const blob=new Blob(chunks,{type:recorder.mimeType||chunks[0].type});const text=await global.BECLocalSpeech.recognize(blob);if(alive)accept(text,"本地AI")}
     catch(e){if(alive){showTypingFallback();result.textContent="本地识别失败："+String(e?.message||"请重新跟读。");setBusy(false)}}
    };
    recorder.onerror=()=>{clear();stopTracks();recording=false;if(alive){showTypingFallback();result.textContent="录音失败，请检查权限后重试。";setBusy(false)}};
    recorder.start();recording=true;updateButtons();const spokenWords=String(q.target).trim().split(/\s+/).length;const seconds=Math.min(30,Math.max(6,Math.ceil(spokenWords*1.25+3)));result.textContent="正在录音，读完再点麦克风结束（最长 "+seconds+" 秒）。";timer=setTimeout(()=>{if(recording&&recorder.state!=="inactive")recorder.stop()},seconds*1000)
   }catch(e){clear();stopTracks();recording=false;if(alive){showTypingFallback();result.textContent="无法使用麦克风，请检查浏览器权限。";setBusy(false)}}
  }
  const start=btn(inline?F:area,readyLabel(),()=>{if(offlineMode())useOffline();else useNative()},inline?"lp-btn lp-card-mic":"lp-btn lp-primary");
  const mode=btn(area,"切换识别方式",()=>{if(busy||recording||preparing)return;preferOffline=!offlineMode();result.textContent=preferOffline?"点击麦克风启用本地AI评分。":"已切换系统语音识别。";updateButtons()},"lp-btn");
  const hint=add(area,"small","","lp-muted lp-asr-hint");
  const C=global.BECCloudSpeech;
  function gradeTencent(report){
     if(!alive||!inline||getFeedback()?.ok)return;
     if(!C.validReport(report))throw Error("未取得完整评分，本次不计错");
     const ok=C.passes(report);
     const track=state.tracks[s.track];s.attempts++;if(ok){s.correct++;resolveSpeech(s,track,q.target)}else noteMistake(s,track,q,w);
     inline.parent.lastMode="voice";putFeedback({ok,right:q.target,value:report.words.map(x=>x.heard).join(" "),assessment:report,engine:"腾讯云"});save();renderQuestion()
  }
  if(C&&!C.ready()&&inline&&/^bec(Speak|Recall)$/.test(q.type)&&global.BecAzureSpeech?.valid(q.target)){
   btn(area,"腾讯跟读评测 ↗",()=>{
     if(busy||recording||preparing)return;
     stopReading();detachPortal?.();
     const url=new URL("https://bec-speech.1792059745.workers.dev/");
     const id=crypto.randomUUID();url.searchParams.set("text",q.target);url.searchParams.set("attempt",id);
     const popup=global.open(url.href,"_blank");
     if(!popup){result.textContent="请允许打开评测页面，或直接打字。";return}
     result.textContent="请在私密页核对英文并发送评测。返回本页查看结果，也可打字。";
     const receive=e=>{
       const d=e.data;
       if(!alive||e.origin!==url.origin||e.source!==popup||d?.type!=="bec-soe-v1"||d.attempt!==id||d.text!==q.target)return;
       try{const r=C.normalize(d.result);
        if(r.score>100||r.completion==null||r.completion<0||r.completion>1||r.words.length>160||r.words.some(w=>w.accuracy>100||w.word.length>100))throw Error("评测数据不完整");
        gradeTencent(r);detachPortal?.()
       }catch{result.textContent="评测结果不完整，请重试或打字。"}
     };
     global.addEventListener("message",receive);
     const deadline=setTimeout(()=>{detachPortal?.();if(alive)result.textContent="等待评分超时，不计错。可以打字或重新评测。"},300000);
     detachPortal=()=>{clearTimeout(deadline);global.removeEventListener("message",receive);detachPortal=null};
   });add(area,"small","在私密页点发送评测才会上传至腾讯云。若未回传，请回本页打字。","lp-muted");
  }
  if(C?.ready()&&inline&&/^bec(Speak|Recall)$/.test(q.type)){
   const assessButton=btn(area,"腾讯逐词评测",async()=>{
    if(!alive||recording||preparing||(busy&&!cloudMic))return;
    try{
     if(!cloudMic){
      stopReading();setBusy(true);assessButton.disabled=true;result.textContent="请允许使用麦克风";
      const rec=await C.record();if(!alive){rec.cancel();return}
      cloudMic=rec;assessButton.disabled=false;assessButton.textContent="停止并评分";result.textContent="录音中，再按一次结束";
      cloudTimer=setTimeout(()=>{if(alive&&cloudMic)assessButton.click()},25000);return
     }
     clearTimeout(cloudTimer);const pcm=cloudMic.stop();cloudMic=null;assessButton.disabled=true;
     request=new AbortController();cloudTimer=setTimeout(()=>request.abort(),35000);result.textContent="腾讯云评测中…";
     const report=await C.assess(q.target,pcm,request.signal);if(!alive)return;
     gradeTencent(report)
    }catch(e){if(alive){result.textContent=(e.name==="NotAllowedError"?"未获麦克风权限":e.message||"评测失败")+"，可重试或打字";showTypingFallback()}}
    finally{if(alive&&!cloudMic){clearTimeout(cloudTimer);assessButton.disabled=false;assessButton.textContent="腾讯逐词评测";setBusy(false)}}
   });add(area,"small","仅点腾讯评测时发送录音。总分≥70、完整度≥90%、各词≥60 且无漏读或增读可通过。","lp-muted");
  }
  if(!nativeReady()&&!offlineSupported())result.textContent="当前设备无法录音，直接打字即可。";
  updateButtons();
  if(localCapable)candidate.available({langs:["en-GB"],processLocally:true}).then(v=>{if(!alive)return;localReady=v==="available";if(localReady&&!global.BECLocalSpeech?.ready()&&!busy&&!preparing)preferOffline=false;updateButtons()}).catch(()=>{});
 }


 function activeLearn(s,q,w){
  const dir=cardDirection(s,q,w),feedback=s.feedback,track=state.tracks[s.track],long=!!q.phrase||w.en.includes(" "),typed=typedPassed(s,q,w),spoken=speechPassed(w.en,q.cardSpeech),passed=typed||spoken;
  const showTyped=feedback&&!spoken&&q.lastMode!=="voice",showVoice=q.cardSpeech&&!typed&&q.lastMode!=="text";
  add(body,"h2",q.pending?"跟读补练":dir==="zh"?"读英文，或输入中文":dir==="en"?"读英文，或输入英文":"听音后，跟读或打字");
  const card=add(body,"div",undefined,"lp-flashcard lp-active-card"+(long?" lp-phrase-card":""));
  if(q.phrase?.theme)add(card,"small",q.phrase.theme,"lp-overline");
  if(dir!=="zh")add(card,"div",dir==="en"?w.zh:"听示范发音","lp-word"+(w.zh.length>40?" lp-long-text":""));
  const visible=passed||!!feedback||!!q.reveal||!!q.cardSpeech?.recognized;
  const strip=reader(card,w.en,dir!=="zh"&&!visible);
  if(!visible)strip.classList.add("no-gloss");if(w.ph&&strip.childElementCount===1&&!strip.querySelector("span"))add(strip.firstElementChild,"span",w.ph);
  if(dir==="zh"||visible)card.insertBefore(strip,card.querySelector(".lp-play"));
  if(!strip.childElementCount&&(dir==="zh"||visible))add(card,"div",w.en,"lp-word");
  const reference=add(body,"div",undefined,"lp-card-reference");reference.hidden=true;
  let reveal;
  function showReference(){
   if(reveal)reveal.hidden=true;
   strip.classList.remove("no-gloss");
   strip.hidden=false;reference.hidden=false;reference.replaceChildren();
   if(w.zh)add(reference,"strong",w.zh);
   const example=Array.isArray(w.example)?w.example[0]:w.example;
   if(example&&example!==w.en){add(reference,"small","例句","lp-overline");reader(reference,example);if(Array.isArray(w.example)&&w.example[1])add(reference,"p",w.example[1])}
  }
  const error=add(body,"div",undefined,"lp-card-speech");
  if(passed){
   add(error,"div",typed?"✓ 输入正确，可以继续":"✓ 跟读与原文匹配，可以继续","lp-feedback lp-right");
   if(typed&&q.pending)add(error,"small","打字已通过，语音补练仍保留。","lp-muted");
   showReference();body.append(reference);
   btn(foot,"继续下一题",next,"lp-btn lp-primary");return;
  }
  reveal=btn(body,"查看音标、释义和例句",()=>{q.reveal=true;showReference()},"lp-btn lp-reference-toggle");
  if(visible)showReference();
  if(showTyped){
   const panel=add(error,"div",undefined,"lp-feedback lp-wrong lp-typed-feedback");panel.setAttribute("role","alert");
   add(panel,"strong","再试一次");add(panel,"p","你的答案："+feedback.value);add(panel,"p","参考答案："+feedback.right);
   for(const item of typedDiff(feedback.right,feedback.value,dir))add(panel,"small",item);
   if(dir==="zh"){
    const other=pool.find(x=>cardNorm(x.zh)===cardNorm(feedback.value)&&key(x.en)!==key(w.en));
    add(panel,"small",other?"你输入的是 "+other.en+" 的释义。本题是 "+w.en+"。":"输入的意思与词库译法不一致。可以参考上面的译法，同义表达可能未收录。");
   }else{
    const expected=key(feedback.right).split(" "),got=key(feedback.value).split(" ");
    if(expected.length===got.length&&expected.slice().sort().join(" ")===got.slice().sort().join(" "))add(panel,"small","单词都在，但顺序不同。按参考答案的词序重排。");
    else if(expected.length===1){let i=0;while(i<expected[0].length&&expected[0][i]===got[0][i])i++;add(panel,"small","检查第 "+(i+1)+" 个字母，"+(expected[0][i]?"这里应写 "+expected[0][i]:"末尾多输入了内容")+"。")}
   }
  }
  const row=add(foot,"div",undefined,"lp-card-answer-row"),mic=add(row,"div",undefined,"lp-card-mic-slot"),typing=add(row,"div",undefined,"lp-card-typing");
  const input=add(typing,long?"textarea":"input",undefined,"lp-input lp-card-input");if(long)input.rows=2;
  input.placeholder=dir==="zh"?"输入中文意思":"输入英文";input.setAttribute("aria-label",input.placeholder);input.lang=dir==="zh"?"zh-CN":"en";input.autocapitalize="none";input.autocomplete="off";input.spellcheck=false;input.value=q.draft??(feedback?.value||"");
  const submit=btn(foot,showTyped?"重新检查":"检查答案",()=>{if(!input.value.trim())return;q.lastMode="text";strictCardAnswer(s,track,q,w,input.value);delete q.draft;save();renderQuestion()},"lp-btn lp-primary");
  submit.disabled=!input.value.trim();input.oninput=()=>{q.draft=input.value;submit.disabled=!input.value.trim()};input.onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229&&!submit.disabled){e.preventDefault();submit.click()}};
  if(showTyped)btn(error,"修改答案",()=>{input.focus();input.select()},"lp-btn");
  speechQuestion(s,{...q,target:w.en},w,{parent:q,area:error,mic,showEnglish:showReference,hideFeedback:!showVoice});
  body.append(reference);
  if(showTyped||showVoice)error.scrollIntoView?.({block:"nearest"});
  if(checkedMistake(s,q)){add(foot,"small","已收入错题库，本关末尾会再练。","lp-muted");btn(foot,"下一题",next,"lp-btn lp-primary");}else add(foot,"small","跟读或打字，检查答案后即可继续。","lp-muted lp-gate-note");
 }

 function holdMeaning(b,panel,value,tap=null){
  b.style.webkitTouchCallout="none";b.style.webkitUserSelect="none";b.style.userSelect="none";b.style.touchAction="manipulation";let timer=null,held=false;const clear=()=>{clearTimeout(timer);timer=null};
  const show=()=>{panel.textContent=value;panel.hidden=false;held=true;panel.scrollIntoView?.({block:"nearest"})};
  let x=0,y=0;const begin=e=>{held=false;clear();x=e.clientX??0;y=e.clientY??0;timer=setTimeout(show,450)};
   const move=e=>{if(Math.hypot((e.clientX??x)-x,(e.clientY??y)-y)>12)clear()};
   b.onpointerdown=begin;b.onpointermove=move;
   if(!global.PointerEvent){b.ontouchstart=e=>{if(e.touches.length===1)begin(e.touches[0])};b.ontouchmove=e=>{if(e.touches.length===1)move(e.touches[0]);else clear()};b.ontouchend=clear;b.ontouchcancel=clear;}
  b.onpointerup=clear;b.onpointercancel=clear;b.onpointerleave=clear;
  b.oncontextmenu=e=>{e.preventDefault();clear();show()};b.onkeydown=e=>{if(e.key==="?"||(e.shiftKey&&e.key==="F10")){e.preventDefault();show();held=false}};
  b.onclick=()=>{clear();if(held){held=false;return}if(tap){tap();return}if(!panel.hidden&&panel.textContent===value)panel.hidden=true;else{panel.textContent=value;panel.hidden=false}};
  b.setAttribute("aria-label",(tap?"点击发音，长按查词义 ":"显示中文释义 ")+b.textContent);
 }

 const sceneIcons={appointment:"📅",meeting:"👥",agenda:"📋",schedule:"🗓️",colleague:"👤",department:"🏢",email:"✉️",attachment:"📎",message:"💬",deadline:"⏱️",quotation:"🧾",price:"🏷️",discount:"%",quantity:"📦",order:"🛒",product:"📦",supplier:"🏭",purchase:"🛒",customer:"🤝",stock:"📦",contract:"📑",agreement:"🤝",terms:"📃",signature:"✍️",approval:"✅",proposal:"📄",negotiate:"🤝",cancel:"✖",renew:"🔄",expire:"⌛",invoice:"🧾",payment:"💳",deposit:"💰",balance:"💵",receipt:"🧾",tax:"🧮",account:"🏦",expense:"🧾",budget:"📊",overdue:"⏰",delivery:"🚚",shipment:"🚢",goods:"📦",warehouse:"🏭",package:"📦",transport:"🚚",delay:"⏱️",quality:"✅",service:"🤝",complaint:"⚠️",sales:"📈",marketing:"📣",advertising:"📣",market:"🏪",research:"🔎",competitor:"🏢",target:"🎯",demand:"📊",promotion:"🏷️",client:"🤝",manager:"👤",employee:"👤",training:"📚",interview:"💬",applicant:"📄",salary:"💵",staff:"👥",project:"📋",report:"📄",performance:"📈",costs:"🧮",profit:"📈",revenue:"💰",loss:"📉",investment:"📊",interest:"💰",bank:"🏦",cash:"💵",forecast:"📊",annual:"🗓️"};
 const sevenTitles={becSpeak:"跟读商务短语",becFill:"图片选词填空",becChoice:"选择正确的翻译",becTranslate:"翻译这个短语",becDialogue:"完成商务对话",becListen:"你听到了什么？",becRecall:"用英文说出这个词"};
 const focusGloss={appointment:"预约",meeting:"会议",agenda:"议程",schedule:"日程",colleague:"同事",department:"部门",email:"电子邮件",attachment:"附件",message:"消息",deadline:"截止期限",quotation:"报价单",price:"价格",discount:"折扣",quantity:"数量",order:"订单",product:"产品",supplier:"供应商",purchase:"采购",customer:"客户",stock:"库存",contract:"合同",agreement:"协议",terms:"条款",signature:"签名",approval:"批准",proposal:"提案",negotiate:"协商",cancel:"取消",renew:"续签",expire:"到期",invoice:"发票",payment:"付款",deposit:"定金",balance:"余款",receipt:"收据",tax:"税费",account:"账户",expense:"费用",budget:"预算",overdue:"逾期的",delivery:"交付",shipment:"货运",goods:"货物",warehouse:"仓库",package:"包裹",transport:"运输",delay:"延误",quality:"质量",service:"服务",complaint:"投诉",sales:"销售额",marketing:"营销",advertising:"广告",market:"市场",research:"调研",competitor:"竞争对手",target:"目标",demand:"需求",promotion:"促销",client:"客户",manager:"经理",employee:"员工",training:"培训",interview:"面试",applicant:"求职者",salary:"薪资",staff:"员工",project:"项目",report:"报告",performance:"绩效",costs:"成本",profit:"利润",revenue:"收入",loss:"亏损",investment:"投资",interest:"利息",bank:"银行",cash:"现金",forecast:"预测",annual:"年度的"};
 function focusMeaning(r,w){return r.meaning||focusGloss[r.focus]||G.lookup(r.focus)?.zh||w.zh||r.zh}
 function zhTiles(text){try{return [...new Intl.Segmenter("zh",{granularity:"word"}).segment(text)].map(x=>x.segment).filter(x=>x.trim())}catch(_){return Array.from(text).filter(x=>x.trim())}}
 function practiceMatch(value,right,zh){if(zh){const norm=x=>cardNorm(x).replace(/(?:一份|一张|一个|一次|一项|一笔)/g,"");return !!norm(value)&&norm(value)===norm(right)}const a=A.score(right,value);return same(value,right)||(a.words.length>0&&a.missed.length===0&&a.extras.length===0)}
 function vocabLine(parent,text,panel,options={}){
  const line=add(parent,"div",undefined,"lp-vocab-line"),parts=partsOf(text);
  for(const [i,tok] of parts.entries()){
   const az=global.BecAzureSpeech;if(az?.has(tok))az.prepare(tok,az.voice(),"normal").catch(()=>{});
   if(options.blank&&key(tok)===key(options.blank)){add(line,"strong","_____","lp-context-blank");continue}
   const p=G?.explain?.(parts,i),info=p?.ipa&&p.zh?p:pronInfo(tok),b=btn(line,tok,()=>{},"lp-context-token");
   holdMeaning(b,panel,tok+" "+(info.ipa||"")+(info.zh?" · "+info.zh:""),()=>{options.onTap?.();play(tok,false)});
  }
  if(!options.blank&&parts.length>1&&options.zh){const hint=btn(parent,"长按或点击查看短语释义",()=>{},"lp-context-hint");holdMeaning(hint,panel,options.zh)}
  return line;
 }
 function audioControls(parent,text,hidden=false){
  const controls=add(parent,"div",undefined,"lp-play lp-seven-audio");
  if(azureControls(controls,text,hidden)){btn(controls,"备用朗读",()=>play(text,false,[],null,true));return}
  const normal=btn(controls,"🔊 正常朗读",()=>normal.dataset.playing?stopReading():play(text,false,[],normal));
  const slow=btn(controls,"逐词慢读",()=>slow.dataset.playing?stopReading():play(text,true,[],slow));
  btn(controls,"备用朗读",()=>play(text,false,[],null,true));
 }
 function inputSwitch(s,q,parent,panel,config,onCheck){
  let selected="",chosen=[],draft=q.draft||"",manual=q.inputMode==="manual",input;
  const modeRow=add(parent,"div",undefined,"lp-mode-row"),answerArea=add(parent,"div",undefined,"lp-answer-area");
  const submit=btn(foot,"检查答案",()=>{let value=manual?input?.value:config.tiles?chosen.map(x=>x.text).join(config.zh||config.letters?"":" "):selected;if(String(value||"").trim())onCheck(value)},"lp-btn lp-primary");
  function draw(){
   modeRow.replaceChildren();answerArea.replaceChildren();const toggle=btn(modeRow,manual?"切换为"+(config.tiles?"词块":"选项"):"⌨ 手动输入",()=>{if(input)draft=input.value;q.inputMode=manual?"choice":"manual";manual=!manual;draw();save()},"lp-mode-toggle");
   toggle.setAttribute("aria-pressed",String(manual));
   if(manual){
    input=add(answerArea,config.tiles?"textarea":"input",undefined,"lp-input");if(config.tiles)input.rows=2;input.placeholder=config.zh?"输入中文答案":"输入英文答案";input.setAttribute("aria-label",input.placeholder);input.lang=config.zh?"zh-CN":"en";input.autocapitalize="none";input.autocomplete="off";input.spellcheck=false;input.value=draft;
    input.oninput=()=>{draft=input.value;q.draft=draft;submit.disabled=!draft.trim()};input.onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229&&!submit.disabled){e.preventDefault();submit.click()}};submit.disabled=!draft.trim();return
   }
   input=null;
   if(config.tiles){
    const result=add(answerArea,"div",undefined,"lp-tiles lp-selected"),bank=add(answerArea,"div",undefined,"lp-tiles lp-bank");
    const available=config.available;
    function tilesDraw(){
     result.replaceChildren();bank.replaceChildren();
     if(!chosen.length)add(result,"small","点击下方词块组成答案","lp-muted");
     function tile(parent,item,action,used){let b=btn(parent,item.text,action,"lp-tile");if(!config.zh&&!config.letters&&/[a-z]/i.test(item.text)){const p=pronInfo(item.text);holdMeaning(b,panel,item.text+" "+p.ipa+" · "+p.zh,()=>{action();play(item.text,false)})}b.disabled=used;if(used)b.classList.add("lp-used")}
     for(const x of chosen)tile(result,x,()=>{chosen=chosen.filter(y=>y.id!==x.id);tilesDraw()},false);
     for(const x of available)tile(bank,x,()=>{chosen.push(x);tilesDraw()},chosen.some(y=>y.id===x.id));
     submit.disabled=!chosen.length
    }
    tilesDraw()
   }else{
    for(const value of config.values){const row=add(answerArea,"div",undefined,"lp-seven-option"+(selected===value?" selected":""));
     if(config.zh)add(row,"span",value,"lp-option-label");else vocabLine(row,value,panel,{onTap:()=>{selected=value;config.onSelect?.(value);draw()}});
     const b=btn(row,selected===value?"已选 ✓":"选择",()=>{selected=value;config.onSelect?.(value);draw()},"lp-choice-select");b.setAttribute("aria-pressed",String(selected===value));if(!config.zh)b.setAttribute("aria-label","选择 "+value);
    }
    submit.disabled=!selected
   }
  }
  draw();
 }
 function sevenQuestion(s,q,w){
  const r=q.context,t=state.tracks[s.track],kind=q.type,voice=kind==="becSpeak"||kind==="becRecall",zhAnswer=kind==="becTranslate",target=kind==="becSpeak"||kind==="becListen"||kind==="becDialogue"?r.en:zhAnswer?r.zh:kind==="becFill"?contextTerm(r):r.focus,feedback=s.feedback||q.cardSpeech;
  const wordMeaning=focusMeaning(r,w),seed=s.started+":"+q.id+":"+kind,others=q.decoys||[];
  add(body,"h2",sevenTitles[kind]||"商务练习");add(body,"small",s.contextStage||"BEC 商务词汇","lp-overline");if(r.isolated)add(body,"small","原资料暂无可靠搭配，本词先独立训练。","lp-muted");if(r.source?.length)add(body,"small","来源："+r.source.join(" / "),"lp-muted");
  const card=add(body,"div",undefined,"lp-seven-card"),panel=add(card,"div",undefined,"lp-context-meaning");panel.hidden=true;panel.setAttribute("role","status");
  const complete=!!feedback;let fillLine=null;
  if(kind==="becSpeak"){vocabLine(card,r.en,panel,{zh:r.zh});audioControls(card,r.en)}
  else if(kind==="becFill"){
   const pict=add(card,"div",sceneIcons[r.focus]||"💼","lp-business-picture");pict.setAttribute("aria-hidden","true");
   fillLine=vocabLine(card,r.en,panel,{blank:complete?null:contextTerm(r),zh:r.zh});add(card,"p",r.zh,"lp-meaning");
  }else if(kind==="becChoice"||kind==="becRecall"){
   add(card,"div",wordMeaning,"lp-recall-word");if(complete){vocabLine(card,r.focus,panel);audioControls(card,r.focus)}
  }else if(kind==="becTranslate"){vocabLine(card,r.en,panel,{zh:r.zh});audioControls(card,r.en)}
  else if(kind==="becDialogue"){
   const dialoguePrompts={appointment:["How can we meet the client?","我们怎样才能见到客户？"],meeting:["What is on your schedule?","你的日程上有什么安排？"],agenda:["How can we prepare for the meeting?","如何准备会议？"],schedule:["What should we check before the meeting?","会议前应该核对什么？"],email:["How should we respond?","我们应该怎么回复？"],attachment:["How can I read the file?","我怎样才能查看文件？"],quotation:["How can we find out the price?","怎样才能了解价格？"],price:["What should we ask the supplier to confirm?","应请供应商确认什么？"],discount:["How can we make the offer more attractive?","如何使报价更有吸引力？"],order:["What should we do after choosing the product?","选好产品后该怎么做？"],contract:["What do we need to do to complete the deal?","怎样正式确认交易？"],invoice:["The customer needs a billing document. What should we do?","客户需要开票文件。我们应该做什么？"],payment:["What is the next step after invoicing?","开票后下一步是什么？"],deposit:["How do we secure the order?","怎样确认并保留订单？"],balance:["What should we do after paying the deposit?","付定金之后该做什么？"],delivery:["The order is ready. What next?","订单已准备好，接下来做什么？"],complaint:["A customer is unhappy. What should we do?","客户不满意，我们该做什么？"],profit:["What is the financial goal?","财务目标是什么？"]};
   const [prompt,promptZh]=dialoguePrompts[r.focus]||(r.isolated?["Which English term should I use here?","这里我应该用哪个英文词？"]:r.number<=434&&r.number>=329?["What should I say on the phone?","电话里我该怎么说？"]:r.number>=811&&r.number<=855?["How should we word this in the contract?","合同里这句话该怎么写？"]:r.number>=860?["What should we tell the shipping team?","该怎样向发货团队说明？"]:["How would you put this in English?","你会怎样用英语表达这句话？"]);
   add(card,"small","同事","lp-overline");vocabLine(card,prompt,panel,{zh:promptZh});audioControls(card,prompt);
   add(card,"small","你的答复","lp-overline");add(card,"div","请表达："+r.zh,"lp-meaning")
  }else if(kind==="becListen"){add(card,"div","▂ ▅ ▃ ▇ ▅ ▂ ▆ ▃","lp-sound-wave");audioControls(card,r.en,true);if(complete)vocabLine(card,r.en,panel,{zh:r.zh});else btn(card,"听力不可用？改做文字题",()=>{q.type="becDialogue";q.inputMode="manual";save();renderQuestion()},"lp-mode-toggle")}
  function check(value){if(!String(value||"").trim())return;const ok=practiceMatch(value,target,zhAnswer);s.attempts++;if(ok)s.correct++;else noteMistake(s,t,q,w);s.feedback={ok,right:target,value};delete q.draft;save();renderQuestion()}
  if(complete){
   const result=add(body,"div",undefined,feedback.ok?"lp-feedback lp-right":"lp-feedback lp-wrong");result.setAttribute("role","alert");
   add(result,"strong",feedback.ok?"✓ 答对了！":"再试一次");
   if(feedback.assessment){
    const m=feedback.assessment;add(result,"p","腾讯云 · "+Math.round(m.score)+" 分 · 完整度 "+(m.completion==null?"未返回":Math.round(m.completion*100)+"%"));
    add(result,"small","通过条件为总分至少 70 分、完整度至少 90%、各词至少 60 分且无漏读或增读。");
    for(const x of m.words){const bad=x.accuracy<60||x.tag!==0;const line=add(result,"div",undefined,bad?"lp-needs":"lp-matched");vocabLine(line,x.word,panel);add(line,"small",x.accuracy==null||x.accuracy<0?"未评分":Math.round(x.accuracy)+" 分");if(bad){const p=pronInfo(x.word);add(line,"p",(p.ipa||"")+" "+(p.zh||"")+" · "+A.coach(x.word,p.ipa).tip);btn(line,"听示范",()=>play(x.word,true))}}
   }
   if(!feedback.ok&&!feedback.assessment){add(result,"small","你的答案");if(/[a-z]/i.test(feedback.value||feedback.recognized||""))vocabLine(result,feedback.value||feedback.recognized,panel);else add(result,"p",feedback.value);add(result,"small","正确答案");if(zhAnswer)add(result,"p",target);else vocabLine(result,target,panel)}
   vocabLine(result,r.en,panel,{zh:r.zh});add(result,"p",r.zh);
   const p=pronInfo(contextTerm(r));add(result,"small",contextTerm(r)+" "+p.ipa+" · "+(p.zh||wordMeaning));
   btn(result,"🔊 听正确读法",()=>play(r.en,false));
   if(feedback.recognized){add(result,"small","语音识别匹配率 "+feedback.score+"%（语音转文字结果）");for(const item of A.score(target,feedback.recognized).words.filter(x=>x.status!=="matched")){const p=pronInfo(item.word),guide=A.coach(item.word,p.ipa);vocabLine(result,item.word,panel);add(result,"small",guide.ipa+" · "+guide.tip)} }if(!feedback.ok){if(!feedback.assessment)for(const msg of typedDiff(target,feedback.value||feedback.recognized||"",zhAnswer?"zh":"en").slice(0,4))add(result,"small",msg);add(result,"small","已记入错题，本小课末尾重新练习。");if(feedback.assessment)btn(result,"现在重练或改用打字",()=>{delete q.cardSpeech;delete q.draft;s.feedback=null;save();renderQuestion()})}
   btn(foot,feedback.ok?"继续下一题":"下一题",next,"lp-btn lp-primary");return;
  }
  if(voice){
   if(kind==="becSpeak")add(body,"small","点击英文发音，长按查看音标和释义。","lp-muted");
   const mic=add(body,"div",undefined,"lp-seven-mic"),area=add(body,"div",undefined,"lp-seven-recognition");
   // Speaking and typing are interchangeable. A missing/denied recording never blocks typing.
   speechQuestion(s,{...q,target},w,{parent:q,area,mic,showEnglish:()=>{},hideFeedback:true});
   const input=add(body,"input",undefined,"lp-input");input.placeholder=kind==="becSpeak"?"也可输入听到的完整英文":"也可输入对应英文";input.autocapitalize="none";input.autocomplete="off";input.spellcheck=false;input.lang="en";input.setAttribute("aria-label",input.placeholder);
   input.value=q.draft||"";const submit=btn(foot,"检查答案",()=>check(input.value),"lp-btn lp-primary");submit.disabled=!input.value.trim();input.oninput=()=>{q.draft=input.value;submit.disabled=!input.value.trim()};input.onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing&&!submit.disabled){e.preventDefault();submit.click()}};return
  }
  if(zhAnswer||kind==="becListen"){
   const parts=zhAnswer?zhTiles(target):target.trim().split(/\s+/);
   const extra=zhAnswer?["项目","发送","客户"].filter(x=>!parts.includes(x)).slice(0,2):others.flatMap(x=>[contextTerm(x)]).filter(x=>!parts.some(p=>key(x)===key(p))).slice(0,2);
   const available=shuffled([...parts,...extra].map((text,id)=>({text,id})),seed);
   inputSwitch(s,q,body,panel,{tiles:true,zh:zhAnswer,available},check)
  }else{
   const values=shuffled([...new Set([target,...others.map(x=>kind==="becDialogue"?x.en:kind==="becFill"?contextTerm(x):x.focus)])],seed);
   inputSwitch(s,q,body,panel,{tiles:false,zh:false,values,onSelect:value=>{const blank=fillLine?.querySelector(".lp-context-blank");if(blank)blank.textContent=value}},check)
  }
 }

 function contextQuestion(s,q,w){
  const r=q.context,t=state.tracks[s.track],f=s.feedback,recall=q.type==="contextRecall",listening=q.type==="contextListen",target=recall?r.en:r.focus;
  add(body,"h2",recall?"根据中文，写出商务短语":listening?"听短语，填写重点词":"补全商务搭配");
  add(body,"small",s.contextStage||"BEC 商务词汇","lp-overline");
  const card=add(body,"div",undefined,"lp-context-card");
  const strip=add(card,"div",undefined,"lp-context-phrase"),meaning=add(card,"div",undefined,"lp-context-meaning");meaning.hidden=true;const guidePanel=add(card,"div",undefined,"lp-teach-box");guidePanel.hidden=true;
  if(recall&&!f){add(strip,"strong",r.zh)}
  else{
   for(const tok of G.tokens(r.en)){
    const missing=key(tok)===key(r.focus)&&!f;
    if(missing){add(strip,"strong","_____","lp-context-blank");continue}
    const p=pronInfo(tok),b=btn(strip,tok,()=>{},"lp-context-token");holdMeaning(b,meaning,tok+" "+p.ipa+" · "+p.zh,()=>{showSyllables(guidePanel,tok);play(tok,true,[],null,false,true)});
   }
   const translate=btn(card,"长按或点击查看整句中文",()=>{},"lp-context-hint");holdMeaning(translate,meaning,r.zh);let phraseHold;strip.onpointerdown=e=>{if(e.target!==strip&&e.target.tagName==="BUTTON")return;phraseHold=setTimeout(()=>{meaning.textContent=r.zh;meaning.hidden=false},450)};strip.onpointerup=strip.onpointercancel=strip.onpointerleave=()=>clearTimeout(phraseHold);
  }
  if(!recall||f){
   const controls=add(card,"div",undefined,"lp-play");
   const normal=btn(controls,"🔊 正常朗读",()=>play(r.en,false,[],normal));
   const slow=btn(controls,phraseClip(r.en)?"逐词慢读＋整句":"逐词慢读",()=>slow.dataset.playing?stopReading():play(r.en,true,[],slow));
   btn(controls,"备用朗读",()=>play(r.en,false,[],null,true));
  }
  if(f){
   const panel=add(body,"div",undefined,f.ok?"lp-feedback lp-right":"lp-feedback lp-wrong");add(panel,"strong",f.ok?"✓ 正确":"再试一次");
   if(!f.ok)add(panel,"p","你的答案："+f.value);
   add(panel,"p",r.en+" · "+r.zh);const p=pronInfo(r.focus);add(panel,"p",r.focus+" "+p.ipa+" · "+p.zh);showSyllables(guidePanel,r.focus);if(!f.ok)add(panel,"small","注意该词在这组搭配中的用法。");
   if(!f.ok)for(const msg of typedDiff(target,f.value,"en").slice(0,4))add(panel,"small",msg);
   if(f.ok)btn(foot,"继续下一题",next,"lp-btn lp-primary");
   else{add(panel,"small","已加入错题库，本关末尾会再练。");btn(foot,"下一题",next,"lp-btn lp-primary");btn(foot,"重新练习",()=>{s.feedback=null;save();renderQuestion()},"lp-btn");}return;
  }
  if(!recall)add(body,"p","点击单词听发音，长按查词义；听整句后填写空缺。","lp-muted");
  const input=add(body,"input",undefined,"lp-input");input.placeholder=recall?"输入完整英文短语":"输入空缺的英文单词";input.lang="en";input.autocomplete="off";input.autocapitalize="none";input.spellcheck=false;input.setAttribute("aria-label",input.placeholder);
  const submit=btn(foot,"检查答案",()=>{const value=input.value.trim();if(!value)return;const ok=same(value,target);s.attempts++;if(ok)s.correct++;else noteMistake(s,t,q,w);s.feedback={ok,right:target,value};save();renderQuestion()},"lp-btn lp-primary");submit.disabled=true;input.oninput=()=>submit.disabled=!input.value.trim();input.onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing&&!submit.disabled)submit.click()};
 }


 function decoratePracticeEnglish(){
  if(!document.createTreeWalker||!document.createDocumentFragment)return;
  const panel=add(body,"div",undefined,"lp-inline-gloss");panel.hidden=true;panel.setAttribute("role","status");
  for(const root of [body,foot]){
   const walker=document.createTreeWalker(root,4),nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
   for(const node of nodes){const p=node.parentElement,value=node.nodeValue||"";if(!p||!/[A-Za-z]{2,}/.test(value)||p.closest("button,input,textarea,select,script,style,.lp-vocab-line,.lp-context-meaning,.lp-inline-gloss,.lp-teach-box,.lp-ipa,.word-strip,.lp-source-text,.lp-sound-wave"))continue;
    // Only actual English tokens; avoid labels like 100% XP and transcription symbols.
    const pattern=/[A-Za-z]+(?:['’][A-Za-z]+)*/g;let m,last=0,matchCount=0,frag=document.createDocumentFragment();
    while((m=pattern.exec(value))){const word=m[0],info=pronInfo(word);if(!info.ipa||!info.zh||/^(XP|BEC|AI|WiFi|Wi|Fi|MB|WebAssembly|PDF)$/i.test(word))continue;
     if(value.slice(0,m.index).split("/").length%2===0&&value.slice(m.index+word.length).includes("/"))continue;
     if(m.index>last)frag.append(document.createTextNode(value.slice(last,m.index)));
     const span=document.createElement("span");span.className="lp-inline-word";span.textContent=word;span.tabIndex=0;span.setAttribute("role","button");holdMeaning(span,panel,word+" "+info.ipa+" · "+info.zh,()=>play(word,false));span.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();span.click()}else if(e.key==="?"||(e.shiftKey&&e.key==="F10")){e.preventDefault();panel.hidden=false;panel.textContent=word+" "+info.ipa+" · "+info.zh}};frag.append(span);last=m.index+word.length;matchCount++;
    }
    if(matchCount){if(last<value.length)frag.append(document.createTextNode(value.slice(last)));node.replaceWith(frag)}
   }
  }
 }
 function legacySwitchQuestion(s,q,w){
  const kind=q.type,types=["phraseBuild","phraseListen","wordBuild","translate","listenSentence","fill","dialogue","listen","sentence"];if(!types.includes(kind))return false;
  const f=s.feedback,t=state.tracks[s.track],seed=s.started+":"+s.index,listen=["phraseListen","listenSentence","listen"].includes(kind),zh=kind==="translate",choices=["fill","dialogue","listen"].includes(kind),letters=kind==="wordBuild";
  const target=kind==="fill"?q.right:kind==="dialogue"?q.turn[2]:kind==="sentence"?w.example?.[0]:kind==="listenSentence"?q.target:zh?q.right:w.en;
  if(!target)return false;
  const english=kind==="fill"?q.target.replace("____",q.right):kind==="dialogue"?q.turn[0]:kind==="sentence"?w.example[0]:kind==="listenSentence"||zh?q.target:w.en;
  add(body,"h2",kind==="dialogue"?q.scene||"商务对话":kind==="fill"?"选词填空":listen?"听音作答":zh?"翻译成中文":letters?"拼写单词":"用词块组成英文");
  const card=add(body,"div",undefined,"lp-seven-card"),panel=add(card,"div",undefined,"lp-context-meaning");panel.hidden=true;
  if(kind==="fill"){vocabLine(card,english,panel,{blank:!f?q.right:null});add(card,"p",q.translation||"")}
  else if(kind==="dialogue"){vocabLine(card,english,panel,{zh:q.turn[1]});audioControls(card,english)}
  else if(zh){vocabLine(card,english,panel);audioControls(card,english)}
  else if(listen){audioControls(card,english,true);if(f)vocabLine(card,english,panel)}
  else{add(card,"div",kind==="sentence"?w.example[1]:w.zh,"lp-meaning");if(f)vocabLine(card,english,panel)}
  function check(value){if(!String(value).trim())return;const ok=practiceMatch(value,target,zh);s.attempts++;if(ok)s.correct++;else noteMistake(s,t,q,w);s.feedback={ok,right:target,value};delete q.draft;save();renderQuestion()}
  if(f){const p=add(body,"div",undefined,f.ok?"lp-feedback lp-right":"lp-feedback lp-wrong");add(p,"strong",f.ok?"✓ 答对了！":"再试一次");if(!f.ok){add(p,"p","你的答案 "+f.value);add(p,"small","正确答案")};if(zh)add(p,"p",target);else vocabLine(p,target,panel);if(!f.ok)add(p,"small","已记入错题，本关末尾重新练习。");btn(foot,"下一题",next,"lp-btn lp-primary");return true}
  if(choices){const values=kind==="fill"?q.options:kind==="dialogue"?[q.turn[2],...q.turn[4]]:distractors(w,pool,"listen",seed);inputSwitch(s,q,body,panel,{tiles:false,zh:false,values:shuffled([...new Set(values)],seed)},check)}
  else{const parts=letters?Array.from(target):zh?(q.parts||zhTiles(target)):target.trim().split(/\s+/);const available=shuffled(parts.map((text,id)=>({text,id})),seed);inputSwitch(s,q,body,panel,{tiles:true,zh,letters,available},check)}
  return true
 }

 function unitMenu(s){
  const count=unitTypes.filter(([type])=>unitStats(s,type).complete).length,ready=count===unitTypes.length;
  title.textContent=levelName()+" · 单元学习";progress.max=8;progress.value=count;
  add(body,"h2",s.contextStage||"本单元学习");add(body,"p",s.words.length+" 个重点词 / 短语 · "+count+"/7 小课完成","lp-overline");
  if(s.unitLast){const label=unitTypes.find(x=>x[0]===s.unitLast)?.[1];add(body,"p","✓ "+label+" 小课已完成","lp-unit-mini-done");}
  const grid=add(body,"div",undefined,"lp-unit-grid");
  for(const [type,label,desc,icon] of unitTypes){const inf=unitStats(s,type),b=btn(grid,"",()=>{if(unitSelect(s,type)){save();renderQuestion()}},"lp-unit-card"+(inf.complete?" lp-unit-complete":""));add(b,"span",icon,"lp-unit-icon");const d=add(b,"span",undefined,"lp-unit-home-label");add(d,"b",label);add(d,"small",inf.complete?"已完成":inf.done+"/"+inf.total+" · "+desc);add(b,"span",inf.complete?"✓":"›","lp-unit-state");b.disabled=inf.complete;}
  const game=btn(body,"",()=>{if(unitSelect(s,"pair")){save();renderQuestion()}},"lp-unit-game"+(ready?" lp-unit-game-ready":""));add(game,"span","↔","lp-unit-icon");const details=add(game,"span",undefined,"lp-unit-home-label");add(details,"b","趣味连连");add(details,"small",ready?"单元结业挑战：把英语与中文配成一对":"完成全部七个小课后解锁");add(game,"span",ready?"开始":"🔒","lp-unit-state");game.disabled=!ready;
  if(ready)btn(foot,"开始趣味连连",()=>{unitSelect(s,"pair");save();renderQuestion()},"lp-btn lp-primary");else btn(foot,"返回首页",()=>dialog.close(),"lp-btn");
 }
 function unitBack(s){unitStash(s);s.unitActive="menu";save();renderQuestion()}
 function unitPairGame(s){
  const pairs=unitPairs(s);s.unitMatched??={};title.textContent="单元挑战 · 趣味连连";progress.max=Math.max(1,pairs.length);progress.value=pairs.filter(p=>s.unitMatched[p.id]).length;
  btn(body,"‹ 返回小课",()=>unitBack(s),"lp-unit-back");
  add(body,"h2","中英文连连看");add(body,"p","点击左边英文和右边中文，找到正确的一对。长按英文可查音标。","lp-muted");
  const counter=add(body,"p",undefined,"lp-unit-pair-count"),meaning=add(body,"div",undefined,"lp-context-meaning");meaning.hidden=true;meaning.setAttribute("role","status");
  const board=add(body,"div",undefined,"lp-unit-pair-board"),message=add(body,"p","","lp-unit-pair-message");message.setAttribute("role","status");
  let selected=null,wrong=null;const total=pairs.length;
  function finishPair(){s.unitActive="finished";s.index=s.queue.length;s.feedback=null;save();renderQuestion()}
  function draw(){
   const done=pairs.filter(p=>s.unitMatched[p.id]).length;counter.textContent=done+" / "+total+" 对已连接";progress.value=done;board.replaceChildren();foot.replaceChildren();
   const groupIndex=pairs.findIndex(p=>!s.unitMatched[p.id]);if(groupIndex<0){add(board,"div","✓ 全部配对成功！","lp-unit-pair-win");message.textContent="本单元全部小课和趣味挑战已完成。";btn(foot,"完成单元",finishPair,"lp-btn lp-primary");return;}
   const page=Math.floor(groupIndex/5),group=pairs.slice(page*5,page*5+5),left=shuffled(group,s.started+"pairL"+page),right=shuffled(group,s.started+"pairR"+page);if(right.length>1&&right.every((p,i)=>p.id===left[i].id))right.push(right.shift());
   const lcol=add(board,"div",undefined,"lp-unit-pair-col"),rcol=add(board,"div",undefined,"lp-unit-pair-col");add(lcol,"small","英文","lp-unit-pair-label");add(rcol,"small","中文","lp-unit-pair-label");
   function pick(side,p){
    if(s.unitMatched[p.id])return;
    if(!selected||selected.side===side){selected=selected?.id===p.id&&selected.side===side?null:{id:p.id,side};wrong=null;message.textContent="";draw();return}
    const leftId=side==="en"?p.id:selected.id,rightId=side==="zh"?p.id:selected.id;const ok=unitPairMatch(s,leftId,rightId);s.attempts++;
    if(ok){s.correct++;message.textContent="✓ 配对正确！";wrong=null}
    else{wrong={leftId,rightId};message.textContent="这两项不匹配，再试一次。";const item=pairs.find(x=>x.id===leftId),q=s.queue.find(q=>q.id===item?.wordId&&unitKind(q)==="becChoice");if(q)noteMistake(s,state.tracks[s.track],q,s.words.find(w=>w.id===q.id)||{});}
    selected=null;save();draw();
   }
   function tile(parent,p,side){
    const done=s.unitMatched[p.id],active=selected?.side===side&&selected.id===p.id,bad=wrong&&(side==="en"?wrong.leftId:wrong.rightId)===p.id;
    const b=btn(parent,(side==="en"?p.en:p.zh)+(done?" ✓":""),()=>pick(side,p),"lp-unit-pair-tile"+(done?" lp-unit-pair-matched":active?" lp-unit-pair-selected":bad?" lp-unit-pair-wrong":""));
    b.setAttribute("aria-pressed",String(!!active));if(done)b.setAttribute("aria-label",(side==="en"?p.en:p.zh)+" 已配对");
    if(side==="en"){const terms=partsOf(p.en).map(t=>{const info=pronInfo(t);return t+" "+info.ipa+" "+info.zh}).join(" · ");holdMeaning(b,meaning,p.en+" — "+p.zh+" | "+terms,()=>{pick(side,p);play(p.en,false)});}
   }
   for(const p of left)tile(lcol,p,"en");for(const p of right)tile(rcol,p,"zh");
   btn(foot,"完成当前配对后继续",()=>{},"lp-btn lp-primary").disabled=true;
  }
  draw();
 }
 function renderQuestion(){
  try{
  micCleanup?.();micCleanup=null;stopReading();sequence=[];body.replaceChildren();foot.replaceChildren();body.scrollTop=0;status.textContent="";
  const s=session();if(!s)return;const previousUnit=s.unitMode;if(initUnit(s)){if(!previousUnit)save();if(s.unitActive==="menu"){unitMenu(s);return}if(s.unitActive==="pair"){unitPairGame(s);return}}const q=s.queue[s.index];progress.max=s.queue.length;progress.value=s.index;title.textContent=quickMode?(s.kind==="wrong"?"错题重练":s.kind==="review"?"智能复习":s.kind==="speaking"?"语音跟读":s.kind==="phrases"?"短语训练":s.kind==="readings"?"资料闯关":s.kind==="common900"?"常用语900句":"商务情景对话"):levelName()+" · 第 "+(state.tracks[s.track].lessons.filter(l=>!l.review).length+1)+" 关";
  if(!q){const completedQuick=quickMode;const result=finish(state,completedQuick);save();renderHome();progress.value=progress.max;title.textContent="练习完成";add(body,"div","✓","lp-celebrate");add(body,"h2","完成得很好！");add(body,"p","获得 "+result.xp+" XP"+(result.newCount?" · "+result.newCount+" 个新词":"")+(result.phraseCount?" · "+result.phraseCount+" 个短语":""));add(body,"p","共作答 "+result.attempts+" 次"+(result.retries?"，错题已在本关安排重练，并保留到错题库。":"。"));if(result.deferredSpeech)add(body,"p",result.deferredSpeech+" 项跟读待补练，未算作发音通过。可返回路线打开语音跟读。","lp-feedback lp-neutral");if(result.kind==="wrong"){add(body,"p","错题记录已更新，连续两轮首次答对才会标记已掌握。","lp-muted");btn(foot,"返回错题库",()=>openWrongBank(),"lp-btn lp-primary");}else if(["speaking","dialogue","phrases","readings","common900"].includes(result.kind))btn(foot,"继续练习",()=>openQuick(result.kind),"lp-btn lp-primary");else if(!completedQuick)btn(foot,"继续下一关",()=>open(false),"lp-btn lp-primary");else btn(foot,"开始新课",()=>open(false),"lp-btn lp-primary");btn(foot,"返回路线",()=>dialog.close());if(!completedQuick||result.kind==="review")for(const id of result.words){const w=s.words.find(x=>x.id===id);if(w)record?.(w,!s.missed?.[id])}return}
  const w=q.phrase||s.words.find(x=>x.id===q.id)||{};if(G){if(w.en)w.en=G.clean(w.en);if(q.type==="speak")q.target=G.clean(q.target)}if(!w.id&&q.type!=="dialogue"&&q.type!=="reading"&&!q.coach){status.textContent="该词条不存在";return}
  if(s.unitMode&&unitTypeKeys.has(s.unitActive)){const inf=unitStats(s,s.unitActive),label=unitTypes.find(x=>x[0]===s.unitActive)?.[1];title.textContent=label+" · 独立小课";progress.max=Math.max(1,inf.total);progress.value=inf.done;btn(body,"‹ 返回本单元",()=>unitBack(s),"lp-unit-back");add(body,"p",q.retry?"错题重练 · "+inf.remaining+" 题待练":Math.min(inf.done+1,inf.total)+" / "+inf.total,"lp-overline")}else add(body,"p",(s.index+1)+" / "+s.queue.length+(q.retry?" · 错题再练":""),"lp-overline");
  if(q.context&&q.type.startsWith("bec")){sevenQuestion(s,q,w);return}
  if(q.context){contextQuestion(s,q,w);return}
  if(["learn","phraseLearn","meaning","phraseMeaning","spell"].includes(q.type)){activeLearn(s,q,w);return}
  const t=state.tracks[s.track],seed=s.started+":"+s.index,feedback=s.feedback;
  const check=value=>{if(!String(value).trim()){status.textContent="请选择或输入答案。";return}answer(s,t,q,w,value);save();renderQuestion()};
  if(q.type==="speak"){
   if(s.feedback&&(s.feedback.recognized||s.feedback.deferred||s.feedback.skipped||s.feedback.self)){q.cardSpeech=s.feedback;s.feedback=null}
   const target=speechItem(q,w);q.direction=target.zh?"zh":"listen";activeLearn(s,q,target);return
  }
  if(q.type==="reading"){
   const r=q.reading;add(body,"h2",r.title);const card=add(body,"div",undefined,"lp-source-reader");
   const done=btn(foot,"已阅读，继续",()=>{readingState(t)[r.id]=true;next()},"lp-btn lp-primary");
   if(r.asset){add(card,"p","扫描原页 · 阅读练习，未自动生成题目","lp-muted");const img=add(card,"img");img.alt=r.title;done.disabled=true;Promise.resolve(readingAsset?.(r.asset)).then(data=>{if(typeof data!=="string"||!/^iVBOR[\w+/=]+$/.test(data))throw Error("Missing scan");img.src="data:image/png;base64,"+data;done.disabled=false}).catch(()=>{add(card,"p","原页暂未读取成功，请重新激活资料或返回重试。","lp-muted")});}
   else{add(card,"div",r.text,"lp-source-text")}return
  }
  if(legacySwitchQuestion(s,q,w))return;
  if(q.type==="phraseDictation"){add(body,"h2","听写完整的英文句子");reader(body,w.en,!feedback);const input=add(body,"textarea",undefined,"lp-input lp-dictation");input.rows=4;input.placeholder="听到什么，就输入什么";input.autocapitalize="none";input.autocomplete="off";input.spellcheck=false;input.lang="en";input.value=feedback?.value||"";input.disabled=!!feedback;if(!feedback)btn(foot,"检查听写",()=>check(input.value),"lp-btn lp-primary");if(feedback&&w.zh)add(body,"p",w.zh,"lp-muted");}
  if(q.type==="phraseBuild"||q.type==="phraseListen"||q.type==="wordBuild"){
   const listening=q.type==="phraseListen",letters=q.type==="wordBuild";
   add(body,"h2",listening?"听短语，拼出英文":letters?"拼出这个单词":"用词块组成短语");
   if(!listening)add(body,"div",w.zh,"lp-meaning");
   reader(body,w.en,!feedback);
   const raw=w.en.split(/\s+/),chunk=raw.length>16?Math.ceil(raw.length/12):1;const parts=(letters?Array.from(w.en.toLowerCase()):raw.filter((_,i)=>i%chunk===0).map((_,i)=>raw.slice(i*chunk,(i+1)*chunk).join(" "))).map((x,i)=>({x,i})),joiner=letters?"":" ";
   const result=add(body,"div",undefined,"lp-tiles lp-selected"),tiles=add(body,"div",undefined,"lp-tiles lp-bank"+(letters?" lp-letters":""));
   if(feedback){add(result,"p",feedback.value);if(q.phrase)add(body,"p",w.zh,"lp-muted")}
   else {const extra=letters?[]:shuffled(["a","the","send","make","check","for","new","today"].filter(x=>!parts.some(p=>key(p.x)===x)),seed+"extra").slice(0,2).map((x,i)=>({x,i:parts.length+i}));
   const available=shuffled([...parts,...extra],seed+"bank");const submit=btn(foot,"检查答案",()=>check(sequence.map(x=>x.x).join(joiner)),"lp-btn lp-primary");const draw=()=>{result.replaceChildren();tiles.replaceChildren();if(!sequence.length)add(result,"small",letters?"点击字母":"点击下方词块","lp-muted");for(const part of sequence)btn(result,part.x,()=>{sequence=sequence.filter(x=>x.i!==part.i);draw()},"lp-tile");for(const part of available){const b=btn(tiles,part.x,()=>{sequence.push(part);draw()},"lp-tile");b.disabled=sequence.some(x=>x.i===part.i);if(b.disabled)b.classList.add("lp-used")}submit.disabled=sequence.length===0};draw();}
  }
  if(q.type==="pair"){
   add(body,"h2","中英词汇配对");add(body,"p","先选一侧，再选对应词。","lp-muted");
   q.done??=[];let selected=null;const grid=add(body,"div",undefined,"lp-pair-grid"),left=add(grid,"div"),right=add(grid,"div");
   function choose(item,side){if(q.done.includes(item.id))return;if(!selected||selected.side===side){selected={item,side};draw();return}if(selected.item.id===item.id){q.done.push(item.id);s.attempts++;s.correct++;status.textContent="配对成功！";if(q.done.length===q.pairs.length){save();renderQuestion();return}}else{s.attempts++;s.retries++;status.textContent="这两个词不匹配，已加入错题库。";q.pairMistake=true;s.missed[item.id]=true;t.wrong[item.id]=(t.wrong[item.id]||0)+1;putBankError(s,t,{type:"meaning",id:item.id},{...item});}selected=null;save();draw();if(q.pairMistake&&!foot.querySelector("button"))btn(foot,"下一题",next,"lp-btn lp-primary")}
   function draw(){left.replaceChildren();right.replaceChildren();for(const [parent,side,items] of [[left,"zh",q.pairs],[right,"en",shuffled(q.pairs,seed+"pair")]])for(const item of items){let b=btn(parent,item[side],()=>choose(item,side),"lp-option lp-pair");b.disabled=q.done.includes(item.id);if(b.disabled)b.classList.add("lp-pair-done");if(selected?.item.id===item.id&&selected.side===side)b.classList.add("lp-pair-selected")}}
   draw();if(q.done.length===q.pairs.length){add(body,"div","配对全部完成！","lp-feedback lp-right");btn(foot,"继续",next,"lp-btn lp-primary")}else if(q.pairMistake)btn(foot,"下一题",next,"lp-btn lp-primary");return
  }
  if(q.type==="fill"){add(body,"h2","选择合适的单词");add(body,"div",q.target,"lp-bubble lp-conversation");add(body,"p",q.translation,"lp-muted");let options=add(body,"div",undefined,"lp-options");for(const v of shuffled(q.options,seed)){let b=btn(options,v,()=>check(v),"lp-option");if(feedback){b.disabled=true;if(v===feedback.right)b.classList.add("lp-right");if(v===feedback.value&&!feedback.ok)b.classList.add("lp-wrong")}}if(feedback)reader(body,q.target.replace("____",q.right))}
  if(q.type==="listenSentence"||q.type==="translate"){
   const listening=q.type==="listenSentence";add(body,"h2",listening?"听句子，选词组成答案":"把句子翻译成中文");if(!listening)add(body,"div",q.target,"lp-bubble lp-conversation");reader(body,q.target,!feedback);
   let result=add(body,"div",undefined,"lp-tiles lp-selected"),tiles=add(body,"div",undefined,"lp-tiles");const words=(listening?q.target.trim().split(/\s+/):q.parts).map((x,i)=>({x,i}));
   if(feedback){add(result,"p",feedback.value);if(listening)add(body,"p",q.translation,"lp-muted")}
   else {let available=shuffled(words,seed+"mixed");const update=()=>{result.replaceChildren();tiles.replaceChildren();if(!sequence.length)add(result,"small","点击下方词块","lp-muted");for(const part of sequence)btn(result,part.x,()=>{sequence=sequence.filter(x=>x.i!==part.i);update()},"lp-tile");for(const part of available)if(!sequence.some(x=>x.i===part.i))btn(tiles,part.x,()=>{sequence.push(part);update()},"lp-tile")};update();btn(foot,"检查答案",()=>check(sequence.map(x=>x.x).join(listening?" ":"")),"lp-btn lp-primary")}
  }
  if(q.type==="dialogue"){
   add(body,"h2",q.scene);add(body,"small",q.role+" · 对话 "+(q.i+1)+"/"+q.total,"lp-overline");
   const bubble=add(body,"div",undefined,"lp-bubble");add(bubble,"p",q.turn[0],"lp-conversation");add(bubble,"small",q.turn[1]);reader(bubble,q.turn[0]);
   add(body,"h3","你会怎么回复？");const options=add(body,"div",undefined,"lp-options");
   for(const v of shuffled([q.turn[2],...q.turn[4]],seed)){const b=btn(options,v,()=>check(v),"lp-option");if(feedback){b.disabled=true;if(same(v,feedback.right))b.classList.add("lp-right");if(same(v,feedback.value)&&!feedback.ok)b.classList.add("lp-wrong")}}
   if(feedback){add(body,"p",q.turn[3],"lp-muted");reader(body,q.turn[2]);}
  }
  if(q.type==="listen"){add(body,"h2","听发音，选出对应英文");let a=add(body,"div",undefined,"lp-play");btn(a,"🔊 点我播放",()=>play(w.en),"lp-btn lp-primary");btn(a,"逐词慢读",()=>play(w.en,true));let options=add(body,"div",undefined,"lp-options");for(const v of distractors(w,pool,"listen",seed)){let b=btn(options,v,()=>check(v),"lp-option");if(feedback){b.disabled=true;if(same(v,feedback.right))b.classList.add("lp-right");if(same(v,feedback.value)&&!feedback.ok)b.classList.add("lp-wrong")}}}
  if(q.type==="sentence"){add(body,"h2","按顺序组成商务句子");add(body,"p",w.example[1],"lp-meaning");let result=add(body,"div",undefined,"lp-tiles lp-selected"),tiles=add(body,"div",undefined,"lp-tiles");const words=w.example[0].trim().split(/\s+/).map((x,i)=>({x,i}));if(feedback)add(result,"p",feedback.value);else {let available=shuffled(words,seed);const update=()=>{result.replaceChildren();tiles.replaceChildren();for(const part of sequence)btn(result,part.x,()=>{sequence=sequence.filter(x=>x.i!==part.i);update()},"lp-tile");for(const part of available)if(!sequence.some(x=>x.i===part.i))btn(tiles,part.x,()=>{sequence.push(part);update()},"lp-tile")};update();btn(foot,"检查句子",()=>check(sequence.map(x=>x.x).join(" ")),"lp-btn lp-primary")}}
  if(feedback){const panel=add(foot,"div",undefined,feedback.ok?"lp-feedback lp-right lp-bottom-feedback":"lp-feedback lp-wrong lp-bottom-feedback");add(panel,"strong",feedback.ok?"✓ 答对了！":"再试一次");add(panel,"p",feedback.ok?(q.phrase?q.phrase.zh:q.type==="meaning"?w.en:w.zh||feedback.right):"正确答案："+feedback.right);if(!feedback.ok){add(panel,"small","你的答案："+feedback.value);if(["phraseDictation","translate","listenSentence","phraseBuild","wordBuild","phraseListen"].includes(q.type))for(const item of typedDiff(feedback.right,feedback.value,q.type==="translate"?"zh":"en").slice(0,3))add(panel,"small",item)}if(!feedback.ok){add(panel,"small","已加入错题库，本关末尾会再练。");btn(foot,"下一题",next,"lp-btn lp-primary");btn(foot,"重新练习",()=>{s.feedback=null;save();renderQuestion()},"lp-btn")}else btn(foot,"继续",next,"lp-btn lp-primary")}
  }finally{decoratePracticeEnglish()}
 }
 function next(){const s=session(),q=s?.queue[s.index];if(!q)return;const w=q.phrase||s.words.find(x=>x.id===q.id)||{};if(!canAdvanceAfterCheck(s,q,speechItem(q,w))){status.textContent="请先提交一次答案，正确或错误都可以继续。";return}const wrong=checkedMistake(s,q)&&!s.feedback?.ok&&!q.cardSpeech?.ok&&s.kind!=="wrong";if(s.unitMode&&unitTypeKeys.has(s.unitActive)){unitAdvance(s,q,wrong);save();renderQuestion();return}if(wrong){const clone=bankQuestion(q);clone.retry=true;s.queue.push(clone)}s.index++;s.feedback=null;save();renderQuestion()}
 dialog.querySelector("#lpClose").onclick=()=>dialog.close();dialog.addEventListener("close",()=>{micCleanup?.();micCleanup=null;stopReading();quickMode=false;renderHome();});
 renderHome();
 return {show:open,practice:openQuick,select:(track)=>{state.selected=track;save();renderHome();open(false)}};
}
global.BECLearningPath={initUnit,unitStats,unitSelect,unitAdvance,unitComplete,unitPairs,unitPairMatch,contextLesson,contextData,contextCatalog,mount,ordered,lesson,distractors,answer,finish,blank,daily,streak,xp,key,same,addAdvanced,addMixed,addPhrases,allPhrases,phraseState,themeFor,setCorpus,addReadings,addCommon900,commonState,cardDirection,cardMatch,isDualCard,strictCardAnswer,typedPassed,speechPassed,dualPassed,dualCanAdvance,speechDeferred,deferSpeech,resolveSpeech,pendingSpeechQuestions,typedDiff,checkedMistake,canAdvanceAfterCheck,bankOf,putBankError,bankRows,bankSession,bankFinish,seedLegacyErrors};
})(typeof window!=="undefined"?window:globalThis);