
export default function handler(req,res){
  const id=process.env.GITHUB_CLIENT_ID;
  if(!id)return res.status(503).send("GitHub sign-in not configured yet: set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in Vercel project settings (see README). Anonymous mode still works.");
  const proto=req.headers["x-forwarded-proto"]||"https";
  const cb=`${proto}://${req.headers.host}/api/auth/callback`;
  res.redirect(`https://github.com/login/oauth/authorize?client_id=${id}&redirect_uri=${encodeURIComponent(cb)}&scope=read:user`);
}
