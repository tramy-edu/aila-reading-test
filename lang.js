/* Vocabulary and Grammar placement test: items, key and scoring. s = V (vocabulary) or G (grammar); t = tier 0 (B1), 1 (B1+), 2 (B2). */
function L(n,t,s,q,c,k){return{n:n,t:t,s:s,q:q,c:c,k:k}}
var LQ=[
L(1,0,"V","She has a very ______ personality, so she makes friends easily.",["narrow","ancient","outgoing","rough"],2),
L(2,0,"V","The film was so ______ that I almost fell asleep.",["tedious","thrilling","hilarious","stunning"],0),
L(3,0,"V","Please ______ your seat belt before the car starts.",["tie","fasten","lock","join"],1),
L(4,0,"V","Rising prices will ______ many low-income families.",["afford","offer","defect","affect"],3),
L(5,0,"V","He ______ his job when the company closed down.",["lost","missed","failed","dropped"],0),
L(6,1,"V","The teacher asked us to ______ the main points of the article.",["shorten","summarise","subtract","repeat"],1),
L(7,1,"V","Her ______ to learn English impressed everyone.",["direction","discussion","determination","decoration"],2),
L(8,1,"V","We have to ______ with this problem before it gets worse.",["deal","solve","fix","handle"],0),
L(9,1,"V","The hotel was ______ expensive, so we looked for another one.",["hardly","barely","extremely","nearly"],2),
L(10,1,"V","I would like to ______ for the job advertised in the newspaper.",["ask","apply","request","demand"],1),
L(11,2,"V","The government plans to ______ new laws to protect the environment.",["introduce","intrude","invent","involve"],0),
L(12,2,"V","Scientists have ______ a link between diet and mood.",["stretched","repaired","established","constructed"],2),
L(13,2,"V","His explanation was so ______ that nobody believed him.",["widespread","far-fetched","down-to-earth","well-known"],1),
L(14,2,"V","The mayor promised to ______ air pollution in the city.",["pack","lend","pour","tackle"],3),
L(15,2,"V","Despite the ______ weather, the match went ahead.",["ample","adjacent","abundant","adverse"],3),
L(16,0,"G","If I ______ more money, I would buy a bigger house.",["have","had","will have","would have"],1),
L(17,0,"G","She has lived in this city ______ 2015.",["for","since","from","during"],1),
L(18,0,"G","I am not used ______ up early at weekends.",["to getting","to get","for get","at getting"],0),
L(19,0,"G","The report ______ by the manager yesterday.",["wrote","is written","was written","has written"],2),
L(20,0,"G","He asked me where ______.",["was I going","I was going","am I going","I am go"],1),
L(21,1,"G","By the time we arrived, the film ______.",["started","had started","has started","was starting"],1),
L(22,1,"G","You ______ wear a uniform here; it is optional.",["mustn't","can't","shouldn't","don't have to"],3),
L(23,1,"G","I wish I ______ speak French fluently.",["can","will","could","would"],2),
L(24,1,"G","The man ______ lives next door is a doctor.",["whose","whom","who","what"],2),
L(25,1,"G","She suggested ______ a taxi because it was late.",["taking","to take","take","took"],0),
L(26,2,"G","Had I known about the delay, I ______ earlier.",["would leave","would have left","left","had left"],1),
L(27,2,"G","Not only ______ late, but he also forgot the documents.",["he arrived","he did arrive","did he arrive","arrived he"],2),
L(28,2,"G","The more you practise, ______ you become.",["best","better","the best","the better"],3),
L(29,2,"G","He is said ______ the richest man in the town.",["being","be","to be","to being"],2),
L(30,2,"G","I would rather you ______ smoke here.",["didn't","don't","won't","not"],0)];
function lok(a,q){var v=a["q"+q.n];return v!==null&&v!==undefined&&v!==""&&Number(v)===q.k}
function llevel(tr,t){
 var c="Below B1",x="Start with A2–B1 vocabulary and basic grammar (tenses, conditionals type 1 and 2, passive).";
 if(tr[0]>=6){c="B1";x="Place at B1. Practise the B1+ items you missed."}
 if(tr[0]>=6&&tr[1]>=6){c="B1+";x="Place at upper B1. Work on linking structures and less common vocabulary."}
 if(tr[0]>=6&&tr[1]>=6&&tr[2]>=5&&t>=21){c="B2";x="Place at B2. Extend with academic vocabulary and complex structures."}
 return{code:c,txt:x};
}
function lres(a){var tier=[0,0,0],sec={V:0,G:0},t=0;LQ.forEach(function(q){if(lok(a,q)){tier[q.t]++;sec[q.s]++;t++}});return{tier:tier,sec:sec,total:t,level:llevel(tier,t)}}
