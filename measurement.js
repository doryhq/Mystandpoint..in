(()=> {
'use strict';
const id='G-VB00DLJXRY', key='ms.analytics.v1';
const read=()=>{try{return localStorage.getItem(key)}catch{return null}};
const panel=document.querySelector('#measure-choice'), settings=document.querySelector('#measure-settings');
if(!panel||!settings)return;
let active=false;
function enable(){
 if(active)return;
 active=true;
 window.dataLayer=window.dataLayer||[];
 function tag(){window.dataLayer.push(arguments)}
 window.gtag=tag;
 tag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
 tag('js',new Date());
 tag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,cookie_domain:'mystandpoint.in',cookie_expires:15552000,page_location:location.origin+location.pathname,page_referrer:''});
 const script=document.createElement('script');
 script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+id;
 document.head.append(script);
 document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="mailto:"]');
 if(!a||!active)return;
 const subject=new URL(a.href).searchParams.get('subject')||'';
 if(/privacy/i.test(subject))return;
 tag('event',/portfolio/i.test(subject)?'portfolio_click':'enquiry_click',{send_to:id,placement:a.closest('footer')?'footer':a.closest('header')?'header':'page'});
 });
}
function choose(value){
 try{localStorage.setItem(key,value)}catch{}
 panel.hidden=true;
 settings.setAttribute('aria-expanded','false');
 if(value==='yes'){enable();return}
 window['ga-disable-'+id]=true;
 for(const pair of document.cookie.split(';')){
 const k=pair.split('=')[0].trim();
 if(k==='_ga'||k.startsWith('_ga_'))for(const d of ['','; Domain=mystandpoint.in'])document.cookie=k+'=; Max-Age=0; Path=/'+d;
 }
 if(active){active=false;location.reload()}else window['ga-disable-'+id]=false;
}
settings.hidden=false;
settings.onclick=()=>{panel.hidden=false;settings.setAttribute('aria-expanded','true');panel.querySelector('button').focus()};
panel.querySelectorAll('button').forEach(b=>b.onclick=()=>choose(b.value));
if(read()==='yes')enable();
else if(read()!=='no'){panel.hidden=false;settings.setAttribute('aria-expanded','true')}
addEventListener('storage',e=>{if(e.key===key)location.reload()});
addEventListener('pageshow',e=>{if(e.persisted&&active!==(read()==='yes'))location.reload()});
})();
