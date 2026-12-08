/* Optional install, offline status and explicit version updates. No analytics. */
(function(){
'use strict';
const button=document.getElementById('gxInstallApp'),help=document.getElementById('gxInstallHelp'),close=document.getElementById('gxInstallClose'),offline=document.getElementById('gxOfflineNotice'),update=document.getElementById('gxPwaUpdate'),apply=document.getElementById('gxApplyUpdate'),dismiss=document.getElementById('gxDismissUpdate');
if(!button||!help||!offline||!update)return;
const standalone=matchMedia('(display-mode: standalone)');
let prompt=null,registration=null,reloadRequested=false,offlineReady=false;
const installed=()=>standalone.matches||navigator.standalone===true;
const secure=window.isSecureContext&&'serviceWorker'in navigator&&document.querySelector('meta[name="gearex-pwa-build"]')?.content==='production';
function syncInstall(){button.hidden=!secure||installed()||!offlineReady;}
function status(){offline.hidden=navigator.onLine;offline.textContent=offlineReady?'Offline — your saved lessons and local visualizer are available. Remote compilation and cloud sync need internet.':'Offline — reconnect to finish preparing offline learning.';}
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();prompt=event;syncInstall();});
window.addEventListener('appinstalled',()=>{prompt=null;button.hidden=true;if(help.open)help.close();});
standalone.addEventListener?.('change',syncInstall);
button.addEventListener('click',async()=>{
 if(prompt){const event=prompt;prompt=null;try{await event.prompt();await event.userChoice;}catch{if(!help.open)help.showModal();}syncInstall();return;}
 if(!help.open)help.showModal();
});
close.addEventListener('click',()=>help.close());
window.addEventListener('online',status);window.addEventListener('offline',status);status();syncInstall();
if(!secure)return;
function showUpdate(){if(registration?.waiting){update.hidden=false;apply.disabled=false;}}
function watch(worker){if(!worker)return;worker.addEventListener('statechange',()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller)showUpdate();});}
navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloadRequested)window.location.reload();else{offlineReady=true;syncInstall();status();}});
apply.addEventListener('click',()=>{
 if(!registration?.waiting)return;
 reloadRequested=true;apply.disabled=true;
 registration.waiting.postMessage('GEAREX_ACTIVATE_UPDATE');
});
dismiss.addEventListener('click',()=>{update.hidden=true;});
navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'}).then(async reg=>{
 registration=reg;showUpdate();watch(reg.installing);reg.addEventListener('updatefound',()=>watch(reg.installing));
 await navigator.serviceWorker.ready;offlineReady=true;syncInstall();status();
}).catch(()=>{offlineReady=false;syncInstall();status();});
})();
