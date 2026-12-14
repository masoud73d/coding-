const defaults = {
  "html": "<main class=\"welcome\"><div class=\"badge\">اولین پروژه شما</div><h1>سلام، دنیای وب! 👋</h1><p>اینجا می‌توانید ایده‌هایتان را به یک صفحه وب واقعی تبدیل کنید.</p><button id=\"helloBtn\">شروع کنیم</button><div class=\"hint\">HTML ساختار می‌دهد · CSS زیبایی می‌سازد · JavaScript تعامل ایجاد می‌کند</div></main>",
  "css": "* { box-sizing:border-box; }\nbody { margin:0; min-height:100vh; display:grid; place-items:center; font-family:Tahoma,sans-serif; background:linear-gradient(135deg,#eef3ff,#e8fbf8); color:#17233c; direction:rtl; text-align:center; }\n.welcome { width:min(90%,560px); padding:48px 28px; border-radius:28px; background:white; box-shadow:0 20px 60px #253c6820; }\n.badge { display:inline-block; padding:7px 13px; border-radius:30px; color:#4268c5; background:#edf2ff; font-size:12px; }\nh1 { margin:22px 0 12px; }\np { color:#71809a; line-height:2; }\nbutton { border:0; border-radius:14px; padding:13px 25px; margin-top:15px; color:white; background:#547de5; font-size:15px; cursor:pointer; }\n.hint { margin-top:28px; color:#99a4b8; font-size:11px; line-height:2; }",
  "js": "document.getElementById('helloBtn').addEventListener('click', () => {\n  alert('عالیه! حالا کدها را تغییر بده و نتیجه را ببین.');\n});",
  "python": "print(\"سلام! برنامه پایتون با موفقیت اجرا شد.\")\nprint(\"محیط کدنویسی آماده است.\")",
  "java": "class Main {\n    public static void main(String[] args) {\n        System.out.println(\"Hello from Java!\");\n    }\n}",
  "c": "#include <stdio.h>\n\nint main(void) {\n    printf(\"Hello from C!\\n\");\n    return 0;\n}",
  "cpp": "#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << \"Hello from C++!\" << endl;\n    return 0;\n}",
  "csharp": "using System;\n\nclass Program {\n    static void Main() {\n        Console.WriteLine(\"سلام! برنامه C# با موفقیت اجرا شد.\");\n        Console.WriteLine(\"محیط کدنویسی آماده است.\");\n    }\n}"
};
const editors = {
 html:document.getElementById('htmlEditor'), css:document.getElementById('cssEditor'), js:document.getElementById('jsEditor'),
 python:document.getElementById('pythonEditor'), java:document.getElementById('javaEditor'), c:document.getElementById('cEditor'), cpp:document.getElementById('cppEditor'), csharp:document.getElementById('csharpEditor')
};
const names={html:'index.html',css:'style.css',js:'script.js',python:'main.py',java:'Main.java',c:'main.c',cpp:'main.cpp',csharp:'Program.cs'};
const labels={html:'HTML',css:'CSS',js:'JavaScript',python:'Python',java:'Java',c:'C',cpp:'C++',csharp:'C#'};
const remoteLang={python:'Python',java:'Java',c:'C',cpp:'C++',csharp:'C#'};
let activeTab='html',toastTimer,compilerList=null;
const $=id=>document.getElementById(id);
function loadCode(){Object.keys(editors).forEach(key=>{editors[key].value=localStorage.getItem('webstudio_'+key)??defaults[key];});}
function buildDocument(){const html=editors.html.value,css=editors.css.value,js=editors.js.value;const lt=String.fromCharCode(60),styleClose=lt+'/style',scriptClose=lt+'/script';const safeCss=css.split(styleClose).join(lt+'\\/style');const safeJs=js.split(scriptClose).join(lt+'\\/script');return '<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">'+lt+'style>'+safeCss+lt+'/style></head><body>'+html+lt+'script>'+safeJs+lt+'/script></body></html>';}
function runPreview(){$('preview').srcdoc=buildDocument();}
function updateLineCount(){$('lineCount').textContent=editors[activeTab].value.split('\n').length.toLocaleString('fa-IR')+' خط';}
function showToast(message){const t=$('toast');t.textContent=message;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2100);}
function isRemote(tab){return Object.prototype.hasOwnProperty.call(remoteLang,tab);}
function setStatus(message,busy){$('statusText').textContent=message;$('statusDot').style.background=busy?'#f4c66d':'#67e1b0';}
function switchTab(tab){activeTab=tab;document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));Object.entries(editors).forEach(([key,el])=>el.classList.toggle('active',key===tab));$('filename').textContent=names[tab];updateLineCount();const remote=isRemote(tab);document.querySelector('.workspace').classList.toggle('remote-mode',remote);$('previewArea').style.display=remote?'none':'block';$('runArea').classList.toggle('active',remote);$('resultTitle').textContent=remote?'خروجی اجرای برنامه':'پیش‌نمایش زنده';$('resultSubtitle').textContent=remote?'Online Compiler':'Live Preview';$('refreshBtn').textContent=remote?'پاک‌کردن خروجی':'↻ اجرای مجدد';$('runBtn').textContent=remote?'▶ اجرای '+labels[tab]:'▶ اجرای پیش‌نمایش';if(!remote)runPreview();else $('outputStatus').textContent='آماده اجرا';}
async function getCompilers(){if(compilerList)return compilerList;const response=await fetch('https://wandbox.org/api/list.json',{cache:'no-store'});if(!response.ok)throw new Error('دریافت فهرست کامپایلرها ناموفق بود ('+response.status+')');compilerList=await response.json();return compilerList;}
function normalizeLanguage(value){return String(value||'').toLowerCase().replace(/\s/g,'').replace(/sharp/g,'#');}
function chooseCompiler(list,language){const wanted=normalizeLanguage(language);const aliases={python:['python','python3'],java:['java'],c:['c'],'c++':['c++','cpp'],'c#':['c#','csharp']};const accepted=aliases[wanted]||[wanted];const matches=list.filter(item=>accepted.includes(normalizeLanguage(item.language)));if(!matches.length)return null;matches.sort((a,b)=>{const unstable=/head|trunk|latest|experimental|snapshot/i;const ar=unstable.test((a.name||'')+' '+(a.version||'')+' '+(a['display-name']||''))?1:0;const br=unstable.test((b.name||'')+' '+(b.version||'')+' '+(b['display-name']||''))?1:0;if(ar!==br)return ar-br;return String(b.version||'').localeCompare(String(a.version||''),undefined,{numeric:true,sensitivity:'base'});});return matches[0];}
function responseText(data,keys){for(const key of keys){if(data&&data[key]!==undefined&&data[key]!==null&&String(data[key])!=='')return String(data[key]);}return '';}
async function runRemote(){
 const tab=activeTab,language=remoteLang[tab],code=editors[tab].value;
 if(!code.trim()){showToast('ابتدا کد را وارد کنید');return;}
 $('runBtn').disabled=true;$('runBtn').textContent='در حال اجرا…';
 $('outputStatus').textContent='در حال اتصال و کامپایل…';$('output').classList.remove('error');
 $('output').textContent='درخواست به سرویس اجرا ارسال شد…';$('compileLog').style.display='none';
 setStatus('در حال اجرای '+language+'…',true);
 try{
  const list=await getCompilers(),compiler=chooseCompiler(list,language);
  if(!compiler)throw new Error('کامپایلر '+language+' در فهرست سرویس پیدا نشد.');
  const response=await fetch('https://wandbox.org/api/compile.json',{
   method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},
   cache:'no-store',body:JSON.stringify({compiler:compiler.name,code:tab==='java'?code.replace(/(^|\n)\s*public\s+(?=(?:(?:abstract|final|sealed)\s+)?(?:class|interface|enum|record)\s+)/g,'$1'):code,stdin:$('stdinInput').value})
  });
  const raw=await response.text();
  if(!response.ok)throw new Error('سرویس اجرا پاسخ '+response.status+' داد: '+raw.slice(0,700));
  let data;try{data=JSON.parse(raw);}catch(parseError){throw new Error('پاسخ سرویس قابل خواندن نیست: '+raw.slice(0,700));}
  const stdout=responseText(data,['program_output','program_message']);
  const stderr=responseText(data,['program_error']);
  const compile=responseText(data,['compiler_error','compiler_output','compiler_message']);
  const status=data.status===undefined||data.status===null?'':String(data.status);
  let output=stdout;
  if(stderr)output+=(output?'\n':'')+'[خطای زمان اجرا]\n'+stderr;
  if(!output&&compile)output='کامپایل برنامه با خطا روبه‌رو شد. جزئیات در بخش گزارش کامپایل آمده است.';
  if(!output&&!compile)output=status==='0'?'برنامه با موفقیت اجرا شد، اما خروجی متنی ندارد.':'سرویس پاسخی بدون خروجی برگرداند. پاسخ خام: '+raw.slice(0,700);
  $('output').textContent=output;
  $('output').classList.toggle('error',status!==''&&status!=='0'||!!stderr||!!compile&&status!=='0');
  if(compile){$('compileLog').textContent=compile;$('compileLog').style.display='block';}
  const ok=status==='0';
  $('outputStatus').textContent=ok?'اجرا با موفقیت انجام شد':'اجرا ناموفق بود · کد وضعیت: '+(status||'نامشخص');
  setStatus(ok?language+' با موفقیت اجرا شد': 'خطا در اجرای '+language);
 }catch(error){
  $('output').textContent=error.message||'ارتباط با سرویس اجرا برقرار نشد.';
  $('output').classList.add('error');$('outputStatus').textContent='خطا در اجرا';
  setStatus('خطا در اتصال یا اجرای برنامه');
 }finally{
  $('runBtn').disabled=false;
  $('runBtn').textContent='▶ اجرای '+labels[activeTab];
 }
}
function runCurrent(){if(isRemote(activeTab))runRemote();else{runPreview();showToast('پیش‌نمایش به‌روزرسانی شد');setStatus('پیش‌نمایش آماده است');}}
document.querySelectorAll('.tab').forEach(btn=>btn.addEventListener('click',()=>switchTab(btn.dataset.tab)));
Object.entries(editors).forEach(([key,el])=>{el.addEventListener('input',()=>{localStorage.setItem('webstudio_'+key,el.value);if(key===activeTab){updateLineCount();if(!isRemote(key))runPreview();}});el.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();const a=el.selectionStart,b=el.selectionEnd;el.setRangeText('  ',a,b,'end');el.dispatchEvent(new Event('input'));}if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();runCurrent();}});});
$('runBtn').addEventListener('click',runCurrent);
$('refreshBtn').addEventListener('click',()=>{if(isRemote(activeTab)){$('output').textContent='برای اجرای دوباره، دکمه اجرا را بزنید.';$('compileLog').style.display='none';$('outputStatus').textContent='آماده اجرا';}else runCurrent();});
$('resetBtn').addEventListener('click',()=>{if(!confirm('همه کدها به نمونه اولیه برگردند؟'))return;Object.keys(editors).forEach(key=>{editors[key].value=defaults[key];localStorage.removeItem('webstudio_'+key);});updateLineCount();if(isRemote(activeTab)){$('output').textContent='کد نمونه بازنشانی شد. برای اجرا دکمه اجرا را بزنید.';$('outputStatus').textContent='آماده اجرا';}else runPreview();showToast('کدها بازنشانی شدند');});
$('copyBtn').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(editors[activeTab].value);showToast('کد '+labels[activeTab]+' کپی شد');}catch(e){showToast('کپی خودکار در این مرورگر در دسترس نیست');}});
$('downloadBtn').addEventListener('click',()=>{const remote=isRemote(activeTab),content=remote?editors[activeTab].value:buildDocument(),filename=remote?names[activeTab]:'my-web-project.html',blob=new Blob([content],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);showToast('فایل '+filename+' ذخیره شد');});
loadCode();updateLineCount();runPreview();switchTab('html');
