(function(root){
  'use strict';
  function shuffle(values,random=Math.random){const a=[...values];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
  function cleanHistory(raw,questions){const valid=new Set(questions.map(q=>q.id));return Array.isArray(raw)?[...new Set(raw.filter(id=>valid.has(id)))]:[];}
  function available(questions,seen,level){const used=new Set(seen);return questions.filter(q=>!used.has(q.id)&&(level==='mixed'||q.level===level));}
  function select(questions,seen,level,count=15,random=Math.random){
    if(!['basic','beyond','mixed'].includes(level))throw Error('Invalid level');
    const pool=available(questions,seen,level);let chosen;
    if(level==='mixed'){
      const b=shuffle(pool.filter(q=>q.level==='basic'),random),a=shuffle(pool.filter(q=>q.level==='beyond'),random);
      const basicCount=Math.min(b.length,Math.ceil(count/2)),advancedCount=Math.min(a.length,count-basicCount);
      chosen=[...b.slice(0,basicCount),...a.slice(0,advancedCount)];
      if(chosen.length<count){const ids=new Set(chosen.map(q=>q.id));chosen.push(...shuffle(pool.filter(q=>!ids.has(q.id)),random).slice(0,count-chosen.length));}
      chosen=shuffle(chosen,random);
    }else chosen=shuffle(pool,random).slice(0,count);
    return chosen.map(q=>({id:q.id,options:shuffle(q.options,random)}));
  }
  function grade(entries,answers,lookup){let correct=0,unanswered=0;for(const e of entries){if(!Object.hasOwn(answers,e.id))unanswered++;else if(answers[e.id]===lookup.get(e.id).answer)correct++;}return {correct,unanswered,answered:entries.length-unanswered,total:entries.length};}
  function validateSession(value,lookup,{maxQuestions=15}={}){
    if(!value||!Array.isArray(value.entries)||value.entries.length<1||value.entries.length>maxQuestions)return null;
    if(new Set(value.entries.map(e=>e?.id)).size!==value.entries.length)return null;
    for(const e of value.entries){if(!e||typeof e!=='object')return null;const q=lookup.get(e.id);if(!q||!Array.isArray(e.options)||e.options.length!==q.options.length||new Set(e.options).size!==q.options.length||e.options.some(x=>!q.options.includes(x)))return null;}
    const answers={};for(const e of value.entries){if(Object.hasOwn(value.answers||{},e.id)&&lookup.get(e.id).options.includes(value.answers[e.id]))answers[e.id]=value.answers[e.id];}
    return {entries:value.entries,answers,index:Number.isInteger(value.index)?Math.max(0,Math.min(value.index,value.entries.length-1)):0,finished:value.finished===true,level:['basic','beyond','mixed'].includes(value.level)?value.level:'mixed'};
  }
  const api={shuffle,cleanHistory,available,select,grade,validateSession};root.QuizCore=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
