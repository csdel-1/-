import {officeMap, naverDirections} from './maps.mjs';
import {art, contactPair, contactGuide, hours, icon as ui} from './interface.mjs';

const shortcuts = [
  ['coins','개인회생 비용','/rehabilitation-cost.html'],
  ['page','준비 서류','/rehabilitation-documents.html'],
  ['law','채무조정 비교','/debt-adjustment.html'],
  ['cases','비슷한 사례 찾기','/cases.html#case-list-title']
];

const drawings = {
  plan: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M9 9h6M9 13h6M9 17h3"/>',
  compare: '<path d="M12 3v18M7 21h10M3 7h18M5 7l-3 7h6L5 7ZM19 7l-3 7h6l-3-7Z"/>',
  business: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12a20 20 0 0 0 18 0M10 13h4v3h-4z"/>',
  listen: '<path d="M4 13v-2a8 8 0 0 1 16 0v2M4 12H2v7h4v-7H4ZM20 12h2v7h-4v-7h2ZM20 19v1a2 2 0 0 1-2 2h-4"/>',
  explain: '<path d="M4 4h16v12H9l-5 4V4ZM8 8h8M8 12h5"/>',
  document: '<path d="M6 2h8l4 4v16H6V2ZM14 2v5h4M9 11h6M9 15h6M9 19h4"/>',
  check: '<path d="M12 2l8 3v6c0 5-5 9-8 11-3-2-8-6-8-11V5l8-3Z"/><path d="M8 12l3 3 5-6"/>',
};
const icon = name => `<svg class="ref-icon" viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${drawings[name] || drawings.check}</svg>`;

