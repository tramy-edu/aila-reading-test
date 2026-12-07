/* Teacher-only file: answer key, scoring and dashboard. Loaded only for the owner. */
var real=[],demoSubs=[],demoOn=false,showDemo=null;
var subs=[],marks={},view="dash",selId=null,loaded={s:false,m:false},wq=Promise.resolve();
var PLAB=["Passage 1 (B1)","Passage 2 (B1+)","Passage 3 (B2)","Passage 4 (B2)"];

function ansOf(s,q){var a=s.answers||{};var v=a[qk(q.n)];return v===undefined?null:v}
function override(s,q){var m=marks[s.id];if(!m)return null;var v=m[qk(q.n)];return typeof v==="number"?v:null}
function itemScore(s,q){if(q.t!=="sa")return autoItem(ansOf(s,q),q);var o=override(s,q);return o!==null?o:autoItem(ansOf(s,q),q)}
function totalSub(s){var t=0;Q.forEach(function(q){t+=itemScore(s,q)});return t}
function partSub(s,sa){var t=0;Q.forEach(function(q){if((q.t==="sa")===sa)t+=itemScore(s,q)});return t}
function needsReview(s,q){return q.t==="sa"&&ansOf(s,q)!==null&&autoItem(ansOf(s,q),q)===0&&override(s,q)===null}
function reviewCount(s){var c=0;Q.forEach(function(q){if(needsReview(s,q))c++});return c}
function bandOf(t){return t>=34?"34–40 Strong":t>=26?"26–33 Satisfactory":t>=18?"18–25 Developing":"0–17 Needs substantial support"}
function median(a){if(!a.length)return null;var b=a.slice().sort(function(x,y){return x-y}),m=Math.floor(b.length/2);return b.length%2?b[m]:(b[m-1]+b[m])/2}
function mean(a){return a.length?a.reduce(function(x,y){return x+y},0)/a.length:null}
function r1(x){return x===null?"–":(Math.round(x*10)/10).toString()}
function flagged(s){return s.used!==undefined&&s.used<20*60&&totalSub(s)>=36}
function facility(q){if(!subs.length)return null;var g=0;subs.forEach(function(s){g+=itemScore(s,q)});return{pct:g/subs.length*100,n:subs.length}}
function outcomePct(o){var g=0,m=0;subs.forEach(function(s){Q.forEach(function(q){if(q.o===o){g+=itemScore(s,q);m++}})});return m?g/m*100:null}
function passagePct(p){var g=0,m=0;subs.forEach(function(s){Q.forEach(function(q){if(q.p===p){g+=itemScore(s,q);m++}})});return m?g/m*100:null}
function unanswered(){var c=0,t=0;subs.forEach(function(s){Q.forEach(function(q){t++;if(ansOf(s,q)===null)c++})});return t?c/t*100:0}


