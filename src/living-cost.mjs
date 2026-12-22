import {external, head, section} from './parts.mjs';

// 보건복지부 연도별 기준 중위소득(월, 원). 1~7인 가구 순서로 각 연도의 공표액을 사용한다.
const medianIncome = [
  // 2026년     2027년
  [2_564_238,  2_736_042],
  [4_199_292,  4_480_645],
  [5_359_036,  5_718_091],
  [6_494_738,  6_929_885],
  [7_556_719,  8_063_019],
  [8_555_952,  9_129_201],
  [9_515_150, 10_152_665]
];
const won = amount => amount.toLocaleString('ko-KR') + '원';
const rows = medianIncome.map(([previous, current], index) => {
  const before = Math.round(previous * 0.6);
  const after = Math.round(current * 0.6);
  return `<tr><th scope="row">${index + 1}인</th><td>${won(before)}</td><td>${won(after)}</td><td>${won(after - before)}</td></tr>`;
}).join('');

export const livingCostSection = (repayment = '') => section(`<div class="reading" id="living-cost">
  ${head('', '2027년 개인회생 생계비는 얼마인가요?')}
  <p>개인회생 생계비는 원칙적으로 <strong>개시신청 당시 기준 중위소득의 60%</strong>로 계산합니다. <a href="https://www.law.go.kr/LSW/admRulInfoP.do?admRulSeq=2100000283464" ${external}>2027년 1월 1일부터 적용되는 기준 중위소득</a>은 2026년보다 6.70% 높습니다.</p>
  <p>2026년에 신청하고 2027년에 개시결정을 받더라도 새 금액이 자동으로 적용되지는 않습니다. 가구원 수는 본인과 법원이 인정하는 부양가족을 합해 계산합니다.</p>
  <div class="living-cost-wrap">
    <table>
      <caption>가구별 월 생계비 참고액 <span>기준 중위소득의 60%를 원 단위로 반올림</span></caption>
      <thead><tr><th scope="col">가구</th><th scope="col">2026년</th><th scope="col">2027년</th><th scope="col">증가액</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </div>
  <h3>부양가족과 추가 생계비는 어떻게 인정하나요?</h3>
  <p>법원은 실제 부양 상황과 지출 내역을 살펴 특별한 사정이 있으면 생계비를 늘리거나 줄일 수 있습니다. 대전회생법원은 일할 수 있는 나이의 배우자도 개별 사정에 따라 부양가족으로 인정할 수 있습니다.</p>
  <p>대전회생법원은 <strong>주거비, 의료비, 미성년 자녀의 교육비</strong>를 계속 지출할 필요가 있을 때 합리적인 범위에서 추가 생계비를 인정합니다. 월세 이체 내역, 진료비 영수증, 교육비 납입 내역 등으로 지출 금액과 사유를 설명해 주세요.</p>
  <p class="note"><a href="https://www.mohw.go.kr/menu.es?mid=a10708010900" ${external}>보건복지부 연도별 기준 중위소득</a> · <a href="https://www.law.go.kr/LSW/admRulInfoR.do?admRulSeq=2200000108651&amp;chrClsCd=010201" ${external}>개인회생사건 처리지침 제7조</a> · <a href="https://djb.scourt.go.kr/djb/info/info_01/practice_rule_djb.pdf#page=248" ${external}>대전회생법원 실무준칙 제405호(PDF)</a></p>
${repayment}
</div>`);
