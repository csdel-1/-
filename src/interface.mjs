import {tel, kakao, external} from './parts.mjs';
const paths = {
  phone: '<path d="M6.7 3H4.2C3.5 3 3 3.6 3 4.3 3.6 13.2 10.8 20.4 19.7 21c.7 0 1.3-.5 1.3-1.2v-2.6a1.6 1.6 0 0 0-1.1-1.5l-3-1c-.6-.2-1.3 0-1.7.5l-1.4 1.6a15.2 15.2 0 0 1-6.6-6.6l1.6-1.4a1.5 1.5 0 0 0 .5-1.7l-1-3A1.6 1.6 0 0 0 6.7 3Z"/>',
  talk: '<path fill="currentColor" stroke="none" d="M12 2.8c-5.9 0-10.7 3.7-10.7 8.3 0 3 2 5.5 5.1 7l-1.1 3.8c-.1.4.3.6.6.4l4.8-3c.5.1.9.1 1.3.1 5.9 0 10.7-3.7 10.7-8.3S17.9 2.8 12 2.8Z"/>',
  time: '<circle cx="12" cy="12" r="9"/><path d="M12 6.8V12l3.4 2.2"/>',
  arrow: '<path d="M3 12h17m-6-6 6 6-6 6"/>',
  up: '<path d="M5 19 19 5M6 5h13v13"/>',
  rise: '<path d="M3 19h18M5 17v-4m5 4V9m5 8v-6m5 6V6M3 9l6-5 5 3 6-5"/>',
  page: '<path d="M14 2H5a1 1 0 0 0-1 1v18a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V8zM14 2v6h6M8 12h8M8 16h6"/>',
  law: '<path d="M12 3v18m-5 0h10M3 6h18M6 6l-4 9h8L6 6Zm12 0-4 9h8l-4-9ZM2 15a5 5 0 0 0 8 0m4 0a5 5 0 0 0 8 0"/><circle cx="12" cy="3" r="1"/>',
  coins: '<ellipse cx="9" cy="6" rx="6.5" ry="3"/><path d="M2.5 6v5c0 1.7 3 3 6.5 3M2.5 11v5c0 1.7 3 3 6.5 3m6.5-13v3"/><circle cx="16.5" cy="15.5" r="5.5"/><path d="m14 14 1.5 3 1-2 1 2 1.5-3"/>',
  cases: '<path d="M2 18V5c0-.5.5-1 1-1h6l2 3h10c.5 0 1 .5 1 1v10c0 1-1 2-2 2H4c-1 0-2-1-2-2Z"/><path d="M7 12h10m-10 4h6"/>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10c0 1 .5 1.5 1.5 1.5"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  chevron:'<path d="m9 5 7 7-7 7"/>',
  next:'<path d="M6 18 18 6M7 6h11v11"/>'
};
export const icon = name => `<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
export const contactPair = () => `<div class="contact-pair"><a class="call-action" href="${tel}">${icon('phone')}<span>010-6429-4797</span></a><a class="talk-action" href="${kakao}" ${external}>${icon('talk')}카카오톡 문의하기</a></div>`;
export const hours = `<span class="hours">${icon('time')}평일 09:00–18:00</span>`;
export const contactBlock = `<section class="consult-cta" aria-labelledby="cta-title"><div class="container cta-inner"><div><h2 id="cta-title">첫 상담은 짧은 질문으로도 충분합니다.</h2><p>지금 가장 걱정되는 일부터 말씀해 주세요. 필요한 준비를 안내해 드립니다.</p></div><div>${contactPair()}<p class="cta-note">평일 09:00–18:00 · 주민등록번호나 비밀번호는 보내지 마세요.</p></div></div></section>`;
export const dock = `<div class="mobile-contact" role="navigation" aria-label="빠른 상담"><a href="${tel}">${icon('phone')}전화 상담</a><a href="${kakao}" ${external}>${icon('talk')}카카오톡 문의하기</a></div>`;
export const art = (name, alt, sizes, priority = false) => {
  const editorial=name.endsWith('editorial');
  const thumb=editorial?'800':'768';
  return `<img src="/assets/renewal/${name}.webp" srcset="/assets/renewal/${name}-${thumb}.webp ${thumb}w, /assets/renewal/${name}.webp 1536w" sizes="${sizes}" width="1536" height="1024" alt="${alt}" ${priority?'fetchpriority="high"':'loading="lazy"'} decoding="async">`;
};

const choices = [
  ['갚아도 빚이 줄지 않아요', '생활비를 제외하고 매달 어느 정도 갚을 수 있는지 살펴보는 것이 첫걸음입니다.', '매달 수입이 있지만 빚이 줄지 않아 개인회생이 가능한지 상담받고 싶습니다.', '/personal-rehabilitation.html#guide-2', '개인회생 신청 요건'],
  ['사업과 생활을 이어가고 싶어요', '월 매출과 임차료·재료비 등 영업비용을 구분하면 실제로 남는 소득을 파악하는 데 도움이 됩니다.', '사업을 계속하면서 채무를 정리할 수 있는지, 어떤 자료가 필요한지 궁금합니다.', '/rehabilitation-business.html', '자영업자 개인회생'],
  ['독촉이나 압류로 마음이 급해요', '받은 서류의 제목과 날짜, 답변 기한부터 확인해 주세요. 기한이 임박했다면 전화로 먼저 알려 주세요.', '독촉이나 압류 문제로 상담을 받고 싶습니다. 먼저 확인할 사항을 알려 주세요.', '/rehabilitation-process.html', '개인회생 진행 절차'],
  ['어떤 제도가 맞는지 모르겠어요', '수입과 생활비, 보유 재산과 채무를 함께 살펴야 합니다. 정확한 금액을 몰라도 아는 범위에서 시작할 수 있습니다.', '개인회생과 개인파산 중 제 상황에 어떤 절차를 검토하면 좋을지 상담받고 싶습니다.', '/debt-adjustment.html', '채무조정 제도 비교']
];
export const contactGuide = () => `<section class="pathways" id="start"><div class="container">
  <div class="path-intro"><span class="eyeline">상황별 상담 안내</span><h2>지금 가장 걱정되는 일은 <br>무엇인가요?</h2><p>고민을 선택하면 먼저 확인할 내용과 <br>카카오톡에 붙여 넣을 첫 문의 문장이 나옵니다.</p></div>
  <div class="path-options">${choices.map(([title,advice,message,href,label],i)=>`<details class="path-item" name="concern"${i===0?' open':''}>
    <summary>${title}<span aria-hidden="true"></span></summary>
    <div class="path-answer"><p>${advice}</p><a class="text-link" href="${href}">${label} ${icon('arrow')}</a>
    <div class="sample"><span>첫 문의 문장</span><p>안녕하세요. ${message}</p><div class="sample-tools"><button type="button" data-copy-message hidden>${icon('copy')}문장 복사</button><a href="${kakao}" ${external}>${icon('talk')}카카오톡 문의하기</a></div><small role="status"></small></div></div>
  </details>`).join('')}</div></div></section>`;
