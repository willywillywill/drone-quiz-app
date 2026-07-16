
const $=id=>document.getElementById(id);
const KEY="droneQuizV1",DEF={next:0,total:0,correct:0,wrong:[],done:[]};
let qs=[],set=[],idx=0,ans={},mode="daily",promptInstall=null;
const load=()=>{try{return {...DEF,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch{return {...DEF}}};
const save=s=>localStorage.setItem(KEY,JSON.stringify(s));
function view(id){["home","quiz","result"].forEach(x=>$(x).classList.add("hide"));$(id).classList.remove("hide")}
function home(){const s=load(),n=qs.length||388;$("progressText").textContent=`下一組從第 ${s.next+1} 題開始`;$("bar").style.width=`${s.next/n*100}%`;$("accuracy").textContent=s.total?`${Math.round(s.correct/s.total*100)}%`:"0%";$("wrongCount").textContent=s.wrong.length;$("doneCount").textContent=s.done.length;$("wrong").disabled=!s.wrong.length}
function begin(m){const s=load();mode=m;ans={};idx=0;set=m==="wrong"?s.wrong.map(id=>qs.find(q=>q.id===id)).filter(Boolean).slice(0,20):Array.from({length:Math.min(20,qs.length)},(_,i)=>qs[(s.next+i)%qs.length]);if(!set.length)return;view("quiz");render()}
function render(){const q=set[idx];$("counter").textContent=`${idx+1} / ${set.length}`;$("qbar").style.width=`${(idx+1)/set.length*100}%`;$("chapter").textContent=q.chapterTitle;$("question").textContent=`${q.number}. ${q.question}`;$("options").innerHTML="";
Object.entries(q.options).forEach(([k,t])=>{const b=document.createElement("button");b.className="option "+(ans[q.id]===k?"sel":"");b.innerHTML=`<span class="key">${k}</span><span>${t}</span>`;b.onclick=()=>{ans[q.id]=k;render()};$("options").appendChild(b)});
$("prev").disabled=idx===0;$("next").textContent=idx===set.length-1?"提交答案":"下一題"}
function submit(){const u=set.filter(q=>!ans[q.id]);if(u.length&&!confirm(`還有 ${u.length} 題未作答，仍要提交嗎？`))return;const s=load(),res=set.map(q=>({...q,user:ans[q.id]||"未作答",ok:ans[q.id]===q.answer})),c=res.filter(x=>x.ok).length;
res.forEach(r=>{s.total++;if(r.ok)s.correct++;if(!s.done.includes(r.id))s.done.push(r.id);if(r.ok)s.wrong=s.wrong.filter(x=>x!==r.id);else if(!s.wrong.includes(r.id))s.wrong.push(r.id)});if(mode==="daily")s.next=(s.next+set.length)%qs.length;save(s);
$("score").textContent=`${c} / ${set.length}`;const p=Math.round(c/set.length*100);$("message").textContent=p>=90?"很棒，這組掌握得很好！":p>=70?"不錯，再複習錯題會更穩。":"先把錯題弄懂，進步會很快。";
const w=res.filter(x=>!x.ok);$("review").classList.toggle("hide",!w.length);$("reviewList").classList.add("hide");$("reviewList").innerHTML=w.map(r=>`<div class="card review"><small>${r.chapterTitle}</small><h3>${r.number}. ${r.question}</h3><div class="bad">你的答案：${r.user}${r.user!=="未作答"?"．"+r.options[r.user]:""}</div><div class="good">正確答案：${r.answer}．${r.options[r.answer]}</div></div>`).join("");view("result")}
$("start").onclick=()=>begin("daily");$("wrong").onclick=()=>begin("wrong");$("prev").onclick=()=>{if(idx){idx--;render()}};$("next").onclick=()=>idx<set.length-1?(idx++,render()):submit();
$("back").onclick=()=>{if(confirm("確定離開？目前作答不會儲存。")){view("home");home()}};$("review").onclick=()=>$("reviewList").classList.toggle("hide");$("finish").onclick=()=>{view("home");home()};
$("reset").onclick=()=>{if(confirm("確定清除所有進度？")){localStorage.removeItem(KEY);home()}};
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();promptInstall=e;$("install").classList.remove("hide")});$("install").onclick=async()=>{if(promptInstall){promptInstall.prompt();await promptInstall.userChoice;promptInstall=null;$("install").classList.add("hide")}};
fetch("questions.json").then(r=>r.json()).then(d=>{qs=d;home()});if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js");
