#!/usr/bin/env node
// Second question sets for stories (see public/story-variants.js).   node scripts/add-second-sets.js [--apply]
// Reads scripts/second-sets/*.js  ({ storyId: [[question, CORRECT answer, wrong1, wrong2, wrong3, explanation] x 5] }), checks every question
// (skill stem recognised, correct answer not clearly the longest, no repeat of a set-1 question), puts the correct answer in a balanced but
// scrambled position, and with --apply writes them into public/stories.js as `set: 2` questions after the originals (re-running replaces them).
// Afterwards run `npm run build:data` (the skill tags in stories-meta.js) and `npm run check`.
const fs=require('fs'),path=require('path'),vm=require('vm');
const S=__dirname+'/second-sets', root=path.join(__dirname,'..','public')+'/';
const APPLY=process.argv.includes('--apply');
const SR=require(root+'skill-report.js');
const data={};fs.readdirSync(S).filter(f=>/\.js$/.test(f)).sort().forEach(f=>Object.assign(data,require(S+'/'+f)));
let src=fs.readFileSync(root+'stories.js','utf8');
const c={};vm.runInNewContext(src+';this.S=STORIES',c);
function rng(seed){let h=2166136261;for(const ch of seed){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return((h>>>0)%100000)/100000;};}
const problems=[],stat={pos:[0,0,0,0],longest:0,total:0,codes:{}};
const bad=(id,i,m)=>problems.push(id+' Q'+(i+1)+': '+m);
const out={};
Object.keys(data).sort().forEach(id=>{
  const st=c.S.find(s=>s.id===id); if(!st){bad(id,0,'no such story');return;}
  const items=data[id]; if(items.length!==5) bad(id,0,'needs 5 questions, has '+items.length);
  const r=rng(id+(process.env.SALT||'')); const perm=[0,1,2,3].sort(()=>r()-0.5); const posList=[...perm,perm[Math.floor(r()*4)]].sort(()=>r()-0.5);
  const existing=new Set(st.questions.filter(q=>!q.set).map(q=>q.question));
  out[id]=items.map((it,i)=>{
    const [q,correct,w1,w2,w3,expl]=it; const wr=[w1,w2,w3];
    if(!q||!correct||wr.some(x=>!x)||!expl) bad(id,i,'missing field');
    if(new Set([correct,...wr]).size!==4) bad(id,i,'options not distinct');
    if(existing.has(q)) bad(id,i,'same question as set 1');
    const pos=posList[i]; const wo=wr.slice().sort(()=>r()-0.5); const options=wo.slice(); options.splice(pos,0,correct);
    const lens=options.map(o=>o.length); const others=lens.filter((l,j)=>j!==pos), second=Math.max(...others); if(lens[pos]>second) stat.longest++; if(lens[pos]-second>=Math.max(6,0.15*lens[pos])) bad(id,i,'correct answer is clearly the longest ('+lens.join('/')+', correct is #'+(pos+1)+')');
    const code=SR.codeFor(q); stat.codes[code]=(stat.codes[code]||0)+1; stat.pos[pos]++; stat.total++;
    if(q.length>130) bad(id,i,'question too long');
    return {question:q,options,correctIndex:pos,explanation:expl,set:2,_code:code};
  });
});
console.log('stories:',Object.keys(out).length,'questions:',stat.total,'positions A-D:',stat.pos.join('/'),'skill codes:',JSON.stringify(stat.codes));
if(process.env.SHOWCODES) Object.keys(out).forEach(id=>console.log(id,out[id].map(q=>q._code).join('')));
if(problems.length){console.log('PROBLEMS ('+problems.length+'):\n  '+problems.join('\n  '));}
if(APPLY){ if(problems.length){console.log('not applying: fix problems first');process.exit(1);}
  const q1=s=>JSON.stringify(s);
  Object.keys(out).forEach(id=>{
    let json=false, at=src.indexOf("\n    id: '"+id+"',");
    if(at<0){ at=src.indexOf('\n    "id": "'+id+'",'); json=true; }
    if(at<0) throw new Error('id not found '+id);
    const qKey=json?'"questions"':'questions';
    const qs=src.indexOf('\n    '+qKey+': [\n',at); const nextId=src.indexOf(json?'\n    "id": "':"\n    id: '",at+10);
    if(qs<0||(nextId>0&&qs>nextId)) throw new Error('questions block not found '+id);
    const end=src.indexOf('\n    ]',qs+10); if(end<0) throw new Error('end not found '+id);
    const marker='\n      // ── set 2: alternate questions ──';
    const mk=src.indexOf(marker,qs); const cut=(mk>0&&mk<end)?mk:end;
    const head=src.slice(0,cut).replace(/,?\s*$/,'');
    const k=n=>json?'"'+n+'"':n;
    const block=out[id].map(q=>`      {\n        ${k('question')}: ${q1(q.question)},\n        ${k('options')}: [\n${q.options.map(o=>'          '+q1(o)).join(',\n')}\n        ],\n        ${k('correctIndex')}: ${q.correctIndex},\n        ${k('explanation')}: ${q1(q.explanation)},\n        ${k('set')}: 2\n      }`).join(',\n');
    src=head+',\n'+marker.slice(1)+'\n'+block+src.slice(end);
  });
  fs.writeFileSync(root+'stories.js',src);
  const c2={};vm.runInNewContext(src+';this.S=STORIES',c2);
  Object.keys(out).forEach(id=>{const s=c2.S.find(x=>x.id===id);if(s.questions.length!==10||s.questions.slice(5).some(q=>q.set!==2))throw new Error('verify failed '+id)});
  console.log('applied to stories.js');
}
