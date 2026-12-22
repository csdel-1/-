import test from 'node:test';
import assert from 'node:assert/strict';
import {changedUrls,validateUrl,submitIndexNow} from './search-pages.mjs';
const site='https://criceto.co.kr';
const html=({text='기존 본문',date='2026-12-18',noindex=false,path='/a.html',css='old',title='개인회생'}={})=>`<title>${title}</title><meta name="description" content="설명"><meta name="robots" content="${noindex?'noindex':'index'}, follow"><link rel="canonical" href="${site}${path}"><link href="/css/style.css?v=${date}" rel="stylesheet"><script type="application/ld+json">{"dateModified":"${date}","name":"사무소"}</script><main class="${css}"><h1>${title}</h1><p>${text}</p></main>`;
test('rebuild/date/style-only changes do not submit',()=>assert.deepEqual(changedUrls({'a.html':html()},{'a.html':html({date:'2026-12-22',css:'new'})},site),[]));
test('body, metadata, internal links are detected',()=>{
  for(const change of [{text:'수정 본문'},{title:'개인회생 비용'},{text:'기존 본문 <a href="/b.html">서류</a>'}]) assert.deepEqual(changedUrls({'a.html':html()},{'a.html':html(change)},site),[site+'/a.html']);
});
test('new/deleted/noindex transitions; new noindex excluded',()=>{
  assert.deepEqual(changedUrls({}, {'a.html':html()},site),[site+'/a.html']);
  assert.deepEqual(changedUrls({'a.html':html()}, {},site),[site+'/a.html']);
  assert.deepEqual(changedUrls({'a.html':html()}, {'a.html':html({noindex:true})},site),[site+'/a.html']);
  assert.deepEqual(changedUrls({}, {'404.html':html({noindex:true,path:'/404.html'})},site),[]);
});
test('reject external/credential/query/fragment URLs',()=>{
  for(const url of ['https://evil.example/a','//evil.example/a','https://user@criceto.co.kr/a','/a?x=1','/a#x']) assert.throws(()=>validateUrl(url,site));
  assert.equal(validateUrl('/a.html',site),site+'/a.html');
});
test('canonical replacement notifies both addresses',()=>assert.deepEqual(changedUrls({'a.html':html()}, {'a.html':html({path:'/b.html'})},site),[site+'/a.html',site+'/b.html']));
test('submission errors fail; 202 is pending, not indexing success',async()=>{
  await assert.rejects(submitIndexNow({},async()=>({status:429})),/429/);
  await assert.rejects(submitIndexNow({},async()=>{throw Error('offline')}),/offline/);
  assert.deepEqual(await submitIndexNow({},async()=>({status:202})),{status:202,state:'키 검증 대기',indexed:false});
  assert.equal((await submitIndexNow({},async()=>({status:200}))).indexed,false);
});
