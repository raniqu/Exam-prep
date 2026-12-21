(()=>{
const $=id=>document.getElementById(id),KEY='exam-prep-questions',SK='exam-prep-sessions';
let data=read(),queue=[],idx=0,right=0,wrong=0;
function read(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return []}}
function save(){localStorage.setItem(KEY,JSON.stringify(data));stats()}
function subjects(){return [...new Set(data.map(x=>x.subject))].sort((a,b)=>a.localeCompare(b,'ru'))}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(s){$('toast').textContent=s;$('toast').style.display='block';setTimeout(()=>$('toast').style.display='none',2300)}
function go(id){document.querySelectorAll('.page').forEach(x=>x.classList.remove('active'));$(id).classList.add('active');if(id==='library')library();if(id==='create')subjectOptions();if(id==='home')stats();window.scrollTo(0,0)}
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>go(b.dataset.page));
function stats(){$('count').textContent=data.length;$('subjects').textContent=subjects().length;$('sessions').textContent=localStorage.getItem(SK)||0}
function subjectOptions(){$('subject').innerHTML='<option value="">Выберите предмет</option>'+subjects().map(s=>`<option>${esc(s)}</option>`).join('')}
$('form').onsubmit=e=>{e.preventDefault();let subject=$('newSubject').value.trim()||$('subject').value.trim(),question=$('question').value.trim(),answer=$('answer').value.trim();if(!subject||!question||!answer){toast('Заполните предмет, вопрос и ответ.');return}data.push({id:Date.now()+Math.random(),subject,question,answer});save();$('form').reset();go('library');toast('Вопрос сохранён')};
function library(){let f=$('filter'),old=f.value;f.innerHTML='<option value="">Все предметы</option>'+subjects().map(s=>`<option>${esc(s)}</option>`).join('');f.value=old;let term=$('search').value.toLowerCase(),list=data.filter(q=>(!f.value||q.subject===f.value)&&(!term||(q.subject+q.question).toLowerCase().includes(term)));$('list').innerHTML=list.length?list.map(q=>`<div class="item"><div><small>${esc(q.subject)}</small><h3>${esc(q.question)}</h3><p>${esc(q.answer)}</p></div><button data-del="${q.id}">Удалить</button></div>`).join(''):'<p>Вопросы не найдены. Создайте первый вопрос.</p>';document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{if(confirm('Удалить вопрос?')){data=data.filter(q=>String(q.id)!==b.dataset.del);save();library()}})}
$('search').oninput=library;$('filter').onchange=library;
function setup(){if(!data.length){toast('Сначала добавьте вопрос');go('create');return}let counts={};data.forEach(q=>counts[q.subject]=(counts[q.subject]||0)+1);$('choices').innerHTML=Object.entries(counts).map(([s,n])=>`<label>${esc(s)} — доступно ${n}<input type="number" min="0" max="${n}" value="0" data-sub="${esc(s)}"></label>`).join('');document.querySelectorAll('[data-sub]').forEach(i=>i.oninput=total);total();go('setup')}
function total(){$('total').textContent=[...document.querySelectorAll('[data-sub]')].reduce((a,i)=>a+Math.max(0,Math.min(+i.max,+i.value||0)),0)}
$('start').onclick=setup;
$('begin').onclick=()=>{queue=[];document.querySelectorAll('[data-sub]').forEach(i=>{let n=Math.max(0,Math.min(+i.max,+i.value||0));let pool=data.filter(q=>q.subject===i.dataset.sub).sort(()=>Math.random()-.5);queue.push(...pool.slice(0,n).map(q=>({...q,status:'new'})))});if(!queue.length){toast('Укажите хотя бы один вопрос');return}queue.sort(()=>Math.random()-.5);idx=right=wrong=0;show();go('training')};
function counts(){return {right:queue.filter(q=>q.status==='right').length,wrong:queue.filter(q=>q.status==='wrong').length,skipped:queue.filter(q=>q.status==='skipped').length,done:queue.filter(q=>q.status==='right'||q.status==='wrong').length}}
function show(){let q=queue[idx];if(!q)return;$('counter').textContent=`Вопрос ${idx+1} из ${queue.length}`;$('progress').style.setProperty('--progress',counts().done/queue.length*100+'%');$('trainingSubject').textContent=q.subject;$('prompt').textContent=q.question;$('correctAnswer').textContent=q.answer;$('back').disabled=idx===0;
 const rated=q.status==='right'||q.status==='wrong';$('answerBox').classList.toggle('hidden',!rated);$('rating').classList.toggle('hidden',!rated);$('reveal').classList.toggle('hidden',rated);$('yes').textContent=q.status==='right'?'✓ Верно (выбрано)':'✓ Верно';$('no').textContent=q.status==='wrong'?'✕ Неверно (выбрано)':'✕ Неверно';}
function nextNew(){let next=-1;for(let i=idx+1;i<queue.length;i++){if(queue[i].status==='new'){next=i;break}}if(next<0){for(let i=0;i<idx;i++){if(queue[i].status==='new'){next=i;break}}}if(next>=0){idx=next;show()}else finishOrReview()}
function finishOrReview(){let c=counts();$('right').textContent=c.right;$('wrong').textContent=c.wrong;$('percent').textContent=(c.right+c.wrong?Math.round(c.right/(c.right+c.wrong)*100):0)+'%';$('skippedCount').textContent=c.skipped;if(c.skipped){$('resultTitle').textContent='Остались пропущенные вопросы';$('resultNote').textContent='Можно вернуться к пропущенным вопросам или начать новую тренировку.';$('returnSkipped').classList.remove('hidden')}else{$('resultTitle').textContent='Тренировка завершена!';$('resultNote').textContent='Вы ответили на все вопросы.';$('returnSkipped').classList.add('hidden');localStorage.setItem(SK,String(+(localStorage.getItem(SK)||0)+1));stats()}go('result')}
$('reveal').onclick=()=>{$('answerBox').classList.remove('hidden');$('rating').classList.remove('hidden');$('reveal').classList.add('hidden')};
$('back').onclick=()=>{if(idx>0){idx--;show()}};
$('skip').onclick=()=>{queue[idx].status='skipped';nextNew()};
function rate(ok){queue[idx].status=ok?'right':'wrong';nextNew()}
$('yes').onclick=()=>rate(true);$('no').onclick=()=>rate(false);
$('returnSkipped').onclick=()=>{let first=queue.findIndex(q=>q.status==='skipped');queue.forEach(q=>{if(q.status==='skipped')q.status='new'});idx=first;show();go('training')};
$('again').onclick=setup;stats();subjectOptions();
})();