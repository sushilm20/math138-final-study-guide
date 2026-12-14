import {readUser} from "./_lib.js";
export default function handler(req,res){res.json({user:readUser(req),oauthConfigured:!!process.env.GITHUB_CLIENT_ID});}
