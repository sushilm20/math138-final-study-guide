import { useEffect, useMemo, useRef, useState } from "react";
import { marked } from "marked";
import katex from "katex";
import "katex/dist/katex.min.css";
import { guide } from "./content.js";
const ANIMALS=["Fox","Owl","Panda","Koala","Otter","Lynx","Heron","Mole","Crane","Wren","Bison","Gecko"];
function anonName(){let n=localStorage.getItem("anonName");if(!n){n="Anonymous "+ANIMALS[Math.floor(Math.random()*ANIMALS.length)];localStorage.setItem("anonName",n);}return n;}
function renderMd(md){const math=[];let s=md.replace(/\$\$([\s\S]+?)\$\$/g,(_,t)=>{math.push([t,true]);return "\u0001"+(math.length-1)+"\u0002";}).replace(/\$([^$\n]+?)\$/g,(_,t)=>{math.push([t,false]);return "\u0001"+(math.length-1)+"\u0002";});
let html=marked.parse(s);return html.replace(/\u0001(\d+)\u0002/g,(_,i)=>{try{return katex.renderToString(math[i][0],{displayMode:math[i][1],throwOnError:false});}catch{return math[i][0];}});}
export default function App(){
const [dark,setDark]=useState(()=>localStorage.getItem("theme")==="dark");
const [me,setMe]=useState(null);const [presence,setPresence]=useState([]);
const [checked,setChecked]=useState(()=>{try{return JSON.parse(localStorage.getItem("progress:anon")||"{}");}catch{return{};}});
const total=guide.groups.reduce((a,g)=>a+g.items.length,0);
const done=Object.values(checked).filter(Boolean).length;
const bodyHtml=useMemo(()=>renderMd(guide.body),[]);
const name=me?(me.name||me.login):anonName();
useEffect(()=>{document.documentElement.dataset.theme=dark?"dark":"light";localStorage.setItem("theme",dark?"dark":"light");},[dark]);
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
return(<div className="page"><header><div><h1>{guide.title}</h1><p className="exam">{guide.exam}</p><p className="course">{guide.course}</p></div>
<div className="head-right"><div className="presence" title="Studying now">
{presence.map(p=>(<span key={p.id} className="person">{p.avatar?<img src={p.avatar} alt=""/>:<span className="dot">{p.name.replace("Anonymous ","")[0]}</span>}{p.name}{p.id===idRef.current?" (you)":""}</span>))}
{presence.length===0&&<span className="person">Just you</span>}</div>
{me?(<span className="auth"><img src={me.avatar} alt=""/> {me.login} <a href="/api/auth/logout">Sign out</a></span>):(<a className="btn" href="/api/auth/login">Sign in with GitHub</a>)}
<button className="btn ghost" onClick={()=>setDark(!dark)}>{dark?"☀ Light":"☾ Dark"}</button></div></header>
<section className="card"><h2>Master checklist — {done}/{total} done</h2>
<div className="bar"><div style={{width:(total?100*done/total:0)+"%"}}/></div>
{guide.groups.map(g=>(<div key={g.title}><h3>{g.title}</h3>
{g.items.map(item=>{const key=g.title+"::"+item;return(
<label key={key} className={checked[key]?"item done":"item"}>
<input type="checkbox" checked={!!checked[key]} onChange={()=>toggle(key)}/>
<span dangerouslySetInnerHTML={{__html:renderMd(item).replace(/<\/?p>/g,"")}}/>
</label>);})}</div>))}
<p className="note">Progress saves on this device{me?" and to your GitHub account":""}. Sign in with GitHub so friends see your name instead of an anonymous one.</p></section>
<main className="card body" dangerouslySetInnerHTML={{__html:bodyHtml}}/>
<footer>Beige/sage study-guide template · presence + GitHub sign-in</footer></div>);}
