(function(g){"use strict";
const AudioCtx=g.AudioContext||g.webkitAudioContext,OfflineCtx=g.OfflineAudioContext||g.webkitOfflineAudioContext;
let worker=null,ready=false,preparing=null,serial=0,pending=new Map();
const supported=()=>!!(g.Worker&&g.WebAssembly&&g.MediaRecorder&&AudioCtx&&OfflineCtx&&navigator.mediaDevices?.getUserMedia);
function reset(reason="本地识别已重置"){try{worker?.terminate()}catch(_){}worker=null;ready=false;preparing=null;for(const x of pending.values()){clearTimeout(x.timer);x.reject(new Error(reason))}pending.clear()}
function boot(){
 if(worker)return;
 worker=new Worker(new URL("./local-asr-worker.js?v=20261226-operaasr",document.baseURI),{type:"module"});
 worker.onmessage=e=>{const m=e.data||{},job=pending.get(m.id);if(!job)return;if(m.type==="progress"){job.progress?.(m);return}clearTimeout(job.timer);pending.delete(m.id);if(m.type==="error")job.reject(new Error(m.message));else job.resolve(m)};
 worker.onerror=e=>reset("本地识别模块加载失败，请检查网络后重试。");
 worker.onmessageerror=()=>reset("本地识别模块通信失败，请重试。");
}
function request(type,extra={},progress,timeout=180000){
 boot();const id=++serial;
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{reset("本地模型加载或识别超时，请检查网络、内存后重试。")},timeout);
  pending.set(id,{resolve,reject,timer,progress});
  try{const transfers=extra.pcm?[extra.pcm.buffer]:[];worker.postMessage({id,type,...extra},transfers)}catch(e){clearTimeout(timer);pending.delete(id);reject(e)}
 });
}
async function prepare(progress){
 if(!supported())throw Error("浏览器缺少麦克风、WebAssembly 或音频解码支持。");
 if(ready)return true;if(preparing)return preparing;
 preparing=request("prepare",{},progress,240000).then(()=>{ready=true;return true}).catch(e=>{reset();throw e}).finally(()=>{preparing=null});return preparing
}
function normalizePCM(samples){
 if(!(samples instanceof Float32Array)||samples.length<2400)return null;
 const block=320;let first=-1,last=-1,total=0,peak=0;
 for(let i=0;i<samples.length;i+=block){let sum=0;const n=Math.min(block,samples.length-i);for(let j=0;j<n;j++){const v=samples[i+j];sum+=v*v;peak=Math.max(peak,Math.abs(v))}const rms=Math.sqrt(sum/n);if(rms>.004){if(first<0)first=i;last=i+n;total+=n}}
 if(first<0||total<1600||peak<.012)return null;
 const pad=3200,from=Math.max(0,first-pad),to=Math.min(samples.length,last+pad);return samples.slice(from,to)
}
async function decode(blob){
 const ctx=new AudioCtx();try{
  const data=await ctx.decodeAudioData(await blob.arrayBuffer());
  const length=Math.ceil(data.duration*16000);if(length<2400||length>16000*32)throw Error("录音太短或太长，请重新录制。");
  const off=new OfflineCtx(1,length,16000),source=off.createBufferSource();source.buffer=data;source.connect(off.destination);source.start();
  const rendered=await off.startRendering(),pcm=normalizePCM(new Float32Array(rendered.getChannelData(0)));
  if(!pcm)throw Error("未检测到清晰的声音，请靠近麦克风再读一次。");return pcm
 }finally{try{await ctx.close()}catch(_){}}
}
async function recognize(blob,progress){
 if(!ready)throw Error("请先启用本地识别模型。");const pcm=await decode(blob);const response=await request("recognize",{pcm},progress,120000);return response.text||""
}
g.BECLocalSpeech={supported,prepare,recognize,ready:()=>ready,normalizePCM,reset};
})(window);