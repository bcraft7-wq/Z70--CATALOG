import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { catalog } from './sources.js';
import { startBot } from './bot.js';

const app=express();app.use(express.json({limit:'32kb'}));
app.get('/api/health',(_req,res)=>res.json({ok:true,service:'Z70'}));
app.get('/api/catalog',async(req,res)=>{try{res.json(await catalog(req.query));}catch(e){res.status(e.status||502).json({error:e.message||'Catalog error'});}});
app.get('/api/admin/status',(req,res)=>{if(!process.env.ADMIN_KEY||req.get('x-admin-key')!==process.env.ADMIN_KEY)return res.sendStatus(401);res.json({ok:true,service:'Z70',features:{catalog:true,discord:!!process.env.DISCORD_TOKEN,tmdb:!!process.env.TMDB_API_KEY}});});
const here=path.dirname(fileURLToPath(import.meta.url));app.use(express.static(path.join(here,'../dist')));app.get('*',(_req,res)=>res.sendFile(path.join(here,'../dist/index.html')));
const port=process.env.PORT||3001;app.listen(port,()=>console.log(`Z70 server listening on ${port}`));startBot();