/* ---------- sample data (clearly labelled, never saved) ---------- */
function makeDemo(){
 var seed=7;function rnd(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
 function gauss(){var u=0;for(var i=0;i<6;i++)u+=rnd();return (u-3)*1.4}
 var pb=[-1.2,-0.5,0.3,0.8],out=[];
 for(var i=0;i<27;i++){
  var th=gauss(),a={},last=(i===26);
  Q.forEach(function(q){
   var b=pb[q.p]+(q.t==="sa"?0.2:0)+(q.o==="O5"?0.3:0)+(q.o==="O3"?-0.1:0);
   var ok=last?(q.n!==13&&q.n!==33):(rnd()<1/(1+Math.exp(-(th-b)*1.3)));
   var blank=!last&&rnd()<(q.p===3?0.06:0.02)*(th<-0.5?2:1),v;
   if(blank)v=null;
   else if(q.t==="mc"){if(ok)v=String(q.k);else{var w=[0,1,2,3].filter(function(x){return x!==q.k});v=String(w[Math.floor(rnd()*3)])}}
   else if(q.t==="tf"){if(ok)v=q.k;else v=(q.k==="False")?"Not Given":(q.k==="Not Given"?"False":(rnd()<0.5?"False":"Not Given"))}
   else v=ok?q.a[0]:(rnd()<0.5?"I do not know":"technology");
   a[qk(q.n)]=v;
  });
  var used=last?13*60:Math.round((26+rnd()*32)*60);
  out.push({id:"demo-"+(i+1),code:"S"+(i<9?"0":"")+(i+1),cls:i%2?"Reading 1B":"Reading 1A",answers:a,used:used,decl:true,at:"sample"});
 }
 demoSubs=out;
}
function applyData(){demoOn=showDemo===null?real.length===0:showDemo;subs=demoOn?demoSubs:real}

/* ---------- charts ---------- */
function vbars(vals,labels,maxV,flags){
 var W=640,H=230,L=34,B=34,T=18,n=vals.length,bw=(W-L-10)/n,ch=H-B-T,fs=n>20?8:11,o='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Bar chart">';
 [0,0.5,1].forEach(function(f){var y=T+ch*(1-f);o+='<line x1="'+L+'" x2="'+W+'" y1="'+y+'" y2="'+y+'" stroke="var(--line)"/><text class="mu" x="'+(L-6)+'" y="'+(y+4)+'" font-size="11" text-anchor="end">'+Math.round(maxV*f)+'</text>'});
 vals.forEach(function(v,i){
  var h=v===null?0:ch*Math.min(v,maxV)/maxV,x=L+i*bw+bw*0.12,w=bw*0.76,y=T+ch-h;
  var col=flags&&flags[i]?'var(--amber)':'var(--pri)';
  o+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="2" fill="'+col+'"/>';
  if(n<=20)o+='<text x="'+(x+w/2)+'" y="'+(y-4)+'" font-size="'+fs+'" text-anchor="middle">'+(v===null?"–":Math.round(v))+'</text>';
  o+='<text class="mu" x="'+(x+w/2)+'" y="'+(H-14)+'" font-size="'+fs+'" text-anchor="middle">'+esc(labels[i])+'</text>';
 });
 return o+'</svg>';
}
function hbars(rows,thr){
 var W=640,rh=44,H=rows.length*rh+14,L=150,R=60,o='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Bar chart">';
 var aw=W-L-R;
 if(thr!=null){var tx=L+aw*thr/100;o+='<line x1="'+tx+'" x2="'+tx+'" y1="0" y2="'+(H-6)+'" stroke="var(--mut)" stroke-dasharray="4 4"/><text class="mu" x="'+tx+'" y="'+(H)+'" font-size="10" text-anchor="middle">'+thr+'% target</text>'}
 rows.forEach(function(r,i){
  var y=i*rh+8,w=r.v===null?0:aw*r.v/100,col=(thr!=null&&r.v!==null&&r.v<thr)?'var(--amber)':'var(--pri)';
  o+='<text x="0" y="'+(y+19)+'" font-size="13">'+esc(r.l)+'</text>';
  o+='<rect x="'+L+'" y="'+y+'" width="'+aw+'" height="24" rx="5" fill="var(--line)"/><rect x="'+L+'" y="'+y+'" width="'+w+'" height="24" rx="5" fill="'+col+'"/>';
  o+='<text x="'+(L+aw+8)+'" y="'+(y+18)+'" font-size="13" font-weight="700">'+(r.v===null?"–":Math.round(r.v)+"%")+'</text>';
 });
 return o+'</svg>';
}
function scatter(){
 var W=640,H=260,L=40,B=36,T=14,R=14,pw=W-L-R,ph=H-B-T,o='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Time versus score">';
 function X(m){return L+pw*Math.min(m,60)/60}function Y(v){return T+ph*(1-v/40)}
 o+='<rect x="'+X(0)+'" y="'+Y(40)+'" width="'+(X(20)-X(0))+'" height="'+(Y(36)-Y(40))+'" fill="var(--amber)" opacity="0.25"/>';
 o+='<text class="mu" x="'+(X(20)+6)+'" y="'+(Y(40)+14)+'" font-size="11">fast + very high: oral check zone</text>';
 [0,10,20,30,40].forEach(function(v){o+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="var(--line)"/><text class="mu" x="'+(L-6)+'" y="'+(Y(v)+4)+'" font-size="11" text-anchor="end">'+v+'</text>'});
 [0,15,30,45,60].forEach(function(m){o+='<text class="mu" x="'+X(m)+'" y="'+(H-18)+'" font-size="11" text-anchor="middle">'+m+'</text>'});
 o+='<text class="mu" x="'+(L+pw/2)+'" y="'+(H-2)+'" font-size="11" text-anchor="middle">minutes used</text>';
 subs.forEach(function(s){if(s.used===undefined)return;var f=flagged(s);
  o+='<circle cx="'+X(s.used/60)+'" cy="'+Y(totalSub(s))+'" r="6" fill="'+(f?'var(--amber)':'var(--pri)')+'" fill-opacity="0.75" stroke="var(--card)"><title>'+esc(s.code)+': '+totalSub(s)+'/40 in '+Math.round(s.used/60)+' min</title></circle>'});
 return o+'</svg>';
}

/* ---------- admin views ---------- */
function needN(){return subs.length<5}
function renderAdmin(){
 if(!isOwner||view==="preview")return;
 var A=$("admin"),h="";
 if(!loaded.s){A.innerHTML='<div class="card">Loading submissions…</div>';return}
 if(view==="dash")h=dashHTML();
 else if(view==="subs")h=subsHTML();
 else if(view==="report")h=reportHTML();
 else if(view==="defence")h=defenceHTML();
 var bn="";
 if(demoOn)bn='<div class="rule" style="margin-bottom:16px"><b>SAMPLE DATA: not real students</b>These 27 made-up students show what the charts look like. Nothing here is saved. Real submissions replace this automatically when the first student submits. <button id="demoOff" class="sec" style="margin-left:8px">Hide sample data</button></div>';
 else if(real.length&&view!=="report")bn='<p style="text-align:right;margin:0 0 8px"><button id="demoOn" class="sec">Show sample charts</button></p>';
 A.innerHTML=bn+h;
 bindAdmin();
}
function emptyHTML(){return '<div class="card"><h2>No submissions yet</h2><p>Share the student link (the page address without #admin). Each student enters a code and class, signs the declaration, and submits once. Results appear here live.</p><p class="mut">Only you (the teacher account) can read the submissions. Students can only write their own record.</p><button id="demoOn" class="sec">Show sample charts</button></div>'}
function kpi(v,l){return '<div class="kpi"><div class="v">'+esc(v)+'</div><div class="l">'+esc(l)+'</div></div>'}
function dashHTML(){
 if(!subs.length)return emptyHTML();
 var tots=subs.map(totalSub),times=subs.filter(function(s){return s.used!==undefined}).map(function(s){return s.used/60}),fl=subs.filter(flagged),rv=0;
 subs.forEach(function(s){rv+=reviewCount(s)});
 var h='<div class="kpis">'+kpi(subs.length,"Submissions")+kpi(r1(mean(tots))+" / 40","Mean score")+kpi(times.length?r1(median(times))+" min":"–","Median time used (of 60)")+kpi(fl.length,"Flagged for a short oral check")+kpi(r1(unanswered())+"%","Questions left blank")+kpi(rv,"Short answers to review")+'</div>';
 if(needN())h+='<div class="rule" style="margin-bottom:16px"><b>Small sample ('+subs.length+')</b>Item statistics need at least 5 students, and ideally 15–20 for the pilot. Treat charts as a first look.</div>';
 if(rv)h+='<div class="rule" style="margin-bottom:16px"><b>'+rv+' short answer(s) scored 0 automatically</b>Open “Submissions and scoring” and check whether any are acceptable answers. Your override replaces the automatic score.</div>';
 h+='<div class="charts">';
 var bins=[0,0,0,0,0,0,0,0,0],bl=["0–4","5–9","10–14","15–19","20–24","25–29","30–34","35–39","40"];
 tots.forEach(function(t){bins[Math.min(Math.floor(t/5),8)]++});
 h+='<div class="card"><h3>Score distribution (out of 40)</h3>'+vbars(bins,bl,Math.max.apply(null,bins.concat([1])),null)+'<p class="mut">Number of students in each score range.</p></div>';
 h+='<div class="card"><h3>Class skill profile</h3>'+hbars(Object.keys(OUT).map(function(k){return{l:OUT[k],v:outcomePct(k)}}),60)+'<p class="mut">% of points earned. Skills under 60% are amber and need follow-up teaching. Each skill has 4–16 items.</p></div>';
 h+='<div class="card"><h3>Passage difficulty (B1 → B2)</h3>'+hbars([0,1,2,3].map(function(p){return{l:PLAB[p],v:passagePct(p)}}),null)+'<p class="mut">The % correct should fall from Passage 1 to Passage 4. If it does not, check the passage level.</p></div>';
 var fac=Q.map(facility),fv=fac.map(function(f){return f?f.pct:null}),ff=fac.map(function(f){return !!f&&subs.length>=5&&(f.pct<20||f.pct>90)});
 h+='<div class="card"><h3>Item facility (% correct, Q1–Q40)</h3>'+vbars(fv,Q.map(function(q){return String(q.n)}),100,ff)+'<div class="leg"><span><i class="sw" style="background:var(--pri)"></i>20–90%: acceptable</span><span><i class="sw" style="background:var(--amber)"></i>under 20% or over 90%: check the item</span></div></div>';
 h+='<div class="card"><h3>Time used vs. score</h3>'+scatter()+'<p class="mut">Each dot is a student; hover for the code. Amber dots finished in under 20 minutes with 36 or more points. This is a prompt for a friendly oral check, never proof of AI use.</p></div>';
 h+='</div><div class="gap"></div>';
 h+='<div class="card"><h3>Multiple-choice distractor analysis (students per option)</h3>'+distractorHTML()+'</div>';
 h+='<div class="card"><h3>True / False / Not Given responses</h3>'+tfHTML()+'</div>';
 return h;
}
function distractorHTML(){
 var h='<table><tr><th>Q</th><th>A</th><th>B</th><th>C</th><th>D</th><th>Blank</th><th>Note</th></tr>';
 Q.filter(function(q){return q.t==="mc"}).forEach(function(q){
  var c=[0,0,0,0],b=0;subs.forEach(function(s){var v=ansOf(s,q);if(v===null)b++;else c[Number(v)]++});
  var notes=[];c.forEach(function(x,i){if(i!==q.k&&x===0&&subs.length>=10)notes.push("Option "+"ABCD"[i]+" never chosen: replace")});
  if(subs.length>=5&&c[q.k]/subs.length<0.2)notes.push("Key chosen by under 20%: recheck");
  h+='<tr><td>'+q.n+'</td>'+c.map(function(x,i){return '<td>'+(i===q.k?'<b>'+x+' ✓ key</b>':x)+'</td>'}).join("")+'<td>'+b+'</td><td>'+(notes.length?'<span class="tag res-warn">'+esc(notes.join("; "))+'</span>':'')+'</td></tr>'});
 return h+'</table>';
}
function tfHTML(){
 var h='<table><tr><th>Q</th><th>Key</th><th>True</th><th>False</th><th>Not Given</th><th>Blank</th></tr>';
 Q.filter(function(q){return q.t==="tf"}).forEach(function(q){
  var c={"True":0,"False":0,"Not Given":0},b=0;subs.forEach(function(s){var v=ansOf(s,q);if(v===null)b++;else c[v]++});
  h+='<tr><td>'+q.n+'</td><td>'+q.k+'</td>'+["True","False","Not Given"].map(function(k){return '<td>'+(k===q.k?'<b>'+c[k]+' ✓</b>':c[k])+'</td>'}).join("")+'<td>'+b+'</td></tr>'});
 return h+'</table><p class="mut">Large counts in the wrong column (especially False vs. Not Given) mean the strategy needs reteaching.</p>';
}
function subsHTML(){
 if(!subs.length)return emptyHTML();
 var rows=subs.slice().sort(function(a,b){return String(a.code).localeCompare(String(b.code))});
 var h='<div class="card"><h3>Submissions</h3><table><tr><th>Code</th><th>Class</th><th>MC + T/F/NG (/32)</th><th>Short (/8)</th><th>Total (/40)</th><th>Minutes</th><th>Check</th><th></th></tr>';
 rows.forEach(function(s){var rc=reviewCount(s);
  h+='<tr class="'+(s.id===selId?'sel':'')+'"><td>'+esc(s.code)+'</td><td>'+esc(s.cls)+'</td><td>'+partSub(s,false)+'</td><td>'+partSub(s,true)+(rc?' <span class="tag res-warn">'+rc+' to review</span>':'')+'</td><td>'+totalSub(s)+' · '+esc(bandOf(totalSub(s)))+'</td><td>'+(s.used!==undefined?Math.round(s.used/60):'–')+'</td><td>'+(flagged(s)?'<span class="tag res-warn">oral check</span>':'')+'</td><td><button class="sec" data-sel="'+esc(s.id)+'">Review answers</button></td></tr>'});
 h+='</table></div>';
 var s=subs.filter(function(x){return x.id===selId})[0];
 if(s){
  h+='<div class="card"><h3>Short answers: '+esc(s.code)+' ('+esc(s.cls)+')</h3><div class="rule"><b>Human decision</b>Short answers are scored 1 or 0 automatically against accepted answers. You decide: choose 1 or 0 to override, or Auto to keep the automatic score. Spelling slips are acceptable if the word is clear.</div>';
  Q.filter(function(q){return q.t==="sa"}).forEach(function(q){
   var a=ansOf(s,q),ov=override(s,q),au=autoItem(a,q);
   h+='<div class="q"><div class="qt">Q'+q.n+'. '+esc(q.q)+' <span class="tag">'+q.o+'</span></div><div style="padding:8px 10px;border:1px dashed var(--line);border-radius:8px;min-height:38px">'+(a?esc(a):'<span class="mut">No answer</span>')+' <span class="tag '+(au?'res-ok':'res-bad')+'">auto: '+au+'</span></div><div class="key">Accepted: '+esc(q.m)+'</div><div class="sc" role="radiogroup" aria-label="Score Q'+q.n+'">'+
   [["auto","Auto"],["0","0"],["1","1"]].map(function(o){var on=(o[0]==="auto"&&ov===null)||(ov!==null&&String(ov)===o[0]);return '<label><input type="radio" name="m'+q.n+'" data-q="'+q.n+'" value="'+o[0]+'"'+(on?' checked':'')+'> '+o[1]+'</label>'}).join("")+'</div></div>'});
  h+='</div>';
 }
 return h;
}
function revisionList(){
 var L=[];
 if(needN()){L.push("Collect at least 5 submissions (ideally 15–20) before deciding revisions.");return L}
 Q.forEach(function(q){var f=facility(q);if(!f)return;
  if(f.pct<20)L.push("Q"+q.n+": only "+Math.round(f.pct)+"% correct. Check wording and level before changing difficulty.");
  if(f.pct>90)L.push("Q"+q.n+": "+Math.round(f.pct)+"% correct. Too easy to separate students; consider a stronger distractor.")});
 if(subs.length>=10)Q.filter(function(q){return q.t==="mc"}).forEach(function(q){
  [0,1,2,3].forEach(function(i){if(i===q.k)return;var c=0;subs.forEach(function(s){if(String(ansOf(s,q))===String(i))c++});if(c===0)L.push("Q"+q.n+": option "+"ABCD"[i]+" was never chosen. Replace this distractor.")})});
 var bad=0,tot=0;subs.forEach(function(s){Q.forEach(function(q){if(q.t!=="tf")return;var v=ansOf(s,q);if(v!==null){tot++;if(v!==q.k&&(v==="False"||v==="Not Given")&&(q.k==="False"||q.k==="Not Given"))bad++}})});
 if(tot&&bad/tot>=0.15)L.push("False vs. Not Given confusion in "+Math.round(bad/tot*100)+"% of True/False/Not Given answers. Reteach this strategy and check statement wording.");
 var pp=[0,1,2,3].map(passagePct);if(pp[0]!==null&&pp[3]!==null&&pp[3]>=pp[0])L.push("Passage 4 is not harder than Passage 1 ("+Math.round(pp[3])+"% vs. "+Math.round(pp[0])+"%). Check the passage level.");
 var rv=0;subs.forEach(function(s){rv+=reviewCount(s)});if(rv>0)L.push(rv+" short answers scored 0 are unreviewed. Add acceptable alternatives to the accepted-answer lists.");
 var ub=unanswered();if(ub>10)L.push(Math.round(ub)+"% of questions were left blank. Check timing: 40 questions in 60 minutes may be too tight.");
 var tm=subs.filter(function(s){return s.used!==undefined}).map(function(s){return s.used/60});if(tm.length&&median(tm)>=58)L.push("Median time is "+r1(median(tm))+" minutes. Consider shortening a passage or extending time.");
 Object.keys(OUT).forEach(function(k){var p=outcomePct(k);if(p!==null&&p<60)L.push(OUT[k]+": class at "+Math.round(p)+"%. Plan targeted practice.")});
 L.push("Have a second person confirm the accepted-answer lists and the keys, then build Form B.");
 return L;
}
function reportText(){
 var tots=subs.map(totalSub),times=subs.filter(function(s){return s.used!==undefined}).map(function(s){return s.used/60}),fl=subs.filter(flagged);
 var L=[(demoOn?"*** SAMPLE DATA, NOT REAL STUDENTS ***":"PILOT REPORT DATA")+": B1–B2 Reading Placement Test (4 passages, 40 questions, 60 minutes)","Generated: "+new Date().toISOString().slice(0,10),"",
 "1. Participants and results","Submissions: "+subs.length,"Mean score: "+r1(mean(tots))+" / 40","Median score: "+r1(median(tots))+" / 40","Median time: "+(times.length?r1(median(times))+" min":"–"),"Questions left blank: "+r1(unanswered())+"%","",
 "2. Passage difficulty (% correct)"];
 [0,1,2,3].forEach(function(p){var v=passagePct(p);L.push("  "+PLAB[p]+": "+(v===null?"–":Math.round(v)+"%"))});
 L.push("","3. Skill profile (% of points)");
 Object.keys(OUT).forEach(function(k){var p=outcomePct(k);L.push("  "+OUT[k]+": "+(p===null?"–":Math.round(p)+"%"))});
 L.push("","4. Item facility (% correct)");
 Q.forEach(function(q){var f=facility(q);L.push("  Q"+q.n+" ("+q.o+"): "+(f?Math.round(f.pct)+"%":"–"))});
 L.push("","5. Integrity indicators","Signed declarations: "+subs.filter(function(s){return s.decl}).length+" of "+subs.length,"Flagged for oral check (under 20 min and 36+ of 40): "+fl.length+" (a prompt for conversation, not proof)","",
 "6. Revision decisions");
 revisionList().forEach(function(x){L.push("  - "+x)});
 L.push("","Final scoring decisions are made by the teacher.");
 return L.join("\n");
}
function reportHTML(){
 var h='<div class="card"><h2>Final assignment: pilot and evidence data</h2><p class="mut">Live from student submissions. Paste into section K (pilot) and the reflection of your report.</p>';
 if(!subs.length)return h+'</div>'+emptyHTML();
 h+='<pre class="rep">'+esc(reportText())+'</pre><button id="copyRep">Copy report data</button></div>';
 return h;
}
function defenceHTML(){
 var fl=subs.filter(flagged),times=subs.filter(function(s){return s.used!==undefined}).map(function(s){return s.used/60});
 function ev(t){return '<div class="ev"><b>Evidence from your data:</b> '+t+'</div>'}
 var weak=Object.keys(OUT).filter(function(k){var p=outcomePct(k);return p!==null&&p<60}).map(function(k){return OUT[k]});
 var pp=[0,1,2,3].map(passagePct);
 var d='<div class="card"><h2>Oral defence: the 5 required questions</h2><p class="mut">Answers to rehearse, with live evidence once students have taken the test.</p></div>';
 var QA=[
 ["1. What is your construct?","B1–B2 academic reading comprehension: main ideas, details, vocabulary in context, stated vs. unsupported information, simple inference. Four passages rising from B1 to B2, 40 questions, 60 minutes. Not writing, speaking, or reading with AI.",
  subs.length?esc(subs.length+" submissions; passage difficulty "+pp.map(function(v){return v===null?"–":Math.round(v)+"%"}).join(" → ")+"; skills under 60%: "+(weak.length?weak.join(", "):"none")+"."):"no submissions yet."],
 ["2. Why is AI prohibited for students?","The claim is independent reading, and AI could complete all 40 questions. Student use would make scores uninterpretable. AI is embedded on the teacher side (drafting, error-pattern suggestions), always verified by the teacher.",
  esc("each student signs a declaration before starting: "+subs.filter(function(s){return s.decl}).length+" of "+subs.length+" signed.")],
 ["3. What evidence shows the learner, not the tool, performed?","Product: supervised answers. Process: time used, blanks, annotated paper passages, invigilator notes. Judgement: the teacher reviews the short answers and decides; a short oral check follows any score that looks out of line.",
  subs.length?esc("median time "+(times.length?r1(median(times))+" min":"–")+", "+fl.length+" student(s) flagged for a friendly oral check (fast and very high), "+r1(unanswered())+"% blanks."):"no submissions yet."],
 ["4. What is the most serious validity or fairness risk?","Covert AI or translation use on a personal device, which supervision reduces but cannot remove; and time pressure (40 questions in 60 minutes) that may affect slower readers. Mitigation: layered integrity, oral check, accessibility adjustments that keep the construct.",
  subs.length?esc("flag rate "+Math.round(fl.length/subs.length*100)+"%; median time "+(times.length?r1(median(times))+" min":"–")+" of 60; blanks "+r1(unanswered())+"%."):"no submissions yet."],
 ["5. What would you revise after piloting?","Passage level, weak distractors, accepted-answer lists, timing; build Form B.",
  subs.length?"<ul class=\"clean\">"+revisionList().map(function(x){return "<li>"+esc(x)+"</li>"}).join("")+"</ul>":"no submissions yet."]];
 QA.forEach(function(x){d+='<div class="card"><h3>'+esc(x[0])+'</h3><p>'+esc(x[1])+'</p>'+ev(x[2])+'</div>'});
 return d;
}
function bindAdmin(){
 document.querySelectorAll("#admin [data-sel]").forEach(function(b){b.addEventListener("click",function(){selId=b.getAttribute("data-sel");renderAdmin();var c=$("admin").querySelectorAll(".card");if(c[1])c[1].scrollIntoView({behavior:"smooth"})})});
 document.querySelectorAll("#admin input[data-q]").forEach(function(r){r.addEventListener("change",function(){saveMark(selId,r.getAttribute("data-q"),r.value==="auto"?null:Number(r.value))})});
 var d1=$("demoOff");if(d1)d1.addEventListener("click",function(){showDemo=false;applyData();renderAdmin()});
 var d2=$("demoOn");if(d2)d2.addEventListener("click",function(){showDemo=true;applyData();renderAdmin()});
 var c=$("copyRep");if(c)c.addEventListener("click",function(){var s=reportText();try{navigator.clipboard.writeText(s).then(function(){toast("Report data copied")},function(){toast("Select the text and copy it")})}catch(e){toast("Select the text and copy it")}});
}
function saveMark(id,n,v){
 if(demoOn){toast("Sample data: not saved");return}
 if(!db||!id)return;
 var cur=Object.assign({},marks[id]||{});
 if(v===null)delete cur[qk(n)];else cur[qk(n)]=v;
 marks[id]=cur;
 wq=wq.then(function(){return db.doc("marks/"+id).set(cur)}).then(function(){toast("Saved");renderAdmin()},function(e){toast("Not saved: "+(e&&e.code||"error"))});
}
function setView(v){
 view=v;
 document.querySelectorAll("#nav .tab").forEach(function(b){b.setAttribute("aria-pressed",String(b.getAttribute("data-v")===v))});
 if(v==="preview"){openStart(true);return}
 clearInterval(tick);["start","testView","done","prog","timer"].forEach(function(i){show(i,false)});
 show("admin",true);renderAdmin();
}
function adminStart(){
 makeDemo();applyData();
 show("nav",true);
 document.querySelectorAll("#nav .tab").forEach(function(b){b.addEventListener("click",function(){setView(b.getAttribute("data-v"))})});
 if(db){
  var to=setTimeout(function(){if(!loaded.s){loaded.s=true;renderAdmin();toast("Data is slow to load")}},10000);
  db.collection("submissions").onSnapshot(function(s){clearTimeout(to);real=s.docs.map(function(d){return Object.assign({id:d.id},d.data())});applyData();loaded.s=true;renderAdmin()},function(){loaded.s=true;renderAdmin()});
  db.collection("marks").onSnapshot(function(s){var m={};s.docs.forEach(function(d){m[d.id]=d.data()});marks=m;loaded.m=true;renderAdmin()},function(){});
 }else{loaded.s=true}
 setView("dash");
}
