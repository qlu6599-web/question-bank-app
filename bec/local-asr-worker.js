// Browser-local ASR. All model loading finishes before accepting user audio.
let engine=null, loading=null, busy=false;
const send=(id,type,data={})=>self.postMessage({id,type,...data});
async function prepare(id){
 if(engine)return;
 if(!loading)loading=(async()=>{
  const {pipeline,env}=await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1");
  env.allowLocalModels=false;env.useBrowserCache=true;
  if(env.backends?.onnx?.wasm){env.backends.onnx.wasm.numThreads=1;env.backends.onnx.wasm.proxy=false}
  const candidate=await pipeline("automatic-speech-recognition","Xenova/whisper-tiny.en",{
   device:"wasm",dtype:"q8",progress_callback:p=>{if(p.status==="progress")send(id,"progress",{file:p.file||"",percent:Math.round(p.progress||0)});else if(p.status==="initiate")send(id,"progress",{file:p.file||"",percent:null})}
  });
  send(id,"progress",{file:"初始化识别引擎",percent:null});
  // Warm up the decoder using synthetic silence, not user microphone data.
  await candidate(new Float32Array(16000),{max_new_tokens:4,return_timestamps:false});
  engine=candidate;
  // Inference requires no further downloads. Explicitly prevent network requests after initialization.
  self.fetch=()=>Promise.reject(new Error("Local inference network access disabled"));
  for(const name of ["XMLHttpRequest","WebSocket","EventSource"]){try{self[name]=class{constructor(){throw new Error("Local inference network access disabled")}}}catch(_){}}
 })().catch(e=>{loading=null;throw e});
 await loading;
}
self.onmessage=async ev=>{
 const {id,type,pcm}=ev.data||{};
 if(type==="prepare"){try{await prepare(id);send(id,"ready")}catch(e){send(id,"error",{message:String(e?.message||e)})}return}
 if(type!=="recognize")return;
 if(!engine||busy||!(pcm instanceof Float32Array)||pcm.length<2400||pcm.length>16000*32){send(id,"error",{message:"识别引擎未就绪或录音无效"});return}
 busy=true;
 try{
  // Raw 16 kHz mono audio is consumed only by this local model, not a remote inference API.
  const result=await engine(pcm,{max_new_tokens:128,return_timestamps:false,do_sample:false});
  const text=String(result?.text||"").trim().replace(/\[(?:BLANK_AUDIO|silence|music|noise)\]/gi,"").trim();
  send(id,"result",{text});
 }catch(e){send(id,"error",{message:String(e?.message||e)})}
 finally{pcm.fill(0);busy=false}
};