(function(){
  var KEY='studyroom-theme',root=document.documentElement,saved=null;
  try{saved=localStorage.getItem(KEY)}catch(e){}
  function apply(t){
    if(t==='light'||t==='dark'){root.setAttribute('data-theme',t);root.style.colorScheme=t}
    else{root.removeAttribute('data-theme');root.style.colorScheme=''}
  }
  apply(saved);
  function isDark(){var t=root.getAttribute('data-theme');if(t)return t==='dark';return window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches}
  document.addEventListener('DOMContentLoaded',function(){
    var b=document.createElement('button');b.className='themebtn';b.type='button';
    function label(){var d=isDark();b.textContent=d?'☀ מצב בהיר':'☾ מצב כהה';b.setAttribute('aria-label',d?'עבור למצב בהיר':'עבור למצב כהה')}
    b.onclick=function(){var next=isDark()?'light':'dark';apply(next);try{localStorage.setItem(KEY,next)}catch(e){}label()};
    label();document.body.appendChild(b);
  });
})();
