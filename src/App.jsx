import { useEffect, useMemo, useRef, useState } from "react";
import { marked } from "marked";
import katex from "katex";
import "katex/dist/katex.min.css";
import { guide } from "./content.js";

const ANIMALS=["Fox","Owl","Panda","Koala","Otter","Lynx","Heron","Mole","Crane","Wren","Bison","Gecko"];
function anonName(){let n=localStorage.getItem("anonName");if(!n){n="Anonymous "+ANIMALS[Math.floor(Math.random()*ANIMALS.length)];localStorage.setItem("anonName",n);}return n;}
function renderMd(md){const math=[];let s=md.replace(/\$\$([\s\S]+?)\$\$/g,(_,t)=>{math.push([t,true]);return "\u0001"+(math.length-1)+"\u0002";}).replace(/\$([^$\n]+?)\$/g,(_,t)=>{math.push([t,false]);return "\u0001"+(math.length-1)+"\u0002";});
let html=marked.parse(s);return html.replace(/\u0001(\d+)\u0002/g,(_,i)=>{try{return katex.renderToString(math[i][0],{displayMode:math[i][1],throwOnError:false});}catch{return math[i][0];}});}

// Split the markdown body into PHYS-style cards: one card per top-level
// heading (# Part …, # Videos …, …), with the opening ## sections
// (How to use / Scope map / Course files) as their own cards.
function splitBody(body){
  const top=body.split(/\n(?=# )/);
  const chunks=[...top[0].split(/\n(?=## )/ ),...top.slice(1)].map(c=>c.trim()).filter(Boolean);
  return chunks.map(chunk=>{
    const m=chunk.match(/^(#{1,2}) (.+)\n?([\s\S]*)$/);
    if(!m) return {title:"",kicker:"",id:"",html:renderMd(chunk)};
    const title=m[2].trim();
    const rest=m[3].replace(/^\s*---\s*$/gm,"").trim();
    const part=title.match(/^Part (\d+) —/);
    const kicker=part?`Part ${part[1]} of 5`
      :title.startsWith("How to use")?"Study method"
      :title.startsWith("Verified scope")?"Scope map"
      :title.startsWith("Course files")?"Canvas — verified"
      :title.startsWith("Videos")?"Watch"
      :title.startsWith("Formula Sheet")?"Memorize this"
      :title.startsWith("Exam strategy")?"Exam day"
      :title.startsWith("Mixed final practice")?"Your practice exam"
      :"Guide";
    const id=part?`part-${part[1]}`
      :title.startsWith("How to use")?"how"
      :title.startsWith("Verified scope")?"scope"
      :title.startsWith("Course files")?"files"
      :title.startsWith("Videos")?"videos"
      :title.startsWith("Formula Sheet")?"formulas"
      :title.startsWith("Exam strategy")?"tactics"
      :title.startsWith("Mixed final practice")?"practice"
      :title.toLowerCase().replace(/[^a-z0-9]+/g,"-");
    // Card title is rendered by the card itself; strip it from the markdown.
    return {title,kicker,id,html:renderMd(rest)};
  });
}

function SectionHead({kicker,title,id}){
  return(
    <div id={id} className="mb-5 scroll-mt-24">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-sagedeep dark:text-sagelight">{kicker}</p>
      <h2 className="font-display text-3xl font-semibold leading-tight text-ink dark:text-parch sm:text-4xl">{title}</h2>
    </div>
  );
}

export default function App(){
const [dark,setDark]=useState(()=>localStorage.getItem("theme")==="dark");
const [me,setMe]=useState(null);const [presence,setPresence]=useState([]);
const [checked,setChecked]=useState(()=>{try{return JSON.parse(localStorage.getItem("progress:anon")||"{}");}catch{return{};}});
const total=guide.groups.reduce((a,g)=>a+g.items.length,0);
const done=guide.groups.reduce((a,g)=>a+g.items.filter(item=>checked[g.title+"::"+item]).length,0);
const pct=total?Math.round(100*done/total):0;
const cards=useMemo(()=>splitBody(guide.body),[]);
const name=me?(me.name||me.login):anonName();
useEffect(()=>{document.documentElement.dataset.theme=dark?"dark":"light";document.documentElement.classList.toggle("dark",dark);localStorage.setItem("theme",dark?"dark":"light");},[dark]);
useEffect(()=>{fetch("/api/me").then(r=>r.json()).then(d=>setMe(d.user)).catch(()=>{});},[]);
useEffect(()=>{if(!me)return;const local=JSON.parse(localStorage.getItem("progress:"+me.login)||"{}");
setChecked(p=>({...p,...local}));
fetch("/api/progress").then(r=>r.json()).then(d=>{if(d.progress)setChecked(p=>({...p,...d.progress}));}).catch(()=>{});},[me]);
function toggle(key){setChecked(prev=>{const next={...prev,[key]:!prev[key]};
localStorage.setItem("progress:"+(me?me.login:"anon"),JSON.stringify(next));
if(me)fetch("/api/progress",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({progress:next})}).catch(()=>{});
return next;});}
const idRef=useRef(localStorage.getItem("presenceId")||Math.random().toString(36).slice(2));
useEffect(()=>{localStorage.setItem("presenceId",idRef.current);let stop=false;
async function beat(){try{const r=await fetch("/api/presence",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:idRef.current,name,avatar:me?.avatar||null,login:me?.login||null})});
const d=await r.json();if(!stop)setPresence(d.people||[]);}catch{}}
beat();const t=setInterval(beat,5000);return()=>{stop=true;clearInterval(t);};},[name,me]);

return(
<div className="min-h-screen bg-cream font-body text-ink dark:bg-coal dark:text-parch">
  <header className="sticky top-0 z-40 border-b border-sandline bg-cream/95 backdrop-blur dark:border-coalline dark:bg-coal/95">
    <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
      <a href="#top" className="font-display text-lg font-bold leading-tight sm:text-xl">
        MATH 138 <span className="text-sagedeep dark:text-sagelight">Final Study Guide</span>
      </a>
      <div className="flex items-center gap-2">
        <span className="hidden text-xs font-semibold text-muted dark:text-ash sm:block">{done}/{total} done</span>
        <div className="hidden h-2 w-24 overflow-hidden rounded-full bg-sand dark:bg-coalsurf2 sm:block">
          <div className="h-full rounded-full bg-sage transition-all dark:bg-sagelight" style={{width:`${pct}%`}}/>
        </div>
        <div className="flex items-center gap-1" title="Studying now">
          {presence.length===0&&<span className="text-xs font-semibold text-muted dark:text-ash">Just you</span>}
          {presence.map(p=>(
            <span key={p.id} className="flex items-center gap-1 rounded-full bg-sagesoft px-2 py-1 text-xs font-semibold text-sagedeep dark:bg-sagedark dark:text-sagepale">
              {p.avatar?<img src={p.avatar} alt="" className="h-4 w-4 rounded-full"/>:<span className="flex h-4 w-4 items-center justify-center rounded-full bg-sage text-[10px] font-bold text-white">{p.name.replace("Anonymous ","")[0]}</span>}
              <span className="hidden sm:inline">{p.name}{p.id===idRef.current?" (you)":""}</span>
            </span>
          ))}
        </div>
        {me?(
          <span className="flex items-center gap-1 text-xs font-semibold">
            <img src={me.avatar} alt="" className="h-5 w-5 rounded-full"/> {me.login}
            <a href="/api/auth/logout" className="text-sagedeep underline dark:text-sagelight">Sign out</a>
          </span>
        ):(
          <a href="/api/auth/login" className="rounded-full border border-sage px-3 py-1.5 text-xs font-bold text-sagedeep transition hover:bg-sagesoft dark:border-sagelight dark:text-sagelight dark:hover:bg-sagedark">Sign in with GitHub</a>
        )}
        <button onClick={()=>setDark(!dark)} aria-label="Toggle dark mode"
          className="rounded-full border border-sandline bg-paper px-3 py-1.5 text-xs font-bold text-ink transition hover:border-sage dark:border-coalline dark:bg-coalsurf dark:text-parch dark:hover:border-sagelight">
          {dark?"☀ Light":"☾ Dark"}
        </button>
      </div>
    </div>
    <nav className="mx-auto flex max-w-4xl gap-1 overflow-x-auto px-4 pb-2 text-xs font-semibold">
      {[["#checklist","Topics"],["#scope","Scope"],["#files","Files"],["#videos","Videos"],["#part-1","Parts"],["#formulas","Formulas"],["#practice","Practice"],["#tactics","Tactics"]].map(([href,label])=>(
        <a key={href} href={href} className="shrink-0 rounded-full px-3 py-1 text-sagedeep hover:bg-sagesoft dark:text-sagelight dark:hover:bg-sagedark">{label}</a>
      ))}
    </nav>
  </header>

  <main id="top" className="mx-auto max-w-4xl px-4 pb-16">
    {/* Hero — exam intel */}
    <section className="mt-6 rounded-2xl border border-sandline bg-paper p-5 shadow-sm dark:border-coalline dark:bg-coalsurf sm:p-7">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-sagedeep dark:text-sagelight">
        NJIT · MATH 138 · Prof. Horwitz
      </p>
      <h1 className="mt-1 font-display text-4xl font-bold leading-tight sm:text-5xl">Final Exam Study Guide</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-muted dark:text-ash">
        Complete review of the syllabus outline, Lessons 1–25 — limits, derivatives,
        applications of differentiation, and integrals. Every part has the key ideas, the
        formulas to know cold, worked examples, pitfalls, and practice with answers.
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-sand p-4 dark:bg-coalsurf2">
          <p className="text-xs font-bold uppercase tracking-wide text-muted dark:text-ash">Final exam</p>
          <p className="mt-1 font-display text-xl font-semibold leading-snug">Wed Dec 16, 2026, 3:15–5:45 PM</p>
          <p className="mt-2 text-sm"><span className="font-semibold">Room: </span>CULM Lecture 1</p>
          <p className="mt-1 text-sm"><span className="font-semibold">Weight: </span>30% of grade</p>
        </div>
        <div className="rounded-xl bg-sand p-4 dark:bg-coalsurf2">
          <p className="text-xs font-bold uppercase tracking-wide text-muted dark:text-ash">Course</p>
          <p className="mt-1 text-[15px] font-semibold leading-snug">{guide.course}</p>
          <p className="mt-2 text-sm text-muted dark:text-ash">{guide.exam}</p>
        </div>
        <div className="rounded-xl bg-sand p-4 dark:bg-coalsurf2">
          <p className="text-xs font-bold uppercase tracking-wide text-muted dark:text-ash">Scope</p>
          <p className="mt-1 text-[15px] leading-snug">Lessons 1–25: §2.2–§5.4, in five parts below. Sections outside the syllabus outline are marked background or out of scope.</p>
        </div>
        <div className="rounded-xl bg-sand p-4 dark:bg-coalsurf2">
          <p className="text-xs font-bold uppercase tracking-wide text-muted dark:text-ash">Your progress</p>
          <p className="mt-1 font-display text-xl font-semibold leading-snug">{done} of {total} topics · {pct}%</p>
          <p className="mt-2 text-sm text-muted dark:text-ash">Progress saves on this device{me?" and to your GitHub account":""}. Sign in with GitHub so friends see your name instead of an anonymous one.</p>
        </div>
      </div>
      <div className="mt-4 rounded-xl border-l-4 border-amber bg-ambersoft px-4 py-3 dark:bg-ambersoftdark">
        <p className="text-[15px] leading-relaxed">
          <span className="font-bold text-amberink dark:text-amberdark">No practice final was posted. </span>
          Re-working the Preview Activities worksheets is the closest thing to a practice exam; the mixed practice set at the end of this guide is your practice final.
        </p>
      </div>
      <div className="mt-3 rounded-xl border-l-4 border-sage bg-sagesoft px-4 py-3 dark:bg-sagedark">
        <p className="text-[15px] leading-relaxed">
          <span className="font-bold">Videos cover §§4.1–5.6 only. </span>
          There are no Horwitz videos for limits or derivative rules — use the lesson slide decks and Preview Activities worksheets in Canvas Files for Parts 1–3.
        </p>
      </div>
    </section>

    {/* Master topic list */}
    <section className="mt-10">
      <SectionHead id="checklist" kicker="Master topic list" title="Everything on the final — check it off"/>
      <p className="mb-4 text-[15px] leading-relaxed text-muted dark:text-ash">
        Work through this list in any order — check off each topic as you finish it.
        A section marked not in the syllabus outline is background review; anything marked
        out of scope is not on the final.
      </p>
      <div className="mb-4 flex items-center gap-3">
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-sand dark:bg-coalsurf2">
          <div className="h-full rounded-full bg-sage transition-all dark:bg-sagelight" style={{width:`${pct}%`}}/>
        </div>
        <span className="text-sm font-bold text-sagedeep dark:text-sagelight">{done} of {total} · {pct}%</span>
      </div>
      <div className="space-y-4">
        {guide.groups.map(g=>(
          <div key={g.title} className="rounded-2xl border border-sandline bg-paper p-4 shadow-sm dark:border-coalline dark:bg-coalsurf sm:p-5">
            <h3 className="font-display text-lg font-semibold text-ink dark:text-parch">{g.title}</h3>
            <ul className="mt-2 space-y-2">
              {g.items.map(item=>{const key=g.title+"::"+item;return(
                <li key={key}>
                  <label className="flex cursor-pointer items-start gap-3 text-[15px] leading-relaxed">
                    <input type="checkbox" className="topic-check" checked={!!checked[key]} onChange={()=>toggle(key)}/>
                    <span className={checked[key]?"text-muted line-through dark:text-ash":"text-ink dark:text-parch"}
                      dangerouslySetInnerHTML={{__html:renderMd(item).replace(/<\/?p>/g,"")}}/>
                  </label>
                </li>);})}
            </ul>
          </div>
        ))}
      </div>
    </section>

    {/* Body cards */}
    {cards.map(card=>(
      <section key={card.id+card.title} id={card.id} className="mt-10 scroll-mt-24">
        <SectionHead kicker={card.kicker} title={card.title}/>
        <div className="rounded-2xl border border-sandline bg-paper p-5 shadow-sm dark:border-coalline dark:bg-coalsurf sm:p-7">
          <div className="md" dangerouslySetInnerHTML={{__html:card.html}}/>
        </div>
      </section>
    ))}

    <footer className="mt-12 border-t border-sandline pt-6 text-center text-sm leading-relaxed text-muted dark:border-coalline dark:text-ash">
      <p>Beige/sage study-guide template · presence + GitHub sign-in</p>
      <p className="mt-2">MATH 138 · NJIT · Prof. Horwitz · Final: Wed Dec 16, 2026, 3:15–5:45 PM, CULM Lecture 1</p>
    </footer>
  </main>
</div>);
}
