// In-game original exam paper viewer. No public PDF copy, no third-party proxy.
// Imported papers stay in this browser (IndexedDB), separate from game saves.
import { esc, toast } from './ui.js';
import { PDF_INDEX } from '../core/past-pdf-index.js';

const MAX_FILE=32*1024*1024, MAX_ZIP=70*1024*1024, MAX_TOTAL=180*1024*1024;
const roundNum=(name)=>{const a=/(?:han[-_ ]?cbt[-_ ]?|제\s*)(\d{1,2})(?:회|\.pdf|[-_ ])/i.exec(name)||/(\d{1,2})\s*회/.exec(name); return a?Number(a[1]):0};
const validRound=n=>Number.isInteger(n)&&n>=6&&n<=81;
const bytesPDF=b=>b.byteLength>=5&&b.byteLength<=MAX_FILE&&new TextDecoder().decode(b.slice(0,5))==='%PDF-';
export function spec(r,x){
  const rec=PDF_INDEX[r.round], pos=rec?.questions[x.n];
  if(!pos&&(x.t||!x.pdf))return null;
  const url=rec?.url||(typeof x.pdf==='string'&&x.pdf.startsWith('https://')?x.pdf.split('#')[0]:'');
  const [page,hx,hy,pw,ph]=pos||[x.page||0,null,null,null,null];
  return {round:r.round,n:x.n,page:page||0,url,hx,hy,pw,ph,shared:rec?.shared?.[x.n]??null};
}
export function panel(v){
  return `<section class="pdf-inline6" data-paper="${esc(JSON.stringify(v))}">
    <header><b>시험지 원문 · ${v.round}회 ${v.n}번</b><small data-pdf-status role="status">원문 불러오는 중…</small></header>
    <div class="pdf-tools6"><button class="btn sm" data-pdf-prev type="button" disabled aria-label="시험지 이전 쪽">이전 쪽</button><span data-pdf-page>—</span><button class="btn sm" data-pdf-next type="button" disabled aria-label="시험지 다음 쪽">다음 쪽</button><button class="btn sm" data-pdf-zoom type="button" disabled aria-pressed="false">확대</button></div>
    ${v.shared?`<button class="btn sm" data-pdf-shared type="button" disabled>문항 보기</button>`:''}<div class="pdf-view6" data-pdf-view hidden tabindex="0" aria-label="시험지 원문 그림"><canvas data-pdf-canvas role="img" aria-label="${v.round}회 ${v.n}번이 포함된 원문 시험지"></canvas></div>
    <details class="pdf-extra6" open><summary>원문 자료 관리 · 국사편찬위원회</summary><div class="pdf-import6"><label class="btn sm">시험지 파일 가져오기<input data-pdf-file type="file" multiple accept=".pdf,.zip,application/pdf,application/zip"></label><small>PDF 여러 개 또는 기출자료 ZIP · 한 번 가져오면 이 기기에서 다시 열립니다.</small></div>
    <p class="src6">국사편찬위원회 원문 · 개인 학습용 ${v.url?`<a class="lnk" href="${esc(v.url)}" target="_blank" rel="noopener noreferrer">원본 출처</a>`:''}</p>
  </details></section>`;
}

