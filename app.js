const KEY='marenza_v1';
const defaults={profile:{name:'',focus:'Bienestar general'},water:0,mood:'',sleep:'',meals:[],recipes:[],pantry:[],shopping:[],plans:[],activities:[],reflections:[],selfcare:[],intentions:[]};
let data=load();
function load(){try{return {...defaults,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){return {...defaults}}}
function save(){localStorage.setItem(KEY,JSON.stringify(data));renderAll()}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(msg){const el=document.getElementById('toast');el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2200)}
function page(name){document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id==='page-'+name));document.querySelectorAll('[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===name));window.scrollTo({top:0,behavior:'smooth'})}
document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>page(b.dataset.page)));
document.getElementById('todayLabel').textContent=new Intl.DateTimeFormat('es-ES',{weekday:'long',day:'numeric',month:'long'}).format(new Date()).toUpperCase();
document.getElementById('datePill').textContent=new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short'}).format(new Date());
document.getElementById('planningDate').textContent=document.getElementById('datePill').textContent;
function bindForm(id,fn){document.getElementById(id).addEventListener('submit',e=>{e.preventDefault();const fd=new FormData(e.currentTarget);fn(Object.fromEntries(fd.entries()));e.currentTarget.reset();save();toast('Guardado en tu dispositivo')})}
bindForm('mealForm',v=>data.meals.push({meal:v.meal,dish:v.dish,grams:v.grams,date:new Date().toLocaleDateString('es-ES')}));
bindForm('recipeForm',v=>data.recipes.push({name:v.recipe,ingredients:v.ingredients,date:new Date().toLocaleDateString('es-ES')}));
bindForm('pantryForm',v=>data.pantry.push({name:v.food,amount:v.amount}));
bindForm('shopForm',v=>data.shopping.push({name:v.product,amount:v.shopAmount,done:false}));
bindForm('planForm',v=>data.plans.push({task:v.task,kind:v.kind,done:false}));
bindForm('reflectionForm',v=>{if(v.reflection.trim())data.reflections.push({text:v.reflection,date:new Date().toLocaleDateString('es-ES')})});
bindForm('selfcareForm',v=>{if(v.selfcare.trim())data.selfcare.push(v.selfcare)});
bindForm('intentionForm',v=>{if(v.intention.trim())data.intentions.push(v.intention)});
bindForm('sleepForm',v=>{data.sleep=v.sleep;document.getElementById('sleepMessage').textContent='Descanso guardado.'});
bindForm('profileForm',v=>{data.profile={name:v.name,focus:v.focus};document.getElementById('welcomeName').textContent=v.name?', '+v.name:' , bienvenida'});
function removeItem(arr,i){arr.splice(i,1);save();toast('Elemento eliminado')}
function list(id,arr,format,del){const el=document.getElementById(id);if(!arr.length){el.classList.add('empty-state');el.textContent='Todavía no hay elementos.';return}el.classList.remove('empty-state');el.innerHTML=arr.map((x,i)=>`<div class="entry">${format(x,i)}<button aria-label="Eliminar" data-del="${i}">×</button></div>`).join('');el.querySelectorAll('[data-del]').forEach(b=>b.addEventListener('click',()=>del(Number(b.dataset.del))))}
function renderAll(){
 document.getElementById('waterTotal').innerHTML=`${data.water} <small>/ 8 vasos</small>`;document.getElementById('waterNumber').textContent=data.water;document.getElementById('waterBar').style.width=Math.min(100,data.water/8*100)+'%';
 document.getElementById('moodHome').textContent=data.mood||'Sin registrar';document.getElementById('sleepHome').textContent=data.sleep?data.sleep+' horas':'A tu ritmo';
 document.getElementById('movementHome').textContent=data.activities.length?data.activities.slice(0,2).join(', '):'A tu manera';
 document.getElementById('welcomeName').textContent=data.profile.name?', '+esc(data.profile.name):', bienvenida';
 document.getElementById('progressCount').textContent=data.reflections.length+data.selfcare.length+data.meals.length;document.getElementById('habitCount').textContent=data.plans.filter(x=>x.done).length;
 list('mealList',data.meals,x=>`<span><b>${esc(x.meal)}</b> · ${esc(x.dish)} ${x.grams?`<small>· ${esc(x.grams)} g</small>`:''}</span>`,i=>removeItem(data.meals,i));
 list('recipeList',data.recipes,x=>`<span><b>${esc(x.name)}</b><small> · ${esc(x.ingredients)}</small></span>`,i=>removeItem(data.recipes,i));
 list('pantryList',data.pantry,x=>`<span>${esc(x.name)} <small>${esc(x.amount)}</small></span>`,i=>removeItem(data.pantry,i));
 const shop=document.getElementById('shopList');if(!data.shopping.length){shop.textContent='No tienes productos pendientes.';shop.classList.add('empty-state')}else{shop.classList.remove('empty-state');shop.innerHTML=data.shopping.map((x,i)=>`<div class="entry"><input type="checkbox" data-shop="${i}" ${x.done?'checked':''}><span style="${x.done?'text-decoration:line-through;opacity:.5':''}">${esc(x.name)} <small>${esc(x.amount)}</small></span><button data-shopdel="${i}">×</button></div>`).join('');shop.querySelectorAll('[data-shop]').forEach(b=>b.addEventListener('change',()=>{data.shopping[Number(b.dataset.shop)].done=b.checked;save()}));shop.querySelectorAll('[data-shopdel]').forEach(b=>b.addEventListener('click',()=>removeItem(data.shopping,Number(b.dataset.shopdel))))}
 const plans=document.getElementById('planList');if(!data.plans.length){plans.textContent='Tu planning está despejado. Puedes añadir algo cuando quieras.';plans.classList.add('empty-state')}else{plans.classList.remove('empty-state');plans.innerHTML=data.plans.map((x,i)=>`<div class="entry"><input type="checkbox" data-plan="${i}" ${x.done?'checked':''}><span style="${x.done?'text-decoration:line-through;opacity:.5':''}">${esc(x.task)} <small>· ${esc(x.kind)}</small></span><button data-plandel="${i}">×</button></div>`).join('');plans.querySelectorAll('[data-plan]').forEach(b=>b.addEventListener('change',()=>{data.plans[Number(b.dataset.plan)].done=b.checked;save()}));plans.querySelectorAll('[data-plandel]').forEach(b=>b.addEventListener('click',()=>removeItem(data.plans,Number(b.dataset.plandel))))}
 list('reflectionList',data.reflections,x=>`<span>${esc(x.text)} <small>· ${esc(x.date)}</small></span>`,i=>removeItem(data.reflections,i));
 list('selfcareList',data.selfcare,x=>`<span>${esc(x)}</span>`,i=>removeItem(data.selfcare,i));
 list('intentionList',data.intentions,x=>`<span>${esc(x)}</span>`,i=>removeItem(data.intentions,i));
 const timeline=document.getElementById('progressTimeline');timeline.innerHTML=data.reflections.concat(data.selfcare.map(text=>({text,date:'Autocuidado'}))).slice().reverse().map(x=>`<div class="entry"><span>${esc(x.text)} <small>· ${esc(x.date)}</small></span></div>`).join('')||'Aún no hay suficientes registros para mostrar una evolución.';
 document.querySelectorAll('#activityChoices .choice-chip').forEach(b=>b.classList.toggle('selected',data.activities.includes(b.textContent)));
 document.querySelectorAll('#moodOptions button').forEach(b=>b.classList.toggle('selected',b.dataset.mood===data.mood));
}
document.getElementById('waterPlus').addEventListener('click',()=>{data.water=Math.min(30,data.water+1);save()});
document.getElementById('waterMinus').addEventListener('click',()=>{data.water=Math.max(0,data.water-1);save()});
document.querySelectorAll('#moodOptions button').forEach(b=>b.addEventListener('click',()=>{data.mood=b.dataset.mood;save();document.getElementById('moodMessage').textContent='Gracias por dedicarte este momento.'}));
document.querySelectorAll('#activityChoices .choice-chip').forEach(b=>b.addEventListener('click',()=>{const v=b.textContent;data.activities=data.activities.includes(v)?data.activities.filter(x=>x!==v):[...data.activities,v];save()}));
document.querySelectorAll('[data-nutri]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-nutri]').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.subpage').forEach(x=>x.classList.toggle('active',x.id==='nutri-'+b.dataset.nutri))}));
document.getElementById('openAssistant').addEventListener('click',()=>document.getElementById('assistantPanel').classList.add('open'));
document.getElementById('closeAssistant').addEventListener('click',()=>document.getElementById('assistantPanel').classList.remove('open'));
document.getElementById('assistantSend').addEventListener('click',()=>{const input=document.getElementById('assistantInput');if(!input.value.trim())return;toast('El asistente de IA todavía no está conectado.');input.value=''});
document.getElementById('assistantInput').addEventListener('keydown',e=>{if(e.key==='Enter')document.getElementById('assistantSend').click()});
document.getElementById('exportData').addEventListener('click',()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='marenza-mis-datos.json';a.click();URL.revokeObjectURL(a.href);toast('Datos exportados')});
document.getElementById('clearData').addEventListener('click',()=>{if(confirm('¿Seguro que quieres borrar todos los datos guardados en este navegador? Esta acción no se puede deshacer.')){localStorage.removeItem(KEY);data={...defaults,profile:{...defaults.profile}};renderAll();toast('Datos borrados')}});
renderAll();
