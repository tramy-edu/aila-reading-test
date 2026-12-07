/* Answer key, scoring and learning feedback. Loaded after a student submits, and for the teacher. */
var KEYS={1:1,2:1,3:0,4:1,5:2,6:"True",7:"False",8:"Not Given",
11:3,12:2,13:0,14:3,15:2,16:"True",17:"Not Given",18:"False",
21:0,22:3,23:1,24:2,25:0,26:"True",27:"False",28:"Not Given",
31:3,32:1,33:2,34:0,35:3,36:"True",37:"Not Given",38:"False"};
var ACC={9:["social media","notifications","online games","games","entertainment websites","entertainment"],
10:["critical thinking"],
19:["seven to nine","7 to 9","7-9","between seven and nine","seven and nine"],
20:["brain"],
29:["visual","visual difficulties"],
30:["habits","reading habits"],
39:["railway lines","railway line","railways","railway"],
40:["two thirds","two-thirds","2/3","two third"]};
var MODEL={9:"Social media notifications / online games / entertainment websites (any one)",10:"critical thinking",
19:"seven to nine (hours)",20:"brain",29:"visual (difficulties)",30:"habits",39:"railway lines",40:"two thirds"};
Q.forEach(function(q){if(KEYS[q.n]!==undefined)q.k=KEYS[q.n];if(ACC[q.n])q.a=ACC[q.n];if(MODEL[q.n])q.m=MODEL[q.n]});

function norm(s){return String(s==null?"":s).toLowerCase().replace(/[–—]/g,"-").replace(/[^a-z0-9\/\- ]/g," ").replace(/\s+/g," ").trim()}
function matchSA(v,q){if(v===null||v===undefined)return false;var t=norm(v);if(!t)return false;return q.a.some(function(a){var n=norm(a);return t===n||(" "+t+" ").indexOf(" "+n+" ")>=0})}
function autoItem(v,q){if(v===null||v===undefined)return 0;if(q.t==="mc")return Number(v)===q.k?1:0;if(q.t==="tf")return v===q.k?1:0;return matchSA(v,q)?1:0}
function autoOf(a){var t=0;Q.forEach(function(q){t+=autoItem(a[q.n],q)});return t}

