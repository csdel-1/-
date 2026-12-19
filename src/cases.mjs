import {kakao, external} from './parts.mjs';
import {existingCases} from './cases-data.mjs';
import {caseGroups, render2026CaseCards, caseNote2026} from './cases-2026.mjs';

const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const label = type => type === 'rehab' ? '개인회생' : '개인파산·면책';
const topicLabels = {
  employee: '직장인·급여소득자',
  business: '자영업·폐업',
  investment: '투자 손실·사기 피해',
  freelance: '프리랜서·특수고용'
};

export function renderCases() {

  return `<section class="section case-section" aria-labelledby="case-list-title"><div class="container" data-case-browser>
    <div class="section-head"><div><h2 id="case-list-title">개인회생·개인파산 사례</h2></div><p>직업·채무 유형별 이야기는 사건 자료를 바탕으로 당사자 관점에서 재구성했습니다.</p></div>
    <div class="case-finder" hidden>
      <div class="case-filters" role="group" aria-label="사례 종류">${[['all','전체'],['rehab','개인회생'],['bankruptcy','개인파산·면책']].map(([type,name]) => `<button type="button" data-case-filter="${type}" aria-pressed="${type === 'all'}" aria-controls="case-list">${name}</button>`).join('')}</div>
      <div class="case-topics" role="group" aria-labelledby="case-topics-label">
        <span id="case-topics-label">2026년 개인회생 유형별 보기</span>
        <div class="case-topic-options">${caseGroups.map(({key}) => `<button type="button" data-case-topic="${esc(key)}" aria-pressed="false" aria-controls="case-list">${esc(topicLabels[key])}</button>`).join('')}</div>
      </div>
      <p class="case-count sr-only" role="status" aria-live="polite">전체 사례</p>
    </div>
    <noscript><nav class="case-group-nav" aria-label="2026년 개인회생 유형별 바로가기">${caseGroups.map(({key,title}) => `<a href="#cases-2026-${esc(key)}">${esc(title)}</a>`).join('')}</nav></noscript>
    <div class="case-grid case-narrative-grid" id="case-list">${[...existingCases].reverse().map(c => `<article class="case-card case-narrative-card" id="${esc(c.id)}" data-case-type="${esc(c.type)}">
      <div class="case-meta"><span class="case-category">${label(c.type)}</span><span>${esc(c.date)}</span></div>
      <h3>${esc(c.title)}</h3>
      <div class="case-narrative-story"><p>${esc(c.story)}</p></div>
      <p class="case-author">${esc(c.author)} <br><span>${esc(c.region)}${c.status ? ' · '+esc(c.status) : ''}</span></p>
      <dl class="case-narrative-facts"><div><dt>${esc(c.debtBeforeLabel)}</dt><dd>${esc(c.debtBefore)}</dd></div><div><dt>${esc(c.resultLabel)}</dt><dd>${esc(c.result)}</dd></div></dl>
    </article>`).join('')}${render2026CaseCards()}</div>
    <p class="note case-result-note" data-case-original-note>기존 홈페이지에 게재된 사례입니다. 개인정보 보호를 위해 이름은 비실명으로 표시합니다. 사례별 결과는 해당 사건의 사정에 따른 것으로, 다른 사건에서 같은 결과를 보장하지 않습니다.</p>
    <div data-case-topic-note>${caseNote2026}</div>
    <div class="case-next-step"><div><h2>내 상황에서는 어떤 절차가 맞을까요?</h2><p>채무 규모뿐 아니라 소득·재산·생활 여건을 함께 확인합니다.</p></div><a class="button primary" href="${kakao}" ${external}>카카오톡 문의하기 <span aria-hidden="true">↗</span></a></div>
  </div></section>`;
}
