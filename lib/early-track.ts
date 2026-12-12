import { MIN_VISIT_MS } from "./visit-engagement";

/**
 * The visit gate (user rule 2026-12-12, lib/visit-engagement.ts): window.__mcGate holds every beacon, this script's and
 * components/visit-tracker.tsx's, until the tab has been visible for MIN_VISIT_MS in total. The time adds up across
 * pages in the tab (sessionStorage), and hidden time never counts. Then the held beacons go out in order, with the
 * timings they were measured with, and "mc:engaged" tells both trackers to send a fresh heartbeat. A visit that ends
 * sooner sends nothing at all. Once a tab has passed it, every later page records as before.
 *
 * Records the first view after one continuous visible second, before hydration. The hydrated tracker adopts
 * both its pending cookie-setting request and the current visible stretch. Hidden time never counts as reading.
 * Private-window detection remains best effort, with a 500 ms deadline; Chromium reports unknown.
 */
export const EARLY_TRACK_SCRIPT = `(function(){try{
  var p=location.pathname;
  if(/^\\/(dashboard\\/)?super-admin(\\/|$)/.test(p))return;
  var G=window.__mcGate=window.__mcGate||{q:[]},M=${MIN_VISIT_MS},gt;
  try{G.ok=sessionStorage.getItem("mc_engaged")==="1";G.base=+sessionStorage.getItem("mc_seen")||0}catch(x){G.ok=false;G.base=0}
  G.at=document.visibilityState==="hidden"?null:0;
  G.total=function(){return G.base+(G.at===null?0:performance.now()-G.at)};
  G.post=function(f){if(G.ok)f();else G.q.push(f)};
  G.open=function(){if(G.ok)return;G.ok=true;try{sessionStorage.setItem("mc_engaged","1")}catch(x){}var q=G.q;G.q=[];for(var i=0;i<q.length;i++)try{q[i]()}catch(x){}dispatchEvent(new Event("mc:engaged"))};
  var arm=function(){clearTimeout(gt);if(G.ok||G.at===null)return;gt=setTimeout(function(){if(G.at!==null&&G.total()>=M)G.open();else arm()},Math.max(50,M-G.total()))};
  var gHide=function(){if(G.at===null)return;G.base+=performance.now()-G.at;G.at=null;clearTimeout(gt);try{sessionStorage.setItem("mc_seen",String(Math.round(G.base)))}catch(x){}};
  var gShow=function(){if(G.at!==null||document.visibilityState==="hidden")return;G.at=performance.now();arm()};
  document.addEventListener("visibilitychange",function(){document.visibilityState==="hidden"?gHide():gShow()});
  addEventListener("pagehide",gHide);
  addEventListener("pageshow",gShow);
  arm();
  var e=window.__mcEarly={path:p,sent:false,taken:false,priv:null,since:document.visibilityState==="hidden"?null:0};
  var n=navigator,s=n.storage,timer;
  e.ready=Promise.race([
    (n.userAgentData||!s||!s.getDirectory?Promise.resolve(null):s.getDirectory().then(function(){return false},function(x){return/security error|unknown transient reason/i.test(String(x&&x.message||x))||null})).then(function(v){e.priv=v},function(){}),
    new Promise(function(r){setTimeout(r,500)})
  ]);
  var send=function(b){
    var d=JSON.stringify(b);
    G.post(function(){e.pending=(e.pending||Promise.resolve()).then(function(){return fetch("/api/track",{method:"POST",body:d,keepalive:true,signal:AbortSignal.timeout(10000),headers:{"content-type":"application/json"}})}).catch(function(){})});
  };
  addEventListener("mc:engaged",function(){if(!e.taken&&e.sent&&e.since!==null)send({type:"ping",path:p,duration:Math.round(performance.now()-e.since)})});
  var view=function(){
    if(e.taken||e.sent||e.since===null||document.visibilityState==="hidden")return;
    if(performance.now()-e.since<1000){wait();return;}
    var q=new URLSearchParams(location.search);
    send({type:"view",path:p,title:document.title,referrer:document.referrer||null,utm:{source:q.get("utm_source"),medium:q.get("utm_medium"),campaign:q.get("utm_campaign")},language:navigator.language,timezone:Intl.DateTimeFormat().resolvedOptions().timeZone,screen:screen.width+"x"+screen.height,private:e.priv});
    e.sent=true;
  };
  var wait=function(){
    clearTimeout(timer);
    if(e.sent||e.taken||e.since===null)return;
    timer=setTimeout(function(){e.ready.then(view)},Math.max(0,1000-(performance.now()-e.since)));
  };
  var pause=function(){
    if(e.taken)return;
    clearTimeout(timer);
    if(e.sent&&e.since!==null)send({type:"leave",path:p,duration:Math.round(performance.now()-e.since)});
    e.since=null;
  };
  var resume=function(){
    if(e.taken||document.visibilityState==="hidden"||e.since!==null)return;
    e.since=performance.now();
    if(e.sent)send({type:"ping",path:p,duration:0});else wait();
  };
  document.addEventListener("visibilitychange",function(){document.visibilityState==="hidden"?pause():resume()});
  addEventListener("pagehide",pause);
  addEventListener("pageshow",resume);
  wait();
}catch(x){}})()`;
