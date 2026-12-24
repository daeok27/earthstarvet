'use strict';
(() => {
  const auth=document.querySelector('#auth'), editor=document.querySelector('#editor');
  const origin='https://earthstarvet.vercel.app';
  let revision,setup=false,deviceKey;
  async function call(action,body={}){
    const r=await fetch('/api/cms',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json','X-Earthstar':'editor'},body:JSON.stringify({action,...body})});
    const obj=await r.json().catch(()=>({}));
    if(!r.ok||obj.error)throw Error(obj.error||'서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.');return obj;
  }
  async function key(){
    if(location.origin!==origin)return;
    return new Promise((res,rej)=>{
      const r=indexedDB.open('earthstar-owner-v1',1);r.onupgradeneeded=()=>r.transaction.abort();r.onerror=()=>rej(r.error);
      r.onsuccess=()=>{const db=r.result;const k=db.transaction('devices').objectStore('devices').get('first');k.onsuccess=()=>{res(k.result);db.close()};k.onerror=()=>rej(k.error)};
    });
  }
  function show(title,description,fields,submit,handler,cancel){
    editor.hidden=true;auth.hidden=false;auth.replaceChildren();const card=document.createElement('div');auth.append(card);
    card.innerHTML='<img src="/favicon.svg" alt=""><small>EARTH STAR &nbsp; / &nbsp; 지구별 동물병원</small><h1></h1><p></p><form><div role="alert"></div></form><a href="/">홈페이지로 돌아가기</a>';
    card.querySelector('h1').textContent=title;card.querySelector('p').textContent=description;
    const form=card.querySelector('form'), error=form.querySelector('[role=alert]');
    for(const [name,label,auto] of fields){const line=document.createElement('label'),input=document.createElement('input');line.textContent=label;input.name=name;input.type='password';input.autocomplete=auto;input.maxLength=128;input.required=true;line.append(input);form.insertBefore(line,error)}
    if(!submit)return;
    const btn=document.createElement('button');btn.textContent=submit;btn.type='submit';form.append(btn);
    if(cancel){const back=document.createElement('button');back.textContent='편집기로 돌아가기';back.type='button';back.className='light';back.onclick=()=>{if(!btn.disabled){auth.replaceChildren();auth.hidden=true;editor.hidden=false}};form.append(back)}
    form.onsubmit=async e=>{e.preventDefault();if(btn.disabled)return;btn.disabled=true;error.textContent='';try{await handler(Object.fromEntries(new FormData(form)))}catch(e){error.textContent=e.message;form.reset()}finally{btn.disabled=false}};
  }
  function password(){
    const fields=setup?[]:[['current','현재 비밀번호','current-password']];fields.push(['password','새 비밀번호','new-password'],['again','새 비밀번호 확인','new-password']);
    show(setup?'관리자 비밀번호 설정':'비밀번호 변경','12자 이상으로 설정해 주세요. 설정 후에는 이 기기를 포함해 모든 기기에서 비밀번호로 로그인합니다. 다른 기기는 로그아웃됩니다.',fields,'비밀번호 저장',async b=>{
      if(b.password.trim().length<12||b.password!==b.again)throw Error('비밀번호가 12자 이상이고 두 칸이 같은지 확인해 주세요.');
      await call('password',{password:b.password,current:b.current});deviceKey=null;
      if(location.origin===origin)try{indexedDB.deleteDatabase('earthstar-owner-v1')}catch{}
      alert('비밀번호를 저장했습니다. 다음 로그인부터 사용해 주세요.');location.reload();
    },true);
  }
  async function login(){
    const state=await call('session');setup=state.setup;
    if(state.authenticated)return openEditor();
    if(!setup)return show('관리자 로그인','병원 소식과 사진, 진료 안내를 관리하세요.',[['password','관리자 비밀번호','current-password']],'로그인',async b=>{await call('login',b);await openEditor()});
    deviceKey=await key().catch(()=>null);
    if(!deviceKey||!state.nonce){show('관리자 전용 공간','최초 비밀번호 설정 전입니다. 등록된 브라우저에서 먼저 설정해 주세요.',[]);if(location.origin!==origin){const a=document.createElement('a');a.href=origin+'/admin';a.textContent='최초 설정 주소로 이동';auth.querySelector('form').append(a)}return}
    show('홈페이지 관리','등록된 이 브라우저에서만 처음 시작할 수 있어요. 편집기를 열고 관리자 비밀번호를 설정해 주세요.',[],'이 기기로 시작하기',async()=>{
      const s=await call('session');if(s.authenticated)return openEditor();if(!s.nonce)return location.reload();
      const bytes=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},deviceKey,new TextEncoder().encode('EARTH STAR setup:'+s.nonce));
      await call('device',{signature:btoa(String.fromCharCode(...new Uint8Array(bytes)))});await openEditor();
    });
  }
  async function upload(file){
    if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>20*1024*1024)throw Error('20MB 이하의 JPG, PNG, WebP 파일을 선택해 주세요.');
    const img=await createImageBitmap(file).catch(()=>{throw Error('사진을 읽지 못했습니다. 다른 파일을 선택해 주세요.')});
    const canvas=document.createElement('canvas'),scale=Math.min(1,1800/Math.max(img.width,img.height));
    canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);img.close();
    let encoded=canvas.toDataURL('image/webp',.9);if(encoded.length>3450000)encoded=canvas.toDataURL('image/webp',.72);
    if(!encoded.startsWith('data:image/webp;base64,')||encoded.length>3499999)throw Error('사진을 변환하지 못했습니다. 크기를 줄이거나 최신 Chrome에서 시도해 주세요.');
    return (await call('upload',{photo:encoded.split(',')[1]})).url;
  }
  function preview(data){
    sessionStorage.setItem('earthstar-preview',JSON.stringify(data));
    try{const tab=window.open('/#admin-preview','_blank');if(!tab)throw Error('팝업을 허용한 뒤 다시 시도해 주세요.');tab.opener=null}finally{sessionStorage.removeItem('earthstar-preview')}
  }
  async function logout(){
    try{await call('logout');location.reload()}catch{show('로그아웃하지 못했어요','인터넷 연결을 확인하고 다시 시도해 주세요.',[],'다시 로그아웃',logout)}
  }
  async function openEditor(){
    const live=await call('read');revision=live.revision;auth.replaceChildren();
    window.startEditor(live.data,{upload,password,logout,preview,save:async data=>{if(!await askConfirm('홈페이지에 공개할까요?','저장하면 누구나 볼 수 있습니다. 환자·보호자 개인정보가 없는지, 사용해도 되는 사진인지 확인해 주세요.','저장하고 공개'))throw Error('아직 저장하지 않았습니다. 입력한 내용은 그대로 있습니다.');const result=await call('save',{revision,data});revision=result.revision}});
    if(setup){
      const banner=document.createElement('div');banner.id='owner-note';banner.textContent='아직 이 브라우저에서만 시작할 수 있어요. 브라우저 데이터를 지우기 전에 비밀번호를 설정하세요. ';
      const button=document.createElement('button');button.textContent='비밀번호 설정';button.onclick=()=>document.querySelector('#ed-password').click();banner.append(button);editor.prepend(banner);document.querySelector('#ed-password').textContent='비밀번호 설정';
    }
    window.scrollTo(0,0);
  }
  show('홈페이지 관리','관리자 권한을 확인하고 있습니다.',[]);
  login().catch(e=>show('관리자 연결 확인',e.message,[],'다시 시도',()=>location.reload()));
})();
