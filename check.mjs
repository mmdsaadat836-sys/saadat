import bot from './worker.mjs';
import assert from 'node:assert/strict';
const env={BOT_TOKEN:'test',DB:{prepare:()=>({bind:()=>({ run:async()=>({}),first:async()=>({uid:123})})})}};
const page=await(await bot.fetch(new Request('https://example.org/'),env)).text();
for (const item of ['brandChoices()', 'نام فایل PDF', 'شماره','تصویر محصول','مشخصات','fileName(customName)']) assert(page.includes(item),item);
let sent=0;
for (const [name,expected] of [['لیست قیمت دی.pdf','لیست قیمت دی.pdf'],['test.pdf.pdf','test.pdf'],['','WebPilot.pdf']]){
 global.fetch=async (url,{body})=>{
 assert.equal(body.get('document').name,expected);
 assert.equal(body.get('chat_id'),'123');
 sent++;return Response.json({ok:true})};
 const r=await bot.fetch(new Request('https://example.org/document?filename='+encodeURIComponent(name),{method:'POST',headers:{'X-Key':'test'},body:'%PDF-test'}),env);
 assert.equal(r.status,200)
}
assert.equal(sent,3);
console.log('Worker template and mock Telegram delivery OK');