/* ---------- learning content for students ---------- */
var LEARN=[
{vocab:[["flexibility","tính linh hoạt"],["access","truy cập, tiếp cận"],["independent learning","học tập tự chủ"],["immediate feedback","phản hồi tức thì"],["recognize (a mistake)","nhận ra (một lỗi)"],["distraction","sự xao nhãng"],["concentration","sự tập trung"],["reliable","đáng tin cậy"],["misleading","gây hiểu lầm"],["evaluate","đánh giá"],["challenge","thách thức"],["responsible for","chịu trách nhiệm về"]],
 gram:[["Present perfect (have/has + past participle)","Use it for a change in the past that matters now. Dùng cho thay đổi trong quá khứ còn liên quan hiện tại.","Technology has become an important part of university education."],
 ["Modal verbs can / may","can = ability or possibility; may = less certain possibility. can = khả năng; may = có thể (ít chắc chắn hơn).","Social media notifications, online games, and entertainment websites may interrupt students."],
 ["Linking words: however, nevertheless, as a result, therefore","Use them to show contrast or result between sentences. Dùng để nối ý tương phản hoặc kết quả.","However, technology also creates several challenges."],
 ["Gerund (-ing) as the subject","A verb + -ing can be the subject of a sentence. Danh động từ có thể làm chủ ngữ.","Spending too much time using digital devices can make it difficult for students to maintain concentration."]]},
{vocab:[["memory","trí nhớ"],["long-term","dài hạn"],["sort (information)","sắp xếp, phân loại (thông tin)"],["anxious","lo lắng"],["recommend","khuyên, đề xuất"],["routine","nếp sinh hoạt, thói quen"],["stable","ổn định"],["alert","tỉnh táo"],["workshop","buổi thực hành, hội thảo nhỏ"],["revision","sự ôn tập"],["last-minute","vào phút chót"],["perform","thể hiện, đạt kết quả"]],
 gram:[["Comparatives (more/less + adjective, adjective-er, than)","Compare two things or groups. So sánh hai đối tượng.","Students who sleep after studying are more likely to remember what they have learned than students who stay awake."],
 ["Present simple for general facts","Use it for things that are generally true. Dùng cho sự thật hiển nhiên.","It sorts the information received during the day and stores important details in long-term memory."],
 ["Reason and purpose: because, since, so that","because / since give a reason; so that gives a purpose. because/since = lý do; so that = mục đích.","…keeping regular times for going to bed… because the body works best with a stable routine."],
 ["Present perfect with have started / have moved","Use it for recent changes. Dùng cho thay đổi gần đây.","Some universities have started to respond to these findings."]]},
{vocab:[["medium (plural: media)","phương tiện"],["orientation","sự định hướng"],["scroll","cuộn (trang)"],["shallow","nông, hời hợt"],["concentrated","tập trung cao độ"],["inferior","kém hơn"],["adequate","đủ, phù hợp"],["deliberate","có chủ ý"],["vary","khác nhau, thay đổi"],["considerably","đáng kể"],["interruption","sự gián đoạn"],["mental map","hình dung tổng thể trong đầu"]],
 gram:[["Contrast linkers: yet, however, by contrast, although","Show that two ideas differ. Dùng để nối hai ý tương phản.","Paper, by contrast, tends to be associated with slower, more concentrated reading, although this is partly a matter of habit."],
 ["tend to + passive infinitive","Describes a general tendency; passive verbs focus on the thing, not the person. Chỉ xu hướng chung, dạng bị động.","Paper… tends to be associated with slower, more concentrated reading."],
 ["It would be a mistake to + verb","would softens an evaluation or opinion. would làm câu nhận định nhẹ nhàng hơn.","It would be a mistake, however, to conclude that digital reading is inferior."],
 ["Participle (-ing) clauses","Add extra action or result without a new subject. Thêm hành động hoặc kết quả mà không cần chủ ngữ mới.","Many people read on screens in a hurry, scanning headlines and jumping between tabs."],
 ["Relative clauses: that, which","Add information about a noun. Bổ sung thông tin cho danh từ.","…a clear beginning, middle and end that the reader can feel in their hands, which helps them to build a mental map of the text."]]},
{vocab:[["urban","thuộc đô thị"],["population","dân số"],["resident","cư dân"],["planner","nhà quy hoạch"],["pollution","ô nhiễm"],["flooding","ngập lụt"],["preserve","bảo tồn"],["affordable","giá phải chăng"],["neighbourhood","khu dân cư"],["convert","chuyển đổi"],["vegetation","thảm thực vật"],["unintended consequence","hệ quả ngoài ý muốn"]],
 gram:[["Passive with expect: is expected to + verb","Report what people predict. Dùng để nói điều được dự đoán.","Around two thirds of the world’s population is expected to live in cities."],
 ["Linkers: meanwhile, although, therefore, however","Connect ideas in time, contrast or result. Nối ý theo thời gian, tương phản hoặc kết quả.","Studies indicate that time spent near greenery is linked to lower stress and better mood, although it is difficult to prove that nature alone causes these effects."],
 ["Gerunds after such as / prepositions","After such as and prepositions use verb + -ing. Sau such as và giới từ dùng V-ing.","…such as planting vegetation on the roofs of buildings, converting unused railway lines into walking routes, and encouraging residents…"],
 ["Comparatives and superlatives","Compare and show the highest degree. So sánh hơn và so sánh nhất.","New parks should be placed where they are needed most, not simply where land is cheapest."],
 ["Result with -ing clause","An -ing clause can show a result. Mệnh đề V-ing chỉ kết quả.","Property prices may rise, forcing long-term residents to move away."]]}];

