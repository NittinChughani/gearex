/* Keep one GearEx accent while preserving each user's light/dark preference. */
try {
  const savedAppearance=JSON.parse(localStorage.getItem('codelab-academy-complete-v2')||'{}');
  document.body.dataset.mode=savedAppearance.mode==='dark'?'dark':'light';
} catch { document.body.dataset.mode='light'; }
document.body.dataset.theme='none';
// Expose placeholders only while the actual bundled scripts initialize.
const bootRoute=location.hash.slice(1);
document.body.dataset.gearexBoot=bootRoute&&bootRoute!=='home'&&bootRoute!=='main'?'route':'home';
window.addEventListener('DOMContentLoaded',()=>{delete document.body.dataset.gearexBoot;},{once:true});
