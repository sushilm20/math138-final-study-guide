
import crypto from "crypto";
const secret = () => process.env.SESSION_SECRET || process.env.GITHUB_CLIENT_SECRET || "dev-secret-change-me";
export function sign(user){const p=Buffer.from(JSON.stringify(user)).toString("base64url");
  const s=crypto.createHmac("sha256",secret()).update(p).digest("base64url");return p+"."+s;}
export function readUser(req){const c=(req.headers.cookie||"").match(/session=([^;]+)/);if(!c)return null;
  const [p,s]=c[1].split(".");if(!p||!s)return null;
  const exp=crypto.createHmac("sha256",secret()).update(p).digest("base64url");
  if(s!==exp)return null;try{return JSON.parse(Buffer.from(p,"base64url").toString());}catch{return null;}}
export const store = globalThis.__sgStore || (globalThis.__sgStore={presence:new Map(),progress:new Map()});
