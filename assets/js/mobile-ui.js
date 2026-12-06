
/* UI v3: mở/đóng bảng danh sách câu trên màn hình nhỏ, gắn nhãn cho thanh bên dạng biểu tượng */
(function(){
  var sheet=document.querySelector('.question-sidebar'),fab=document.getElementById('map-fab'),scrim=document.getElementById('sheet-scrim'),pos=document.getElementById('position');
  if(!sheet||!fab||!scrim)return;
  function setOpen(open){
    sheet.classList.toggle('is-open',open);fab.setAttribute('aria-expanded',open?'true':'false');
    scrim.hidden=!open;
    if(open){var cur=sheet.querySelector('.is-current');if(cur&&cur.scrollIntoView)cur.scrollIntoView({block:'center'});}
  }
  function label(){var t=(pos&&pos.textContent||'').trim();var s=document.getElementById('map-fab-label');if(!s)return;var m=t.match(/(\d+)\s*\/\s*(\d+)\s*$/);s.textContent=m?m[1]+' / '+m[2]:'Danh sách câu';}
  fab.addEventListener('click',function(){setOpen(true)});
  scrim.addEventListener('click',function(){setOpen(false)});
  var close=sheet.querySelector('.sheet-close');if(close)close.addEventListener('click',function(){setOpen(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&sheet.classList.contains('is-open'))setOpen(false)});
  var map=document.getElementById('question-map');
  if(map)map.addEventListener('click',function(e){if(e.target.closest('button')&&window.matchMedia('(max-width:1179px)').matches)setTimeout(function(){setOpen(false)},120)});
  if(pos&&window.MutationObserver)new MutationObserver(label).observe(pos,{childList:true,characterData:true,subtree:true});
  label();
  var lbl={star:'Đánh dấu','show-vocab':'Từ vựng','show-hints':'Câu sai','export-wrong':'Xuất câu sai','groq-chat-open':'Trợ lý'};
  var shortLbl={'export-wrong':'Xuất'};
  Object.keys(lbl).forEach(function(id){var b=document.getElementById(id);if(b){b.setAttribute('data-label',lbl[id]);b.setAttribute('data-short',shortLbl[id]||lbl[id]);}});
  document.querySelectorAll('.sidebar-link').forEach(function(b){if(!b.title)b.title=b.textContent.replace(/\s+/g,' ').trim();});
  window.addEventListener('resize',function(){if(!window.matchMedia('(max-width:1179px)').matches)setOpen(false)});
})();