export const home = {
  file: 'index.html', label: '홈', updated: '2026-12-18', title: '대전 개인회생·개인파산 상담 | 법무사 안상재 사무소',
  description: '대전 개인회생과 개인파산, 나에게 맞는 절차부터 차분히. 신청 조건·비용·준비 서류와 상담 안내. 대전 둔산동 봉화빌딩 402호, 법무사 안상재 사무소 010-6429-4797.',
  body: `
<section class="home-hero" aria-labelledby="home-title">
  <figure class="hero-visual">${art('justice-editorial','빛을 받는 청동 정의의 여신상과 천칭','(max-width: 720px) 100vw, 58vw',true)}</figure>
  <div class="container"><div class="hero-copy">
    <span class="eyeline">대전 둔산동 · 개인회생 · 개인파산 상담</span>
    <h1 id="home-title">빚 때문에 막막한 오늘,<br><em>다시 시작할 방법을</em><br>함께 찾겠습니다.</h1>
    <p>2004년부터 쌓은 20년 이상의 경험으로<br>필요한 절차와 비용을 차분히 안내합니다.</p>
    ${contactPair()}${hours}
  </div></div>
</section>
<nav class="shortcuts" aria-label="자주 찾는 안내"><div class="container">
  ${shortcuts.map(([symbol,label,href])=>`<a href="${href}">${ui(symbol)}<span>${label}</span>${ui('up')}</a>`).join('')}
</div></nav>

${contactGuide()}

<section class="section ref-practice"><div class="container">
  <div class="section-head"><div><span class="eyeline">주요 업무</span><h2>내 상황에 맞는 절차는?</h2></div><p>소득·재산·채무를 바탕으로 <br>신청 요건과 절차를 함께 확인합니다.</p></div>
  <div class="ref-practice-grid">
    <article class="ref-practice-card"><a class="ref-practice-photo" href="/personal-rehabilitation.html" aria-label="개인회생 알아보기"><img src="/assets/renewal/legal-preparation-v2.webp" srcset="/assets/renewal/legal-preparation-v2-768.webp 768w, /assets/renewal/legal-preparation-v2.webp 1536w" sizes="(max-width:760px) 100vw, 47vw" width="1536" height="1024" loading="lazy" alt="법률 서적과 서류, 펜을 놓은 상담 준비의 상징 이미지"><div class="ref-practice-copy"><h3>개인회생</h3><p>꾸준한 수입을 바탕으로 <br>생활과 변제를 함께 생각합니다.</p><span class="text-link">개인회생 알아보기 <span aria-hidden="true">↗</span></span></div></a><ul class="ref-practice-features"><li>${icon('business')}<span>소득·생계비 검토</span></li><li>${icon('plan')}<span>변제계획 준비</span></li><li>${icon('document')}<span>법원 제출 서류</span></li></ul></article>
    <article class="ref-practice-card"><a class="ref-practice-photo" href="/personal-bankruptcy.html" aria-label="개인파산 알아보기"><img src="/assets/renewal/legal-hero-v2.webp" srcset="/assets/renewal/legal-hero-v2-768.webp 768w, /assets/renewal/legal-hero-v2.webp 1536w" sizes="(max-width:760px) 100vw, 47vw" width="1536" height="1024" loading="lazy" alt="법률 검토를 상징하는 황동 저울과 서적"><div class="ref-practice-copy"><h3>개인파산·면책</h3><p>갚기 어려운 상황에서 <br>새로운 출발의 가능성을 살핍니다.</p><span class="text-link">개인파산 알아보기 <span aria-hidden="true">↗</span></span></div></a><ul class="ref-practice-features"><li>${icon('compare')}<span>상환 능력 검토</span></li><li>${icon('document')}<span>재산·채무 확인</span></li><li>${icon('check')}<span>면책 쟁점 확인</span></li></ul></article>
  </div>
  <p class="note">신청 가능 여부, 변제금과 결과는 개별 사실관계 및 법원의 판단에 따라 달라집니다.</p>
</div></section>

<section class="section ref-process"><div class="container">
  <div class="section-head"><div><span class="eyeline">진행 순서</span><h2>상담부터 결정 이후까지</h2></div><a class="text-link" href="/rehabilitation-process.html">개인회생 절차 보기 <span aria-hidden="true">↗</span></a></div>
  <ol class="ref-process-grid">
    <li><span class="ref-step-no">01</span><h3>현재 상황 확인</h3><p>채무·소득·재산과 <br>급한 문제를 확인합니다.</p></li>
    <li><span class="ref-step-no">02</span><h3>제도·자료 검토</h3><p>적합한 절차와 필요한 자료, <br>비용·업무 범위를 안내합니다.</p></li>
    <li><span class="ref-step-no">03</span><h3>서류 준비·신청</h3><p>위임한 업무 범위에 따라 <br>신청서류를 준비합니다.</p></li>
    <li><span class="ref-step-no">04</span><h3>심사·후속 안내</h3><p>법원의 보정과 결정, <br>이후 필요한 절차를 확인합니다.</p></li>
  </ol>
</div></section>

<section class="section ref-promise"><div class="container">
  <div class="ref-promise-layout"><div class="ref-section-title"><span class="eyeline">법무사 안상재 사무소</span><h2>개인회생제도 시행 첫해인<br>2004년부터 함께했습니다.</h2></div><div class="ref-promise-grid">
    <article>${icon('listen')}<h3>먼저 듣는 상담</h3><p>채무가 생긴 사정과 <br>현재의 생활을 살핍니다.</p></article>
    <article>${icon('explain')}<h3>이해하기 쉬운 설명</h3><p>어려운 법률 절차를 <br>알기 쉬운 말로 안내합니다.</p></article>
    <article>${icon('document')}<h3>분명한 업무 범위</h3><p>진행할 업무와 비용을 <br>구분해 설명합니다.</p></article>
    <article>${icon('check')}<h3>사실에 근거한 안내</h3><p>확인한 자료를 바탕으로 <br>가능성과 유의점을 설명합니다.</p></article>
  </div></div>
  <div class="ref-guide-links" aria-label="상담 전 미리 알아보기"><span>미리 알아보세요</span><a href="/rehabilitation-cost.html">개인회생 비용 <span aria-hidden="true">↗</span></a><a href="/rehabilitation-documents.html">개인회생 준비서류 <span aria-hidden="true">↗</span></a><a href="/bankruptcy-discharge.html">파산과 면책의 차이 <span aria-hidden="true">↗</span></a></div>
</div></section>

<section class="section ref-faq"><div class="container ref-faq-layout"><div class="ref-section-title"><span class="eyeline">자주 묻는 질문</span><h2>상담 전에<br>알아두세요.</h2></div><div class="faq-list"><details><summary>개인회생과 개인파산은 어떻게 다른가요?</summary><p>계속적인 수입으로 변제계획을 이행할 수 있는지, 현재 채무를 갚을 수 없는 상태인지 등을 함께 살펴야 합니다. 소득뿐 아니라 생활비·재산·채무의 성격도 검토합니다. <a href="/debt-adjustment.html">세 가지 제도 비교하기</a></p></details><details><summary>신청하면 독촉이나 압류가 바로 멈추나요?</summary><p>신청만으로 모든 추심과 강제집행이 자동으로 중단되는 것은 아닙니다. 금지명령·중지명령 등 법원의 결정과 개별 절차에 따라 달라집니다.</p></details><details><summary>첫 상담 전에 서류를 전부 준비해야 하나요?</summary><p>처음부터 모든 서류를 준비하실 필요는 없습니다. 대략적인 채무 규모와 수입·재산, 진행 중인 압류나 소송을 먼저 알려주시면 필요한 자료를 안내합니다. <a href="/rehabilitation-documents.html">준비자료 확인하기</a></p></details></div></div></section>

<section class="home-location"><div class="container office-map-layout">
  <div class="office-map-copy"><span class="eyeline">오시는 길</span><h2>대전 둔산동 사무소</h2><p class="location-address">대전 서구 둔산중로78번길 40 <br><strong>봉화빌딩 402호</strong></p><a class="location-phone" href="tel:01064294797">010-6429-4797</a><p class="office-hours">평일 09:00–18:00 <br>방문 전 전화로 상담 일정을 확인해 주세요.</p><div class="map-actions"><a class="button primary" href="${naverDirections}" target="_blank" rel="noopener noreferrer">네이버 길찾기 <span aria-hidden="true">↗</span></a><a class="text-link" href="/location.html">오시는 길 안내 <span aria-hidden="true">↗</span></a></div><button class="address-copy" type="button" data-copy-address>사무소 주소 복사</button><p id="copy-status" role="status" class="note"></p></div>
  ${officeMap('office-map')}
</div></section>`
};
