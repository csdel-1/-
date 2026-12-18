const menuButton=document.querySelector('.menu-toggle');
const nav=document.querySelector('.main-nav');
function closeMenu(restoreFocus=false){
  if(!menuButton||!nav)return;
  nav.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded','false');
  menuButton.setAttribute('aria-label','메뉴 열기');
  if(restoreFocus)menuButton.focus();
}
menuButton?.addEventListener('click',()=>{
  const open=menuButton.getAttribute('aria-expanded')!=='true';
  nav.classList.toggle('is-open',open);
  menuButton.setAttribute('aria-expanded',String(open));
  menuButton.setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기');
});
nav?.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
document.addEventListener('click',e=>{if(!e.target.closest('.site-header'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menuButton?.getAttribute('aria-expanded')==='true')closeMenu(true);});
document.addEventListener('focusin',e=>{if(!e.target.closest('.site-header'))closeMenu();});
matchMedia('(min-width:1041px)').addEventListener('change',e=>{if(e.matches)closeMenu();});
const header=document.querySelector('.site-header');
const topButton=document.querySelector('.back-top');
let ticking=false;
function updateScroll(){header?.classList.toggle('is-scrolled',scrollY>12);topButton?.classList.toggle('visible',scrollY>600);ticking=false;}
addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(updateScroll);ticking=true;}},{passive:true});
updateScroll();
topButton?.addEventListener('click',()=>{scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});document.querySelector('.brand')?.focus({preventScroll:true});});
document.querySelectorAll('[data-copy-address]').forEach(button=>button.addEventListener('click',async()=>{
  const status=document.querySelector('#copy-status');
  try{await navigator.clipboard.writeText('대전광역시 서구 둔산중로78번길 40 봉화빌딩 402호');if(status)status.textContent='주소를 복사했습니다.';}
  catch{if(status)status.textContent='주소: 대전광역시 서구 둔산중로78번길 40 봉화빌딩 402호';}
}));

document.querySelectorAll('[data-copy-message]').forEach(button=>{
  button.hidden=false;
  button.addEventListener('click',async()=>{
    const sample=button.closest('.sample');
    const status=sample.querySelector('[role=status]');
    try{
      await navigator.clipboard.writeText(sample.querySelector('p').textContent);
      status.textContent='복사했습니다. 카카오톡 대화창에 붙여넣어 주세요.';
    }catch{
      status.textContent='위 문장을 직접 선택해 복사해 주세요.';
    }
  });
});

document.querySelectorAll('[data-case-browser]').forEach(browser=>{
  const finder=browser.querySelector('.case-finder');
  if(!finder)return;
  const buttons=[...browser.querySelectorAll('[data-case-filter]')];
  const topics=[...browser.querySelectorAll('[data-case-topic]')];
  const topicGroup=browser.querySelector('.case-topics');
  const cards=[...browser.querySelectorAll('[data-case-type]')];
  const status=browser.querySelector('.case-count');
  const originalNote=browser.querySelector('[data-case-original-note]');
  const topicNote=browser.querySelector('[data-case-topic-note]');
  function showCases(type,topic=null){
    const key=topic?.dataset.caseTopic;
    browser.querySelectorAll('.case-return').forEach(link=>link.remove());
    cards.forEach(card=>{
      // Only the documented 2026 series has a topic classification.
      card.hidden=key ? !card.id.startsWith(`c26-${key}-`) : type!=='all'&&card.dataset.caseType!==type;
    });
    const visible=cards.filter(card=>!card.hidden);
    visible.forEach((card,index)=>{
      if((index+1)%6!==0 && index!==visible.length-1)return;
      const link=document.createElement('a');
      link.className='case-return';
      link.href='#case-list-title';
      link.textContent='사례 유형 다시 고르기 ↑';
      card.after(link);
    });
    buttons.forEach(item=>item.setAttribute('aria-pressed',String(item.dataset.caseFilter===type)));
    topics.forEach(item=>item.setAttribute('aria-pressed',String(item===topic)));
    topicGroup.hidden=topicNote.hidden=type==='bankruptcy';
    originalNote.hidden=Boolean(key);
    const name=buttons.find(item=>item.dataset.caseFilter===type).textContent;
    status.textContent=key ? `2026년 개인회생 중 ${topic.textContent} 사례` : `${name} 사례`;
  }
  finder.hidden=false;
  showCases('all');
  buttons.forEach(button=>button.addEventListener('click',()=>showCases(button.dataset.caseFilter)));
  topics.forEach(button=>button.addEventListener('click',()=>{
    showCases('rehab',button.getAttribute('aria-pressed')==='true' ? null : button);
  }));
  // An incoming topic or individual story link must remain usable after filtering.
  addEventListener('hashchange',()=>{
    const target=document.getElementById(location.hash.slice(1));
    if(!target || !browser.contains(target) || !target.closest('[data-case-type][hidden]'))return;
    showCases('all');
    target.scrollIntoView({block:'start'});
  });
});
