
import {readUser,store} from "./_lib.js";
export default function handler(req,res){const u=readUser(req);if(!u)return res.status(401).json({error:"sign in"});
  if(req.method==="POST"){store.progress.set(u.login,req.body?.progress||{});return res.json({ok:true});}
  res.json({progress:store.progress.get(u.login)||null});}
