/* Microsoft English audio cache; existing progress and audio fallbacks remain unchanged. */
(function(w){
"use strict";
const INDEX={"appointment":1,"make an appointment":1,"meeting":1,"attend a meeting":1,"agenda":1,"prepare the agenda":1,"schedule":1,"confirm the schedule":1,"colleague":1,"contact a colleague":1,"department":1,"contact the sales department":1,"email":1,"reply to an email":1,"attachment":1,"open the attachment":1,"message":1,"leave a message":1,"deadline":1,"meet the deadline":1,"quotation":2,"request a quotation":2,"price":2,"confirm the price":2,"discount":2,"offer a discount":2,"quantity":2,"check the quantity":2,"order":2,"place an order":2,"product":2,"launch a product":2,"supplier":2,"contact the supplier":2,"purchase":2,"make a purchase":2,"customer":2,"contact the customer":2,"stock":2,"check the stock":2,"contract":3,"sign a contract":3,"agreement":3,"reach an agreement":3,"terms":3,"agree on the terms":3,"signature":3,"check the signature":3,"approval":3,"obtain approval":3,"proposal":3,"submit a proposal":3,"negotiate":3,"negotiate a price":3,"cancel":3,"cancel the order":3,"renew":3,"renew the contract":3,"expire":3,"the contract will expire":3,"invoice":4,"issue an invoice":4,"payment":4,"receive the payment":4,"deposit":4,"pay a deposit":4,"balance":4,"pay the balance":4,"receipt":4,"keep the receipt":4,"tax":4,"include tax":4,"account":4,"open a bank account":4,"expense":4,"claim an expense":4,"budget":4,"prepare a budget":4,"overdue":4,"an overdue payment":4};
const VOICES=["female","male"],MODES=["normal","slow","words"],BASE="https://bec-speech.1792059745.workers.dev/";
const normalize=x=>String(x??"").normalize("NFKC").replace(/[‘’]/g,"'").replace(/\s+/g," ").trim().toLowerCase();
const valid=x=>typeof x==="string"&&x.length<=180&&x.length>0&&/[A-Za-z]/.test(x)&&/^[A-Za-z0-9 .,!?;:'"/()%+&$£€–—-]+$/.test(x)&&x.trim().split(/\s+/).length<=30;
const loads=new Map();let pref="female";try{const x=localStorage.getItem("bec-azure-voice-v1");if(VOICES.includes(x))pref=x}catch(_){}
function voice(){return pref}
function setVoice(x){if(!VOICES.includes(x))return;pref=x;try{localStorage.setItem("bec-azure-voice-v1",x)}catch(_){}}
function clip(text,v,mode){const k=normalize(text),vMode=v+"-"+mode,raw=w.BEC_AZURE_CLIPS?.[vMode]?.[k];return typeof raw==="string"&&raw.length>15?raw:null}
function has(text){return Object.prototype.hasOwnProperty.call(INDEX,normalize(text))}
function prepare(text,v,mode){
 const k=normalize(text),stage=INDEX[k];
 if(!stage||!VOICES.includes(v)||!MODES.includes(mode))return Promise.resolve(null);
 if(clip(text,v,mode))return Promise.resolve(clip(text,v,mode));
 const name="azure-stage-"+String(stage).padStart(2,"0")+"-"+v+"-"+mode+".js";
 if(!loads.has(name)){loads.set(name,new Promise((resolve,reject)=>{
  const script=document.createElement("script");script.src="./data/azure/"+name+"?v=20261227-uk1";script.async=true;
  script.onload=()=>resolve();script.onerror=()=>{loads.delete(name);script.remove();reject(new Error("音频加载失败"))};document.head.append(script);
 }))}
 return loads.get(name).then(()=>clip(text,v,mode));
}
function portal(text){
 if(!valid(text))return false;
 const url=new URL(BASE);url.searchParams.set("text",text.trim());
 const a=document.createElement("a");a.href=url.href;a.target="_blank";a.rel="noopener noreferrer";a.click();return true;
}
w.BecAzureSpeech={has,prepare,clip,voice,setVoice,portal,valid};
})(window);
