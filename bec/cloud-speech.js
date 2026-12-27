/* BEC personal cloud speech client. Provider credentials stay on gateway. */
(function(g) {
"use strict";
const KEY="bec-cloud-speech-settings-v1";
const get=()=>{try{return JSON.parse(sessionStorage.getItem(KEY)||"{}")}catch{return{}}};
const config=()=>{const s=get();try{const url=new URL(s.url);if(url.protocol!=="https:"||url.hostname!=="bec-speech-gateway.1792059745.workers.dev"||url.pathname!=="/"||url.username||url.password||typeof s.token!=="string"||s.token.length<32)return null;return {url:url.origin,token:s.token,voice:s.voice==="male"?"male":"female"}}catch{return null}};
const ready=()=>!!config();
function save(settings){sessionStorage.setItem(KEY,JSON.stringify(settings))}
function setVoice(voice){const s=get();s.voice=voice==="male"?"male":"female";save(s)}
async function call(path,body,signal){
 const s=config();if(!s)throw Error("尚未启用云端语音");
 const response=await fetch(s.url+path,{method:"POST",headers:{"Authorization":"Bearer "+s.token,"Content-Type":"application/json"},body:JSON.stringify(body),signal,redirect:"error"});
 if(response.ok&&path==="/tts"&&!/^audio\//i.test(response.headers.get("content-type")||""))throw Error("语音服务未就绪");if(!response.ok)throw Error(response.status===429?"今日评测或朗读额度已达到上限":response.status===401?"语音访问码无效":"云端语音暂不可用（"+response.status+"）");
 return response;
}
let media=null,controller=null,objectURL="",generation=0;
function stop(){generation++;controller?.abort();controller=null;if(media){media.onended=media.onerror=media.onplaying=null;try{media.pause();media.removeAttribute("src");media.load()}catch{}}if(objectURL){URL.revokeObjectURL(objectURL);objectURL=""}}
function speak(text,mode="normal",onStatus=()=>{}){
 stop();const id=generation,s=config();if(!s)return false;
 if(!media){media=new Audio();media.playsInline=true;media.setAttribute("playsinline","");media.preload="auto"}
 controller=new AbortController();const active=()=>id===generation,emit=(v,d={})=>{if(active())onStatus(v,d)};
 // Unlock the reused audio element synchronously on a trusted tap, before fetching.
 media.src="data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==";
 const unlock=media.play();unlock?.catch(()=>{});
 emit("loading",{source:"azure"});
 (async()=>{try{
  const res=await call("/tts",{text,mode,voice:s.voice},controller.signal);const blob=await res.blob();if(!active())return;
  media.pause();objectURL=URL.createObjectURL(blob);media.src=objectURL;media.playbackRate=1;
  media.onplaying=()=>emit("playing",{source:"azure"});media.onended=()=>emit("ended",{source:"azure"});media.onerror=()=>emit("failed",{source:"azure"});
  try{await media.play()}catch(e){if(!active())return;if(e.name==="NotAllowedError"){
    // Some Safari versions still require a fresh gesture to start downloaded audio.
    let b=document.createElement("button");b.textContent="点击播放已生成的微软语音";b.style.cssText="position:fixed;bottom:calc(90px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:2147483647;background:#205a9c;color:white;padding:12px;border-radius:12px";
    b.onclick=()=>{b.remove();if(active())media.play().catch(()=>emit("failed",{source:"azure"}))};(document.querySelector("dialog[open]")||document.body).append(b);setTimeout(()=>{if(b.isConnected){b.remove();emit("failed",{source:"azure"})}},15000);
  }else throw e}
 }catch(e){if(active())emit("failed",{source:"azure",message:e.message})}})();return true;
}
function pcm16(chunks,rate){
 const total=chunks.reduce((n,c)=>n+c.length,0);if(!total)return new ArrayBuffer(0);
 const source=new Float32Array(total);let offset=0;for(const chunk of chunks){source.set(chunk,offset);offset+=chunk.length}
 const length=Math.floor(total*16000/rate),out=new Int16Array(length),ratio=rate/16000;
 for(let i=0;i<length;i++){const a=Math.floor(i*ratio),b=Math.max(a+1,Math.min(total,Math.floor((i+1)*ratio)));let sum=0;for(let j=a;j<b;j++)sum+=source[j];const v=Math.max(-1,Math.min(1,sum/(b-a)));out[i]=v<0?v*32768:v*32767}
 return out.buffer;
}
async function record(){
 const C=g.AudioContext||g.webkitAudioContext;
 if(!C||!navigator.mediaDevices?.getUserMedia)throw Error("当前浏览器不支持麦克风");
 const ctx=new C();let stream,source,node,gain,closed=false,chunks=[];
 const close=()=>{if(closed)return;closed=true;try{node?.disconnect();source?.disconnect();gain?.disconnect()}catch{}stream?.getTracks().forEach(track=>track.stop());ctx.close().catch(()=>{})};
 try{await ctx.resume();stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1},video:false});source=ctx.createMediaStreamSource(stream);node=ctx.createScriptProcessor(4096,1,1);gain=ctx.createGain();gain.gain.value=0;node.onaudioprocess=e=>{if(!closed&&chunks.length<1200)chunks.push(new Float32Array(e.inputBuffer.getChannelData(0)))};source.connect(node);node.connect(gain);gain.connect(ctx.destination);return {stop(){const buffer=pcm16(chunks,ctx.sampleRate);close();chunks=[];return buffer},cancel(){close();chunks=[]}}}catch(e){close();throw e}
}
function normalize(result){
 const r=typeof result==="string"?JSON.parse(result):result;if(!r||typeof r!=="object")throw Error("评测返回无效");
 const num=x=>x!=null&&x!==""&&Number.isFinite(Number(x))?Number(x):null;
 const words=(Array.isArray(r.Words)?r.Words:[]).map(w=>({word:String(w.ReferenceWord||w.Word||""),heard:String(w.Word||""),accuracy:num(w.PronAccuracy),tag:num(w.Tag),phones:(Array.isArray(w.PhoneInfo)?w.PhoneInfo:[]).map(p=>({reference:String(p.ReferencePhone||p.RefPhone||""),heard:String(p.Phone||p.HypPhone||""),accuracy:num(p.PronAccuracy)}))}));
 return {score:num(r.SuggestedScore),accuracy:num(r.PronAccuracy),fluency:num(r.PronFluency),completion:num(r.PronCompletion),words};
}
async function assess(text,buffer,signal){
 if(!(buffer instanceof ArrayBuffer)||buffer.byteLength<10000||buffer.byteLength>1920000)throw Error("录音太短或太长");
 const reply=await (await call("/assessment",{text},signal)).json();const u=new URL(reply.url);
 if(u.protocol!=="wss:"||u.hostname!=="soe.cloud.tencent.com")throw Error("无效的评测地址");
 return new Promise((resolve,reject)=>{
  let ws,done=false,sent=false,results=[];
  const finish=(error,value)=>{if(done)return;done=true;clearTimeout(timer);signal?.removeEventListener("abort",aborted);try{ws?.close()}catch{}error?reject(error):resolve(value)};
  const aborted=()=>finish(Error("评测已取消"));const timer=setTimeout(()=>finish(Error("腾讯云评测超时，请重试或打字")),25000);
  if(signal?.aborted){aborted();return}signal?.addEventListener("abort",aborted,{once:true});
  try{ws=new WebSocket(u.href);ws.onmessage=e=>{try{const msg=JSON.parse(e.data);if(msg.code!==0){finish(Error("腾讯云评测失败："+(msg.message||msg.code)));return}if(!sent){sent=true;ws.send(buffer);ws.send(JSON.stringify({type:"end"}));return}if(msg.result)results.push(normalize(msg.result));if(msg.final===1){if(!results.length)throw Error("未收到有效评测结果");const r=results[results.length-1];if(!r.words.length&&results.length>1)r.words=results.flatMap(x=>x.words);finish(null,r)}}catch(err){finish(err)}};ws.onerror=()=>finish(Error("腾讯云连接失败，请检查网络"));ws.onclose=()=>finish(Error("评测连接提前关闭"));}catch(e){finish(e)}
 });
}
function settings(parent){
 const s=get(),form=document.createElement("details");form.className="lp-cloud-settings";
 const summary=document.createElement("summary");summary.textContent="云端语音设置";form.append(summary);
 const label=(name,type,value)=>{const l=document.createElement("label");l.textContent=name;const i=document.createElement("input");i.type=type;i.value=value||"";i.autocomplete="off";l.append(i);form.append(l);return i};
 const url={value:"https://bec-speech-gateway.1792059745.workers.dev/"},token=label("个人访问码（请勿填写云厂商密钥）","password","");const button=document.createElement("button"),status=document.createElement("p");button.type="button";button.textContent="仅本次会话启用";button.onclick=async()=>{const value=token.value.trim();if(value.length<32){status.textContent="请填写个人访问码";return}button.disabled=true;clear.disabled=true;status.textContent="正在确认服务…";const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),9000);try{const r=await fetch(url.value+"status",{method:"POST",redirect:"error",signal:ctrl.signal,headers:{Authorization:"Bearer "+value}});if(!r.ok)throw Error();const x=await r.json();if(!x.assessment)throw Error();save({url:url.value,token:value,voice:s.voice,tts:!!x.tts});token.value="";status.textContent="服务已配置，请进关试读"}catch{status.textContent="服务未就绪或访问码无效，继续使用原朗读和打字。"}finally{clearTimeout(timer);button.disabled=false;clear.disabled=false}};const clear=document.createElement("button");clear.type="button";clear.textContent="停用";clear.onclick=()=>{stop();sessionStorage.removeItem(KEY);token.value="";status.textContent="已停用"};form.append(button,clear,status);parent.append(form);
}
function validReport(r){
 return !!r&&Number.isFinite(r.score)&&r.score>=0&&r.score<=100&&Number.isFinite(r.completion)&&r.completion>=0&&r.completion<=1&&Array.isArray(r.words)&&r.words.length>0&&r.words.length<=160&&r.words.every(x=>x.word.trim()&&x.word.length<=100&&Number.isInteger(x.tag)&&((x.tag!==0&&x.accuracy==null)||(Number.isFinite(x.accuracy)&&x.accuracy>=-1&&x.accuracy<=100&&(x.tag!==0||x.accuracy>=0))));
}
function passes(r){return validReport(r)&&r.score>=70&&r.completion>=.9&&r.words.every(x=>x.tag===0&&x.accuracy>=60)}
g.BECCloudSpeech={ready,validReport,passes,ttsReady:()=>ready()&&get().tts===true,config,speak,stop,record,assess,normalize,setVoice,settings,pcm16};
})(window);
