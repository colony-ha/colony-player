const API="/api/admin";let token=sessionStorage.getItem("colony_admin_token")||"";const $=id=>document.getElementById(id);async function call(path,options={}){const headers={"content-type":"application/json",...(options.headers||{})};if(token)headers.authorization="Bearer "+token;const r=await fetch(API+path,{...options,headers});let data={};try{data=await r.json()}catch{}if(!r.ok)throw new Error(data.error||"REQUEST_FAILED");return data}function show(id){["setupPanel","loginPanel","dashboard"].forEach(x=>$(x).hidden=x!==id)}function message(id,text){$(id).textContent=text}function readable(e){const m={"INVALID_SETUP_SECRET":"مفتاح الإعداد السري غير مطابق للقيمة المحفوظة في Cloudflare.","INVALID_ADMIN_DETAILS":"تحقق من البريد الإلكتروني، واجعل كلمة المرور 12 حرفاً على الأقل.","ADMIN_ALREADY_EXISTS":"يوجد حساب مدير مسجل مسبقاً. انتقل إلى تسجيل الدخول.","INVALID_CREDENTIALS":"البريد الإلكتروني أو كلمة المرور غير صحيحة.","TOO_MANY_ATTEMPTS":"محاولات كثيرة. انتظر قليلاً.","SETUP_NOT_CONFIGURED":"المتغير ADMIN_SETUP_SECRET أو ربط قاعدة البيانات DB غير متاح في بيئة Production.","SETUP_DATABASE_ERROR":"فشل حفظ الحساب في قاعدة البيانات. تم تسجيل تفاصيل الخطأ في سجلات Cloudflare.","SETUP_INTERNAL_ERROR":"فشل تجهيز كلمة المرور. تحقق من سجلات Cloudflare.","ADMIN_DATABASE_NOT_READY":"جدول الإدارة غير جاهز في قاعدة البيانات.","UNAUTHORIZED":"انتهت الجلسة. سجل الدخول مجدداً."};return m[e]||("خطأ غير معروف: "+e)}
$("setupForm").addEventListener("submit",async e=>{e.preventDefault();const b=e.currentTarget.querySelector("button");b.disabled=true;message("setupNotice","جارٍ إنشاء الحساب...");try{await call("/setup",{method:"POST",body:JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)))});show("loginPanel");message("loginNotice","تم إنشاء الحساب. سجل الدخول الآن.");}catch(err){message("setupNotice",readable(err.message))}finally{b.disabled=false}});
$("loginForm").addEventListener("submit",async e=>{e.preventDefault();const b=e.currentTarget.querySelector("button");b.disabled=true;message("loginNotice","جارٍ تسجيل الدخول...");try{const d=await call("/login",{method:"POST",body:JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)))});token=d.token;sessionStorage.setItem("colony_admin_token",token);await dashboard(d.admin.email)}catch(err){message("loginNotice",readable(err.message))}finally{b.disabled=false}});
async function dashboard(email){$("adminEmail").textContent=email||"";show("dashboard");await Promise.all([loadCodes(),loadDevices()])}
function dateText(value){return value?new Date(value*1000).toLocaleString():"—"}
async function loadDevices(){
 const body=$("devicesBody");
 if(!body)return;
 body.innerHTML="<tr><td colspan='7'>جارٍ تحميل الأجهزة...</td></tr>";
 try{
  const d=await call("/devices");
  body.innerHTML="";
  const now=Math.floor(Date.now()/1000);
  for(const device of d.devices||[]){
   const tr=document.createElement("tr");
   const id=document.createElement("td");id.textContent=device.device_id;
   const code=document.createElement("td");code.textContent=device.activation_code||"غير محفوظ (كود قديم)";
   const created=document.createElement("td");created.textContent=dateText(device.created_at);
   const entitlement=document.createElement("td");
   const expiry=device.license_ends_at&&device.license_ends_at>now?device.license_ends_at:device.trial_ends_at;
   entitlement.textContent=device.status==="blocked"?"موقوف بالحظر":device.license_ends_at&&device.license_ends_at>now?"اشتراك سنوي":device.trial_ends_at>now?"تجربة مجانية":"منتهي";
   const expires=document.createElement("td");expires.textContent=dateText(expiry);
   const state=document.createElement("td");
   const badge=document.createElement("span");badge.className="status "+device.status;
   badge.textContent=device.status==="active"?"نشط":device.status==="blocked"?"محظور":"ملغى";state.append(badge);
   const action=document.createElement("td");
   if(device.status==="active"||device.status==="blocked"){
    const btn=document.createElement("button");btn.className="small-action";
    btn.textContent=device.status==="active"?"حظر الجهاز":"إلغاء الحظر";
    btn.addEventListener("click",async()=>{
     const block=device.status==="active";
     if(!confirm(block?"هل تريد حظر هذا الجهاز؟ سيتوقف تشغيل القوائم مؤقتاً، وسيبقى الاشتراك محفوظاً لاسترجاعه عند إلغاء الحظر.":"هل تريد إلغاء حظر هذا الجهاز؟"))return;
     btn.disabled=true;
     try{await call("/devices/"+encodeURIComponent(device.id),{method:"PATCH",body:JSON.stringify({action:block?"block":"unblock"})});await loadDevices()}
     catch(err){alert(readable(err.message));btn.disabled=false}
    });
    action.append(btn);
   }
   const deleteBtn=document.createElement("button");
   deleteBtn.className="small-action danger-action";
   deleteBtn.textContent="مسح المستخدم";
   deleteBtn.title="حذف المستخدم وبيانات جهازه نهائياً";
   deleteBtn.addEventListener("click",async()=>{
    if(!confirm("تأكيد الحذف النهائي؟ سيتم حذف حساب الجهاز وقوائم التشغيل وجلسات الدخول. لن يمكن التراجع عن هذه العملية، وسيبقى سجل كود الاشتراك دون ربط بهذا الجهاز."))return;
    deleteBtn.disabled=true;
    try{
     await call("/devices/"+encodeURIComponent(device.id),{method:"DELETE"});
     await Promise.all([loadDevices(),loadCodes()]);
    }catch(err){alert(readable(err.message));deleteBtn.disabled=false}
   });
   action.append(deleteBtn);
   tr.append(id,code,created,entitlement,expires,state,action);body.append(tr);
  }
  if(!(d.devices||[]).length)body.innerHTML="<tr><td colspan='7'>لا توجد أجهزة مسجلة.</td></tr>";
 }catch(err){
  if(err.message==="UNAUTHORIZED"){token="";sessionStorage.removeItem("colony_admin_token");show("loginPanel")}
  body.innerHTML="<tr><td colspan='7'>تعذر تحميل الأجهزة: "+readable(err.message)+"</td></tr>";
 }
}
async function loadCodes(){
 const body=$("codesBody");
 body.innerHTML="<tr><td colspan='6'>جارٍ التحميل...</td></tr>";
 try{
  const d=await call("/codes");
  body.innerHTML="";
  for(const c of d.codes||[]){
   const tr=document.createElement("tr");
   const code=document.createElement("td");
   code.textContent=c.code||"غير متاح";
   code.dir="ltr";
   code.style.fontFamily="monospace";
   code.style.whiteSpace="nowrap";
   code.style.fontWeight="700";
   const status=document.createElement("td");
   const created=document.createElement("td");
   const used=document.createElement("td");
   const device=document.createElement("td");
   const action=document.createElement("td");
   const badge=document.createElement("span");
   badge.className="status "+c.status;
   badge.textContent=c.status==="available"?"غير مستعمل":c.status==="redeemed"?"مستعمل":"ملغى";
   status.append(badge);
   created.textContent=c.created_at?new Date(c.created_at*1000).toLocaleString():"—";
   used.textContent=c.redeemed_at?new Date(c.redeemed_at*1000).toLocaleString():"—";
   device.textContent=c.device_id||"لم يُفعّل بعد";
   device.dir="ltr";
   if(c.status==="available"){
    const revokeBtn=document.createElement("button");
    revokeBtn.className="small-action";
    revokeBtn.textContent="إلغاء";
    revokeBtn.addEventListener("click",async()=>{
     if(!confirm("إلغاء هذا الكود ومنع استعماله؟"))return;
     try{await call("/codes/"+encodeURIComponent(c.id),{method:"PATCH",body:JSON.stringify({action:"revoke"})});await loadCodes()}
     catch(err){alert(readable(err.message))}
    });
    action.append(revokeBtn);
   }
   if(c.status!=="redeemed"){
    const deleteBtn=document.createElement("button");
    deleteBtn.className="small-action danger-action";
    deleteBtn.textContent="مسح الكود";
    deleteBtn.title="حذف الكود نهائياً من السجل";
    deleteBtn.addEventListener("click",async()=>{
     if(!confirm("تأكيد مسح هذا الكود نهائياً؟ لا يمكن التراجع عن العملية."))return;
     deleteBtn.disabled=true;
     try{await call("/codes/"+encodeURIComponent(c.id),{method:"DELETE"});await loadCodes()}
     catch(err){alert(readable(err.message));deleteBtn.disabled=false}
    });
    action.append(deleteBtn);
   }else action.textContent="مستعمل — محفوظ في السجل";
   tr.append(code,status,created,used,device,action);
   body.append(tr);
  }
  if(!(d.codes||[]).length)body.innerHTML="<tr><td colspan='6'>لا توجد أكواد بعد.</td></tr>";
 }catch(err){
  if(err.message==="UNAUTHORIZED"){token="";sessionStorage.removeItem("colony_admin_token");show("loginPanel")}
  message("loginNotice",readable(err.message));
 }
}
$("generateForm").addEventListener("submit",async e=>{e.preventDefault();const b=e.currentTarget.querySelector("button");b.disabled=true;try{const d=await call("/codes",{method:"POST",body:JSON.stringify({count:Number(new FormData(e.currentTarget).get("count"))})});$("codesText").textContent=d.codes.join("\n");$("newCodes").hidden=false;await loadCodes()}catch(err){alert(readable(err.message))}finally{b.disabled=false}});
$("copyCodes").addEventListener("click",async()=>{await navigator.clipboard.writeText($("codesText").textContent);$("copyCodes").textContent="تم النسخ"});
$("refreshCodes").addEventListener("click",loadCodes);
$("refreshDevices").addEventListener("click",loadDevices);
$("logoutButton").addEventListener("click",async()=>{try{await call("/logout",{method:"POST"})}catch{}token="";sessionStorage.removeItem("colony_admin_token");show("loginPanel")});
(async()=>{if(token){try{const d=await call("/me");await dashboard(d.admin.email);return}catch{token="";sessionStorage.removeItem("colony_admin_token")}}try{const r=await fetch(API+"/setup");const state=await r.json();show(state.setupRequired?"setupPanel":"loginPanel")}catch{show("loginPanel")}})();
