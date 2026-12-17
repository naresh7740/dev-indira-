import {chromium} from 'playwright'
import fs from 'node:fs'
const b=await chromium.launch({channel:'msedge'})
try{await Promise.all(['','product.html','about.html','gallery.html','contact.html'].map(async path=>{
const page=await b.newPage({viewport:{width:1320,height:900},deviceScaleFactor:0.6})
const urls=new Set()
page.on('request',r=>{if(r.resourceType()==='image')urls.add(r.url())})
const key='node_modules/ref'+path.split('.')[0]
await page.goto('https://nr-enterprises.co.in/'+path,{waitUntil:'domcontentloaded',timeout:45000})
fs.writeFileSync(key+'.html',await page.content())
await page.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=700){scrollTo(0,y);await new Promise(r=>setTimeout(r,150))}scrollTo(0,0)})
await page.waitForTimeout(2500)
const info=await page.evaluate(()=>({links:[...new Set([...document.links].map(a=>a.href))],imgs:[...document.images].map(i=>[i.src,i.naturalWidth,i.naturalHeight,i.parentElement.parentElement.innerText.slice(0,90)]),bg:[...new Set([...document.querySelectorAll('*')].map(n=>getComputedStyle(n).backgroundImage).filter(s=>s.includes('url(')))],body:document.body.innerText}))
fs.writeFileSync(key+'.json',JSON.stringify({...info,urls:[...urls]},null,2))
console.log(path,info.imgs.length,info.bg.length)
await page.screenshot({path:key+'.jpg',fullPage:true,timeout:15000})
}))}finally{await b.close()}
