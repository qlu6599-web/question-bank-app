// Load on the protected bec-speech page. Call after receiving the final Tencent result.
(function(w){
 "use strict";
 const site="https://qlu6599-web.github.io";
 const query=new URL(w.location.href).searchParams;
 const attempt=query.get("attempt"),target=query.get("text");
 let sent=false;
 w.returnBecScore=function(text,raw){
  if(sent||!w.opener||w.opener.closed||!target||target!==text||!attempt||!/^[a-f0-9-]{36}$/i.test(attempt))return false;
  const r=typeof raw==="string"?JSON.parse(raw):raw;
  if(!r||!Array.isArray(r.Words)||!r.Words.length||r.SuggestedScore==null||r.PronCompletion==null)return false;
  const result={SuggestedScore:r.SuggestedScore,PronCompletion:r.PronCompletion,PronAccuracy:r.PronAccuracy,PronFluency:r.PronFluency,
   Words:r.Words.map(({Word,ReferenceWord,PronAccuracy,Tag})=>({Word,ReferenceWord,PronAccuracy,Tag}))};
  w.opener.postMessage({type:"bec-soe-v1",attempt,text,result},site);
  sent=true;return true;
 };
})(window);
