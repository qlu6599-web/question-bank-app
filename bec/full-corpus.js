(function(g){"use strict";
const clean=s=>String(s??"").normalize("NFKC").replace(/[‘’]/g,"'").replace(/\s+/g," ").trim();
const zhOK=s=>/[\u3400-\u9fff]/.test(String(s||""))&&!/中文释义待补|暂无释义|中文待补|释义待补/.test(s);
const id=s=>clean(s).toLowerCase().replace(/[.!?。！？]+$/,"");
const english=s=>/[A-Za-z]{2}/.test(s)&&!/[\u3400-\u9fff]/.test(s);
const multi=s=>clean(s).split(/\s+/).length>1;
const maxText=12000;
function make(){const words=new Map(),phrases=new Map(),readings=[],pending=[];
 function word(en,zh,source,extras={}){en=clean(en);zh=clean(zh);if(!english(en))return;const k=id(en);if(!zhOK(zh)){pending.push({en,source});phrase(en,"",source,extras.example?.[0]);return}let prev=words.get(k);if(!prev){prev={en,zh,source:[source],example:extras.example,ph:extras.ph||"",aliases:extras.aliases||[]};words.set(k,prev)}else{if(!prev.source.includes(source))prev.source.push(source);if(!prev.example&&extras.example)prev.example=extras.example;}if(multi(en))phrase(en,zh,source,extras.example?.[0]);}
 function phrase(en,zh,source,example,theme){en=clean(en);zh=clean(zh);if(!english(en)||en.length>1020||(!multi(en)&&!zhOK(zh)))return;let k=id(en);if(!k)return;let prev=phrases.get(k);if(!prev){prev={id:k,en,zh:zhOK(zh)?zh:"",source:[source],theme:theme||source,example:example&&english(clean(example))?clean(example):""};phrases.set(k,prev)}else{if(!prev.source.includes(source))prev.source.push(source);if(!prev.zh&&zhOK(zh))prev.zh=zh;if(!prev.example&&example)prev.example=clean(example);}}
 function reading(k,title,content,asset){let text=asset?"":String(content||"").trim();if(!text&&!asset)return;readings.push({id:k,title,text:text.slice(0,maxText),asset:asset||null});}
 return {word,phrase,reading,result:()=>({words:[...words.values()],phrases:[...phrases.values()],readings,pending:[...new Map(pending.map(x=>[id(x.en),x])).values()].filter(x=>!words.has(id(x.en)))})}
}
function sentences(text){return String(text||"").replace(/\r/g," ").replace(/\n\s*/g," ").split(/(?<=[.!?])\s+(?=[A-Z“"'])/).map(s=>clean(s).replace(/^(?:Dear [^:]+:|Hi [^:]+:)\s*/,"")).filter(s=>english(s)&&s.split(/\s+/).length>=3&&s.length<=1020);}
function pre({words=[],pack,core,examplesFor,meaning,ipa,labels={},translation,common900}){
 const b=make();
 const supplements={"313":"我们确实需要更具体的技术资料。","315":"我会试试，但不能保证。","317":"不客气。","326":"这要看清单上有哪些项目。","327":"我们急需这些东西。","329":"我想和刘先生通话。","330":"请问约翰逊先生在吗？","331":"可以请你们老板接电话吗？","332":"请找位会说英语的人来。","333":"有人会说英语吗？","339":"您知道他什么时候回来吗？","347":"能请您说大声一点吗？","353":"他半小时后到。","354":"他已回家了。","358":"抱歉，陈先生现在不方便接听，您想找其他人吗？","359":"我把电话转给陈先生。","360":"请稍等，我帮您查一下他的号码。","374":"您有电话簿吗？","377":"打到美国要多少钱？","378":"请您给我回个电话好吗？","379":"我可以借用您的电话吗？","383":"角落里有个电话亭。","387":"号码是多少？","389":"电话好像坏了。","391":"我准备拨号了。","393":"没人接电话。","394":"昨天上午十点朋友给我打了电话。","396":"抱歉让您久等了。","397":"您想找哪位？","398":"您拨的是哪个号码？","400":"您从哪里打来的？","406":"您好，请问是陈先生家吗？","407":"您好，我想找陈先生。","408":"请您重复一遍好吗？","409":"他已经走了。","410":"他正在参加会议。","411":"您好，这里是总机。","412":"我晚些时候打给你。","413":"请问麦考伊先生在吗？","414":"我能用一下电话吗？","415":"我姓沈。","416":"请问是沈先生吗？","417":"是的，我就是沈先生。","418":"您想和哪位通话？","419":"我想找杰克先生。","426":"电话串线了。","428":"您恐怕打错了。","431":"我会给您回电话。","432":"让我跟她通个电话。","433":"请叫沈小姐接电话好吗？","434":"抱歉，她出去了。需要我帮您留言吗？","443":"嗯，考虑到您的情况，我看可以。您有什么提议？","447":"我想买些旅行支票。","449":"您带支票簿了吗？","450":"您想转账的金额。","451":"这张支票大约三天后结清。","452":"明白了，我去核实一下。","457":"我想您要汇的是美元。","465":"女士，这张支票的收款人是谁？","473":"给您，请核对。","489":"我们这款产品的需求量已经很大。","493":"很好，这正是我们想听到的。","495":"我们的产品比竞争对手的定价低。","496":"迄今为止，我们的服务深受客户欢迎。","517":"我们的保修涵盖零件费和人工费。","543":"考虑到产品性质和运输时间，这已经相当快了。","552":"通常什么时候能交货？","555":"我们得把这些费率和其他供应商的收费做个比较。","558":"第一项议程是讨论销售额下滑。","562":"我们已经讨论了不少内容，休息一下好吗？","563":"不知道大家怎么想，我想休息一下。","574":"抱歉打断一下，我有个问题。","582":"我没听清，能再讲一遍吗？","583":"抱歉，我不明白您想表达什么。","584":"请等我讲完再提问好吗？","601":"项目一开始我就参与了。","604":"数据证实该产品安全有效。","624":"建议零售价是多少？","627":"您认为产品安全的依据是什么？","629":"需要多少钱？","634":"最有可能在下月底开售。","638":"打扰一下，您是西部电子公司的苏珊·戴维斯吗？","643":"我是埃德温，我带您去酒店。","646":"旅途飞行顺利吗？","661":"您一定饿了。我们去吃点东西好吗？","662":"好啊，就在酒店餐厅吃吧。我有点累了。","667":"您吃过早饭了吗？","680":"我想介绍一下这家工厂的独特之处。","685":"抱歉，我不清楚。我去问问这个部门的主管。","704":"期待贵方就我们感兴趣的工艺品报价。","707":"最近有客户对贵方羊毛地毯感兴趣，并询问质量和价格。","709":"请寄来英雄牌钢笔和圆珠笔的全部资料，以便我们向客户介绍贵方产品。","717":"感谢询价。请告知所需数量，以便我们报价。","727":"希望这是双方互利合作的良好开端，我们一定会认真考虑贵方报价。","729":"另请注意，我们主要采用承兑交单方式结算。","733":"请注意，务必在圣诞节前交货，希望贵方能对此作出保证。","734":"本行业周转快，必须及时交货，因此需要贵方保证按期交付所有批次。","755":"我们现在的服装都用涤棉面料，更结实，很少需要熨烫，花样也更多。","760":"汤姆·李是我们在韩国的独家代理，因此无法直接向贵方报价。","771":"现电告爱华牌随身听的新价格，明日起生效。","778":"含运费总报价为每百件38.50英镑。这些货物免征增值税。","784":"这类商品竞争激烈。","792":"如果坚持原价，恐怕很难拿到这笔生意。","799":"与国际市场价格相比，我们的报价相当合理。","811":"希望下次谈判就是签约前的最后一次。","813":"这是国际惯例，我们不能违反。","820":"合同什么时候能准备好？","825":"寄售期间发生的一切争议均应通过友好协商解决。","830":"机器将采用最好的材料制造，并严格遵守合同规定。","835":"任何一方悔约均须按违约金条款支付违约金。","836":"由于贵方延迟交货，我们希望解除合同。","841":"一般来说，合同经双方签署后就不能更改。","842":"由于出现意外情况，合同中部分相关条款必须修改。","855":"您对包装和运输唛头的规定有异议吗？","860":"我们的标准化包装得到了许多国外客户的认可。","872":"若两周内不归还板条箱，每只将收取5美元。","875":"选用50升的大玻璃瓶最经济，可免费留用两个月。","876":"贵方订单中的各类货物将捆成大小适宜的包件发运。","880":"每只板条箱都加厚衬垫，内装四个大玻璃瓶。","884":"纸箱用两道打包带捆扎，各角用金属护角加固。","885":"使用泡沫塑料防止货物受压。","886":"选择合适的运输方式至关重要。","888":"一般来说，海运比铁路运输便宜，但速度较慢。","889":"空运速度更快，但费用更高。","890":"由于急需这批货物，我们必须坚持采用快运。","897":"由于制造商遇到意外困难，很抱歉发货延误了。","900":"恐怕我要告诉您一个不太好的消息。"};
 const numbered=(common900?.rows||[]).filter(r=>Array.isArray(r)&&Number.isInteger(r[0])&&r[0]>=1&&r[0]<=900&&english(clean(r[1]))&&typeof r[2]==="string").map(([number,en,zh,page,quality])=>({id:"c900-"+number,number,en:clean(en),zh:supplements[number]||clean(zh),page,quality:supplements[number]?"补译":quality,source:["BEC 初级常用语900句"],theme:"第 "+number+" 句 · 原资料第 "+page+" 页"}));
 for(const item of numbered)b.phrase(item.en,item.zh,"BEC 初级常用语900句",null,"常用语900句");
 for(const row of pack?.phrases||[])b.phrase(row[0],row[1],"初级常用语",null,"口语常用句");
 for(const row of core?.phrases||[])b.phrase(row.term,row.meaning,"核心商务短语",row.example_en,"核心商务搭配");
 for(const row of core?.words||[]){b.word(row.term,row.meaning,"核心商务词汇",{example:row.example_en?[row.example_en,row.example_zh]:null});if(row.example_en)b.phrase(row.example_en,row.example_zh,"核心商务搭配",null,row.category)}
 for(const group of ["cam","oral","topic"]){const label=labels["my_"+group]?.label||({cam:"剑桥初级词表",oral:"初级口语词汇",topic:"商务话题词汇"})[group];for(const row of pack?.[group]||[]){b.word(row.term,row.zh,label,{example:row.examples?.find(e=>zhOK(e[1])),ph:row.ph});for(const e of row.examples||[])b.phrase(e[0],e[1],label,null,row.topics?.[0]);}}
 for(const row of pack?.review||[])b.phrase(row[0],"","初级词汇复习例句",null,"听读复习");
 for(const row of translation?.sentences||[])for(const en of row.en||[])b.phrase(en,row.zh?.[0],"基础句型练习",null,"基础句型");
 for(const w of words){const sourceKeys=Object.keys(w.pdfSources||{}).filter(k=>!k.startsWith("pet_"));const eligible=!w.supplementOnly||w.official_bec||w.supplements?.business||sourceKeys.length||/BEC|商务/.test(w.source||"");if(!eligible)continue;
  const labelsFor=[...(w.official_bec?["剑桥初级官方词表"]:[]),...sourceKeys.map(k=>labels[k]?.label||k),...(w.supplements?.business?["商务英语补充"]:[])];if(!labelsFor.length)labelsFor.push("BEC 基础词库");
  const exs=examplesFor(w)||[],example=exs.find(x=>zhOK(x.zh))||exs[0];for(const label of labelsFor)b.word(w.w,meaning(w),label,{example:example?[example.en,example.zh||""]:null,ph:ipa?.(w),aliases:w.official_headwords||[]});
  for(const e of exs)b.phrase(e.en,e.zh,e.tag||labelsFor[0],null,"词汇搭配与例句");
  for(const key of sourceKeys)for(const r of w.pdfSources?.[key]||[]){b.word(r.term,r.zh,labels[key]?.label||key,{ph:r.ph,example:r.examples?.[0]});for(const e of r.examples||[])b.phrase(e[0],e[1],labels[key]?.label||key);}
 }
 for(let i=0;i<(pack?.pages||pack?.scans?.length||0);i++)b.reading("pre-scan-"+i,"初级常用语原页 · "+(i+1),"",{group:"pre",page:i});
 return {...b.result(),activated:!!pack,common900:numbered,common900Report:common900?.report||null};
}
const rawNames=["词汇记忆技巧","背单词三大原则","国际金融词汇","商务信函常用句型","近义词辨析","商务邮件常用语","BEC 通关词汇","中级高频词表","中级高频词汇讲解","写作范文"];
function mid(m){
 const b=make();if(!m)return b.result();
 for(const row of m.letters||[])b.phrase(row[1],row[2],"商务信函常用句型",null,row[0]);
 for(const row of m.practice||[])b.phrase(row[0],row[1],"商务邮件常用语",null,"商务邮件");
 // Raw mail pages remain available to read; the existing corrected practice rows are the drill answers.
 for(const card of m.cards||[]){const sources=[...new Set((card.refs||[]).map(x=>rawNames[x[0]]).filter(Boolean))];if(!sources.length)sources.push("中级词汇");const defs=(card.defs||[]).filter(zhOK).join("；");
  const exs=(card.info||[]).flatMap(x=>String(x).split(/\r?\n/).filter(l=>/^\s*\[例\]/.test(l)).map(l=>l.replace(/^\s*\[例\]\s*/,""))),ex=exs[0];for(const source of sources)b.word(card.t,defs,source,{example:ex?[ex,""]:null}); for(const example of exs){const ci=example.search(/[\u3400-\u9fff]/);b.phrase(ci>0?example.slice(0,ci):example,ci>0?example.slice(ci):"","中级词汇原例句",null,"高频词汇搭配");}
 }
 for(const [i,essay] of (m.essays||[]).entries()){b.reading("essay-"+i,"写作范文 "+(i+1),essay);for(const line of sentences(essay))b.phrase(line,"","写作范文",null,"写作句型");}
 for(const [i,pair] of (m.pairs||[]).entries()){b.reading("pair-"+i,"近义词辨析 "+(i+1),pair);const lines=String(pair).split(/\r?\n/),idx=lines.findIndex(s=>/^\s*E\.g\./i.test(s));if(idx>=0)for(const sentence of sentences(lines.slice(idx).join(" ").replace(/^\s*E\.g\.\s*/i,"")))b.phrase(sentence,"","近义词例句",null,"近义词辨析");for(const m of String(pair).matchAll(/([A-Za-z][A-Za-z\x27’ -]{2,65})\s+([\u3400-\u9fff]{2,20})/g)){if(multi(m[1]))b.phrase(m[1],m[2],"近义词搭配",null,"近义词辨析")};}
 for(const [group,pages] of (m.raw||[]).entries())for(const [page,text] of (pages||[]).entries()){const scanned=/^iVBOR[\w+/=]+$/.test(text);b.reading("mid-"+group+"-"+page,rawNames[group]+" · "+(page+1),text,scanned?{group:"mid",doc:group,page}:null)}
 return {...b.result(),activated:!!m};
}
g.BECTotalCorpus={pre,mid,id,zhOK,rawNames};
})(typeof window!=="undefined"?window:globalThis);
