const KEY='mahmoud-day-board-v2';
const priorities={high:'عالية',normal:'عادية',low:'منخفضة'};
const number=new Intl.NumberFormat('ar-EG');
const today=new Date();
const dateValue=(date)=>date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');
const seed=[
{id:'seed-1',title:'تجهيز مكوّنات الصفحة الرئيسية',project:'موقعي الشخصي',priority:'high',due:dateValue(today),status:'doing',created:Date.now()-30000},
{id:'seed-2',title:'مراجعة ألوان وتصميم الهوية',project:'موقعي الشخصي',priority:'normal',due:'',status:'todo',created:Date.now()-20000},
{id:'seed-3',title:'تطبيق درس التعامل مع البيانات',project:'تعلم البرمجة',priority:'normal',due:dateValue(new Date(today.getFullYear(),today.getMonth(),today.getDate()+2)),status:'todo',created:Date.now()-10000},
{id:'seed-4',title:'تسليم نسخة الواجهة للمراجعة',project:'شغل حر',priority:'low',due:'',status:'done',created:Date.now()-5000}
];
function read(){try{const stored=localStorage.getItem(KEY);if(stored===null)return seed;const parsed=JSON.parse(stored);return Array.isArray(parsed)?parsed:[]}catch{return seed}}
let tasks=read();
const search=document.querySelector('#taskSearch'),statusMessage=document.querySelector('#statusMessage'),taskForm=document.querySelector('#taskForm'),editDialog=document.querySelector('#editDialog');
const columns={todo:document.querySelector('#listTodo'),doing:document.querySelector('#listDoing'),done:document.querySelector('#listDone')};
document.querySelector('#todayLabel').textContent=new Intl.DateTimeFormat('ar-EG',{weekday:'long',day:'numeric',month:'long'}).format(today);
document.querySelector('#welcomeDate').textContent=new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'short'}).format(today);
function save(){try{localStorage.setItem(KEY,JSON.stringify(tasks))}catch{statusMessage.textContent='مساحة التخزين على الجهاز ممتلئة.'}}
function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el}
function formatDate(value){if(!value)return 'من غير موعد';const date=new Date(value+'T12:00:00');return Number.isNaN(date.getTime())?value:new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'short'}).format(date)}
function updateOverview(){
 const todo=tasks.filter(t=>t.status==='todo').length,doing=tasks.filter(t=>t.status==='doing').length,done=tasks.filter(t=>t.status==='done').length;
 document.querySelector('#totalCount').textContent=number.format(tasks.length);
 document.querySelector('#doingCount').textContent=number.format(doing);
 document.querySelector('#doneCount').textContent=number.format(done);
 const pct=tasks.length?Math.round(done/tasks.length*100):0;
 document.querySelector('#progressText').textContent=number.format(pct)+'٪';
 document.querySelector('#progressBar').style.width=pct+'%';
 document.querySelector('#countTodo').textContent=number.format(todo);
 document.querySelector('#countDoing').textContent=number.format(doing);
 document.querySelector('#countDone').textContent=number.format(done);
}
function render(){
 Object.values(columns).forEach(col=>col.replaceChildren());
 const query=search.value.trim().toLocaleLowerCase('ar');
 const filtered=tasks.filter(t=>!query||(t.title+' '+t.project).toLocaleLowerCase('ar').includes(query));
 Object.keys(columns).forEach(status=>{
  const list=filtered.filter(t=>t.status===status).sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999')||b.created-a.created);
  if(!list.length){columns[status].append(node('div','column-empty',query?'مفيش نتيجة هنا.':status==='done'?'الإنجاز الجاي هنا.':'أضف أول مهمة في المرحلة دي.'));return}
  list.forEach(task=>{
   const card=node('article','task-card'+(task.status==='done'?' is-done':''));card.dataset.id=task.id;
   const top=node('div','task-card-top');top.append(node('span','project-tag',task.project||'شخصي'),node('span','priority priority-'+(priorities[task.priority]?task.priority:'normal'),priorities[task.priority]||'عادية'));
   const title=node('h4','',task.title);const bottom=node('div','task-card-bottom');
   const due=node('span','due-date'+(task.due&&task.due<dateValue(today)&&task.status!=='done'?' is-late':''),formatDate(task.due));bottom.append(due);
   const actions=node('div','task-actions');
   const edit=node('button','','✎');edit.type='button';edit.dataset.action='edit';edit.setAttribute('aria-label','تعديل '+task.title);
   const move=node('button','',task.status==='todo'?'→':task.status==='doing'?'✓':'↶');move.type='button';move.dataset.action='move';move.setAttribute('aria-label',task.status==='todo'?'ابدأ المهمة':task.status==='doing'?'أكمل المهمة':'أعد فتح المهمة');
   const remove=node('button','');remove.type='button';remove.dataset.action='delete';remove.setAttribute('aria-label','حذف '+task.title);remove.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 6h12M8 6V4h4v2m3 0-.7 10H5.7L5 6m3 3v4m4-4v4"/></svg>';
   actions.append(edit,move,remove);bottom.append(actions);card.append(top,title,bottom);columns[status].append(card);
  });
 });
 updateOverview();
}
function showForm(open){taskForm.hidden=!open;if(open){document.querySelector('#taskTitle').focus()}else{taskForm.reset()}}
document.querySelector('#openTaskForm').addEventListener('click',()=>showForm(true));
document.querySelector('#closeTaskForm').addEventListener('click',()=>showForm(false));
document.querySelector('#cancelTaskForm').addEventListener('click',()=>showForm(false));
taskForm.addEventListener('submit',event=>{
 event.preventDefault();const title=document.querySelector('#taskTitle').value.trim();if(!title)return;
 tasks.unshift({id:globalThis.crypto?.randomUUID?.()||String(Date.now()),title,project:document.querySelector('#taskProject').value,priority:document.querySelector('#taskPriority').value,due:document.querySelector('#taskDue').value,status:'todo',created:Date.now()});
 save();render();showForm(false);statusMessage.textContent='اتضافت المهمة لقائمة الانتظار.';
});
document.querySelector('#board').addEventListener('click',event=>{
 const button=event.target.closest('button[data-action]');if(!button)return;
 const card=button.closest('.task-card'),task=tasks.find(item=>item.id===card.dataset.id);if(!task)return;
 if(button.dataset.action==='move'){task.status=task.status==='todo'?'doing':task.status==='doing'?'done':'todo';save();render();statusMessage.textContent=task.status==='done'?'مهمة جديدة اتضافت للإنجاز.':'اتحدّثت مرحلة المهمة.'}
 if(button.dataset.action==='delete'){tasks=tasks.filter(item=>item.id!==task.id);save();render();statusMessage.textContent='اتحذفت المهمة.'}
 if(button.dataset.action==='edit'){document.querySelector('#editId').value=task.id;document.querySelector('#editTitle').value=task.title;document.querySelector('#editProject').value=task.project||'شخصي';document.querySelector('#editPriority').value=task.priority||'normal';document.querySelector('#editDue').value=task.due||'';editDialog.showModal()}
});
document.querySelector('#editForm').addEventListener('submit',event=>{
 event.preventDefault();const task=tasks.find(item=>item.id===document.querySelector('#editId').value);if(!task)return;
 task.title=document.querySelector('#editTitle').value.trim();task.project=document.querySelector('#editProject').value;task.priority=document.querySelector('#editPriority').value;task.due=document.querySelector('#editDue').value;
 save();render();editDialog.close();statusMessage.textContent='اتحفظت تعديلات المهمة.';
});
document.querySelector('#closeEditDialog').addEventListener('click',()=>editDialog.close());
document.querySelector('#cancelEdit').addEventListener('click',()=>editDialog.close());
search.addEventListener('input',render);
render();
