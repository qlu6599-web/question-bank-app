// Cloudflare Workers Free. Never embed any of these secrets in the BEC site.
const ORIGIN = "https://qlu6599-web.github.io";
const encoder = new TextEncoder();
const XML = s => s.replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
const cors = {"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Authorization, Content-Type","Vary":"Origin","Cache-Control":"no-store"};
const json = (data,status=200)=>Response.json(data,{status,headers:cors});
async function authorized(request,secret){
  if(!secret || secret.length<32) return false;
  const auth=request.headers.get("Authorization")||"";
  if(!auth.startsWith("Bearer ") || auth.length>256) return false;
  const digest=async value=>new Uint8Array(await crypto.subtle.digest("SHA-256",encoder.encode(value)));
  const a=await digest(auth.slice(7)), b=await digest(secret);
  let diff=0; for(let i=0;i<a.length;i++)diff|=a[i]^b[i];return diff===0;
}
export function ssml(text, voice, mode){
  const name=voice==="male"?"en-GB-RyanNeural":"en-GB-SoniaNeural";
  const content=mode==="word"?text.split(/\s+/).map(XML).join('<break time="500ms"/>'):XML(text);
  const rate=mode==="word"?"-25%":mode==="slow"?"-22%":"0%";
  return '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-GB"><voice name="'+name+'"><prosody rate="'+rate+'">'+content+'</prosody></voice></speak>';
}
export async function signedAssessment(text, env, timestamp=Math.floor(Date.now()/1000)){
  const host="soe.cloud.tencent.com/soe/api/"+env.TENCENT_APP_ID;
  const count=text.trim().split(/\s+/).length;
  const params={eval_mode:count===1?0:count<=30?1:2,expired:timestamp+60,nonce:crypto.getRandomValues(new Uint32Array(1))[0]||1,rec_mode:1,ref_text:text,score_coeff:2.5,secretid:env.TENCENT_SECRET_ID,sentence_info_enabled:1,server_engine_type:"16k_en",text_mode:0,timestamp,voice_format:0,voice_id:crypto.randomUUID()};
  const keys=Object.keys(params).sort(), query=keys.map(k=>k+"="+params[k]).join("&");
  const key=await crypto.subtle.importKey("raw",encoder.encode(env.TENCENT_SECRET_KEY),{name:"HMAC",hash:"SHA-1"},false,["sign"]);
  const signature=btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.sign("HMAC",key,encoder.encode(host+"?"+query)))));
  return "wss://"+host+"?"+keys.map(k=>encodeURIComponent(k)+"="+encodeURIComponent(params[k])).join("&")+"&signature="+encodeURIComponent(signature);
}
export class SpeechQuota {
  constructor(ctx){this.ctx=ctx}
  async fetch(request){
    const {kind,amount}=await request.json();
    if(!["tts","assessment"].includes(kind)||!Number.isInteger(amount)||amount<1)return new Response("",{status:400});
    const date=new Date().toISOString().slice(0,10), dayKey=kind+":"+date, monthKey=kind+":"+date.slice(0,7);
    const permitted=await this.ctx.storage.transaction(async tx=>{
      const day=(await tx.get(dayKey))||0, month=(await tx.get(monthKey))||0;
      if(day+amount>(kind==="tts"?12000:100)||month+amount>(kind==="tts"?360000:3000))return false;
      await tx.put(dayKey,day+amount); await tx.put(monthKey,month+amount);return true;
    });
    return new Response(null,{status:permitted?204:429});
  }
}
async function quota(env,kind,amount){
  if(!env.QUOTA)return false;
  return (await env.QUOTA.get(env.QUOTA.idFromName("bec-personal")).fetch("https://quota/",{method:"POST",body:JSON.stringify({kind,amount})})).ok;
}
export default {async fetch(request,env){
  const url=new URL(request.url), origin=request.headers.get("Origin");
  if(origin!==ORIGIN)return json({error:"forbidden"},403);
  if(request.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
  if(request.method!=="POST"||!["/tts","/assessment","/status"].includes(url.pathname))return json({error:"not found"},404);
  if(!await authorized(request,env.BEC_ACCESS_TOKEN))return json({error:"unauthorized"},401);
  if(url.pathname==="/status")return json({tts:!!(env.QUOTA&&env.AZURE_SPEECH_KEY&&env.AZURE_SPEECH_REGION),assessment:!!(env.QUOTA&&env.TENCENT_APP_ID&&env.TENCENT_SECRET_ID&&env.TENCENT_SECRET_KEY)});
  if(Number(request.headers.get("Content-Length"))>8192)return json({error:"body too large"},413);
  let body;try{const raw=await request.text();if(raw.length>8192)return json({error:"body too large"},413);body=JSON.parse(raw)}catch{return json({error:"invalid request"},400)}
  const text=typeof body?.text==="string"?body.text.trim():"";
  if(!text||text.length>700||!/[A-Za-z]/.test(text)||/[\u0000-\u001f]/.test(text))return json({error:"invalid text"},400);
  try{
    if(url.pathname==="/assessment"){
      if(!env.TENCENT_APP_ID||!env.TENCENT_SECRET_ID||!env.TENCENT_SECRET_KEY)return json({error:"assessment not configured"},503);
      if(text.split(/\s+/).length>120)return json({error:"text too long"},400);
      if(!await quota(env,"assessment",1))return json({error:"daily/monthly assessment limit"},429);
      return json({url:await signedAssessment(text,env),expiresIn:60});
    }
    if(!["male","female"].includes(body.voice)||!["normal","slow","word"].includes(body.mode))return json({error:"invalid voice or mode"},400);
    if(!env.AZURE_SPEECH_KEY||! /^[a-z0-9]+$/.test(env.AZURE_SPEECH_REGION||""))return json({error:"tts not configured"},503);
    if(!await quota(env,"tts",text.length))return json({error:"daily/monthly speech limit"},429);
    const upstream=await fetch("https://"+env.AZURE_SPEECH_REGION+".tts.speech.microsoft.com/cognitiveservices/v1",{method:"POST",headers:{"Ocp-Apim-Subscription-Key":env.AZURE_SPEECH_KEY,"Content-Type":"application/ssml+xml","X-Microsoft-OutputFormat":"audio-24khz-48kbitrate-mono-mp3","User-Agent":"BEC-Speech"},body:ssml(text,body.voice,body.mode)});
    if(!upstream.ok)return json({error:"speech provider unavailable",status:upstream.status},502);
    return new Response(upstream.body,{headers:{...cors,"Content-Type":"audio/mpeg"}});
  }catch{return json({error:"speech gateway unavailable"},502)}
}};