/* ---------- personal feedback ---------- */
function levelOf(pp,total){
 if(pp[0]<50)return{code:"Below B1",txt:"Start with simpler B1 reading. Study the vocabulary and grammar for Passage 1 first."};
 var c="B1",t="Place in a B1 reading course. Work on the weaker skills below.";
 if(pp[1]>=60){c="B1+";t="Place at upper B1. Add longer texts and the Passage 2 grammar."}
 if(pp[1]>=60&&pp[2]>=60){c="B2 (emerging)";t="Place at lower B2. Practise inference and the Passage 3 grammar."}
 if(pp[1]>=60&&pp[2]>=60&&pp[3]>=60&&total>=32){c="B2";t="Place at B2. Extend with longer authentic academic texts."}
 if(pp[1]<60&&(pp[2]>=60||pp[3]>=60))t+=" Your scores are uneven across the passages, so your teacher will review your placement.";
 return{code:c,txt:t};
}
function mastery(p){return p>=70?"Secure":p>=40?"Developing":"Needs work"}
function ansText(q,v){if(v===null||v===undefined||v==="")return "no answer";if(q.t==="mc")return "ABCD"[Number(v)];return String(v)}
function keyText(q){if(q.t==="mc")return "ABCD"[q.k]+". "+q.c[q.k];if(q.t==="tf")return q.k;return q.m}
function feedbackData(a){
 var pts=[0,0,0,0],oc={},om={},total=0;
 Object.keys(OUT).forEach(function(k){oc[k]=0;om[k]=0});
 Q.forEach(function(q){var s=autoItem(a[q.n],q);pts[q.p]+=s;total+=s;oc[q.o]+=s;om[q.o]++});
 var pp=pts.map(function(x){return x/10*100});
 return{pts:pts,pp:pp,total:total,oc:oc,om:om,level:levelOf(pp,total)};
}
function feedbackText(a){
 var d=feedbackData(a),L=["B1–B2 Reading Placement Test: my result","Score: "+d.total+" / 40","Suggested level (provisional): "+d.level.code];
 PS.forEach(function(p,i){L.push("Passage "+(i+1)+" ("+p.lv+"): "+d.pts[i]+"/10 – "+mastery(d.pp[i]))});
 return L.join("\n");
}
function renderFeedback(a,saveNote){
 var d=feedbackData(a),h='';
 h+='<div class="card" style="margin-top:12px"><h2>Your result</h2><p style="font-size:34px;font-weight:800;color:var(--pri);margin:0">'+d.total+' / 40</p>'+
  '<p><b>Suggested starting level: '+esc(d.level.code)+'</b><br>'+esc(d.level.txt)+'</p>'+
  '<p class="mut">This is a provisional placement suggestion from one short test. It is not a CEFR certificate. Your teacher makes the final placement decision.</p>'+(saveNote?'<div class="rule" style="margin-top:8px">'+esc(saveNote)+'</div>':'')+'</div>';
 h+='<div class="card"><h3>Your reading skills</h3>'+Object.keys(OUT).map(function(k){var p=d.om[k]?d.oc[k]/d.om[k]*100:0;return '<div style="margin:8px 0"><div style="display:flex;justify-content:space-between"><span>'+esc(OUT[k])+'</span><b>'+d.oc[k]+' / '+d.om[k]+'</b></div><div class="bar"><i style="width:'+p+'%"></i></div></div>'}).join("")+'</div>';
 PS.forEach(function(p,i){
  var m=mastery(d.pp[i]),open=m!=="Secure",L=LEARN[i];
  var miss=Q.filter(function(q){return q.p===i&&autoItem(a[q.n],q)===0});
  h+='<details class="card"'+(open?' open':'')+'><summary style="cursor:pointer;font-weight:700;font-size:17px">Passage '+(i+1)+': '+esc(p.title)+' <span class="tag">'+p.lv+'</span> · '+d.pts[i]+'/10 · <span class="tag '+(m==="Secure"?'res-ok':m==="Developing"?'res-warn':'res-bad')+'">'+m+'</span></summary>';
  h+='<h3 style="margin-top:12px">Vocabulary for this topic</h3><table><tr><th>Word</th><th>Meaning (Tiếng Việt)</th></tr>'+L.vocab.map(function(v){return '<tr><td><b>'+esc(v[0])+'</b></td><td>'+esc(v[1])+'</td></tr>'}).join("")+'</table>';
  h+='<h3 style="margin-top:12px">Grammar to study</h3>'+L.gram.map(function(g){return '<div style="margin:8px 0"><b>'+esc(g[0])+'</b><br><span class="mut">'+esc(g[1])+'</span><br><i>“'+esc(g[2])+'”</i></div>'}).join("");
  h+='<h3 style="margin-top:12px">Questions to review</h3>'+(miss.length?'<table><tr><th>Q</th><th>Skill</th><th>Your answer</th><th>Correct answer</th></tr>'+miss.map(function(q){return '<tr><td>'+q.n+'</td><td>'+esc(OUT[q.o])+'</td><td>'+esc(ansText(q,a[q.n]))+'</td><td>'+esc(keyText(q))+'</td></tr>'}).join("")+'</table>':'<p>All correct. Well done.</p>');
  h+='</details>';
 });
 h+='<div class="card"><button id="copyMine">Copy my result</button> <span class="mut">Send it to your teacher if it was not saved.</span></div>';
 return h;
}
