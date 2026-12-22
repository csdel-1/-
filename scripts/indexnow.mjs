// Preview by default. Review selected URLs and confirm deployment before --submit.
import {readFile, readdir, writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {config} from '../src/site-config.mjs';
import {changedUrls, pageSnapshot, validateUrl, submitIndexNow} from './search-pages.mjs';
const root = resolve(import.meta.dirname, '..');
const key = 'a5c71fa9a1b77007aa2893584c051d30';
const args = process.argv.slice(2);
let since, output, submit=false, all=false;
const explicit=[];
for (let i=0;i<args.length;i++) {
  const arg=args[i];
  if (arg==='--since' || arg==='--output') {
    const value=args[++i];
    if (!value || value.startsWith('-')) throw Error(`${arg} 값이 필요합니다.`);
    if (arg==='--since') since=value; else output=value;
  } else if(arg==='--submit') submit=true;
  else if(arg==='--all') all=true;
  else if(arg==='--dry-run') {}
  else if(arg.startsWith('-')) throw Error(`알 수 없는 옵션: ${arg}`);
  else explicit.push(arg);
}
if (Number(Boolean(since))+Number(all)+Number(explicit.length>0)!==1)
  throw Error('사용법: node scripts/indexnow.mjs --since <배포 전 커밋> | --all | /page.html [--output urls.json] [--submit]');
const git=(...argv)=>execFileSync('git',argv,{cwd:root,encoding:'utf8',maxBuffer:10*1024*1024});
const current={};
for(const file of await readdir(root)) if(file.endsWith('.html')) current[file]=await readFile(resolve(root,file),'utf8');
const sitemap=await readFile(resolve(root,'sitemap.xml'),'utf8');
const known=new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>validateUrl(m[1],config.siteUrl)));
let previous={}, urlList;
if(since){
  const sha=git('rev-parse','--verify','--end-of-options',`${since}^{commit}`).trim();
  for(const file of git('ls-tree','--name-only',sha).trim().split('\n').filter(f=>f.endsWith('.html')))
    previous[file]=git('show',`${sha}:${file}`);
  urlList=changedUrls(previous,current,config.siteUrl);
}else{
  urlList=all?[...known]:[...new Set(explicit.map(url=>validateUrl(url,config.siteUrl)))];
  for(const url of urlList) if(!known.has(url)) throw Error(`사이트맵에 없는 URL: ${url}`);
}
if(urlList.length>10000) throw Error('한 번에 최대 10,000개 주소만 제출할 수 있습니다.');
const payload={host:new URL(config.siteUrl).host,key,keyLocation:`${config.siteUrl}/${key}.txt`,urlList};
if(output) await writeFile(resolve(output),JSON.stringify({site:config.siteUrl,urlList},null,2)+'\n');
console.log(JSON.stringify({mode:submit?'submit':'dry-run',count:urlList.length,urlList},null,2));
if(!submit || !urlList.length) process.exit(0);
if((await readFile(resolve(root,`${key}.txt`),'utf8')).trim()!==key) throw Error('로컬 IndexNow 키 파일 불일치');
const get=async url=>fetch(url,{signal:AbortSignal.timeout(30000),redirect:'manual',headers:{'Cache-Control':'no-cache'}});
const keyResponse=await get(payload.keyLocation);
if(keyResponse.status!==200 || (await keyResponse.text()).trim()!==key) throw Error('운영 사이트의 IndexNow 키 검증 실패');
const localByUrl=new Map(Object.entries(current).map(([file,html])=>[pageSnapshot(html).canonical,{file,html}]));
for(const url of urlList){
  const live=await get(url), local=localByUrl.get(url);
  if(local){
    if(live.status!==200 || pageSnapshot(await live.text()).signature!==pageSnapshot(local.html).signature)
      throw Error(`운영 배포본과 로컬 내용이 다릅니다: ${url}`);
  }else if(![404,410].includes(live.status)) throw Error(`삭제 URL이 아직 404/410이 아닙니다: ${url}`);
}
console.log(JSON.stringify(await submitIndexNow(payload)));
console.log('수신은 색인 완료를 뜻하지 않습니다. Google Search Console 제출은 별도로 확인하세요.');
