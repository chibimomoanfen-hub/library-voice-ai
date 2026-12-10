
const vocabulary=[
['館藏資源','紙本圖書','紙本圖書|圖書館藏|書籍|實體書|新書|books?|print books?'],
['館藏資源','電子書','電子書|ebooks?|e-books?'],
['館藏資源','館藏與薦購','館藏|薦購|購書|collections?|acquisition'],
['流通服務','借還書與續借','借書|還書|續借|借閱規則|借閱期限|圖書借閱|checkout|renewals?|borrowing|returns?'],
['流通服務','圖書預約','圖書預約|預約書籍|book reservations?|holds?'],
['電子資源服務','電子資料庫','電子資料庫|資料庫|databases?'],
['電子資源服務','電子期刊','電子期刊|e-journals?|electronic journals?'],
['電子資源服務','VPN／校外連線','vpn|校外連線|校外使用|off-campus|ezproxy|遠端存取'],
['電子資源服務','全文取得','全文下載|全文取得|full[- ]text'],
['參考諮詢','文獻查詢與檢索','參考諮詢|文獻查詢|查找文獻|找到.{0,8}文獻|檢索策略|reference service|reference consultation|search strategy|find.{0,15}articles|find.{0,15}literature'],
['資訊素養與教育訓練','課程與講習','講習|教育訓練|課程|講師|workshops?|training|instructors?'],
['學術研究支援','研究影響力與書目計量','研究影響力|書目計量|引用分析|bibliometrics?|research impact'],
['學術研究支援','ORCID 研究者識別','orcid'],
['學術研究支援','AI 研究工具','ai.{0,4}研究工具|研究工具|research tools?|research support'],
['學術出版支援','開放取用（OA）','oa|開放取用|open access'],
['學術出版支援','文章處理費（APC）','apc|文章處理費|article processing charges?'],
['學術出版支援','投稿與出版','投稿|期刊選擇|出版諮詢|publishing|journal selection'],
['館際合作服務','館際借閱與文獻傳遞','館際|文獻傳遞|ndds|interlibrary(?: loan)?|document delivery'],
['學習空間','自習與討論空間','自習|討論室|研究小間|study areas?|study rooms?|study carrels?'],
['學習空間','座位','座位|seats?|seating'],
['環境與設備','空調與溫度','空調|冷氣|太冷|太熱|air conditioning|freezing|temperature'],
['環境與設備','噪音','噪音|太吵|吵雜|noisy|noise'],
['環境與設備','無線網路（Wi-Fi）','wi-?fi|無線網路'],
['環境與設備','設備與環境','照明|清潔|電腦|印表機|lighting|cleanliness|computers?|printers?'],
['數位服務與系統','網站與館藏查詢','網站|館藏查詢|查詢系統|館藏系統|website|catalog(?:ue)?|search system'],
['數位服務與系統','行動服務','行動服務|mobile app'],
['服務人員與行政','館員服務','館員|服務態度|librarians?|staff'],
['服務人員與行政','開放時間與規定','開放時間|服務規定|opening hours|library policies']
];
const taxonomy=[...new Set(vocabulary.map(x=>x[0])),'其他'].map(x=>[x,'']);
const advice=['檢視館藏需求與薦購流程','檢視借閱規則與操作指引','檢視資源連線、驗證及全文取得指引','檢視諮詢流程與檢索支援','檢視課程內容、節奏與實作安排','檢視研究支援資訊及服務導引','檢視投稿優惠資訊及出版諮詢','檢視文獻傳遞及館際合作流程','檢視座位與空間使用需求','檢視設備、環境及維護狀況','檢視網站及系統可用性','檢視服務流程及行政資訊','人工閱讀原文後判斷'];
function matchesTerm(text,pattern){return pattern.split('|').some(p=>new RegExp(/^[a-z]/i.test(p)?'\\b(?:'+p+')\\b':p,'i').test(text))}
function matchedVocabulary(text){return vocabulary.filter(([cat,name,p])=>matchesTerm(text,p)&&!(name==='館藏與薦購'&&/館藏查詢|館藏系統/.test(text)&&!/電子書|館藏豐富|薦購|購書/.test(text)))}
function tags(text){const a=[...new Set(matchedVocabulary(text).map(x=>x[0]))];return a.length?a:['其他']}
function parseCSV(s){s=s.replace(/^\uFEFF/,'');const rows=[];let row=[],field='',quoted=false;for(let i=0;i<s.length;i++){const c=s[i];if(c==='"'){if(quoted&&s[i+1]==='"'){field+='"';i++}else if(quoted||field==='')quoted=!quoted;else field+=c}else if(!quoted&&c===','){row.push(field);field=''}else if(!quoted&&(c==='\n'||c==='\r')){if(c==='\r'&&s[i+1]==='\n')i++;row.push(field);rows.push(row);row=[];field=''}else field+=c}if(quoted)throw Error('CSV 引號未閉合');if(field||row.length){row.push(field);rows.push(row)}return rows}
function records(matrix){if(!matrix.length)throw Error('檔案沒有資料');const h=matrix[0].map(x=>String(x??'').trim().toLowerCase());const idx=(...names)=>h.findIndex(x=>names.includes(x));const ti=idx('意見','text','讀者意見','feedback');if(ti<0)throw Error('找不到意見／text 欄位');const cell=(r,i)=>i<0?'':String(r[i]??'').trim();return matrix.slice(1).map(r=>({text:cell(r,ti),date:cell(r,idx('日期','date')),identity:cell(r,idx('身分','身份','identity')),source:cell(r,idx('來源','source'))})).filter(r=>r.text)}
function effective(r){return r.reviewed&&r.review?r.review:r.label}
function stats(rows){const c={positive:0,negative:0,neutral:0,mixed:0,error:0};for(const r of rows)c[effective(r)]++;return c}
function safeCell(x){const s=String(x??'');return /^[\s]*[=+@-]|^[\t\r\n]/.test(s)?"'"+s:s}
function csvText(matrix){return '\uFEFF'+matrix.map(r=>r.map(x=>'"'+safeCell(x).replace(/"/g,'""')+'"').join(',')).join('\r\n')}

const $=id=>document.getElementById(id);
const model=()=>window.libraryVoiceModel;
let rows=[], imported=null, busy=false, speech=null;
const names={positive:'正面',negative:'負面',neutral:'中立（人工）',mixed:'混合（人工）',error:'未完成'};
function node(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function switchMode(mode){if(speech)stopVoiceSession?.();if(mode!=='reader'&&typeof stopMicTest==='function'&&document.getElementById('mic-check')&&!document.getElementById('mic-check').hidden)stopMicTest();for(const [id,key] of [['home-panel','home'],['single-panel','reader'],['pro-panel','staff']])$(id).hidden=mode!==key;for(const key of ['home','reader','staff']){if(mode===key)$(key+'-tab').setAttribute('aria-current','page');else $(key+'-tab').removeAttribute('aria-current')}window.scrollTo(0,0);if(mode==='staff')refreshInbox()}
$('home-tab').onclick=()=>switchMode('home');$('reader-tab').onclick=$('enter-reader').onclick=()=>switchMode('reader');$('staff-tab').onclick=$('enter-staff').onclick=()=>switchMode('staff');$('brand').onclick=e=>{e.preventDefault();switchMode('home')};switchMode('home');
const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
let micTest=null;
const voiceErrors={'no-speech':'沒有偵測到語音。請先測試麥克風，確認有收音後再試。','audio-capture':'無法取得麥克風。請檢查裝置是否接上、啟用及未靜音。','not-allowed':'麥克風權限未允許。請在瀏覽器網址左側的網站設定中開啟權限。','service-not-allowed':'瀏覽器不允許此語音服務，請改用 Chrome 或文字輸入。','network':'語音辨識服務連線失敗。請確認網路，或使用文字輸入。','language-not-supported':'此瀏覽器不支援選取的語言，請使用文字輸入。','aborted':'語音辨識已停止。'};
function voiceStatus(t){$('voice-status').textContent=t}
function micStatus(t){$('mic-status').textContent=t}
function stopMicTest(){const s=micTest;if(!s)return;micTest=null;cancelAnimationFrame(s.frame);clearTimeout(s.timeout);s.stream?.getTracks().forEach(t=>t.stop());s.context?.close().catch(()=>{});$('mic-test').textContent='測試麥克風';$('voice-start').disabled=!Speech||busy}
$('mic-test').onclick=async()=>{if(speech||busy)return;if(micTest){stopMicTest();micStatus('已停止收音測試。');return}$('mic-check').hidden=false;$('mic-level').value=0;if(!navigator.mediaDevices?.getUserMedia){micStatus('瀏覽器不支援麥克風測試，請使用 HTTPS 網頁及支援的瀏覽器。');return}const s={};micTest=s;$('mic-test').textContent='停止測試';$('voice-start').disabled=true;micStatus('請允許麥克風權限。');try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});if(micTest!==s){stream.getTracks().forEach(t=>t.stop());return}s.stream=stream;const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error('此瀏覽器不支援音量檢查');s.context=new C();await s.context.resume();if(micTest!==s)return;const analyser=s.context.createAnalyser();analyser.fftSize=1024;s.context.createMediaStreamSource(stream).connect(analyser);const data=new Float32Array(analyser.fftSize);let peak=0;micStatus('請說幾句話，觀察音量是否變動。測試不錄音、不上傳。');function frame(){if(micTest!==s)return;analyser.getFloatTimeDomainData(data);const rms=Math.sqrt(data.reduce((sum,x)=>sum+x*x,0)/data.length);peak=Math.max(peak,rms);$('mic-level').value=Math.min(100,Math.round(rms*300));s.frame=requestAnimationFrame(frame)}frame();s.timeout=setTimeout(()=>{if(micTest!==s)return;stopMicTest();micStatus(peak>.015?'有偵測到聲音。請按開始語音再測試辨識。':'收音很小或未偵測到聲音，請檢查麥克風裝置、靜音及音量設定。')},6000)}catch(e){if(micTest!==s)return;stopMicTest();micStatus(e.name==='NotAllowedError'?'麥克風權限未允許。':e.name==='NotFoundError'?'找不到麥克風裝置。':'無法測試麥克風：'+e.message)}};
if(!Speech){$('voice-start').disabled=true;voiceStatus('此瀏覽器不支援語音辨識，請直接輸入文字。')}

let stopVoiceSession=null;
$('voice-start').onclick=()=>{
 if(!Speech||speech||micTest||busy||model()?.busy())return;
 const input=$('text-input'),rec=new Speech();speech=rec;
 rec.lang=$('voice-lang').value;rec.continuous=false;rec.interimResults=true;
 const initial=input.value;let gotText=false,failed=false,stopping=false,hardTimer,idleTimer,stopTimer;
 const active=()=>speech===rec;
 const finish=()=>{if(!active())return;clearTimeout(hardTimer);clearTimeout(idleTimer);clearTimeout(stopTimer);speech=null;stopVoiceSession=null;input.readOnly=false;$('voice-start').disabled=false;$('voice-stop').disabled=true;$('voice-lang').disabled=false;$('mic-test').disabled=false;$('predict-btn').disabled=false;if(!failed)voiceStatus(gotText?'辨識完成，可直接修改文字或確認意見。':'未取得文字，可重新開始語音或直接打字。')};
 const stop=()=>{if(!active()||stopping)return;stopping=true;clearTimeout(idleTimer);voiceStatus('正在結束辨識…');stopTimer=setTimeout(()=>{if(!active())return;try{rec.abort()}catch(e){}finish()},1200);try{rec.stop()}catch(e){try{rec.abort()}catch(err){}finish()}};
 stopVoiceSession=stop;
 const idle=()=>{clearTimeout(idleTimer);idleTimer=setTimeout(stop,gotText?2500:12000)};
 $('voice-start').disabled=true;$('voice-stop').disabled=false;$('voice-lang').disabled=true;$('mic-test').disabled=true;$('predict-btn').disabled=true;input.readOnly=true;
 voiceStatus('正在啟動語音辨識，請等候提示。');
 rec.onstart=()=>{if(!active()||stopping)return;voiceStatus('可以開始說話；說完會自動結束。');idle()};
 rec.onaudiostart=()=>{if(active()&&!stopping)voiceStatus('麥克風已開始收音，請說話。')};
 rec.onspeechstart=()=>{if(active()&&!stopping){voiceStatus('偵測到語音，正在辨識…');idle()}};
 rec.onresult=e=>{if(!active())return;let words=[];let allFinal=e.results.length>0;for(let i=0;i<e.results.length;i++){words.push(e.results[i][0].transcript);if(!e.results[i].isFinal)allFinal=false}const text=words.join(rec.lang==='zh-TW'?'':' ').trim();if(text){gotText=true;input.value=[initial,text].filter(Boolean).join(initial&&rec.lang==='zh-TW'?'':' ');readerChanged()}if(!stopping){voiceStatus('已辨識文字，稍候將自動結束。');if(allFinal||input.value.length>=2000)stop();else idle()}};
 rec.onspeechend=()=>{if(active()&&!stopping){clearTimeout(idleTimer);idleTimer=setTimeout(stop,1500)}};
 rec.onerror=e=>{if(!active())return;if(!(stopping&&e.error==='aborted')){failed=true;voiceStatus(gotText?'辨識已中斷，已保留取得的文字，可繼續編輯。':voiceErrors[e.error]||'辨識失敗，請重試或使用文字輸入。')}try{rec.abort()}catch(err){}finish()};
 rec.onend=finish;
 hardTimer=setTimeout(stop,30000);try{rec.start()}catch(e){failed=true;voiceStatus('無法開始辨識，請使用文字輸入。');finish()}
};
$('voice-stop').onclick=()=>stopVoiceSession?.();
const INBOX_KEY='library-voice-demo-inbox-v1';
function readInbox(){const raw=localStorage.getItem(INBOX_KEY);if(raw===null)return [];const a=JSON.parse(raw);if(!Array.isArray(a)||a.some(r=>!r||typeof r.id!=='string'||typeof r.text!=='string'||!r.text.trim()||r.text.length>2000))throw Error('本機收件匣格式異常');return a}
function writeInbox(a){localStorage.setItem(INBOX_KEY,JSON.stringify(a))}
function inboxRecord(text,now=new Date()){return {id:crypto.randomUUID(),text,date:now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0'),created:now.toISOString(),identity:'',source:'讀者端（本機）',result:null}}
function savedResult(r){const {label,score,truncated,error,tags,intents,review,reviewed}=r;return {label,score,truncated,error,tags,intents,review,reviewed}}
function completed(r){return !!r.result&&['positive','negative'].includes(r.result.label)}
function persistResult(r){if(!r.id)return;const a=readInbox(),item=a.find(x=>x.id===r.id);if(!item)return;item.result=savedResult(r);writeInbox(a)}
function hydrate(r){return {...r,...r.result}}
function inboxNotice(t){$('inbox-status').textContent=t}
function refreshInbox(){const list=$('inbox-list'),k=$('inbox-kpis');list.replaceChildren();k.replaceChildren();let a;try{a=readInbox()}catch(e){inboxNotice('無法讀取本機收件匣：'+e.message);return}const done=a.filter(completed).length;for(const [label,n] of [['收到意見',a.length],['待分析',a.length-done],['已分析',done]]){const d=node('div',label);d.append(node('strong',n));k.append(d)}for(const r of a.slice().reverse()){const el=node('div',undefined,'inbox-item');const desc=node('div');desc.append(node('small',r.date+' · '+(completed(r)?'已分析':r.result?'分析未完成，可重試':'待分析')),node('p',r.text));const b=node('button',completed(r)?'查看結果':'分析此筆','btn btn-secondary');b.disabled=busy;b.onclick=()=>{if(busy)return;if(completed(r))showInbox([r]);else runAnalysis([r],true)};el.append(desc,b);list.append(el)}if(!a.length)list.append(node('p','尚未收到意見。請先至讀者端送出一筆虛構意見。'));$('inbox-pending').disabled=busy||a.length===done;$('inbox-all').disabled=busy||!a.length;$('inbox-results').disabled=busy||!done;$('inbox-clear').disabled=busy||!a.length}
function showInbox(a){if(busy)return;rows=a.filter(completed).map(hydrate);resetFilters();refreshFilters();render();inboxNotice('已載入 '+rows.length+' 筆已分析結果。')}
function resetFilters(){for(const [key] of filterDefs)$('filter-'+key).value=''}
const readerInput=$('text-input');let confirmed='';
function readerChanged(){readerInput.value=readerInput.value.slice(0,2000);$('reader-count').textContent=readerInput.value.length+' / 2000 字';$('reader-confirm').hidden=true;confirmed='';$('reader-message').textContent=''}
readerInput.addEventListener('input',readerChanged);
$('reader-clear').onclick=()=>{if(speech)return;readerInput.value='';readerChanged()};
$('predict-btn').onclick=()=>{if(speech||busy)return;const text=readerInput.value.trim();if(!text){$('reader-message').textContent='請先輸入意見。';return}if(confirmed===text)return;try{const a=readInbox();if(a.length>=100)throw Error('本機收件匣已達 100 筆，請由館員端清除測試資料');a.push(inboxRecord(text));writeInbox(a);readerInput.value='';readerChanged();confirmed=text;$('reader-confirm').hidden=false;$('reader-message').textContent='已成功儲存至本機。';refreshInbox()}catch(e){$('reader-message').textContent='未送出：'+e.message+'。請保留文字並重試。'}};
$('reader-again').onclick=()=>{readerInput.value='';readerChanged();readerInput.focus()};
$('reader-home').onclick=()=>switchMode('home');
const filterDefs=[['intent','意見類型'],['keyword','關鍵詞'],['tag','服務類別'],['sentiment','情感'],['identity','讀者身分'],['source','來源'],['date','日期（原始值）'],['review','複核狀態']];
for(const [id,label] of filterDefs){const l=node('label',label);const e=document.createElement(id==='keyword'?'input':'select');e.id='filter-'+id;e.addEventListener('input',render);l.append(e);$('pro-filters').append(l)}
function options(id,values){const el=$('filter-'+id),old=el.value;el.replaceChildren(new Option('全部',''),...values.map(v=>new Option(v,v)));if(values.includes(old))el.value=old}
function refreshFilters(){options('intent',intentRules.map(x=>x[0]).concat('未判定'));options('tag',taxonomy.map(x=>x[0]));options('sentiment',Object.values(names));for(const k of ['identity','source','date'])options(k,[...new Set(rows.map(r=>r[k]||'未提供'))].sort());options('review',['待複核','已複核','未標記'])}
function pending(r){return !r.reviewed&&reviewReasons(r).length>0}
function filtered(){const v=k=>$('filter-'+k).value;return rows.filter(r=>(!v('intent')||r.intents.includes(v('intent')))&&(!v('keyword')||r.text.toLowerCase().includes(v('keyword').toLowerCase()))&&(!v('tag')||r.tags.includes(v('tag')))&&(!v('sentiment')||names[effective(r)]===v('sentiment'))&&['identity','source','date'].every(k=>!v(k)||(r[k]||'未提供')===v(k))&&(!v('review')||v('review')===(r.reviewed?'已複核':pending(r)?'待複核':'未標記')))}
const colors={positive:'#2E92A2',negative:'#D85A44',neutral:'#8996a2',mixed:'#C6A36D',error:'#dbe2e6'};
const keys=['positive','negative','neutral','mixed','error'];
function bar(parent,label,counts,denominator){const wrap=node('div',undefined,'analytics-row');wrap.append(node('strong',label));const b=node('div',undefined,'pro-bar');for(const key of keys){const v=counts[key]||0;if(!v)continue;const span=node('span');span.style.width=(100*v/Math.max(1,denominator))+'%';span.style.background=colors[key];span.title=names[key]+' '+v+' 筆';b.append(span)}b.setAttribute('aria-label',keys.map(k=>names[k]+' '+(counts[k]||0)+' 筆').join('；'));b.setAttribute('role','img');wrap.append(b,node('small',keys.filter(k=>counts[k]).map(k=>names[k]+' '+counts[k]).join(' · ')||'無資料'));parent.append(wrap)}
function countBars(el,items){el.replaceChildren();const max=Math.max(1,...items.map(x=>x[1]));for(const [label,v] of items){const d=node('div',undefined,'analytics-row');d.append(node('strong',label+'｜'+v+' 筆'));const b=node('div',undefined,'pro-bar');const s=node('span');s.style.width=v/max*100+'%';s.style.background='#538C84';b.append(s);d.append(b);el.append(d)}if(!items.length)el.append(node('p','尚無資料。'))}
function legend(el,counts,total){for(const key of keys.slice(0,4)){const d=node('div',undefined,'legend-line');const dot=node('span');dot.style.background=colors[key];d.append(dot,node('span',names[key]),node('strong',counts[key]+' 筆'+(total?'（'+(counts[key]/total*100).toFixed(1)+'%）':'')));el.append(d)}}
function editTags(values,selected,change,empty){const box=node('div',undefined,'tag-picker');for(const value of values){const b=node('button',value,'tag-choice');b.type='button';b.setAttribute('aria-pressed',String(selected.includes(value)));b.onclick=()=>{let next=selected.includes(value)?selected.filter(x=>x!==value):[...selected.filter(x=>x!==empty),value];if(value===empty&&!selected.includes(value))next=[empty];change(next.length?next:[empty])};box.append(b)}return box}
function render(){const a=filtered(),s=stats(a),valid=s.positive+s.negative+s.neutral+s.mixed,pendingCount=a.filter(pending).length;const k=$('pro-kpis');k.replaceChildren();for(const [label,value] of [['篩選意見',a.length],['有效判讀',valid],['正面',s.positive],['負面',s.negative],['中立／混合',s.neutral+s.mixed],['未完成',s.error],['待複核',pendingCount]]){const d=node('div',label);d.append(node('strong',value));k.append(d)}
const ring=$('pro-ring');ring.replaceChildren();const circle=node('div',undefined,'analytics-donut');let pos=0;const slices=[];for(const key of keys.slice(0,4)){if(!s[key]||!valid)continue;const next=pos+s[key]/valid*100;slices.push(colors[key]+' '+pos+'% '+next+'%');pos=next}circle.style.background=valid?'conic-gradient('+slices.join(',')+')':'#e8edf0';const center=node('div');center.append(node('strong',valid?(s.positive/valid*100).toFixed(1)+'%':'—'),node('small','正面比例'));circle.append(center);circle.setAttribute('role','img');circle.setAttribute('aria-label',valid?'正面占有效判讀 '+(s.positive/valid*100).toFixed(1)+'%':'沒有有效判讀');const lg=node('div',undefined,'analytics-legend');legend(lg,s,valid);lg.append(node('small','未完成 '+s.error+' 筆，排除於比例分母。'));ring.append(circle,lg);
const chart=$('pro-chart');chart.replaceChildren();const ranked=[];const group=taxonomy.map(([name])=>({name,subset:a.filter(r=>r.tags.includes(name))})).filter(x=>x.subset.length).sort((x,y)=>y.subset.length-x.subset.length);const max=Math.max(1,...group.map(x=>x.subset.length));for(const {name,subset} of group){const c=stats(subset);bar(chart,name+'｜'+subset.length+' 筆',c,max);const issue=subset.filter(r=>r.intents.includes('問題反映')).length,suggest=subset.filter(r=>r.intents.includes('建議')||r.intents.includes('需求')).length;ranked.push({name,n:c.negative,total:subset.length,issue,suggest})}if(!group.length)chart.append(node('p','尚無分析結果。'));
const counts=new Map();for(const r of a)for(const w of new Set(matchedVocabulary(r.text).map(x=>x[1])))counts.set(w,(counts.get(w)||0)+1);countBars($('pro-keywords'),[...counts].sort((a,b)=>b[1]-a[1]).slice(0,12));
const ad=$('pro-advice');ad.replaceChildren();for(const r of ranked.filter(r=>r.issue||r.suggest||r.n).sort((a,b)=>b.issue-a.issue||b.suggest-a.suggest||b.n-a.n).slice(0,5)){const d=node('div',undefined,'advice-item');d.append(node('strong',r.name),node('p','問題反映 '+r.issue+' 筆、建議／需求 '+r.suggest+' 筆、負面判讀 '+r.n+'/'+r.total+' 筆。'),node('small',advice[taxonomy.findIndex(x=>x[0]===r.name)]+'；請人工確認。'));ad.append(d)}if(!ad.children.length)ad.append(node('p','目前無可列出的改善線索。'));
$('pro-summary').textContent=a.length?'本次篩選共 '+a.length+' 筆讀者回饋，其中 '+valid+' 筆取得有效情感判讀（含人工修正），'+s.error+' 筆尚未完成。'+(valid?'正面 '+s.positive+' 筆（'+(100*s.positive/valid).toFixed(1)+'%）、負面 '+s.negative+' 筆（'+(100*s.negative/valid).toFixed(1)+'%）、中立 '+s.neutral+' 筆、混合 '+s.mixed+' 筆。':'')+'目前 '+pendingCount+' 筆待人工複核。'+(ranked.length?'回饋涉及 '+ranked.length+' 類服務，建議優先檢視問題反映及服務建議，作為後續改善參考。':'')+'上述比例非滿意度，未複核結果僅供初步參考。':'尚無資料，請先匯入並分析。';
renderExtra(a);const body=$('pro-body');body.replaceChildren();for(const r of a){const tr=node('tr');const textCell=node('td',r.text);if(pending(r))textCell.append(node('p','待複核：'+reviewReasons(r).join('、'),'review-alert'));tr.append(textCell,node('td',[r.date,r.identity,r.source].map(x=>x||'未提供').join('／')),node('td',names[r.label]+' '+(Number.isFinite(r.score)?(r.score*100).toFixed(2)+'%':'—')+(r.truncated?'（截斷）':'')+(r.error?' '+r.error:'')));const intentCell=node('td');intentCell.append(editTags(intentRules.map(x=>x[0]).concat('未判定'),r.intents,v=>{r.intents=v;r.reviewed=false;saveReview(r);render()},'未判定'));tr.append(intentCell);const tagCell=node('td');tagCell.append(editTags(taxonomy.map(x=>x[0]),r.tags,v=>{r.tags=v;r.reviewed=false;saveReview(r);render()},'其他'));tr.append(tagCell);const reviewCell=node('td');const re=node('select');re.setAttribute('aria-label','人工情感判讀');re.append(new Option('沿用 AI',''),...['positive','negative','neutral','mixed'].map(x=>new Option(names[x],x)));re.value=r.review||'';re.onchange=()=>{r.review=re.value;r.reviewed=false;saveReview(r);render()};const b=node('button',r.reviewed?'取消複核':'確認複核','btn btn-secondary');b.onclick=()=>{r.reviewed=!r.reviewed;if(!r.reviewed)r.review='';saveReview(r);render()};reviewCell.append(re,b,node('small',r.reviewed?'已複核':'尚未確認'));tr.append(reviewCell);body.append(tr)}}
async function excel(){return await import('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/+esm')}
$('pro-file').onchange=async e=>{if(busy)return;const f=e.target.files[0];if(!f)return;try{if(f.size>10*1024*1024)throw Error('檔案上限 10 MB');let m;if(f.name.toLowerCase().endsWith('.csv'))m=parseCSV(await f.text());else{const x=await excel();const w=x.read(await f.arrayBuffer(),{type:'array'});m=x.utils.sheet_to_json(w.Sheets[w.SheetNames[0]],{header:1,raw:false,defval:''})}imported=records(m);$('pro-input').value=imported.map(r=>r.text.replace(/[\r\n]+/g,' ')).join('\n');$('pro-status').textContent='已讀取 '+imported.length+' 筆，保留原始欄位。編輯文字將改為純文字模式。';preview()}catch(err){imported=null;$('pro-input').value='';preview();$('pro-status').textContent='匯入失敗：'+err.message}};
$('pro-input').oninput=()=>{imported=null;$('pro-file').value='';preview()};
$('pro-demo').onclick=()=>{imported=null;$('pro-file').value='';$('pro-input').value=['館員親切協助文獻查詢，資料庫很好用。','自習區太吵，空調太冷。','The database training was useful.','校外VPN連線失敗，全文下載困難。','ORCID與APC投稿說明很清楚。'].join('\n');$('pro-status').textContent='已載入虛構測試資料。';preview()};
$('pro-clear').onclick=()=>{if(busy)return;rows=[];imported=null;$('pro-input').value='';$('pro-file').value='';$('pro-progress').value=0;$('pro-status').textContent='已清除。';refreshFilters();render();preview()};
async function runAnalysis(input,fromInbox=false){if(busy||speech||model()?.busy())return;const m=model();if(!m){$('pro-status').textContent='模型模組未載入，請重新整理並確認網路。';if(fromInbox)inboxNotice('模型尚未載入，請重試。');return}if(!input.length||input.length>100||input.some(r=>r.text.length>2000)){$('pro-status').textContent='請提供 1–100 筆，每筆最多 2,000 字元。';return}busy=true;const controls=[...document.querySelectorAll('#pro-panel button,#pro-panel input,#pro-panel textarea,#pro-panel select,#single-panel button,#single-panel textarea,#single-panel select')];const old=controls.map(e=>e.disabled);controls.forEach(e=>e.disabled=true);rows=[];let saveErrors=0;$('pro-progress').max=input.length;$('pro-progress').value=0;if(fromInbox)inboxNotice('分析中，請勿關閉頁面。');try{for(const r of input){let result;try{result=await m.classify(r.text);if(!['positive','negative'].includes(result.label)||!Number.isFinite(result.score)||result.score<0||result.score>1)throw Error('模型結果異常')}catch(e){result={label:'error',error:String(e.message||e)}}const row={text:r.text,date:r.date,identity:r.identity,source:r.source,...(fromInbox?{id:r.id}:{}),...result,tags:tags(r.text),intents:intents(r.text),review:'',reviewed:false};rows.push(row);if(fromInbox){try{persistResult(row)}catch(e){saveErrors++}}$('pro-progress').value=rows.length;$('pro-status').textContent='已處理 '+rows.length+' / '+input.length+' 筆'}resetFilters();refreshFilters();render();const success=rows.filter(r=>r.label!=='error').length;$('pro-status').textContent='處理完成：成功 '+success+' 筆，未完成 '+(rows.length-success)+' 筆。請檢視待複核意見。';if(fromInbox)inboxNotice('本次完成 '+success+' / '+rows.length+' 筆。'+(saveErrors?'有 '+saveErrors+' 筆結果無法儲存，請重試或匯出備份。':'未完成意見可重試。'))}finally{busy=false;controls.forEach((e,i)=>e.disabled=old[i]);refreshInbox()}}
$('pro-run').onclick=()=>runAnalysis(imported||$('pro-input').value.split(/\r?\n/).map(text=>({text:text.trim(),date:'',identity:'',source:''})).filter(r=>r.text));
function inboxAction(fn){if(busy)return;try{fn(readInbox())}catch(e){inboxNotice('本機收件匣操作失敗：'+e.message)}}
$('inbox-pending').onclick=()=>inboxAction(a=>runAnalysis(a.filter(r=>!completed(r)),true));
$('inbox-all').onclick=()=>inboxAction(a=>{if(a.some(completed)&&!window.confirm('重新分析全部意見將覆蓋先前的人工複核，確定繼續？'))return;runAnalysis(a,true)});
$('inbox-results').onclick=()=>inboxAction(showInbox);
$('inbox-refresh').onclick=()=>refreshInbox();
$('inbox-clear').onclick=()=>inboxAction(a=>{if(!window.confirm('確定清除本機所有示範意見及分析結果？此操作無法復原。'))return;localStorage.removeItem(INBOX_KEY);rows=rows.filter(r=>!r.id);resetFilters();refreshFilters();render();refreshInbox();inboxNotice('已清除本機收件匣。')});
window.addEventListener('storage',e=>{if(e.key===INBOX_KEY||e.key===null){refreshInbox();inboxNotice('本機收件匣已更新；如需最新分析結果，請重新載入。')}});
function saveReview(r){try{persistResult(r)}catch(e){inboxNotice('複核結果未能儲存至本機：'+e.message)}}
function matrix(){return [['意見','日期','身分','來源','AI分類','AI信心','人工分類','已複核','服務標籤','意見類型','備註'],...filtered().map(r=>[r.text,r.date,r.identity,r.source,names[r.label],r.score??'',r.review?names[r.review]:'',r.reviewed?'是':'否',r.tags.join('；'),r.intents.join('；'),r.error||(r.truncated?'已截斷':'')])]}
function download(data,name,type){const url=URL.createObjectURL(new Blob([data],{type}));const a=node('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$('pro-csv').onclick=()=>download(csvText(matrix()),'library-voice.csv','text/csv;charset=utf-8');
$('pro-xlsx').onclick=async()=>{try{const x=await excel(),w=x.utils.book_new();x.utils.book_append_sheet(w,x.utils.aoa_to_sheet(matrix().map(r=>r.map(safeCell))),'分析明細');download(x.write(w,{bookType:'xlsx',type:'array'}),'library-voice.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')}catch(e){$('pro-status').textContent='Excel 匯出失敗，請使用 CSV：'+e.message}};

const intentRules=[['肯定',/感謝|親切|(?<!不太|不好|不)好用|實用|有幫助|豐富|(?<!不)清楚|\b(?:great|helpful|thanks?|excellent|useful)\b/i],['問題反映',/無法|失敗|太吵|太冷|不穩|困難|不太好用|不好用|不清楚|不方便|\b(?:broken|cannot|noisy|unreliable|confusing)\b|can't/i],['建議',/希望|建議|改善|增加|\b(?:suggest|recommend|wish|hope|please consider)\b/i],['詢問',/是否|請問|如何|怎麼|[?？]|\b(?:how|where|whether)\b/i],['需求',/需要|需求|想要|\bneed\b|would like/i]];
function intents(t){const a=intentRules.filter(x=>x[1].test(t)).map(x=>x[0]);return a.length?a:['未判定']}
function reviewReasons(r){const a=[];if(r.label==='error')a.push('AI 未完成');if(Number.isFinite(r.score)&&r.score<.8)a.push('低信心');if(r.truncated)a.push('文字截斷');if(r.tags.includes('其他'))a.push('服務未分類');if(r.intents.some(x=>['建議','詢問','需求','未判定'].includes(x)))a.push('意圖需確認');if(r.intents.length>1||/但是|但|不過|\b(?:but|however|although)\b/i.test(r.text))a.push('可能混合意見');return a}
function monthKey(v){const m=String(v).trim().match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);if(!m)return '';const y=+m[1],n=+m[2],d=+m[3];const dt=new Date(Date.UTC(y,n-1,d));return dt.getUTCFullYear()===y&&dt.getUTCMonth()===n-1&&dt.getUTCDate()===d?m[1]+'-'+String(n).padStart(2,'0'):''}
function renderExtra(a){const groups=new Map();for(const r of a){const key=monthKey(r.date);if(key){if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r)}}const t=$('pro-trend');t.replaceChildren();t.append(node('p','有效日期 '+[...groups.values()].reduce((s,x)=>s+x.length,0)+' 筆；未提供或無法解析 '+(a.length-[...groups.values()].reduce((s,x)=>s+x.length,0))+' 筆。日期格式 YYYY-MM-DD 或 YYYY/MM/DD。'));for(const [k,rs] of [...groups].sort((a,b)=>a[0].localeCompare(b[0]))){const s=stats(rs);t.append(node('p',k+'｜共 '+rs.length+' 筆；正 '+s.positive+'、負 '+s.negative+'、中立 '+s.neutral+'、混合 '+s.mixed+'、未完成 '+s.error))}const el=$('pro-intents');countBars(el,intentRules.map(x=>x[0]).concat('未判定').map(n=>[n,a.filter(r=>r.intents.includes(n)).length]));if(!groups.size)t.replaceChildren(node('p','未提供有效日期，暫不產生趨勢統計。'))}
function preview(){const a=imported||$('pro-input').value.split(/\r?\n/).map(text=>({text:text.trim()})).filter(r=>r.text);const el=$('import-preview');el.replaceChildren(node('strong','待分析 '+a.length+' 筆（上限 100）'));for(const r of a.slice(0,5))el.append(node('p',r.text.slice(0,150)+(r.text.length>150?'…':'')+(r.date?'｜'+r.date:'')));if(a.length>5)el.append(node('small','僅預覽前五筆。'));if(a.length>100)el.append(node('p','超過上限，請分批處理。'))}
$('template-csv').onclick=()=>download(csvText([['意見','日期','身分','來源']]),'library-voice-template.csv','text/csv;charset=utf-8');
$('template-xlsx').onclick=async()=>{try{const x=await excel(),w=x.utils.book_new();x.utils.book_append_sheet(w,x.utils.aoa_to_sheet([['意見','日期','身分','來源']]),'匯入範本');download(x.write(w,{bookType:'xlsx',type:'array'}),'library-voice-template.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')}catch(e){$('pro-status').textContent='Excel 範本無法下載，請使用 CSV：'+e.message}};

refreshFilters();render();preview();refreshInbox();
