const courses=[
{id:'web-foundations',title:'ابني أول موقع ليك',category:'web',categoryName:'تطوير الويب',level:'مبتدئ',duration:'٦ ساعات',lessons:5,summary:'ابدأ من هيكل الصفحة، ووصل لواجهة متجاوبة جاهزة للعرض.',outcomes:['HTML دلالي','CSS متجاوب','نشر صفحة ويب'],modules:['من الفكرة لتخطيط الصفحة','HTML: بنية مفهومة','CSS: هوية وتنسيق','تصميم متجاوب للموبايل','مشروع صفحة شخصية']},
{id:'javascript-ui',title:'واجهات تتفاعل بذكاء',category:'web',categoryName:'تطوير الويب',level:'متوسط',duration:'٨ ساعات',lessons:6,summary:'حوّل الواجهة الثابتة لتجربة حية فيها بحث وحالة وحفظ بيانات.',outcomes:['أحداث الواجهة','إدارة الحالة','Local Storage'],modules:['أساسيات DOM','الأحداث وتدفق التفاعل','البحث والتصفية','التحقق من النماذج','الحفظ المحلي','تطبيق لوحة مهام']},
{id:'data-story',title:'احكي قصة الأرقام',category:'data',categoryName:'تحليل البيانات',level:'مبتدئ',duration:'٥ ساعات',lessons:4,summary:'نظّم البيانات، استكشف الأنماط، وقدّم النتيجة بشكل واضح.',outcomes:['تنظيف البيانات','تحليل وصفي','تصميم مخطط'],modules:['فهم شكل البيانات','تنظيف القيم','استخراج المؤشرات','مخطط يحكي النتيجة']},
{id:'data-workflow',title:'من جدول لقرار',category:'data',categoryName:'تحليل البيانات',level:'متوسط',duration:'٧ ساعات',lessons:5,summary:'ابنِ طريقة عمل قابلة للتكرار لتنظيم ومراجعة مجموعة بيانات.',outcomes:['تنظيم الحقول','مقارنة النتائج','عرض تنفيذي'],modules:['اختيار الحقول','معالجة التكرار والقيم الفارغة','التجميع والمقارنة','مؤشرات الأداء','ملخص النتائج']},
{id:'ai-intro',title:'الذكاء الاصطناعي من الأساس',category:'ai',categoryName:'ذكاء اصطناعي',level:'مبتدئ',duration:'٤ ساعات',lessons:4,summary:'افهم طريقة عمل النماذج، إمكانياتها، وحدود استخدامها.',outcomes:['مفاهيم الذكاء الاصطناعي','تقييم المخرجات','الاستخدام المسؤول'],modules:['ما هو الذكاء الاصطناعي؟','من البيانات للنموذج','قراءة المخرجات بدقة','الاستخدام المسؤول والآمن']},
{id:'prompt-practice',title:'اكتب طلب يوصل لنتيجة',category:'ai',categoryName:'ذكاء اصطناعي',level:'مبتدئ',duration:'٣ ساعات',lessons:4,summary:'درّب نفسك على صياغة تعليمات واضحة ومراجعة النتيجة.',outcomes:['تحديد الهدف','إضافة السياق','مراجعة وتحسين الناتج'],modules:['تحديد المطلوب','سياق واضح ومختصر','معايير جودة الإجابة','التكرار والتحسين']}
];
const STORAGE='mahmoud-masar-plan-v2';
const grid=document.querySelector('#courseGrid'), search=document.querySelector('#courseSearch'), count=document.querySelector('#resultCount'), plan=document.querySelector('#learningList'), planSummary=document.querySelector('#planSummary'), dialog=document.querySelector('#courseDialog'), dialogContent=document.querySelector('#dialogContent');
const number=new Intl.NumberFormat('ar-EG');let category='all', selectedId='';
function readPlan(){try{const value=JSON.parse(localStorage.getItem(STORAGE)||'{}');return value&&typeof value==='object'?value:{}}catch{return {}}}
let learning=readPlan();
function save(){try{localStorage.setItem(STORAGE,JSON.stringify(learning))}catch{}}
function make(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el}
function progress(course){const done=Array.isArray(learning[course.id])?learning[course.id]:[];return Math.min(done.length,course.modules.length)}
function renderCourses(){
 const query=search.value.trim().toLocaleLowerCase('ar');
 const visible=courses.filter(c=>(category==='all'||c.category===category)&&(!query||(c.title+' '+c.summary+' '+c.categoryName).toLocaleLowerCase('ar').includes(query)));
 grid.replaceChildren();count.textContent=number.format(visible.length)+' مسارات';
 visible.forEach((course,index)=>{
  const card=make('article','course-card');
  const art=make('div','course-art art-'+(course.category==='web'?'code':course.category==='data'?'data':'ai'));
  art.append(make('b','',String(index+1).padStart(2,'0')),make('span','',course.categoryName));
  const body=make('div','course-body');const top=make('div','course-top');top.append(make('span','course-category',course.categoryName),make('span','course-level',course.level));
  body.append(top,make('h3','',course.title),make('p','',course.summary));
  const meta=make('div','course-meta');meta.append(make('span','',course.duration),make('span','',number.format(course.lessons)+' دروس'));
  const action=make('button','course-action');action.type='button';action.dataset.course=course.id;action.append(make('span','',learning[course.id]?'كمّل مسارك':'شوف تفاصيل المسار'),make('span','','←'));
  body.append(meta,action);card.append(art,body);grid.append(card);
 });
 document.querySelector('#emptyState').hidden=visible.length>0;
}
function renderPlan(){
 const active=courses.filter(course=>Array.isArray(learning[course.id]));
 plan.replaceChildren();
 planSummary.textContent=active.length?number.format(active.length)+' مسارات في خطتك': 'المسار اللي تختاره هتلاقيه هنا.';
 if(!active.length){
  const empty=make('div','plan-empty');const copy=make('div');copy.append(make('strong','', 'ابدأ بمسار واحد وخلي الباقي ييجي مع الوقت.'),make('span','', 'تقدّمك هيتحفظ على نفس الجهاز وتقدر تكمل وقت ما تحب.'));const link=make('a','','شوف المسارات ←');link.href='#catalog';empty.append(copy,link);plan.append(empty);return;
 }
 active.forEach(course=>{
  const done=progress(course),card=make('article','learning-card');
  const head=make('div','learning-card-head');const title=make('div');title.append(make('h3','',course.title),make('p','',course.categoryName+' · '+course.duration));head.append(title);
  const track=make('div','progress-track'),bar=make('span');bar.style.width=Math.round(done/course.modules.length*100)+'%';track.append(bar);
  const meta=make('div','learning-meta');meta.append(make('span','',number.format(done)+' من '+number.format(course.modules.length)+' دروس'),(()=>{const b=make('button','',done===course.modules.length?'راجع المسار':'كمّل');b.type='button';b.dataset.course=course.id;return b})());
  card.append(head,track,meta);plan.append(card);
 });
}
function openCourse(id){
 const course=courses.find(item=>item.id===id);if(!course)return;
 selectedId=id;const done=progress(course),enrolled=Array.isArray(learning[id]);
 dialogContent.replaceChildren();
 dialogContent.append(make('p','eyebrow',course.categoryName+' · '+course.level));
 dialogContent.append(make('h2','',course.title));
 dialogContent.append(make('p','',course.summary));
 const outcomes=make('div','outcomes');course.outcomes.forEach(item=>outcomes.append(make('span','',item)));dialogContent.append(outcomes);
 const list=make('div','module-list');
 course.modules.forEach((module,index)=>{
  const row=make('div','module-row');row.append(make('span','',String(index+1).padStart(2,'0')));
  const copy=make('div');copy.append(make('strong','',module),make('small','',index===0?'درس تأسيسي · ١٥ دقيقة':'درس تطبيقي · ٢٠ دقيقة'));
  const button=make('button','',enrolled?(learning[id].includes(index)?'مكتمل':'علّمه كمكتمل'):'داخل المسار');button.type='button';button.disabled=!enrolled||learning[id].includes(index);button.dataset.lesson=String(index);row.append(copy,button);list.append(row);
 });
 dialogContent.append(list);
 const cta=make('button','dialog-cta',enrolled?(done===course.modules.length?'أعد مراجعة المسار':'بدأت رحلتك — كمّل الدرس'):'أضف المسار لخطتي');
 cta.type='button';cta.dataset.enroll=id;dialogContent.append(cta);
 dialog.showModal();
}
grid.addEventListener('click',event=>{const button=event.target.closest('[data-course]');if(button)openCourse(button.dataset.course)});
plan.addEventListener('click',event=>{const button=event.target.closest('[data-course]');if(button)openCourse(button.dataset.course)});
dialogContent.addEventListener('click',event=>{
 const lesson=event.target.closest('[data-lesson]');
 if(lesson&&selectedId){const index=Number(lesson.dataset.lesson);const list=Array.isArray(learning[selectedId])?learning[selectedId]:[];learning[selectedId]=list.includes(index)?list.filter(item=>item!==index):list.concat(index);save();openCourse(selectedId);renderPlan();renderCourses();return}
 const enroll=event.target.closest('[data-enroll]');
 if(enroll){const id=enroll.dataset.enroll;if(!Array.isArray(learning[id]))learning[id]=[];else if(progress(courses.find(course=>course.id===id))===courses.find(course=>course.id===id).modules.length)learning[id]=[];save();renderPlan();renderCourses();openCourse(id)}
});
document.querySelectorAll('.filter').forEach(button=>button.addEventListener('click',()=>{
 category=button.dataset.category;document.querySelectorAll('.filter').forEach(tab=>{const active=tab===button;tab.classList.toggle('active',active);tab.setAttribute('aria-pressed',String(active))});renderCourses();
}));
search.addEventListener('input',renderCourses);
renderCourses();renderPlan();
