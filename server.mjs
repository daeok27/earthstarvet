import {get,put} from '@vercel/blob';
import {randomBytes,createHash,createPublicKey,verify,timingSafeEqual,scrypt} from 'node:crypto';
import {promisify} from 'node:util';
import sharp from 'sharp';

// Public verification key only. Private key is non-extractable and stays on the setup device.
const owner=createPublicKey({format:'jwk',key:{"crv":"P-256","ext":true,"key_ops":["verify"],"kty":"EC","x":"szoFJecCujCmuUoA892TWETw7GQgBhZE9T74ReaXsWM","y":"DMnAUfHZug2sr7BYAMrC_4wLsPM8xMbNwZGBOtNtXkM"}});
const SITE='https://earthstarvet.vercel.app';
const allowed=new Set([SITE,'https://earthstarvet.com']);
const settings='private/accounts.json', published='site/live.json';
const life=8*3600, sid='__Host-es_admin', challenge='__Host-es_challenge';
const rnd=(n=32)=>randomBytes(n).toString('hex');
const digest=x=>createHash('sha256').update(x).digest('hex');
const derive=async (password,salt)=>await promisify(scrypt)(password,salt,32,{N:65536,r:8,p:2,maxmem:100663296});
const cookie=(k,v,t)=>k+'='+v+'; Path=/; Max-Age='+t+'; HttpOnly; Secure; SameSite=Strict';
function fail(status,message){throw Object.assign(new Error(message),{http:status})}
function need(ok,msg='입력 내용을 확인해 주세요.'){if(!ok)fail(400,msg)}
const denied=()=>fail(401,'로그인이 필요합니다. 관리자 페이지에서 다시 로그인해 주세요.');
const conflict=()=>fail(409,'다른 곳에서 먼저 변경했습니다. 작성 중인 내용을 복사한 후 새로고침해 주세요.');
async function read(path,defaults){
  const file=await get(path,{access:'private',useCache:false});
  if(!file)return {doc:defaults,tag:null};
  if(file.statusCode!==200||!file.blob.etag)throw Error('store read');
  return {doc:await new Response(file.stream).json(),tag:file.blob.etag};
}
async function write(path,doc,tag){
  try{await put(path,JSON.stringify(doc),{access:'private',addRandomSuffix:false,contentType:'application/json',...(tag?{ifMatch:tag,allowOverwrite:true}:{allowOverwrite:false})})}
  catch(e){if(/Precondition|already exists|ETag|condition failed/i.test(e.name+' '+e.message))conflict();throw e}
}
const live=()=>read(published,{revision:'0',data:{}});
const account=()=>read(settings,{sessions:[],bad:[],used:[]});
const isObject=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
function str(x,max=500){if(x===undefined)return '';need(typeof x==='string'&&x.length<=max&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(x),'글자 수와 입력 형식을 확인해 주세요.');return x.trim()}
function image(x){const s=str(x,100);need(!s||/^\/api\/cms\?image=[a-f0-9]{32}\.webp$/.test(s),'사진 형식을 확인해 주세요.');return s}
function validate(input){
  need(isObject(input));const data={};
  for(const key of 'phone address hours directions kakaoUrl naverUrl mapUrl youtubeUrl blogUrl instagramUrl heroIntro about doctor bio doctor2 bio2 dog cat exotic notice business'.split(' ')){
    const v=str(input[key],key==='phone'?30:key.startsWith('doctor')?80:500);if(!v)continue;
    if(key==='phone')need(/^\+?[0-9(). -]+$/.test(v)&&/^\d{8,15}$/.test(v.replace(/\D/g,'')),'전화번호는 숫자 8~15자리로 입력해 주세요.');
    if(key.endsWith('Url')){let url;try{url=new URL(v)}catch{}need(/^https:\/\//i.test(v)&&url?.protocol==='https:'&&!url.username&&!url.password,'https://로 시작하는 정확한 링크를 입력해 주세요.')}
    data[key]=v;
  }
  const photos=input.photos||{};need(isObject(photos));data.photos={};
  for(const key of ['exterior','interior','dog','cat','rabbit','parrot','tortoise']){const path=image(photos[key]);if(path)data.photos[key]=path}
  const posts=input.posts||[];need(Array.isArray(posts)&&posts.length<=30,'케어노트는 최대 30개까지 등록할 수 있습니다.');
  data.posts=posts.map(p=>{
    need(isObject(p));const title=str(p.title,100),body=str(p.body,4000),date=str(p.date,10),category=str(p.category,10);
    need(title&&body&&['병원소식','건강가이드','진료사례'].includes(category)&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().startsWith(date),'케어노트의 분류, 날짜, 제목과 본문을 확인해 주세요.');
    return {category,title,body,date,image:image(p.image)};
  });return data;
}
const references=d=>new Set([...Object.values(d.photos||{}),...(d.posts||[]).map(p=>p.image)].filter(Boolean));
export default async function handler(req,res){
  res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Cross-Origin-Resource-Policy','same-origin');
  const send=(obj,status=200)=>res.status(status).json(obj);
  try{
    if(process.env.VERCEL_ENV!=='production'||!process.env.BLOB_STORE_ID)fail(503,'운영 사이트에서만 이용할 수 있습니다.');
    const cookies=Object.fromEntries((req.headers.cookie||'').split(/;\s*/).map(x=>x.split('=')));
    const now=Date.now(), token=digest(cookies[sid]||'-');
    const logged=a=>a.sessions.some(s=>s.exp>now&&s.id===token);
    if(req.method==='GET'){
      const name=new URL(req.url,SITE).searchParams.get('image');
      if(name!==null)need(/^[a-f0-9]{32}\.webp$/.test(name));
      const {doc}=await live();
      if(name===null){res.setHeader('Vercel-CDN-Cache-Control','s-maxage=10, stale-while-revalidate=20');return send(doc)}
      const publicImage=references(doc.data).has('/api/cms?image='+name);
      if(!publicImage&&(!cookies[sid]||!logged((await account()).doc)))fail(404,'사진을 찾지 못했습니다.');
      const file=await get('images/'+name,{access:'private'});if(!file||file.statusCode!==200)fail(404,'사진을 찾지 못했습니다.');
      if(publicImage)res.setHeader('Cache-Control','public,max-age=300,s-maxage=300');
      res.setHeader('Content-Type','image/webp');return res.end(Buffer.from(await new Response(file.stream).arrayBuffer()));
    }
    if(req.method!=='POST')fail(405,'지원하지 않는 요청입니다.');
    const origin=req.headers.origin;
    if(!allowed.has(origin)||origin!=='https://'+req.headers.host||req.headers['x-earthstar']!=='editor'||!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))fail(403,'공식 관리자 주소를 이용해 주세요.');
    const b=typeof req.body==='string'?JSON.parse(req.body):req.body;need(isObject(b));
    const {doc:a,tag}=await account();const auth=logged(a);
    a.sessions=a.sessions.filter(x=>x.exp>now);a.used=(a.used||[]).filter(x=>x.exp>now);a.bad=(a.bad||[]).filter(x=>x.ts>now-600000);
    const persist=()=>write(settings,a,tag);
    const enter=async()=>{
      const raw=rnd();a.sessions=a.sessions.filter(s=>s.id!==token).slice(-7);a.sessions.push({id:digest(raw),exp:now+life*1000});
      await persist();res.setHeader('Set-Cookie',[cookie(sid,raw,life),cookie(challenge,'',0)]);return send({authenticated:true,setup:!a.password});
    };
    if(b.action==='session'){
      let nonce;
      if(!a.password&&origin===SITE&&!auth){nonce=now+'.'+rnd();res.setHeader('Set-Cookie',cookie(challenge,nonce,120))}
      return send({authenticated:auth,setup:!a.password,nonce});
    }
    if(b.action==='device'){
      const n=cookies[challenge];if(origin!==SITE||a.password||!/^\d{13}\.[a-f0-9]{64}$/.test(n||'')||Math.abs(now-Number(n.split('.')[0]))>120000||a.used.some(x=>x.id===digest(n)))denied();
      if(typeof b.signature!=='string'||b.signature.length>100||!verify('sha256',Buffer.from('EARTH STAR setup:'+n),{key:owner,dsaEncoding:'ieee-p1363'},Buffer.from(b.signature,'base64')))denied();
      a.used.push({id:digest(n),exp:now+125000});return await enter();
    }
    async function checkPassword(input){
      const ip=digest((req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||'unknown').split(',')[0]);
      if(a.bad.filter(x=>x.ip===ip).length>=6||a.bad.length>=50)fail(429,'시도 횟수가 많습니다. 10분 후 다시 시도해 주세요.');
      if(!a.password||typeof input!=='string'||input.length>128)denied();
      if(!timingSafeEqual(await derive(input,a.salt),Buffer.from(a.password,'hex'))){a.bad.push({ip,ts:now});await persist();fail(401,'비밀번호가 맞지 않습니다.')}
      a.bad=a.bad.filter(x=>x.ip!==ip);
    }
    if(b.action==='login'){await checkPassword(b.password);return await enter()}
    if(b.action==='logout'){
      if(auth){a.sessions=a.sessions.filter(s=>s.id!==token);await persist()}
      res.setHeader('Set-Cookie',cookie(sid,'',0));return send({ok:true});
    }
    if(!auth)denied();
    if(b.action==='password'){
      if(a.password)await checkPassword(b.current);
      need(typeof b.password==='string'&&b.password.trim().length>=12&&b.password.length<=128,'비밀번호는 12~128자로 입력해 주세요.');
      a.salt=rnd(16);a.password=(await derive(b.password,a.salt)).toString('hex');a.sessions=[];a.bad=[];a.used=[];return await enter();
    }
    if(b.action==='read')return send((await live()).doc);
    if(b.action==='save'){
      const current=await live();if(current.doc.revision!==b.revision)conflict();
      const data=validate(b.data),revision=rnd(16);
      if(JSON.stringify(data)===JSON.stringify(current.doc.data))return send({revision:current.doc.revision});
      await write(published,{data,revision},current.tag);return send({revision});
    }
    if(b.action==='upload'){
      need(typeof b.photo==='string'&&b.photo.length<=3500000,'사진이 너무 큽니다.');
      const buf=Buffer.from(b.photo,'base64');need(buf.toString('ascii',0,4)==='RIFF'&&buf.toString('ascii',8,12)==='WEBP','지원하지 않는 이미지입니다.');
      let out;try{out=await sharp(buf,{limitInputPixels:6000000}).rotate().resize({width:1800,height:1800,fit:'inside',withoutEnlargement:true}).webp({quality:88}).toBuffer()}catch{fail(400,'사진 파일을 읽을 수 없습니다.')}
      const name=rnd(16)+'.webp';await put('images/'+name,out,{access:'private',addRandomSuffix:false,contentType:'image/webp'});return send({url:'/api/cms?image='+name});
    }
    fail(400,'지원하지 않는 요청입니다.');
  }catch(e){if(!e.http)console.error('CMS operation failed:',e.name,e.code||'');return send({error:e.http?e.message:'저장소에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.'},e.http||503)}
}
