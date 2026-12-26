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
 const numbered=(common900?.rows||[]).filter(r=>Array.isArray(r)&&Number.isInteger(r[0])&&r[0]>=1&&r[0]<=900&&english(clean(r[1]))&&typeof r[2]==="string").map(([number,en,zh,page,quality])=>({id:"c900-"+number,number,en:clean(en),zh:clean(zh),page,quality,source:["BEC 初级常用语900句"],theme:"第 "+number+" 句 · 原资料第 "+page+" 页"}));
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
