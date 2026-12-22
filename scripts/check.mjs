import {readFile, readdir, stat} from 'node:fs/promises';
import {dirname, extname, resolve, relative, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {home} from '../src/home.mjs';
import {pages} from '../src/content.mjs';
import {config} from '../src/site-config.mjs';
import {kakao, tel} from '../src/parts.mjs';
import {mapEmbed, naverDirections, naverSearch} from '../src/maps.mjs';
import {existingCases} from '../src/cases-data.mjs';
import {cases2026, caseGroups} from '../src/cases-2026.mjs';
import {caseStories2026} from '../src/case-stories-2026.mjs';
import {detailThemes} from '../src/detail-themes.mjs';

// Inspect generated output, including references across pages, without dependencies.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const origin = new URL(config.siteUrl);
const indexable = [home, ...pages];
const generated = [...indexable.map(p => p.file), '404.html'];
const expectedNav = [['/services.html','업무분야'],['/personal-rehabilitation.html','개인회생'],['/personal-bankruptcy.html','개인파산'],['/cases.html','성공사례'],['/consult.html','상담안내'],['/location.html','오시는 길']];
const errors = [], docs = new Map(), scripts = new Set(), styles = new Set();
const seen = {title:new Map(), description:new Map(), canonical:new Map()};
const stats = {pages:0, indexable:0, refs:0, anchors:0, images:0, schemaNodes:0, htmlBytes:0};
let commonHeader;
const expect = (ok, file, message) => {if (!ok) errors.push(`${file}: ${message}`);};
const all = (text, re) => [...text.matchAll(re)];
const decode = text => String(text).replace(/&(?:amp|quot|apos|lt|gt|#39|#(\d+)|#x([\da-f]+));/gi, (entity,d,h) => d || h ? String.fromCodePoint(parseInt(d || h,h ? 16 : 10)) : ({'&amp;':'&','&quot;':'"','&apos;':"'",'&#39;':"'",'&lt;':'<','&gt;':'>'}[entity.toLowerCase()] || entity));
const plain = text => decode(text.replace(/<[^>]*>/g,'')).replace(/\s+/g,' ').trim();
const attrs = tag => Object.fromEntries(all(tag,/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g).map(m => [m[1].toLowerCase(),decode(m[2] ?? m[3])]));
const meta = (html,name) => all(html,/<meta\b[^>]*>/gi).map(m => attrs(m[0])).filter(a => a.name === name);
const urlFor = file => config.siteUrl + (file === 'index.html' ? '/' : '/' + file);
const unique = (type,value,file) => {expect(Boolean(value),file,`${type} 없음`);expect(!seen[type].has(value),file,`${type} 중복 (${seen[type].get(value)})`);seen[type].set(value,file);};

for (const file of generated) {
  try {
    const html = await readFile(resolve(root,file),'utf8');
    const ids = all(html,/\bid\s*=\s*(?:"([^"]+)"|'([^']+)')/g).map(m => decode(m[1] ?? m[2]));
    expect(ids.length === new Set(ids).size,file,'id 중복');
    const icons=all(html,/<link\b[^>]*>/gi).map(m=>attrs(m[0])).filter(a=>a.rel==='icon');
    expect(icons.length===2 && icons.some(a=>a.href==='/favicon.ico' && a.sizes==='16x16 32x32 48x48 64x64') &&
      icons.some(a=>a.href==='/assets/office-emblem.png' && a.sizes==='64x64'),file,'법무사 마크 탭 아이콘 누락');
    docs.set(file,{html,ids:new Set(ids)});
  } catch (e) {errors.push(`${file}: 출력 읽기 실패 (${e.message})`);}
}

async function local(value,from,kind) {
  if (!value || /^(?:data:|blob:|tel:|mailto:)/i.test(value)) return;
  if (/^(?:javascript:|vbscript:)/i.test(value)) return expect(false,from,`실행형 ${kind}: ${value}`);
  let url;
  try {url = new URL(value,urlFor(from));} catch {return expect(false,from,`잘못된 ${kind}: ${value}`);}
  if (url.origin !== origin.origin) return;
  const path = decodeURIComponent(url.pathname);
  const target = resolve(root,'.' + path + (path.endsWith('/') ? 'index.html' : ''));
  if (!target.startsWith(root + sep)) return expect(false,from,`사이트 밖의 ${kind}: ${value}`);
  try {if (!(await stat(target)).isFile()) throw Error('not a file');} catch {return expect(false,from,`없는 로컬 ${kind}: ${value}`);}
  stats.refs++;
  if (extname(target) === '.js') scripts.add(target);
  if (extname(target) === '.css') styles.add(target);
  if (url.hash) {
    stats.anchors++;
    const name = relative(root,target).split(sep).join('/');
    const id = decodeURIComponent(url.hash.slice(1));
    expect(docs.get(name)?.ids.has(id),from,`없는 앵커: ${value}`);
  } else expect(!value.endsWith('#'),from,`빈 앵커: ${value}`);
}

for (const [file,{html,ids}] of docs) {
  stats.pages++; stats.htmlBytes += Buffer.byteLength(html);
  expect(/<html\b[^>]*\blang=["']ko["']/i.test(html),file,'lang="ko" 필요');
  expect(all(html,/<h1\b/gi).length === 1,file,'H1은 정확히 하나 필요');
  expect(/<meta\b[^>]*name="viewport"[^>]*width=device-width/i.test(html),file,'모바일 viewport 없음');
  const titleTags = all(html,/<title\b[^>]*>([\s\S]*?)<\/title>/gi);
  const descTags = meta(html,'description');
  const canonicalTags = all(html,/<link\b[^>]*>/gi).map(m => attrs(m[0])).filter(a => a.rel === 'canonical');
  expect(titleTags.length === 1 && descTags.length === 1 && canonicalTags.length === 1,file,'title/description/canonical 각각 하나 필요');
  const title = plain(titleTags[0]?.[1] || ''), description = descTags[0]?.content || '', canonical = canonicalTags[0]?.href || '';
  unique('title',title,file); unique('description',description,file); unique('canonical',canonical,file);
  expect(canonical === urlFor(file),file,'canonical 운영 도메인·페이지 경로 오류');
  const original = indexable.find(p => p.file === file);
  if (original) expect(title === original.title && description === original.description,file,'원본과 출력 불일치: build 먼저 실행');
  const robots = meta(html,'robots');
  const noindex = /(?:^|[,\s])noindex(?:$|[,\s])/i.test(robots[0]?.content || '');
  expect(robots.length === 1 && (file === '404.html' ? noindex : !noindex && /^index\b/.test(robots[0]?.content || '')),file,'페이지별 색인 지시 오류');
  if (!noindex) stats.indexable++;

  const header = html.match(/<header\b[\s\S]*?<\/header>/i)?.[0] || '';
  const normalized = header.replace(/\saria-current=["'][^"']*["']/g,'');
  if (!commonHeader) commonHeader = normalized;
  expect(Boolean(header) && normalized === commonHeader,file,'공통 헤더 불일치');
  const nav = header.match(/<nav\b[^>]*id="main-nav"[^>]*>([\s\S]*?)<\/nav>/i)?.[1] || '';
  const links = all(nav,/<a\b([^>]*)>([\s\S]*?)<\/a>/gi).map(m => ({...attrs(m[1]),label:plain(m[2])}));
  expect(JSON.stringify(links.map(a => [a.href,a.label])) === JSON.stringify(expectedNav),file,'메뉴 순서·주소·이름 불일치');
  for (const a of links) expect(a.href === '/' + file ? a['aria-current'] === 'page' : !a['aria-current'],file,`현재 메뉴 오류: ${a.href}`);
  expect(/aria-controls="main-nav"/.test(header) && /aria-expanded="false"/.test(header),file,'모바일 메뉴 접근성 속성 없음');
  expect(/class="skip-link"[^>]*href="#content"/.test(html) && ids.has('content'),file,'본문 바로가기 없음');
  for (const m of all(html,/\baria-(?:controls|labelledby|describedby)=["']([^"']+)["']/gi)) for (const id of m[1].split(/\s+/)) expect(ids.has(id),file,`없는 ARIA 대상: ${id}`);

  const schema = all(html,/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
  expect(schema.length === 1,file,'JSON-LD graph 하나 필요');
  try {
    const data = JSON.parse(schema[0]?.[1] || '{}');
    expect(data['@context'] === 'https://schema.org' && Array.isArray(data['@graph']),file,'schema graph 형식 오류');
    const graph = data['@graph'] || [], nodes = type => graph.filter(n => n['@type'] === type);
    for (const type of ['LegalService','WebSite','WebPage']) expect(nodes(type).length === 1,file,`${type} schema 하나 필요`);
    const office = nodes('LegalService')[0] || {}, site = nodes('WebSite')[0] || {}, page = nodes('WebPage')[0] || {};
    expect(office.name === '법무사 안상재 사무소' && office['@id'] === config.siteUrl + '/#office' && office.telephone === '+82-10-6429-4797',file,'사무소 schema 명칭·전화·식별자 오류');
    expect(office.address?.streetAddress === '둔산중로78번길 40, 봉화빌딩 402호' && office.address?.addressLocality === '서구' && office.address?.addressRegion === '대전광역시' && office.address?.addressCountry === 'KR',file,'사무소 schema 주소 오류');
    expect(site['@id'] === config.siteUrl + '/#website' && site.publisher?.['@id'] === office['@id'],file,'WebSite 연결 오류');
    expect(page.url === canonical && page['@id'] === canonical + '#webpage' && page.name === title && page.description === description && page.inLanguage === 'ko-KR',file,'WebPage 메타데이터 불일치');
    expect(page.isPartOf?.['@id'] === site['@id'] && page.about?.['@id'] === office['@id'],file,'WebPage graph 관계 오류');
    if (original?.updated) expect(page.dateModified === original.updated,file,'실제 페이지 수정일과 WebPage 날짜 불일치');
    const articles = nodes('Article');
    expect(articles.length === (original?.published ? 1 : 0),file,'발행 정보와 Article 개수 불일치');
    if (original?.published) {
      const article = articles[0] || {}, modified = original.updated || original.published;
      const today = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date());
      for (const date of [original.published, modified]) expect(/^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date)) && date <= today,file,'유효하지 않거나 미래인 콘텐츠 날짜');
      expect(original.published <= modified && article.datePublished === original.published && article.dateModified === modified,file,'Article 발행·수정일 불일치');
      const h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || '';
      expect(article.headline === plain(h1.replace(/<br\s*\/?>/gi,' ')),file,'Article 제목과 보이는 H1 불일치');
      expect(article.author?.['@id'] === office['@id'] && article.publisher?.['@id'] === office['@id'] && article.mainEntityOfPage?.['@id'] === page['@id'],file,'Article 제공 주체·페이지 연결 오류');
    }
    expect(!graph.some(n => /Review|AggregateRating/.test(n['@type'] || '') || n.aggregateRating || n.review),file,'미검증 리뷰·평점 schema 금지');
    if (file !== 'index.html') {const crumbs = nodes('BreadcrumbList')[0]?.itemListElement;expect(nodes('BreadcrumbList').length === 1 && crumbs?.length === 2 && crumbs[0].position === 1 && crumbs[0].item === config.siteUrl + '/' && crumbs[1].position === 2 && crumbs[1].item === canonical,file,'BreadcrumbList 오류');}
    stats.schemaNodes += graph.length;
  } catch (e) {errors.push(`${file}: JSON-LD 파싱 실패 (${e.message})`);}

  expect(!/<(?:form|input|textarea|select)\b/i.test(html) && !/\bonsubmit\s*=/i.test(html),file,'승인되지 않은 개인정보 접수 양식');
  expect(html.includes('tel:01064294797'),file,'실제 전화 연결 없음');
  expect(!html.includes('${'),file,'완성되지 않은 템플릿 문자열');
  const contactLinks = all(html,/<a\b([^>]*)>([\s\S]*?)<\/a>/gi).map(m=>({...attrs(m[1]),label:plain(m[2])}));
  expect(!html.includes('class="page-meta"') && !html.includes('콘텐츠 제공:'),file,'삭제 요청한 콘텐츠 제공 표시 재등장');
  if (detailThemes[file]) {
    const heroLinks=contactLinks.filter(a=>a.class === 'detail-hero-link');
    expect(heroLinks.length === detailThemes[file].tags.length,file,'상단 바로가기 누락');
    for(const tag of detailThemes[file].tags)expect(heroLinks.some(a=>a.href===tag.href && a.label.startsWith(tag.label)),file,`상단 바로가기 연결 오류: ${tag.label}`);
  }
  const headerContact = contactLinks.filter(a=>a.class === 'header-cta');
  expect(headerContact.length === 1 && headerContact[0].href === kakao && headerContact[0].label.startsWith('카카오톡 문의하기'),file,'헤더는 카카오톡으로 직접 연결 필요');
  const mobileContact = html.match(/<div class="mobile-contact"[^>]*>([\s\S]*?)<\/div>/)?.[1] || '';
  const mobileHrefs = all(mobileContact,/<a\b[^>]*>/g).map(m=>attrs(m[0]).href);
  expect(JSON.stringify(mobileHrefs) === JSON.stringify([tel,kakao]) && mobileContact.includes('카카오톡 문의하기'),file,'모바일 연락은 전화·카카오톡 두 가지 필요');
  expect(!/data-copy-message|첫 문의 문장|문장 복사/.test(html),file,'상담 예문 복사 기능이 다시 노출됨');
  expect(!html.includes('법무사님'),file,'사례의 담당자 호칭을 확인하세요');
  expect(mobileContact.includes('aria-label="전화 상담 010-6429-4797"') && mobileContact.includes('aria-label="카카오톡 문의하기 (새 창)"'),file,'고정 상담 버튼 설명 누락');
  const infoLinks = contactLinks.filter(a=>a.href === '/consult.html');
  expect(infoLinks.length === 1 && infoLinks[0].label === '상담안내',file,'상담 안내 메뉴 외 상담 유도는 전화·카카오톡 직접 연결 필요');
  for (const m of all(html,/<(?:a|img|source|script|link|iframe)\b[^>]*>/gi)) {
    const a = attrs(m[0]);
    if (a.href !== undefined) await local(a.href,file,'href');
    if (a.src !== undefined) await local(a.src,file,'src');
    if (a.srcset) for (const item of a.srcset.split(',')) await local(item.trim().split(/\s+/)[0],file,'srcset');
    if (/^<img\b/i.test(m[0])) {stats.images++;expect(Boolean(a.alt?.trim()),file,`이미지 설명 없음: ${a.src}`);expect(/^[1-9]\d*$/.test(a.width || '') && /^[1-9]\d*$/.test(a.height || ''),file,`이미지 고유 크기 없음: ${a.src}`);}
    if (/^<iframe\b/i.test(m[0])) expect(a.src === mapEmbed && Boolean(a.title?.includes('둔산중로78번길 40')) && a.loading === 'lazy' && a.referrerpolicy === 'no-referrer' && Number(a.width) > 0 && Number(a.height) > 0,file,'실제 지도 iframe 주소·접근성·로딩 속성 오류');
    if (a.target === '_blank') expect(/\bnoopener\b/.test(a.rel || '') && /\bnoreferrer\b/.test(a.rel || ''),file,`외부 창 보안 속성 없음: ${a.href}`);
  }
  for (const m of all(html,/<meta\b[^>]*>/gi)) {const a = attrs(m[0]);if (a.property === 'og:image') await local(a.content,file,'og:image');}
}
for (const path of scripts) {
  const js = await readFile(path,'utf8');
  expect(!/addEventListener\s*\(\s*['"]submit['"]|\.onsubmit\s*=|\b(?:localStorage|sessionStorage|indexedDB)\b|\bfetch\s*\(|\bXMLHttpRequest\b|\bsendBeacon\s*\(/.test(js),relative(root,path),'무접수·무분석 안내와 다른 저장·전송 코드 검토 필요');
}
for (const path of styles) for (const m of all(await readFile(path,'utf8'),/url\(\s*['"]?([^)'"\s]+)['"]?\s*\)/gi)) await local(m[1],relative(root,path).split(sep).join('/'),'CSS url');
try {
  const sitemap = await readFile(resolve(root,'sitemap.xml'),'utf8');
  const locs = all(sitemap,/<loc>([^<]+)<\/loc>/g).map(m => decode(m[1]));
  const expected = indexable.map(p => urlFor(p.file));
  expect(locs.length === indexable.length && new Set(locs).size === indexable.length && expected.every(u => locs.includes(u)) && locs.every(u => expected.includes(u)),'sitemap.xml',`${indexable.length}개 색인 URL 정확히 필요: 누락·중복·404 포함 확인`);
  for (const p of indexable.filter(p=>p.updated)) {
    const entry = all(sitemap,/<url>([\s\S]*?)<\/url>/g).find(m=>m[1].includes(`<loc>${urlFor(p.file)}</loc>`))?.[1] || '';
    expect(entry.includes(`<lastmod>${p.updated}</lastmod>`),'sitemap.xml',`${p.file} 실제 수정일 불일치`);
  }
  const rss = await readFile(resolve(root,'rss.xml'),'utf8');
  const items = all(rss,/<item>[\s\S]*?<link>([^<]+)<\/link>[\s\S]*?<\/item>/g).map(m => m[1]);
  expect(items.length > 0 && items.every(u => expected.includes(u)),'rss.xml','RSS 항목은 색인 페이지 주소만 포함');
  expect(/xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9"/.test(sitemap),'sitemap.xml','네임스페이스 오류');
  const robots = await readFile(resolve(root,'robots.txt'),'utf8');
  expect(/^User-agent:\s*\*\s*$/mi.test(robots) && /^Allow:\s*\/\s*$/mi.test(robots) && !/^Disallow:\s*\/\s*$/mi.test(robots),'robots.txt','검색 로봇 공개 설정 오류');
  expect(robots.split(/\r?\n/).some(line => line.trim() === `Sitemap: ${config.siteUrl}/sitemap.xml`),'robots.txt','운영 사이트맵 주소 오류');
  expect((await readFile(resolve(root,'CNAME'),'utf8')).trim() === origin.hostname,'CNAME','운영 도메인 불일치');
} catch (e) {errors.push(`검색 설정: ${e.message}`);}
const coords = config.officeCoordinates, hasMap = Boolean(config.naverMapKeyId && coords);
expect(!config.naverMapKeyId || Boolean(coords),'src/site-config.mjs','지도 Key ID 사용 시 검증 좌표 필요');
if (hasMap) expect(Number.isFinite(coords.lat) && Number.isFinite(coords.lng) && Math.abs(coords.lat) <= 90 && Math.abs(coords.lng) <= 180,'src/site-config.mjs','유효한 숫자형 지도 좌표 필요');
for (const [file,{html}] of docs) {
  expect(/<script\b[^>]*src="\/js\/naver-map\.js"/.test(html) === (file === 'location.html' && hasMap),file,'지도 설정·어댑터 삽입 불일치');
  for (const [name,token] of [['naver-site-verification',config.naverVerification],['google-site-verification',config.googleVerification]]) {const tokens=[].concat(token).filter(Boolean),values=meta(html,name);expect(values.length===tokens.length && new Set(values.map(v=>v.content)).size===values.length && tokens.every(t=>values.some(v=>v.content===t)),file,`${name} 계정별 실제 설정과 출력 불일치`);}
}
const location = docs.get('location.html');
const caseHtml = docs.get('cases.html')?.html || '';
expect(existingCases.length === 20 && existingCases.filter(c=>c.type==='rehab').length === 12 && existingCases.filter(c=>c.type==='bankruptcy').length === 8,'cases.html','기존 사례 20건(회생12·파산8) 누락 확인');
expect(all(caseHtml, /<article\b[^>]*data-case-type=/g).length === existingCases.length+cases2026.length,'cases.html','통합 목록의 모든 사례가 종류별 필터 대상이어야 함');
expect(all(caseHtml, /\bdata-case-browser(?:\s|>)/g).length === 1 && all(caseHtml,/\bid="case-list"/g).length === 1,'cases.html','성공사례 목록과 필터 영역 하나로 통합 필요');
const displayedCaseOrder=all(caseHtml,/<article\b[^>]*id="([^"]+)"[^>]*data-case-type=/g).map(m=>m[1]);
expect(JSON.stringify(displayedCaseOrder)===JSON.stringify([...existingCases].reverse().map(c=>c.id).concat(cases2026.map(c=>c.id))),'cases.html','기존 다시 시작한 이야기 사례를 통합 목록 맨 위에 배치해야 함');
const escapeCase = text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
for(const entry of existingCases){
  const article = caseHtml.match(new RegExp(`<article[^>]*id="${entry.id}"[^>]*>([\\s\\S]*?)</article>`))?.[1] || '';
  for(const key of ['title','story','debtBefore','result','debtBeforeLabel','resultLabel','date','author','region','status']) expect(article.includes(escapeCase(entry[key])),'cases.html',`${entry.id} 원문 ${key} 누락·변경 확인`);
}
expect(cases2026.length === 40 && caseGroups.every(g => cases2026.filter(c => c.group === g.key).length === 10),'src/cases-2026.mjs','2026년 사례 40건(유형별 10건) 확인');
expect(all(caseHtml,/<article\b[^>]*data-case-year="2026"/g).length === 40,'cases.html','입력된 개인회생 사례 이야기 누락 확인');
expect(Object.keys(caseStories2026).length === cases2026.length && Object.keys(caseStories2026).every(id=>cases2026.some(c=>c.id===id)),'src/case-stories-2026.mjs','기존 사례와 이야기 ID 일치 필요');
for (const c of cases2026) {
  const paragraphs=caseStories2026[c.id] || [];
  expect(paragraphs.length===2 && paragraphs.every(p=>typeof p==='string' && p.trim().length>15),'src/case-stories-2026.mjs',`${c.id} 이야기 문단 누락`);
  const numbers=text=>[...text.matchAll(/\d[\d,]*(?:\.\d+)?/g)].map(m=>m[0].replaceAll(',',''));
  const sourceNumbers=new Set(numbers([c.job,c.debts,c.total,c.result].join(' ')));
  expect(numbers(paragraphs.join(' ')).every(n=>sourceNumbers.has(n)),'src/case-stories-2026.mjs',`${c.id} 원문에 없는 수치 확인`);
  for(const p of paragraphs)expect(caseHtml.includes(escapeCase(p)),'cases.html',`${c.id} 이야기 출력 누락`);
}
expect(!/(?:사례\s*(?:40|20)\s*건|전체\s*20\s*건)/.test(caseHtml),'cases.html','삭제 요청한 사례 총건수 문구 재등장');
for (const c of cases2026) for (const key of ['job','debts','total','result']) expect(caseHtml.includes(escapeCase(c[key])),'cases.html',`${c.id} ${key} 누락·변경 확인`);
for (const g of caseGroups) {
  const guide = docs.get(g.guide.slice(1))?.html || '';
  expect(all(guide,/<article\b[^>]*data-case-year="2026"/g).length === 10,g.guide.slice(1),`${g.title} 연결 사례 이야기 누락 확인`);
  expect(caseHtml.includes(`id="cases-2026-${g.key}"`) && guide.includes(`/cases.html#cases-2026-${g.key}`),g.guide.slice(1),'사례 묶음 연결 확인');
}
// 공표된 연도별 중위소득에서 독립적으로 계산한 월 참고액. 2026년 반올림액에 인상률을 곱하면 6인 금액이 달라진다.
const livingCosts = [
  [1538543, 1641625], [2519575, 2688387], [3215422, 3430855], [3896843, 4157931],
  [4534031, 4837811], [5133571, 5477521], [5709090, 6091599]
];
for (const file of ['personal-rehabilitation.html', 'rehabilitation-employee.html', 'rehabilitation-business.html', 'rehabilitation-freelancer.html']) {
  const html = docs.get(file)?.html || '';
  const table = html.match(/id="living-cost"[\s\S]*?<table\b[\s\S]*?<\/table>/)?.[0] || '';
  const rows = all(table, /<tr\b[^>]*>([\s\S]*?)<\/tr>/g).map(row => all(row[1], /<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/g).map(cell => plain(cell[1])));
  const expectedRows = livingCosts.map(([before, after], i) => [`${i+1}인`, ...[before, after, after-before].map(n => n.toLocaleString('ko-KR')+'원')]);
  expect(JSON.stringify(rows) === JSON.stringify([['가구','2026년','2027년','증가액'], ...expectedRows]),file,'생계비 연도·가구별 참고액·증가액 확인');
}
for(const [file,{html}] of docs)expect(!/토요일|주말/.test(html),file,'사용자가 제외한 주말 안내 재등장');
expect(location?.ids.has('naver-map') && location?.ids.has('map-status') && /https:\/\/map\.naver\.com\/p\/search\//.test(location?.html || ''),'location.html','실제 네이버 주소 검색·지도 상태 영역 없음');
for (const file of ['index.html','location.html']) {
  const html = docs.get(file)?.html || '';
  const frames = all(html,/<iframe\b[^>]*>/gi).map(m => attrs(m[0]));
  expect(frames.length === 1 && frames[0].src === mapEmbed,file,'실제 OpenStreetMap 삽입 지도 하나 필요');
  const hrefs = all(html,/<a\b[^>]*>/gi).map(m => attrs(m[0]).href);
  expect(hrefs.includes(naverDirections),file,'검증된 실제 네이버 목적지 길찾기 연결 없음');
  expect(hrefs.includes('https://www.openstreetmap.org/copyright'),file,'OpenStreetMap 출처 표시 없음');
}
expect(all(location?.html || '',/<a\b[^>]*>/gi).some(m => attrs(m[0]).href === naverSearch),'location.html','실제 네이버 주소 검색 연결 불일치');
if (coords) {const marker = new URL(mapEmbed).searchParams.get('marker')?.split(',').map(Number);expect(marker?.[0] === coords.lat && marker?.[1] === coords.lng,'src/maps.mjs','검증된 건물 좌표와 삽입 지도 마커 불일치');}
const htmlFiles = (await readdir(root)).filter(name => name.endsWith('.html'));
expect(htmlFiles.length === generated.length && htmlFiles.every(name => generated.includes(name)),'사이트 루트','생성 목록 밖 HTML 검토 필요');
expect(stats.pages === generated.length && stats.indexable === indexable.length,'전체 페이지',`${generated.length}개 출력·${indexable.length}개 색인 페이지 필요`);
if (errors.length) {process.stderr.write(`FAIL: ${errors.length}개 문제\n${errors.map(e => '- ' + e).join('\n')}\n`);process.exitCode = 1;}
else {
  process.stdout.write(`PASS: ${stats.pages} pages (${stats.indexable} indexable + noindex 404)\n`);
  process.stdout.write(`Metadata, H1, shared navigation, ${stats.schemaNodes} schema nodes, ${stats.refs} local references, ${stats.anchors} anchors, ${stats.images} image elements verified.\n`);
  process.stdout.write(`Sitemap/robots/CNAME, privacy-safe contact flow, 2 actual OSM map embeds and Naver directions verified. Optional Naver SDK: ${hasMap ? 'configured' : 'disabled (no key)'}. HTML total: ${(stats.htmlBytes / 1024).toFixed(1)} KiB.\n`);
}
