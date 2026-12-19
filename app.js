'use strict';
const C=QuizCore,$=id=>document.getElementById(id);
const STANDARD_KEY='iafim-bible-study-v1',GENTLE_KEY='iafim-bible-study-gentle-v1',MODE_KEY='iafim-bible-study-mode-v1';
let mode='standard',D,lookup,KEY,seen=[],session=null,factPage=0,currentView='facts';
try{if(localStorage.getItem(MODE_KEY)==='gentle')mode='gentle';}catch{}
const gentle=()=>mode==='gentle';
const count=()=>gentle()?5:15;
function warnStorage(){
  $('storage-note').hidden=false;
  $('storage-note').textContent=gentle()?'Your browser cannot save your place right now. You can still study while this page is open.':'Browser storage is unavailable. You can still study, but question history and your quiz may not survive closing or refreshing this page.';
}
function loadMode(){
  D=gentle()?GENTLE_BIBLE_DATA:BIBLE_STUDY_DATA;
  lookup=new Map(D.questions.map(q=>[q.id,q]));KEY=gentle()?GENTLE_KEY:STANDARD_KEY;
  let stored={};
  try{stored=JSON.parse(localStorage.getItem(KEY)||'{}')||{};if(typeof stored!=='object'||Array.isArray(stored))stored={};}catch{}
  seen=C.cleanHistory(stored.seen,D.questions);
  session=C.validateSession(stored.session,lookup,{maxQuestions:count()});factPage=0;
}
function persist(){try{localStorage.setItem(KEY,JSON.stringify({seen,session}));}catch{warnStorage();}}
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function passageLink(reference){const a=el('a',gentle()?'Read in your Bible (new tab)':'Open passage (new tab)');a.href='https://www.biblegateway.com/passage/?version=KJV&search='+encodeURIComponent(reference);a.target='_blank';a.rel='noopener noreferrer';return a;}
function source(container,reference){
  container.append(el('p',(gentle()?'Read: ':'Where to find it: ')+reference));
  if(reference!=='Table of contents')container.append(passageLink(reference));
  else container.append(el('p',gentle()?'Look at the list of books at the front of your Bible.':'Open your Bible’s table of contents. Book counts and order are organization facts, not a quotation from one verse.'));
}
function syncModeUI(){
  document.body.dataset.mode=mode;
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
  document.querySelectorAll('[data-standard-only]').forEach(n=>{n.hidden=gentle();});
  document.querySelectorAll('[data-gentle-only]').forEach(n=>{n.hidden=!gentle();});
  $('mode-status').textContent=gentle()?'Gentle Mode is on. Your Standard progress is saved separately.':'Standard mode is on. Your Gentle Mode progress is saved separately.';
  $('quiz-title').textContent=gentle()?'One small step at a time.':'Read carefully. Learn as you go.';
  $('fact-search').placeholder=gentle()?'Try Noah or Jesus':'Try Noah, Bethlehem, or creation';
  $('show-reference').textContent=gentle()?'Help me find it':'Need a reference?';
  $('reset-pool').textContent=gentle()?'Start these questions again':'Restart this question pool';
  $('results-title').textContent=gentle()?'You have spent time learning.':'Keep growing in the Word.';
  $('results-encouragement').textContent=gentle()?'You can read the answers again. Take your time. You can ask someone you trust to study with you.':'This is a study tool, not a measure of your faith. Revisit the passages, ask questions, and keep learning.';
  $('jump-instructions').textContent=gentle()?'Choose a number to go back to a question.':'Jump to a question. Unanswered questions can be revisited before you finish.';
}
function switchView(name){
  currentView=name;
  for(const view of ['facts','quiz','study'])$(view+'-view').hidden=view!==name;
  document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===name)));
  if(name==='quiz')showSetup();
}
function populateFilters(){
  for(const [id,values] of [['fact-topic',[...new Set(D.facts.map(f=>f.topic))]],['fact-book',[...new Set(D.facts.map(f=>f.book))]]]){
    const all=el('option',id==='fact-topic'?'All topics':'All books');all.value='';$(id).replaceChildren(all);
    for(const v of values.sort()){const o=el('option',v);o.value=v;$(id).append(o);}$(id).value='';
  }
  $('fact-search').value='';
}
function switchMode(next){
  if(!['standard','gentle'].includes(next)||next===mode)return;
  persist();mode=next;loadMode();syncModeUI();populateFilters();renderFacts();switchView(currentView);persist();
  try{localStorage.setItem(MODE_KEY,mode);}catch{warnStorage();}
  $('mode-description').focus();
}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>switchView(b.dataset.view)));
document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>switchMode(b.dataset.mode)));
$('mode-description').setAttribute('tabindex','-1');
function renderFacts(){
  const search=$('fact-search').value.trim().toLowerCase(),topic=gentle()?'':$('fact-topic').value,book=gentle()?'':$('fact-book').value;
  const items=D.facts.filter(f=>(!topic||f.topic===topic)&&(!book||f.book===book)&&[f.title,f.text,f.reference,f.topic].join(' ').toLowerCase().includes(search));
  const perPage=gentle()?1:12,pages=Math.max(1,Math.ceil(items.length/perPage));factPage=Math.max(0,Math.min(factPage,pages-1));$('fact-cards').replaceChildren();
  for(const f of items.slice(factPage*perPage,factPage*perPage+perPage)){
    const card=el('article',undefined,'fact');if(!gentle())card.append(el('p',f.topic,'topic'));
    card.append(el('h3',f.title),el('p',f.text),el('p',f.reference,'small'));
    if(f.reference!=='Table of contents')card.append(passageLink(f.reference));else card.append(el('p',gentle()?'Look at the list of books at the front of your Bible.':'Find it in your Bible’s table of contents.','small'));
    $('fact-cards').append(card);
  }
  if(!items.length)$('fact-cards').append(el('p',gentle()?'No facts found. Try another word.':'No facts match those choices. Try another search or clear the filters.'));
  $('fact-count').textContent=items.length+' facts found';$('facts-page').textContent=(gentle()?'Fact ':'Page ')+(factPage+1)+' of '+pages;
  $('facts-previous').disabled=factPage===0;$('facts-next').disabled=factPage>=pages-1;
}
$('fact-filter').addEventListener('submit',e=>e.preventDefault());
for(const id of ['fact-search','fact-topic','fact-book'])$(id).addEventListener('input',()=>{factPage=0;renderFacts();});
$('facts-previous').onclick=()=>{factPage--;renderFacts();};$('facts-next').onclick=()=>{factPage++;renderFacts();};
function selectedLevel(){return gentle()?'basic':$('quiz-level').value;}
function updateRemaining(){
  const level=selectedLevel(),n=C.available(D.questions,seen,level).length,b=C.available(D.questions,seen,'basic').length,a=C.available(D.questions,seen,'beyond').length;
  $('remaining').textContent=gentle()?n+' questions left to try. Your place is saved in this browser.':'Questions remaining: '+b+' Basic and '+a+' Beyond Basic.';
  $('start-quiz').disabled=n===0;$('start-quiz').textContent=n>0&&n<count()?(gentle()?'Try the last '+n+' questions':'Take remaining '+n+' questions'):gentle()?'Try five questions':'Start quiz';
  $('pool-message').hidden=n>=count();
  if(n===0)$('pool-message').textContent=gentle()?'You have seen all these questions. You can start them again when you are ready.':'You have seen this entire pool. Choose another level, or restart the selected pool when you are ready. Questions will not repeat automatically.';
  else if(n<count())$('pool-message').textContent=gentle()?'There are '+n+' new questions left. Try these, then choose whether to start again.':'Only '+n+' unseen questions remain in this pool. Take this shorter quiz before choosing whether to restart.';
}
function showSetup(){
  $('quiz-setup').hidden=false;$('quiz-player').hidden=true;$('quiz-results').hidden=true;
  $('resume-quiz').hidden=!session;$('resume-quiz').textContent=session?.finished?'View saved results':gentle()?'Continue where I stopped':'Resume saved quiz';updateRemaining();
}
$('quiz-level').onchange=updateRemaining;
$('start-quiz').onclick=()=>{
  if(session&&!session.finished&&!confirm(gentle()?'Start five new questions? You can continue your saved questions instead by choosing Cancel.':'Start a new quiz? Your current quiz will be replaced. Questions already shown will stay in your history.'))return;
  const level=selectedLevel(),entries=C.select(D.questions,seen,level,count());if(!entries.length)return;
  session={entries,answers:{},index:0,finished:false,level};persist();renderQuestion(true);
};
$('resume-quiz').onclick=()=>session?.finished?renderResults():renderQuestion(true);
$('reset-pool').onclick=()=>{
  const level=selectedLevel();
  const message=gentle()?'Start all Gentle Mode questions again? Your Gentle Mode question history and saved quiz will be cleared. Your Standard progress will stay saved.':'Restart '+(level==='mixed'?'both question pools':level==='basic'?'the Basic pool':'the Beyond Basic pool')+'? Previously shown questions in that pool can appear again. Any saved quiz or results will be cleared.';
  if(!confirm(message))return;seen=seen.filter(id=>level!=='mixed'&&lookup.get(id)?.level!==level);session=null;persist();showSetup();
};
function markSeen(id){if(!seen.includes(id))seen.push(id);}
function renderQuestion(focus=false){
  if(!session)return;$('quiz-setup').hidden=true;$('quiz-results').hidden=true;$('quiz-player').hidden=false;
  const entry=session.entries[session.index],q=lookup.get(entry.id);markSeen(q.id);persist();const answered=Object.hasOwn(session.answers,q.id);
  $('question-count').textContent='Question '+(session.index+1)+' of '+session.entries.length;$('question-level').textContent=gentle()?'Gentle Mode':q.level==='basic'?'Basic':'Beyond Basic';
  $('question-progress').max=session.entries.length;$('question-progress').value=session.index+1;$('question-topic').textContent=gentle()?'':q.topic;$('question-topic').hidden=gentle();$('question-text').textContent=q.prompt;
  $('reference-help').replaceChildren();source($('reference-help'),q.reference);$('reference-help').hidden=true;$('show-reference').setAttribute('aria-expanded','false');$('answer-options').replaceChildren();
  entry.options.forEach((choice,i)=>{
    const label=el('label',undefined,'answer-option'),radio=document.createElement('input');radio.type='radio';radio.name='answer';radio.value=choice;radio.id='option-'+i;
    radio.checked=answered&&session.answers[q.id]===choice;radio.disabled=answered;label.append(radio,el('span',choice));$('answer-options').append(label);
  });
  $('check-answer').disabled=answered;$('check-answer').textContent=answered?(gentle()?'Answer saved':'Answer checked'):gentle()?'Check my answer':'Check answer';
  $('answer-feedback').hidden=!answered;$('retry-answer').hidden=!gentle()||!answered||session.answers[q.id]===q.answer;
  if(answered)feedback(q);else $('answer-feedback').replaceChildren();
  $('previous-question').disabled=session.index===0;$('next-question').disabled=false;
  $('next-question').textContent=session.index===session.entries.length-1?(gentle()?'See my review':'Review quiz'):answered?'Next question':gentle()?'Come back to this':'Skip for now';
  $('question-jumps').replaceChildren();
  session.entries.forEach((e,i)=>{
    const done=Object.hasOwn(session.answers,e.id),button=el('button',String(i+1),done?'answered':'');button.type='button';button.setAttribute('aria-label','Question '+(i+1)+(done?', answered':', unanswered'));
    if(i===session.index)button.setAttribute('aria-current','step');button.onclick=()=>{session.index=i;renderQuestion(true);};$('question-jumps').append(button);
  });
  $('finish-quiz').textContent=gentle()?'Finish and look back':'Finish and review';if(focus)$('question-text').focus();
}
function feedback(q){
  const correct=session.answers[q.id]===q.answer;
  if(gentle())$('answer-feedback').replaceChildren(el('p',correct?'You found it.':'Let’s learn together.'),el('p','The answer is: '+q.answer),el('p',q.explanation));
  else $('answer-feedback').replaceChildren(el('p',correct?'Correct.':'Keep learning. The answer is: '+q.answer),el('p',q.explanation));
  source($('answer-feedback'),q.reference);
}
$('show-reference').onclick=()=>{const visible=$('reference-help').hidden;$('reference-help').hidden=!visible;$('show-reference').setAttribute('aria-expanded',String(visible));};
$('answer-form').onsubmit=e=>{
  e.preventDefault();const choice=document.querySelector('input[name="answer"]:checked');
  if(!choice){$('answer-feedback').hidden=false;$('answer-feedback').replaceChildren(el('p',gentle()?'Choose one answer. You can ask for help or come back later.':'Choose an answer first, or skip this question and return later.'));return;}
  const id=session.entries[session.index].id;if(Object.hasOwn(session.answers,id))return;session.answers[id]=choice.value;persist();renderQuestion();
};
$('retry-answer').onclick=()=>{if(!gentle()||!session)return;delete session.answers[session.entries[session.index].id];persist();renderQuestion(true);};
$('previous-question').onclick=()=>{if(session.index>0)session.index--;renderQuestion(true);};
$('next-question').onclick=()=>{if(session.index<session.entries.length-1){session.index++;renderQuestion(true);}else finish();};
function finish(){
  const score=C.grade(session.entries,session.answers,lookup);
  if(score.unanswered&&!confirm(gentle()?'You have '+score.unanswered+' questions to come back to. Finish now? Choose Cancel to keep going.':score.unanswered+' questions are unanswered. Finish now, or cancel to return and answer them?'))return;
  session.finished=true;session.entries.forEach(e=>markSeen(e.id));persist();renderResults();
}
$('finish-quiz').onclick=finish;$('back-to-setup').onclick=showSetup;
function renderResults(){
  $('quiz-setup').hidden=true;$('quiz-player').hidden=true;$('quiz-results').hidden=false;const score=C.grade(session.entries,session.answers,lookup);
  $('result-score').textContent=gentle()?'You practised '+score.total+' questions and answered '+score.answered+'.':score.correct+' correct out of '+score.total+'. '+score.unanswered+' unanswered.';
  $('result-review').replaceChildren();
  session.entries.forEach((entry,i)=>{
    const q=lookup.get(entry.id),picked=session.answers[entry.id],correct=picked===q.answer,details=el('details',undefined,'review-item');
    const label=gentle()?(picked===undefined?'Come back to this':'Read it again'):(picked===undefined?'Unanswered':correct?'Correct':'Revisit');
    details.append(el('summary',(i+1)+'. '+q.prompt+' ('+label+')'),el('p','Your answer: '+(picked??'Not answered')),el('p','Answer: '+q.answer),el('p',q.explanation));source(details,q.reference);$('result-review').append(details);
  });$('quiz-results').focus();
}
$('another-quiz').onclick=showSetup;
loadMode();syncModeUI();populateFilters();renderFacts();updateRemaining();persist();