let dbTask,libTask;const docs=new Map(),files=new Map(),fetches=new Map(),loc=new Map(),blocked=new Set();
function openDB(){if(!dbTask)dbTask=new Promise((resolve,reject)=>{
  if(!globalThis.indexedDB)return reject(Error('이 브라우저는 파일 보관을 지원하지 않습니다.'));
  const r=indexedDB.open('history-sim-paper-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('papers');
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);
}).catch(()=>null);return dbTask}
async function dbGet(n){const db=await openDB();if(!db)return null;return new Promise(resolve=>{const r=db.transaction('papers').objectStore('papers').get(n);r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>resolve(null)})}
async function dbPut(n,b){const db=await openDB();if(!db)return false;return new Promise(resolve=>{const t=db.transaction('papers','readwrite');t.objectStore('papers').put(b,n);t.oncomplete=()=>resolve(true);t.onabort=t.onerror=()=>resolve(false)})}
async function lib(){if(!libTask)libTask=import('../vendor/pdfjs/pdf.min.mjs').then(m=>{m.GlobalWorkerOptions.workerSrc=new URL('../vendor/pdfjs/pdf.worker.min.mjs',import.meta.url).href;return m});return libTask}
async function parse(bytes){
  const m=await lib();
  const pdf=await m.getDocument({data:bytes.slice(),wasmUrl:new URL('../vendor/pdfjs/wasm/',import.meta.url).href,useSystemFonts:true,isEvalSupported:false,enableXfa:false,disableAutoFetch:true,disableStream:true}).promise;
  if(pdf.numPages<3||pdf.numPages>40){await pdf.destroy();throw Error('시험 문제지가 아닙니다.')}
  return pdf;
}
function putDoc(n,pdf){if(docs.has(n)&&docs.get(n)!==pdf)docs.get(n).destroy().catch(()=>{});docs.delete(n);docs.set(n,pdf);while(docs.size>2){const [k,d]=docs.entries().next().value;docs.delete(k);d.destroy().catch(()=>{})}return pdf}
async function documentOf(n,url){
  if(docs.has(n)){const d=docs.get(n);docs.delete(n);docs.set(n,d);return d}
  if(fetches.has(n))return fetches.get(n);
  const task=(async()=>{
    const local=files.get(n)||await dbGet(n); if(local&&bytesPDF(new Uint8Array(local)))return putDoc(n,await parse(new Uint8Array(local)));
    // Fetch only original sources the encrypted exam bank or source index already links.
    if(blocked.has(n)||!url||!/^https:\/\//i.test(url))throw Error('시험지 파일이 필요합니다.');
    const timer=new AbortController(),id=setTimeout(()=>timer.abort(),6000);
    try{
      const r=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:timer.signal});
      if(!r.ok||Number(r.headers.get('content-length')||0)>MAX_FILE)throw Error('원문 연결 제한');
      const b= new Uint8Array(await readBounded(r.body,MAX_FILE)); if(!bytesPDF(b))throw Error('시험지를 가져올 수 없습니다.');
      const d=await parse(b);await dbPut(n,b.buffer);return putDoc(n,d);
    }catch(e){blocked.add(n);throw e}finally{clearTimeout(id)}
  })();
  fetches.set(n,task);try{return await task}finally{fetches.delete(n)}
}
async function readBounded(stream,max){if(!stream)throw Error('자료를 읽을 수 없습니다.');const rd=stream.getReader(),parts=[];let total=0;try{for(;;){const {done,value}=await rd.read();if(done)break;total+=value.byteLength;if(total>max){await rd.cancel();throw Error('파일이 너무 큽니다.')}parts.push(value)}}finally{rd.releaseLock()}const out=new Uint8Array(total);let at=0;for(const p of parts){out.set(p,at);at+=p.byteLength}return out.buffer}
const le16=(d,k)=>d.getUint16(k,true),le32=(d,k)=>d.getUint32(k,true);
// Minimal bounded ZIP reader (stored/deflate only), extract allowed exam PDFs;
// archive paths never become filesystem paths. No scripts or JSON are opened.
export async function zipPapers(buf,onPaper){
  const d=new DataView(buf),a=new Uint8Array(buf);if(a.length>MAX_ZIP||a.length<22)throw Error('ZIP 크기 오류');
  let e=a.length-22;for(;e>=Math.max(0,a.length-65557);e--)if(le32(d,e)===0x06054b50&&e+22+le16(d,e+20)===a.length)break;
  if(e<0||e<Math.max(0,a.length-65557)||le16(d,e+4)||le16(d,e+6))throw Error('지원하지 않는 ZIP입니다.');
  const count=le16(d,e+10);let at=le32(d,e+16),total=0;const cdEnd=at+le32(d,e+12),out=[],seen=new Set();
  if(count>100||cdEnd>e||at<0)throw Error('ZIP 목록 오류');
  for(let i=0;i<count;i++){
    if(at+46>cdEnd||le32(d,at)!==0x02014b50)throw Error('ZIP 목록 오류');
    const flag=le16(d,at+8),method=le16(d,at+10),comp=le32(d,at+20),size=le32(d,at+24),len=le16(d,at+28),extra=le16(d,at+30),comment=le16(d,at+32),local=le32(d,at+42),next=at+46+len+extra+comment;
    if(next>cdEnd)throw Error('ZIP 목록 오류');
    const name=new TextDecoder().decode(a.slice(at+46,at+46+len)).split('/').at(-1),n=roundNum(name);at=next;
    if(!/\.pdf$/i.test(name)||!validRound(n))continue;
    if(flag&1||![0,8].includes(method)||size>MAX_FILE||size<5||local+30>cdEnd||le32(d,local)!==0x04034b50)throw Error('지원하지 않는 PDF 항목');
    total+=size;if(total>MAX_TOTAL)throw Error('압축 해제 크기 제한');
    const start=local+30+le16(d,local+26)+le16(d,local+28);if(start+comp>cdEnd)throw Error('ZIP 항목 오류');
    const bytes=method===0?a.slice(start,start+comp):new Uint8Array(await readBounded(new Blob([a.slice(start,start+comp)]).stream().pipeThrough(new DecompressionStream('deflate-raw')),size));
    if(bytes.length!==size||!bytesPDF(bytes))throw Error('PDF 형식 오류');
    if(seen.has(n))throw Error('한 ZIP에 동일 회차가 중복되어 있습니다.');seen.add(n);if(onPaper)await onPaper({n,bytes});else out.push({n,bytes});
  }
  if(!seen.size)throw Error('회차가 적힌 PDF를 찾지 못했습니다.');
  return out;
}
async function importPapers(input,current){
  // One PDF at a time: do not hold all expanded files and parsed documents in
  // mobile memory. A compact ZIP may include all exam volumes.
  let count=0,saved=0;const record=async({n,bytes})=>{
    const d=await parse(bytes);try{const page=await d.getPage(1),t=(await page.getTextContent()).items.map(i=>i.str||'').join(' '),m=/제\s*(\d{1,2})\s*회/.exec(t);if(m&&Number(m[1])!==n)throw Error(`${n}회 파일의 실제 회차가 일치하지 않습니다.`);if(/정답표/.test(t)&&!/(문제지|시험)/.test(t))throw Error('문제지 대신 정답표를 선택했습니다.')}finally{await d.destroy()}
    blocked.delete(n);for(const k of loc.keys())if(k.startsWith(n+':'))loc.delete(k);if(docs.has(n)){await docs.get(n).destroy();docs.delete(n)}fetches.delete(n);
    if(await dbPut(n,bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))){saved++;files.delete(n)}else files.set(n,bytes);
    count++;
  };
  for(const f of input){
    if(/\.zip$/i.test(f.name)){if(f.size>MAX_ZIP)throw Error('ZIP은 70MB까지 지원합니다.');await zipPapers(await f.arrayBuffer(),record);continue}
    if(f.size>MAX_FILE||!/\.pdf$/i.test(f.name))throw Error('PDF 파일을 선택하십시오.');
    const n=roundNum(f.name)||(input.length===1?current:0),bytes=new Uint8Array(await f.arrayBuffer());if(!validRound(n)||!bytesPDF(bytes))throw Error('회차 번호가 있는 시험지 PDF를 선택하십시오.');
    await record({n,bytes});
  }return {count,saved}
}
async function findPage(pdf,v){
  if(v.page>0&&v.page<=pdf.numPages)return v.page;if(loc.has(v.round+':'+v.n))return loc.get(v.round+':'+v.n);
  // Search selectable question number on old originals; no page assertion for scans.
  const re=new RegExp('^'+v.n+'\\s*[.)]');for(let i=1;i<=pdf.numPages;i++){
    const p=await pdf.getPage(i),content=await p.getTextContent();if(content.items.some(x=>re.test((x.str||'').trim()))){loc.set(v.round+':'+v.n,i);return i}
  }return 0;
}
async function bind(el){
  const v=JSON.parse(el.dataset.paper),status=el.querySelector('[data-pdf-status]'),view=el.querySelector('[data-pdf-view]'),canvas=el.querySelector('canvas'),prev=el.querySelector('[data-pdf-prev]'),next=el.querySelector('[data-pdf-next]'),zoom=el.querySelector('[data-pdf-zoom]'),counter=el.querySelector('[data-pdf-page]'),input=el.querySelector('input'),extra=el.querySelector('details'),shared=el.querySelector('[data-pdf-shared]');
  let pdf=null,p=0,target=0,mode=1,drawSerial=0,loadSerial=0,task=null,manual=false,scrollTarget=true,stem=!!v.shared;
  const valid=()=>el.isConnected;
  const enableAnswers=on=>el.closest('.paper5')?.querySelectorAll('[data-q^="pick:"]').forEach(b=>b.disabled=!on);
  enableAnswers(false);
  const say=t=>{if(valid())status.textContent=t};
  const draw=async()=>{
    if(!valid()||!pdf)return;const seq=++drawSerial;
    if(task){task.cancel();try{await task.promise}catch{}}
    const page=await pdf.getPage(p);if(seq!==drawSerial||!valid())return;
    const raw=page.getViewport({scale:1});const width=Math.max(260,view.clientWidth||el.clientWidth);
    const ax=stem&&v.shared&&p===v.shared[0]?v.shared[1]:v.hx,ay=stem&&v.shared&&p===v.shared[0]?v.shared[2]:v.hy,known=ax!=null&&v.pw&&p===target,isRight=known&&ax>v.pw/2,cssW=mode===2||mode===1&&!known?Math.max(width*1.65,600):width;
    // On a known question, enlarged mode reads its whole original column, so
    // shared stems above the question are retained. Full page remains one tap away.
    const col=mode!==0&&known, x0=col?(isRight?raw.width*.49:0):0, x1=col?(isRight?raw.width:raw.width*.51):raw.width;
    const scale=Math.min(3,Math.max(1.5,cssW*(devicePixelRatio||1)/(x1-x0))),vp=page.getViewport({scale});
    canvas.width=Math.ceil((x1-x0)*scale);canvas.height=Math.ceil(vp.height);canvas.style.width=Math.ceil(cssW)+'px';
    const context=canvas.getContext('2d');task=page.render({canvasContext:context,viewport:vp,transform:[1,0,0,1,-x0*scale,0],annotationMode:0});
    try{await task.promise}catch(e){if(seq!==drawSerial||!valid())return;throw e}if(seq!==drawSerial||!valid())return;
    counter.textContent=`${p} / ${pdf.numPages}`;prev.disabled=p<=1;next.disabled=p>=pdf.numPages;zoom.disabled=false;if(shared){shared.disabled=false;shared.textContent=stem?'문항 보기':'공통 지문 보기'}zoom.setAttribute('aria-pressed',String(mode===2));zoom.textContent=mode===1&&known?'확대':mode===0?'문항 보기':'전체 보기';
    if(manual){say('정확한 쪽 번호를 확인하지 못했습니다. 예상 쪽에서 이전·다음 쪽을 이용하세요.');enableAnswers(true)}
    else{if(scrollTarget&&p===target&&known&&ay!=null){view.scrollTop=Math.max(0,ay/v.ph*canvas.clientHeight-22);scrollTarget=false;}say(p===target?`${stem?'공통 지문 · ':''}${v.n}번이 있는 ${target}쪽`:`원문 ${p}쪽 · ${v.n}번은 ${target}쪽`);enableAnswers(true)}
  };
  const safeDraw=()=>draw().catch(()=>say('이 쪽을 그리지 못했습니다. 다른 쪽 또는 원본 파일을 확인하세요.'));
  async function start(){
    const seq=++loadSerial;say('원문 불러오는 중…');try{pdf=await documentOf(v.round,v.url);if(!valid()||seq!==loadSerial)return;target=await findPage(pdf,v);if(!valid()||seq!==loadSerial)return;manual=!target;p=target||Math.max(1,Math.min(pdf.numPages,Math.ceil(v.n*pdf.numPages/50)));scrollTarget=true;view.hidden=false;extra.open=false;await safeDraw()}catch(e){if(valid()&&seq===loadSerial){say('원문 자동 연결이 제한되었습니다. 시험지 PDF 또는 기출 ZIP을 한 번 가져오세요.');view.hidden=true;extra.open=true;enableAnswers(false)}}
  }
  prev.onclick=()=>{if(p>1){p--;safeDraw()}};next.onclick=()=>{if(p<pdf.numPages){p++;safeDraw()}};zoom.onclick=()=>{mode=mode===1&&v.hx!=null?2:mode===0?1:0;scrollTarget=true;safeDraw()};if(shared)shared.onclick=()=>{stem=!stem;p=stem?v.shared[0]:target;mode=1;scrollTarget=true;safeDraw()};
  input.onchange=async()=>{const f=[...input.files];if(!f.length)return;input.disabled=true;say('개인 시험지 저장 중…');try{const r=await importPapers(f,v.round);if(!valid())return;toast(r.saved===r.count?`${r.count}회차를 이 기기에 저장했습니다.`:'일부 파일은 현재 열린 앱에만 있습니다.');await start()}catch(e){say(e.message||'파일을 가져오지 못했습니다.')}finally{input.disabled=false;input.value=''}};
  await start();
}
export function mount(){document.querySelectorAll('[data-paper]').forEach(el=>{if(el.dataset.bound)return;el.dataset.bound='1';bind(el).catch(()=>{})})}
