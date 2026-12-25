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
let blocked=0;
const sql=[];
env.DB.prepare=s=>({bind:(...args)=>({first:async()=>s.includes('sessions')?{uid:123}:{blocked},run:async()=>{sql.push([s,args]);return {meta:{changes:1}}}})});
const call=(path,body)=>bot.fetch(new Request('https://example.org/'+path,{method:body?'POST':'GET',headers:{'X-Key':'key'},body}),env);
for(const [flag,path,body] of [[1,'data'],[2,'product','{}'],[4,'photo'],[8,'product','{"mid":5}'],[16,'delete?id=7','{}'],[32,'document','%PDF-'],[64,'document','%PDF-'],[128,'document?format=xlsx','PK\x03\x04']]){
 blocked=flag;assert.equal((await call(path,body)).status,423,path)
}
blocked=64;
assert.equal((await call('delete?id=7','{}')).status,200);
assert.deepEqual(sql.at(-1)[1],[123,7]);
global.fetch=async(url,{body})=>{assert.equal(body.get('document').name,'test.xlsx');return Response.json({ok:true})};
assert.equal((await call('document?format=xlsx&filename=test.xlsx','PK\x03\x04')).status,200)
