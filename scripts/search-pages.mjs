// Searchable content comparison excludes build dates, CSS classes and decorative SVGs.
export function pageSnapshot(html) {
  const attrs = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)=["']([^"']*)["']/g)].map(m => [m[1].toLowerCase(), m[2]]));
  const metas = [...html.matchAll(/<meta\b[^>]*>/gi)].map(m => attrs(m[0]));
  const canonical = [...html.matchAll(/<link\b[^>]*>/gi)].map(m => attrs(m[0])).find(a => a.rel === 'canonical')?.href;
  const robots = metas.find(a => a.name === 'robots')?.content || '';
  const main = (html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '')
    .replace(/<(svg|script|style)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<([a-z][\w-]*)\b([^>]*)>/gi, (_, tag, raw) => {
      const a = attrs(raw);
      return `<${tag.toLowerCase()}${['href','src','alt','srcset'].filter(k => k in a).map(k => ` ${k}="${a[k]}"`).join('')}>`;
    }).replace(/\s+/g, ' ').trim();
  const schema = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map(m =>
    JSON.parse(m[1], (key, value) => ['dateModified','datePublished'].includes(key) ? undefined : value));
  return {canonical, indexable: !/(?:^|[,\s])noindex(?:$|[,\s])/i.test(robots),
    signature: JSON.stringify({title:html.match(/<title>([\s\S]*?)<\/title>/i)?.[1], description:metas.find(a => a.name === 'description')?.content, canonical, robots, main, schema})};
}
export function validateUrl(value, siteUrl) {
  const origin = new URL(siteUrl), url = new URL(value, origin);
  if (url.origin !== origin.origin || url.username || url.password || url.hash || url.search)
    throw Error(`운영 도메인의 쿼리·앵커 없는 주소만 허용합니다: ${value}`);
  return url.href;
}
export function changedUrls(before, after, siteUrl) {
  const urls = new Set();
  for (const file of new Set([...Object.keys(before), ...Object.keys(after)])) {
    const old = before[file] == null ? null : pageSnapshot(before[file]);
    const current = after[file] == null ? null : pageSnapshot(after[file]);
    if (old?.signature === current?.signature) continue;
    if (old?.indexable && old.canonical && (!current?.indexable || current.canonical !== old.canonical)) urls.add(validateUrl(old.canonical,siteUrl));
    if (current?.indexable && current.canonical) urls.add(validateUrl(current.canonical,siteUrl));
  }
  return [...urls].sort();
}
export async function submitIndexNow(payload, fetcher = fetch) {
  // Participants share notifications: one endpoint avoids duplicate submission.
  const response = await fetcher('https://api.indexnow.org/indexnow', {
    method:'POST', headers:{'Content-Type':'application/json; charset=utf-8'},
    body:JSON.stringify(payload), signal:AbortSignal.timeout(30000), redirect:'error'
  });
  if (![200,202].includes(response.status)) throw Error(`IndexNow 요청 실패: HTTP ${response.status}`);
  return {status:response.status, state:response.status === 202 ? '키 검증 대기' : '요청 수신', indexed:false};
}
