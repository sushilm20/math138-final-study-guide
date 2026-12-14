
import {sign} from "../_lib.js";
export default async function handler(req,res){
  const code=req.query.code;if(!code)return res.status(400).send("missing code");
  const tok=await fetch("https://github.com/login/oauth/access_token",{method:"POST",
    headers:{"Content-Type":"application/json",Accept:"application/json"},
    body:JSON.stringify({client_id:process.env.GITHUB_CLIENT_ID,client_secret:process.env.GITHUB_CLIENT_SECRET,code})}).then(r=>r.json());
  if(!tok.access_token)return res.status(401).send("GitHub auth failed");
  const u=await fetch("https://api.github.com/user",{headers:{Authorization:`Bearer ${tok.access_token}`,"User-Agent":"study-guide"}}).then(r=>r.json());
  const user={login:u.login,name:u.name,avatar:u.avatar_url};
  res.setHeader("Set-Cookie",`session=${sign(user)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`);
  res.redirect("/");
}
