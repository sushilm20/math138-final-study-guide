
import {store} from "./_lib.js";
export default function handler(req,res){
  const now=Date.now();
  if(req.method==="POST"){const {id,name,avatar,login}=req.body||{};
    if(id)store.presence.set(id,{id,name:name||"Anonymous Fox",avatar:avatar||null,login:login||null,ts:now});}
  for(const [k,v] of store.presence) if(now-v.ts>20000) store.presence.delete(k);
  res.json({people:[...store.presence.values()].map(({ts,...p})=>p)});
}
