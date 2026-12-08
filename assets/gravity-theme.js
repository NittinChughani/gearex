/* Match GearEx's stored appearance without touching account data. */
(function(){
  let mode='dark';
  try{
    const saved=JSON.parse(localStorage.getItem('codelab-academy-complete-v2')||'{}');
    if(saved.mode==='light'||saved.mode==='dark')mode=saved.mode;
  }catch{}
  document.documentElement.dataset.mode=mode;
})();
