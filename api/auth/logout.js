export default function handler(req,res){res.setHeader("Set-Cookie","session=; Path=/; HttpOnly; Secure; Max-Age=0");res.redirect("/");}
