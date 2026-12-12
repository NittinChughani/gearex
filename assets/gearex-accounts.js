/* GearEx optional accounts. The whole learning website remains guest-first.
   Public Supabase publishable key only. RLS + private storage are mandatory.
   Never replace guest records without consent; account and guest caches are isolated. */
(function(){
'use strict';
const cfg=window.GearExSupabaseConfig||{};
const Data=window.GearExAccountData;
const CORE='codelab-academy-complete-v2';
const CHECKS='gearex-lesson-checks-v1';
const CERTS='gearex-certificates-v2';
const CERTNAME='gearex-certificate-name-v1';
const OWNER='gearex-active-progress-owner-v1';
const GUEST='gearex-guest-snapshot-v1';
const GUEST_NAME='gearex-guest-display-name-v1';
const GUEST_PHOTO='gearex-guest-avatar-v1';
const SUPABASE_SDK='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.48.1/dist/umd/supabase.min.js';
const $=id=>document.getElementById(id);
const available=!!Data&&/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(String(cfg.url||''))&&
  /^(sb_publishable_|eyJ)/.test(String(cfg.publishableKey||''));
const parse=(s,fallback)=>{try{return JSON.parse(s||'null')||fallback;}catch{return fallback;}};
const get=(key,fallback='')=>{try{return localStorage.getItem(key)||fallback;}catch{return fallback;}};
const put=(key,value)=>{try{localStorage.setItem(key,value);return true;}catch{return false;}};
const owner=()=>get(OWNER,'guest');
const blank=()=>Data.clean({});
const snapshot=()=>Data.clean({
 core:parse(get(CORE),{}),checks:parse(get(CHECKS),{}),
 certificates:parse(get(CERTS),{}),certificateName:get(CERTNAME)
});
function writeSnapshot(data){
 const s=Data.clean(data);
 if(!put(CORE,JSON.stringify(s.core))||!put(CHECKS,JSON.stringify(s.checks))||
    !put(CERTS,JSON.stringify(s.certificates))||!put(CERTNAME,s.certificateName))
   throw new Error('Local storage is full or blocked. Export your progress before continuing.');
}
function avatarLetter(name){
 const clean=String(name||'Learner').trim();
 return clean.charAt(0).toUpperCase()||'G';
}
function announce(msg,type){
 if($('cloudStatus'))$('cloudStatus').textContent=msg;
 if($('authMessage'))$('authMessage').textContent=msg;
 if(type)window.GearExFeedback?.toast(msg,type);
}
function profileNotice(message,type){if($('profileActionStatus')){$('profileActionStatus').textContent=message;$('profileActionStatus').hidden=false;}if(type)window.GearExFeedback?.toast(message,type);}
let client=null,user=null,profile=null,transitioning=false,avatarUrl=null;
let dirty=false,reset=false,uploadTimer=null,syncing=false,authReady=false;
let deletingAccount=false;
let generation=0,pendingId=null,syncTask=null,profileReady=false,signingOut=false;
let progressState='idle',profileState='idle',photoState='idle',authTask=null,profileTask=null,photoRequest=0;
const optionalTimeout=12000;
function boundedRead(promise){
 let timer;return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Request timed out. Try again.')),optionalTimeout);})]).finally(()=>clearTimeout(timer));
}
function paintLoading(){
 const active=!!user&&authReady;
 const profileLabels={loading:'Loading profile…',error:'Profile unavailable. Learning progress is unaffected.',ready:'',idle:''};
 const photoLabels={loading:'Loading profile picture…',error:'Photo unavailable. Your initials are shown instead.',ready:'',idle:''};
 for(const [id,state,labels] of [['profileLoadStatus',profileState,profileLabels],['photoLoadStatus',photoState,photoLabels]]){
  const node=$(id);if(node){node.hidden=!active||!labels[state];node.textContent=active?labels[state]||'':'';node.dataset.state=active?state:'idle';}
 }
 if($('profileLoading'))$('profileLoading').hidden=!active||profileState!=='loading';
 if($('photoLoading'))$('photoLoading').hidden=!active||photoState!=='loading';
 if($('retryProfile'))$('retryProfile').hidden=!active||profileState!=='error';
 if($('retryPhoto'))$('retryPhoto').hidden=!active||photoState!=='error';
 if($('retryProgress'))$('retryProgress').hidden=progressState!=='error';
 for(const id of ['profileName','saveProfile'])if($(id))$(id).disabled=!writableProfile();
 for(const id of ['profileAvatarButton','clearAvatar'])if($(id))$(id).disabled=!writablePhoto();
 if($('cloudStatus'))$('cloudStatus').dataset.state=progressState;
}
function setProgress(state,message){progressState=state;if(message)announce(message);paintLoading();}

const current=(id,epoch)=>generation===epoch&&(pendingId===id||user?.id===id);
function invalidateAccount(){
 generation++;pendingId=null;transitioning=false;authReady=false;profileReady=false;
 clearTimeout(uploadTimer);dirty=false;reset=false;syncTask=null;syncing=false;
 user=null;profile=null;avatarUrl=null;profileTask=null;photoRequest++;progressState=profileState=photoState='idle';
 if($('profileActionStatus')){$('profileActionStatus').hidden=true;$('profileActionStatus').textContent='';}paintLoading();
}
function owned(id){return owner()==='user:'+id;}
function writableProfile(){return !transitioning&&!signingOut&&!deletingAccount&&(!user?owner()==='guest':(authReady&&profileReady&&owned(user.id)));}
function writablePhoto(){return writableProfile()&&photoState!=='loading';}

function displayName(){
 if(user)return String(profile?.display_name||user.user_metadata?.full_name||user.email?.split('@')[0]||'Learner').slice(0,60);
 return get(GUEST_NAME,'Guest learner');
}
function updateAvatar(src){
 if(user)avatarUrl=src||null;
 const initials=avatarLetter(displayName());
 for(const name of ['profileAvatar','navAccountAvatar']){
  const image=$(name);
  if(!image)continue;
  if(src){
   image.hidden=false;image.src=src;image.alt='Your profile photo';
  }else{image.hidden=true;image.removeAttribute('src');image.alt='';}
 }
 for(const id of ['profileInitials','navAccountInitials'])if($(id))$(id).textContent=initials;
}
function refreshIdentity(){
 const name=displayName();
 if($('profileName')&&document.activeElement!==$('profileName'))$('profileName').value=name;
 if($('welcomeName'))$('welcomeName').textContent=user?'Welcome back, '+name:name==='Guest learner'?'Your learning journey, your pace':'Welcome, '+name;
 if($('accountLaunch')){
  $('accountLaunch').setAttribute('aria-label',user?'Open account settings':'Sign in to GearEx');
  $('accountLaunch').title=user?'Account · '+name:'Sign in (optional)';
 }
 if($('accountState'))$('accountState').textContent=user?'Signed in · '+(user.email||'Cloud account'):'Guest mode · No account required';
 if($('accountLogout'))$('accountLogout').hidden=!user;
 if($('accountDelete'))$('accountDelete').hidden=!user;
 if($('accountSignIn'))$('accountSignIn').hidden=!!user;
 if($('accountSignIn'))$('accountSignIn').textContent=available?'Sign in to sync':'Cloud sign-in setup pending';
 if($('accountPhotoHint'))$('accountPhotoHint').textContent=user?
  'Private photo · stored securely with your account':'Photo stays on this device until you sign in';
 if($('clearAvatar'))$('clearAvatar').hidden=!!(!user&&!get(GUEST_PHOTO))||!!(user&&!profile?.avatar_path);
 updateAvatar(user?avatarUrl:get(GUEST_PHOTO));paintLoading();
}
function setDialog(open){
 const dialog=$('authDialog');
 if(!dialog)return;
 if(open){
  if(!available)announce('Cloud accounts are not yet connected. You can keep learning as a guest.');
  if(!dialog.open)dialog.showModal();
  void window.GearExLoginVerification?.mount();
  if($('authEmail'))$('authEmail').focus();
 }else if(dialog.open)dialog.close();
}
function loadSdk(){
 if(window.supabase?.createClient)return Promise.resolve(window.supabase);
 return new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.src=SUPABASE_SDK;s.async=true;
  const timer=setTimeout(()=>{s.remove();reject(new Error('Account library timed out. Guest mode still works.'));},6500);
  s.onload=()=>{clearTimeout(timer);window.supabase?.createClient?resolve(window.supabase):reject(new Error('Account library could not start.'));};
  s.onerror=()=>{clearTimeout(timer);reject(new Error('Account library is unavailable. Guest mode still works.'));};
  document.head.append(s);
 });
}
async function fetchCloud(id){
 const {data,error}=await boundedRead(client.from('gearex_progress').select('payload').eq('user_id',id).maybeSingle());
 if(error)throw error;
 return data?.payload?Data.clean(data.payload):null;
}
async function saveCloud(id,payload){
 const encoded=JSON.stringify(Data.clean(payload));
 if(new Blob([encoded]).size>500000)
   throw new Error('Saved programs exceed the cloud limit. Export a backup and shorten large drafts; local copies remain intact.');
 const {error}=await client.from('gearex_progress').upsert({
  user_id:id,payload:JSON.parse(encoded),updated_at:new Date().toISOString()
 },{onConflict:'user_id'});
 if(error)throw error;
}
function syncNow(){
 if(syncTask)return syncTask;
 if(!user||!authReady||deletingAccount||!owned(user.id))return Promise.resolve();
 const id=user.id,epoch=generation;
 syncing=true;clearTimeout(uploadTimer);setProgress('loading','Saving securely…');
 const task=(async()=>{
 try{
  do{
   const replacing=reset;reset=false;dirty=false;
   const local=snapshot();
   const remote=replacing?null:await fetchCloud(id);
   if(!current(id,epoch)||!owned(id))return;
   // Union merges completed work; a deliberate reset is a replacement.
   const combined=replacing?local:remote?Data.merge(remote,local):local;
   await saveCloud(id,combined);
   if(!current(id,epoch)||!owned(id))return;
   put('gearex-account-cache:'+id,JSON.stringify(combined));
   setProgress('ready','All changes saved to your account');
  }while(current(id,epoch)&&owned(id)&&(dirty||reset));
 }catch(err){
  if(!current(id,epoch)||!owned(id))return;
  dirty=true;
  setProgress('error','Saved on this device · Cloud sync unavailable: '+String(err.message||'Please retry').slice(0,130));
 }finally{if(current(id,epoch))syncing=false;}
 })();
 syncTask=task;
 // The promise is scoped to this account; old completions cannot clear a new task.
 task.then(()=>{if(syncTask===task)syncTask=null;},()=>{if(syncTask===task)syncTask=null;});
 return task;
}
function scheduleSync(){
 if(!user||!authReady||signingOut||deletingAccount||!owned(user.id))return;
 dirty=true;
 if(!authReady)return;
 clearTimeout(uploadTimer);
 uploadTimer=setTimeout(syncNow,1600);
 setProgress('loading','Saving securely…');
}
async function fetchAvatar(id,path){
 if(!path)return null;
 if(path!==id+'/avatar.webp')throw new Error('Invalid profile photo path');
 const {data,error}=await boundedRead(client.storage.from('gearex-avatars').createSignedUrl(path,1800));
 if(error)throw error;
 return data?.signedUrl||null;
}
async function loadPhoto(id,epoch,path){
 const request=++photoRequest;
 const valid=()=>current(id,epoch)&&request===photoRequest&&profile?.avatar_path===path;
 photoState=path?'loading':'ready';avatarUrl=null;paintLoading();
 if(!path){if(valid()&&authReady)refreshIdentity();return;}
 try{
  const src=await fetchAvatar(id,path);
  if(!valid())return;
  if(!src)throw Error('Photo unavailable.');
  avatarUrl=src;photoState='ready';
 }catch(error){if(!valid())return;avatarUrl=null;photoState='error';}
 finally{if(valid()){if(authReady)refreshIdentity();else paintLoading();}}
}
async function refreshAvatar(){
 if(!user)return;
 return loadPhoto(user.id,generation,profile?.avatar_path);
}
function loadIdentity(id,epoch){
 if(profileTask)return profileTask;
 profileState='loading';profileReady=false;paintLoading();
 const task=(async()=>{
  try{
   const {data,error}=await boundedRead(client.from('gearex_profiles').select('display_name,avatar_path').eq('user_id',id).maybeSingle());
   if(error)throw error;
   if(!current(id,epoch))return;
   profile=data||{display_name:'',avatar_path:null};profileReady=true;profileState='ready';
   if(authReady)refreshIdentity();
   // Photo retrieval begins immediately after profile metadata; it cannot block
   // either profile-name rendering or the critical progress initialization.
   void loadPhoto(id,epoch,profile.avatar_path);
  }catch(error){if(current(id,epoch)){profile=null;profileReady=false;profileState='error';photoState='idle';avatarUrl=null;if(authReady)refreshIdentity();else paintLoading();}}
 })();
 profileTask=task;
 task.finally(()=>{if(profileTask===task)profileTask=null;});
 return task;
}
async function startUser(account){
 const id=account.id;
 if(deletingAccount||pendingId===id||(user?.id===id&&authReady))return;
 // Never display or merge another account's active workspace during a transition.
 if(owner().startsWith('user:')&&!owned(id)){restoreGuest();return;}
 invalidateAccount();
 const epoch=generation;
 pendingId=id;transitioning=true;setProgress('loading','Loading your learning progress…');refreshIdentity();
 const endLoading=window.GearExFeedback?.loading('#accountLoading');
 try{
  // Both requests start immediately, but only progress gates account activation.
  const progress=fetchCloud(id);
  void loadIdentity(id,epoch);
  const cloud=await progress;
  if(!current(id,epoch))return;
  const ownerBefore=owner(),guestCopy=snapshot();
  // Capture the latest local edits only after the reads finish.
  if(ownerBefore==='guest')put(GUEST,JSON.stringify(guestCopy));
  const cache=parse(get('gearex-account-cache:'+account.id),null);
  const previous=ownerBefore==='user:'+account.id?guestCopy:cache;
  let next=cloud||previous||blank(),shouldPush=!cloud;
  if(ownerBefore==='guest'&&Data.hasLearning(guestCopy)){
   const importGuest=window.confirm(
     'You have learning progress saved on this device. Add this guest progress to your account?\n\nOK: securely merge lessons, scores and code drafts.\nCancel: keep guest progress separately on this device.'
   );
   if(importGuest){next=Data.merge(next,guestCopy);shouldPush=true;}
  }else if(ownerBefore==='user:'+account.id&&previous){
   const merged=cloud?Data.merge(cloud,previous):previous;
   shouldPush=JSON.stringify(merged)!==JSON.stringify(cloud);
   next=merged;
  }
  // Upload before switching local workspace so a failed setup never destroys guest data.
  if(shouldPush)await saveCloud(id,next);
  if(!current(id,epoch))return;
  const oldOwner=owner();
  const needsReload=oldOwner!=='user:'+account.id||
    JSON.stringify(snapshot())!==JSON.stringify(Data.clean(next));
  if(needsReload){
   writeSnapshot(next);put(OWNER,'user:'+account.id);
   put('gearex-account-cache:'+account.id,JSON.stringify(next));
   location.hash='dashboard';location.reload();return;
  }
  user=account;authReady=true;
  transitioning=false;refreshIdentity();
  if(dirty) scheduleSync();
  else setProgress('ready','All changes saved to your account');
  setDialog(false);
 }catch(err){
  if(!current(id,epoch))return;
  // Do not expose a previous account's workspace as a guest on a failed read.
  if(owned(id)){restoreGuest();return;}
  invalidateAccount();refreshIdentity();
  setProgress('error','Cloud account setup needs attention: '+String(err.message||err).slice(0,190));
 }finally{
  if(generation===epoch){transitioning=false;pendingId=null;paintLoading();}
  endLoading?.();
 }
}
function restoreGuest(){
 invalidateAccount();
 if(owner().startsWith('user:')){
  const id=owner().slice(5);
  put('gearex-account-cache:'+id,JSON.stringify(snapshot()));
  writeSnapshot(parse(get(GUEST),blank()));
  put(OWNER,'guest');location.hash='dashboard';location.reload();
  return;
 }
 user=null;profile=null;avatarUrl=null;authReady=false;refreshIdentity();
 setProgress('idle',available?'Guest mode · Progress saved on this device':'Guest mode · Cloud account setup pending');
}
async function signOut(){
 if(!client||!user||signingOut||deletingAccount)return;
 const id=user.id,epoch=generation;
 signingOut=true;
 window.GearExFeedback?.busy('Signing out…','Switching back to your private guest workspace.');
 try{
  if(dirty||syncing)await syncNow();
  if(!current(id,epoch))return;
  const {error}=await client.auth.signOut();
  if(error)throw error;
  if(current(id,epoch)){
   window.GearExFeedback?.flash('Signed out successfully.');
   restoreGuest();
  }
 }catch(error){if(current(id,epoch))announce('Could not sign out: '+String(error.message||error).slice(0,150),'error');}
 finally{signingOut=false;paintLoading();window.GearExFeedback?.idle();}
}
function onChange(event,session){
 if(event==='INITIAL_SESSION')return;
 if(session?.user&&['SIGNED_IN','TOKEN_REFRESHED','USER_UPDATED'].includes(event)){
  if(!deletingAccount&&(!user||user.id!==session.user.id))startUser(session.user);
 }else if(event==='SIGNED_OUT'&&!deletingAccount)restoreGuest();
}
function startAuth(){
 if(authTask)return authTask;
 const task=connectAuth();authTask=task;task.finally(()=>{if(authTask===task)authTask=null;});return task;
}
async function connectAuth(){
 if(!available){if(owner().startsWith('user:')){restoreGuest();return;}announce('Cloud accounts are not yet connected. Guest learning and local profiles work now.');return;}
 setProgress('loading','Connecting account services…');
 const endLoading=window.GearExFeedback?.loading('#accountLoading');
 try{
  if(!client){
  const sdk=await loadSdk();
  client=sdk.createClient(cfg.url.replace(/\/$/,''),cfg.publishableKey,{
   auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'pkce'}
  });
  client.auth.onAuthStateChange((event,session)=>{setTimeout(()=>onChange(event,session),0);});
  }
  const epoch=generation;
  const {data,error}=await boundedRead(client.auth.getSession());
  if(generation!==epoch)return;
  if(error)throw error;
  if(data.session?.user)await startUser(data.session.user);
  else if(owner().startsWith('user:'))restoreGuest();
  else{setProgress('idle','Guest mode · Sign in anytime to sync progress');refreshIdentity();}
 }catch(err){if(owner().startsWith('user:')){restoreGuest();return;}setProgress('error','Account connection unavailable · Guest mode works: '+String(err.message||err).slice(0,130));}
 finally{endLoading?.();}
}
function transformPhoto(file){
 return new Promise((resolve,reject)=>{
  if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type))return reject(new Error('Choose a JPG, PNG or WebP image.'));
  if(file.size>4*1024*1024)return reject(new Error('Please choose an image under 4 MB.'));
  const url=URL.createObjectURL(file),image=new Image();
  const cleanup=()=>URL.revokeObjectURL(url);
  image.onerror=()=>{cleanup();reject(new Error('Could not open this image.'));};
  image.onload=()=>{
   try{
    const canvas=document.createElement('canvas');canvas.width=320;canvas.height=320;
    const ctx=canvas.getContext('2d');if(!ctx)throw Error('Image editor unavailable.');
    const edge=Math.min(image.naturalWidth,image.naturalHeight);
    ctx.drawImage(image,(image.naturalWidth-edge)/2,(image.naturalHeight-edge)/2,edge,edge,0,0,320,320);
    canvas.toBlob(blob=>{
     cleanup();
     if(!blob||blob.type!=='image/webp')reject(new Error('Your browser cannot save a WebP avatar.'));
     else resolve({blob,preview:canvas.toDataURL('image/webp',.8)});
    },'image/webp',.8);
   }catch(err){cleanup();reject(err);}
  };
  image.src=url;
 });
}
async function changePhoto(file){
 if(!file||!writablePhoto())return;
 const id=user?.id||null,epoch=generation;
 profileNotice('Preparing your new profile picture…');
 window.GearExFeedback?.busy('Saving profile picture…','Preparing and uploading your photo securely.');
 try{
  const {blob,preview}=await transformPhoto(file);
  if(generation!==epoch||!writableProfile())return;
  if(!id){
   if(!put(GUEST_PHOTO,preview))throw Error('Device storage is full. Use a smaller image.');
   updateAvatar(preview);refreshIdentity();profileNotice('Profile picture saved successfully on this device.','success');
  }else{
   const path=id+'/avatar.webp';
   const {error}=await client.storage.from('gearex-avatars').upload(path,blob,
    {upsert:true,contentType:'image/webp',cacheControl:'60'});
   if(error)throw error;
   if(!current(id,epoch)||!owned(id)||!writableProfile())return;
   profile={...(profile||{}),avatar_path:path};
   const saved=await client.from('gearex_profiles').upsert({
    user_id:id,display_name:String(profile.display_name||'').slice(0,60),
    avatar_path:path,updated_at:new Date().toISOString()
   },{onConflict:'user_id'});
   if(saved.error)throw saved.error;
   if(!current(id,epoch))return;
   await refreshAvatar();if(current(id,epoch)){refreshIdentity();profileNotice('Profile picture changed successfully.','success');}
  }
 }catch(err){if(generation===epoch)profileNotice('Could not update photo: '+String(err.message||err).slice(0,150),'error');}
 finally{window.GearExFeedback?.idle();if($('profileAvatarInput'))$('profileAvatarInput').value='';}
}
async function removePhoto(){
 if(!writablePhoto())return;
 const id=user?.id||null,epoch=generation;
 window.GearExFeedback?.busy('Removing profile picture…','Updating your private profile.');
 try{
  if(user){
   if(!profile?.avatar_path)return;
   const {error}=await client.storage.from('gearex-avatars').remove([profile.avatar_path]);
   if(error)throw error;
   if(!current(id,epoch)||!owned(id)||!writableProfile())return;
   photoRequest++;photoState='ready';profile.avatar_path=null;
   const saved=await client.from('gearex_profiles').upsert({
    user_id:id,display_name:profile.display_name||'',avatar_path:null,
    updated_at:new Date().toISOString()
   },{onConflict:'user_id'});
   if(saved.error)throw saved.error;
  }else put(GUEST_PHOTO,'');
  if(generation===epoch){updateAvatar(null);refreshIdentity();profileNotice('Profile picture removed successfully.','success');}
 }catch(error){if(generation===epoch)profileNotice('Could not remove profile picture: '+String(error.message||error).slice(0,140),'error');}
 finally{window.GearExFeedback?.idle();}
}
async function saveName(){
 if(!writableProfile())return;
 const id=user?.id||null,epoch=generation;
 const name=String($('profileName')?.value||'').trim().replace(/\s+/g,' ').slice(0,60);
 if(!name){profileNotice('Enter a display name first.','error');return;}
 if(!user){
  put(GUEST_NAME,name);refreshIdentity();profileNotice('Profile name changed successfully on this device.','success');return;
 }
 const button=$('saveProfile');if(button)button.disabled=true;
 window.GearExFeedback?.busy('Saving profile name…','Syncing this change to your account.');
 try{
  const saved=await client.from('gearex_profiles').upsert({
   user_id:id,display_name:name,avatar_path:profile?.avatar_path||null,
   updated_at:new Date().toISOString()
  },{onConflict:'user_id'});
  if(saved.error)throw saved.error;
  if(!current(id,epoch))return;
  profile={...(profile||{}),display_name:name};refreshIdentity();
  profileNotice('Profile name changed successfully.','success');
 }catch(error){if(generation===epoch)profileNotice('Profile name could not be saved: '+String(error.message||error).slice(0,150),'error');}
 finally{window.GearExFeedback?.idle();if(button)button.disabled=false;}
}
let loginSubmitting=false;
async function requestMagicLink(event){
 event.preventDefault();
 if(loginSubmitting)return;
 if(!client){announce('Sign-in service is not configured yet.','error');return;}
 const email=String($('authEmail')?.value||'').trim();
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){announce('Enter a valid email address.','error');return;}
 loginSubmitting=true;
 window.GearExFeedback?.busy('Sending sign-in link…','Checking your email login request.');
 try{
  if(!window.GearExLoginVerification)throw Error('Security verification unavailable.');
  await window.GearExLoginVerification.verify();
  const {error}=await client.auth.signInWithOtp({
   email,options:{emailRedirectTo:location.origin+location.pathname}
  });
  if(error)throw error;
  announce('Sign-in link requested. Check your email.','success');
 }catch(error){announce('Email sign-in failed: '+String(error.message||error).slice(0,160),'error');}
 finally{loginSubmitting=false;window.GearExLoginVerification?.reset();window.GearExFeedback?.idle();}
}
async function googleSignIn(){
 if(loginSubmitting)return;
 if(!client){announce('Google sign-in needs the Supabase project configured first.','error');return;}
 loginSubmitting=true;
 window.GearExFeedback?.busy('Connecting to Google…','Opening the secure Google sign-in page.');
 try{
  if(!window.GearExLoginVerification)throw Error('Security verification unavailable.');
  await window.GearExLoginVerification.verify();
  const {error}=await client.auth.signInWithOAuth({
   provider:'google',options:{redirectTo:location.origin+location.pathname}
  });
  if(error)throw error;
 }catch(error){announce('Google sign-in failed: '+String(error.message||error).slice(0,150),'error');}
 finally{loginSubmitting=false;window.GearExLoginVerification?.reset();window.GearExFeedback?.idle();}
}
async function deleteAccount(){
 if(!client||!user||deletingAccount||signingOut||!authReady||!owned(user.id))return;
 if(window.prompt('Permanently delete your GearEx account, cloud progress and photo? Type DELETE to confirm:')!=='DELETE')return;
 deletingAccount=true;
 const accountId=user.id,epoch=generation;
 const button=$('accountDelete');
 if(button)button.disabled=true;
 announce('Deleting account and private data…');
 window.GearExFeedback?.busy('Deleting your GearEx account…','Removing your cloud profile, progress and private photo. Please keep this page open.');
 let deleted=false;
 try{
  if(syncTask)await syncTask;
  if(!current(accountId,epoch))return;
  const {data:sessionData,error:sessionError}=await client.auth.getSession();
  if(sessionError||sessionData?.session?.user?.id!==accountId||!sessionData.session.access_token)
   throw new Error('Your session changed. Sign in again before deleting your account.');
  if(!current(accountId,epoch))return;
  const {data,error}=await client.functions.invoke('delete-account',{
   headers:{Authorization:'Bearer '+sessionData.session.access_token},body:{confirmation:'DELETE'}
  });
  if(error){
   let reason=String(error.message||'The request failed');
   try{
    const payload=await error.context?.json?.();
    if(typeof payload?.error==='string')reason=payload.error;
   }catch{}
   if(/failed to send a request|failed to fetch|networkerror/i.test(reason))
    reason='The deletion service could not be reached. Its deployment or browser access needs attention';
   announce('Account deletion unavailable: '+reason+'. Your account remains active.','error');
   return;
  }
  if(data?.ok!==true){
   announce('Deletion was not confirmed by the server. Your account has not been marked as deleted.','error');
   return;
  }
  deleted=true;
  // A deleted account must not leave its private progress in an account cache.
  // Preserve ONLY the separate guest workspace, not the deleted account data.
  clearTimeout(uploadTimer);
  invalidateAccount();
  try{await client.auth.signOut({scope:'local'});}catch{}
  try{localStorage.removeItem('gearex-account-cache:'+accountId);}catch{}
  try{writeSnapshot(parse(get(GUEST),blank()));put(OWNER,'guest');}
  catch{try{localStorage.removeItem(OWNER);}catch{}}
  announce('Account deleted. Returning to guest mode…');
  window.GearExFeedback?.flash('Your account and cloud data were deleted successfully.');
  location.hash='dashboard';
  location.reload();
 }catch(err){
  if(!deleted)announce('Account deletion unavailable: '+String(err.message||err).slice(0,160)+'. Your account remains active.','error');
  else announce('Your account was deleted, but local cleanup needs a page refresh.','error');
 }finally{
  window.GearExFeedback?.idle();
  if(!deleted){deletingAccount=false;if(button)button.disabled=false;paintLoading();}
 }
}
function initialize(){
 refreshIdentity();
 $('accountLaunch')?.addEventListener('click',()=>user?(location.hash='dashboard'):setDialog(true));
 $('accountSignIn')?.addEventListener('click',()=>setDialog(true));
 $('authClose')?.addEventListener('click',()=>setDialog(false));
 $('authDialog')?.addEventListener('click',e=>{if(e.target===$('authDialog'))setDialog(false);});
 $('authGoogle')?.addEventListener('click',googleSignIn);
 $('authEmailForm')?.addEventListener('submit',requestMagicLink);
 $('saveProfile')?.addEventListener('click',saveName);
 $('retryProfile')?.addEventListener('click',()=>{if(user&&authReady&&profileState==='error')void loadIdentity(user.id,generation);});
 $('retryPhoto')?.addEventListener('click',()=>{if(user&&authReady&&photoState==='error')void refreshAvatar();});
 $('retryProgress')?.addEventListener('click',()=>{if(progressState!=='error')return;if(user&&authReady&&owned(user.id))void syncNow();else void startAuth();});
 $('profileAvatarButton')?.addEventListener('click',()=>$('profileAvatarInput')?.click());
 $('profileAvatarInput')?.addEventListener('change',e=>changePhoto(e.target.files?.[0]));
 $('clearAvatar')?.addEventListener('click',removePhoto);
 $('accountLogout')?.addEventListener('click',signOut);
 $('accountDelete')?.addEventListener('click',deleteAccount);
 window.addEventListener('gearex:progresschange',scheduleSync);
 window.addEventListener('gearex:reset-progress',()=>{if(user&&authReady&&owned(user.id)){reset=true;scheduleSync();}});
 window.addEventListener('online',()=>{if(dirty)scheduleSync();});
 window.addEventListener('beforeunload',()=>{if(user&&authReady&&owned(user.id))put('gearex-account-cache:'+user.id,JSON.stringify(snapshot()));});
 startAuth();
}
window.GearExAccounts=Object.freeze({isConfigured:()=>available,getUser:()=>user,
 sync:()=>{scheduleSync();},snapshot,saveName,changePhoto});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initialize,{once:true});
else initialize();
})();