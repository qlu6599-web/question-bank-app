/* Local eSpeak speech synthesis; no learning text is sent to another service. */
(function(){
 let started=false;
 window.becSpeechPrepare=function(){
   if(started)return;
   started=true;
   const entry=document.createElement('script');
   entry.src='./vendor/mespeak/mespeak.js?v=1.9.6';
   entry.onload=()=>{
     try{
       meSpeak.loadConfig('./vendor/mespeak/mespeak_config.json');
       meSpeak.loadVoice('./vendor/mespeak/en.json');
     }catch(e){window.becSpeechLoadFailed=true}
   };
   entry.onerror=()=>{window.becSpeechLoadFailed=true;started=false};
   document.head.append(entry);
 };
 window.becSpeechPrepare();
})();