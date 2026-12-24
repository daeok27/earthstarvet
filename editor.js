(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  const categories = ['병원소식', '건강가이드', '진료사례'];
  const photoNames = {
    exterior: ['병원 외관', 'exterior.svg'], interior: ['병원 내부', 'interior.svg'],
    dog: ['강아지', 'companion-dog-640.webp'], cat: ['고양이', 'companion-cat-640.webp'],
    rabbit: ['토끼·소형포유류', 'exotic-rabbit-640.webp'], parrot: ['조류', 'exotic-parrot-640.webp'], tortoise: ['파충류', 'exotic-tortoise-640.webp']
  };
  const imagePath = /^\/api\/cms\?image=[0-9a-f]{32}\.webp$/;
  const pages = [
    ['기본 정보', '연락처와 방문 안내를 관리합니다.', [
      ['병원 안내', ['phone','대표 전화','전화번호 안내 준비 중','tel'], ['address','주소','정확한 주소 확인 후 안내 예정'], ['hours','진료시간','진료시간·휴게시간 확인 후 안내 예정','area'], ['directions','주차·교통','주차와 대중교통 안내 준비 중','area'], ['mapUrl','지도 링크','https://','url']],
      ['방문 안내 및 하단 정보', ['notice','공지사항','보호자에게 알릴 내용을 입력하세요.','area'], ['business','사업자 정보','병원 기본 정보 · 사업자 정보는 확인 후 게시 예정입니다.','area']]
    ]],
    ['예약·SNS', 'https://로 시작하는 전체 주소를 붙여 넣으세요. 비워 둔 채널은 연결되지 않습니다.', [
      ['상담·예약', ['kakaoUrl','카카오톡 상담','https://','url'], ['naverUrl','네이버 예약','https://','url']],
      ['소셜 채널', ['youtubeUrl','유튜브','https://','url'], ['blogUrl','블로그','https://','url'], ['instagramUrl','인스타그램','https://','url']]
    ]],
    ['소개·진료', '홈페이지 첫 화면과 동물별 안내 문구를 편집합니다.', [
      ['병원 소개', ['heroIntro','첫 화면 소개','강아지와 고양이부터 작고 특별한 친구들까지. 가족을 생각하는 마음으로 만나는 지구별 동물병원입니다.','area'], ['about','병원 소개글','가족의 모습을 하고 있지 않아도, 우리에게는 모두 가족이니까요. 함께하는 동물과 보호자 모두에게 편안한 만남을 생각합니다. 병원의 공간과 진료에 대한 자세한 이야기를 곧 전해 드리겠습니다.','area']],
      ['대표원장 (첫 번째)', ['doctor','성명과 직함','예: ○○○ 대표원장'], ['bio','소개 및 약력','성명·약력 등 확인된 정보로 안내하겠습니다.','area']],
      ['대표원장 (두 번째)', ['doctor2','두 번째 대표원장 성명과 직함','예: ○○○ 대표원장'], ['bio2','두 번째 대표원장 소개 및 약력','비워 두면 홈페이지에 표시되지 않습니다.','area']],
      ['동물별 진료 안내', ['dog','강아지','나이와 평소 활동량, 최근 식욕의 변화를 메모해 주세요. 언제부터 달라졌는지도 함께 알려주시면 방문 준비에 도움이 됩니다.','area'], ['cat','고양이','평소 성격과 이동할 때의 반응, 최근 움직임과 식욕의 변화를 메모해 주세요. 아이의 익숙한 일상을 함께 들려주세요.','area'], ['exotic','특수동물','작은 몸에 담긴 저마다의 일상. 방문 전 정확한 동물종과 진료 가능 여부를 확인해 주세요.','area']]
    ]],
    ['사진', '가로형 사진을 권장합니다. 업로드한 사진은 저장해야 홈페이지에 반영됩니다.'],
    ['케어노트', '목록 위쪽부터 표시됩니다. 글을 펼쳐 수정하거나 화살표로 순서를 바꾸세요.']
  ];
  // In-page dialog: browsers can silently suppress window.confirm(), which looked like a cancel.
  window.askConfirm = (title, text, yes) => new Promise(resolve => {
    const box = make('dialog','ed-ask'), row = make('div','ed-ask-row');
    const no = make('button','','취소'), ok = make('button','ed-ask-ok',yes);
    const heading = make('h2','',title);
    heading.id = 'ed-ask-title'; box.setAttribute('aria-labelledby', heading.id);
    no.type = ok.type = 'button';
    // Settle on the click itself; the native close event can arrive late.
    const finish = answer => { if (box.open) box.close(); box.remove(); resolve(answer); };
    no.onclick = () => finish(false); ok.onclick = () => finish(true);
    box.addEventListener('cancel', e => { e.preventDefault(); finish(false); });
    box.addEventListener('close', () => finish(false));
    row.append(no, ok); box.append(heading, make('p','',text), row);
    document.body.append(box); box.showModal(); ok.focus();
  });
  let session;
  window.startEditor = (data = {}, {save,upload,logout,password,preview}) => {
    session?.abort();
    session = new AbortController();
    const {signal} = session;
    const on = (el, event, fn) => el.addEventListener(event, fn, {signal});
    const root = $('editor'), nav = $('ed-nav'), fields = $('ed-fields'), feedback = $('ed-feedback');
    const saveBtn = $('ed-save'), previewBtn = $('ed-preview'), status = $('ed-status');
    const passBtn = $('ed-password'), logoutBtn = $('ed-logout');
    nav.replaceChildren(); fields.replaceChildren(); fields.disabled = false;
    $('auth').hidden = true; root.hidden = false; feedback.hidden = true;
    let baseline, saving = false, pending = 0, sequence = 0, timer;
    const inputs = {}, photos = {}, posts = [], sections = [], links = [];
    const button = (text, fn, cls) => {
      const b = make('button', cls, text); b.type = 'button';
      b.addEventListener('click', fn); return b;
    };
    function show(i, move = true) {
      sections.forEach((s, n) => {
        s.hidden = i !== n;
        if (n === i) links[n].setAttribute('aria-current', 'page');
        else links[n].removeAttribute('aria-current');
      });
      if (move) {
        sections[i].querySelector('h2').focus({preventScroll:true});
        window.scrollTo({top:0,behavior:'instant'});
      }
    }
    function message(text, ok = false) {
      clearTimeout(timer);
      feedback.hidden = !text; feedback.textContent = text;
      feedback.classList.toggle('ed-ok', ok);
      if (ok) timer = setTimeout(() => { if (!signal.aborted) feedback.hidden = true; }, 4500);
    }
    const read = group => Object.fromEntries(Object.entries(group).map(([k,v]) => [k,v.value.trim()]).filter(([,v]) => v));
    function collect() {
      const result = read(inputs);
      result.photos = read(photos);
      result.posts = posts.map(row => read(row.values));
      return result;
    }
    const dirty = () => JSON.stringify(collect()) !== baseline;
    function refresh() {
      const changed = dirty();
      const busy = saving || pending > 0;
      const text = saving ? '저장 중' : pending ? '사진 업로드 중' : changed ? '저장 전' : '저장됨';
      if (status.textContent !== text) status.textContent = text;
      status.classList.toggle('ed-dirty', changed || busy);
      saveBtn.disabled = busy || !changed;
      previewBtn.disabled = passBtn.disabled = logoutBtn.disabled = busy;
      fields.disabled = saving;
    }
    function field(box, group, src, [key, label, hint, kind = 'text']) {
      const wrap = make('div','ed-field');
      const line = make('div','ed-row');
      const name = make('label','',label);
      const control = make(kind === 'area' ? 'textarea' : kind === 'select' ? 'select' : 'input');
      control.id = 'ed-input-' + (++sequence); name.htmlFor = control.id;
      const count = make('span','ed-count');
      if (kind === 'select') categories.forEach(c => control.add(new Option(c,c)));
      else if (kind === 'area') control.rows = key === 'body' ? 9 : 3;
      else control.type = kind;
      if (hint) control.placeholder = hint;
      control.value = src[key] || '';
      control.dataset.label = label;
      if (!['select','date'].includes(kind)) {
        const limit = ({phone:30, doctor:80, doctor2:80, title:100, body:4000})[key] || 500;
        control.maxLength = limit;
        const update = () => count.textContent = control.value.length + ' / ' + limit;
        control.addEventListener('input', update); update();
      }
      if (['date','title','body','category'].includes(key)) control.required = true;
      group[key] = control;
      const err = make('p','ed-error'); err.hidden = true; err.id = control.id + '-error';
      control.setAttribute('aria-describedby',err.id);
      control.addEventListener('input', () => { err.hidden = true; control.removeAttribute('aria-invalid'); });
      line.append(name,count); wrap.append(line,control,err); box.append(wrap);
    }
    pages.forEach(([label, desc, groups], i) => {
      const link = button(label, () => show(i));
      const section = make('section'); section.id = 'ed-page-' + i;
      link.setAttribute('aria-controls',section.id);
      link.prepend(make('span','', '0' + (i+1)));
      const title = make('h2','',label); title.tabIndex = -1;
      section.append(title,make('p','ed-desc',desc + (i === 0 || i === 2 ? ' 비우면 기본 안내로 돌아갑니다.' : '')));
      groups?.forEach(([heading,...items]) => {
        const card = make('div','ed-card'); card.append(make('h3','',heading));
        items.forEach(item => field(card,inputs,data,item)); section.append(card);
      });
      links.push(link); sections.push(section); nav.append(link); fields.append(section);
    });
    function photo(box, group, key, original, label, fallback) {
      const slot = group[key] = {value: original || ''};
      const picker = make('input'); picker.type = 'file'; picker.hidden = true;
      picker.accept = 'image/jpeg,image/png,image/webp';
      const img = make('img'); img.alt = label + ' 미리보기'; img.loading = 'lazy';
      const line = make('div','ed-photo-line'); const actions = make('div','ed-actions');
      const choose = button('사진 선택', () => picker.click());
      const reset = button(fallback ? '기본으로' : '사진 삭제', () => { slot.value = ''; draw(); refresh(); });
      const error = make('p','ed-error'); error.setAttribute('role','alert');
      const state = make('span','ed-count');
      function draw() {
        const custom = imagePath.test(slot.value);
        img.hidden = !(custom || fallback);
        if (!img.hidden) img.src = custom ? slot.value : fallback;
        else img.removeAttribute('src');
        state.textContent = custom ? '등록 사진' : fallback ? '기본 이미지' : '선택 사항';
        choose.textContent = custom ? '사진 교체' : '사진 선택';
        choose.setAttribute('aria-label',label + ' ' + choose.textContent);
        reset.setAttribute('aria-label',label + ' ' + reset.textContent);
        reset.hidden = !custom; error.hidden = true;
      }
      picker.addEventListener('change', async () => {
        const file = picker.files[0]; picker.value = '';
        if (!file || saving || choose.disabled) return;
        if (file.size > 20*1024*1024 || !['image/jpeg','image/png','image/webp'].includes(file.type)) {
          error.hidden = false; error.textContent = '20MB 이하의 JPG, PNG, WebP 사진을 선택하세요.'; return;
        }
        pending++; choose.disabled = reset.disabled = true; error.hidden = true;
        choose.textContent = '올리는 중…'; refresh(); message('');
        let failure;
        try {
          const url = await upload(file);
          if (!imagePath.test(url)) throw new Error('사진 주소를 확인하지 못했습니다. 다시 시도하세요.');
          slot.value = url;
        } catch (e) { failure = e?.message || '사진 업로드에 실패했습니다.'; }
        finally {
          pending--;
          if (!signal.aborted) {
            choose.disabled = reset.disabled = false; draw(); refresh();
            if (failure) {error.hidden = false; error.textContent = failure; message(label + ': ' + failure);}
          }
        }
      });
      line.append(make('strong','',label),state); actions.append(choose,reset);
      box.append(line,img,picker,actions,error); draw();
    }
    const grid = make('div','ed-grid');
    sections[3].append(make('p','ed-tip','JPG · PNG · WebP / 파일당 20MB 이하. 게시 권한이 있는 사진만 사용하세요.'), grid);
    Object.entries(photoNames).forEach(([key,[label,src]]) => {
      const card = make('div','ed-card ed-photo'); photo(card,photos,key,data.photos?.[key],label,src); grid.append(card);
    });
    const list = make('div','ed-list'), postBar = make('div','ed-row ed-postbar'), counter = make('strong');
    const empty = make('p','ed-empty','아직 작성한 글이 없습니다. 새 글을 작성해 보세요.');
    const add = button('+ 새 글 작성', () => {
      if (posts.length >= 30) return;
      const date = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date());
      const row = post({category:categories[0],date}); posts.unshift(row);
      list.prepend(row.node); row.node.open = true; order(); refresh(); row.values.title.focus();
    },'ed-primary');
    postBar.append(counter,add); sections[4].append(postBar,empty,list);
    function order() {
      counter.textContent = '게시글 ' + posts.length + ' / 30';
      empty.hidden = posts.length > 0; add.disabled = posts.length >= 30;
      posts.forEach((r,i) => {
        r.number.textContent = String(i+1).padStart(2,'0');
        r.up.disabled = i === 0; r.down.disabled = i === posts.length - 1;
      });
    }
    function post(src) {
      const node = make('details','ed-card ed-post'), values = {};
      const summary = make('summary'), number = make('span','ed-number'), text = make('span');
      const name = make('strong'), meta = make('small'); text.append(name,meta); summary.append(number,text);
      const body = make('div','ed-body'), split = make('div','ed-split');
      const tools = make('div','ed-actions');
      const move = delta => {
        const index = posts.indexOf(row), dest = index + delta;
        if (!posts[dest]) return;
        const next = posts[dest].node;
        if (delta > 0) next.after(node); else next.before(node);
        posts.splice(index,1); posts.splice(dest,0,row); order(); refresh();
        summary.focus();
      };
      const up = button('↑ 위로', () => move(-1)), down = button('↓ 아래로', () => move(1));
      const remove = button('글 삭제', async () => {
        if (pending) return message('사진 업로드가 끝난 뒤 삭제해 주세요.');
        if (!await askConfirm('이 글을 삭제할까요?','변경사항을 저장하면 홈페이지에서도 사라집니다.','삭제') || !posts.includes(row)) return;
        const i = posts.indexOf(row); posts.splice(i,1); node.remove(); order(); refresh();
        (posts[i]?.summary || posts[i-1]?.summary || add).focus();
      },'ed-danger');
      const row = {node,values,number,up,down,summary};
      tools.append(up,down,remove); body.append(tools,split);
      field(split,values,src,['category','분류','','select']); field(split,values,src,['date','게시일','','date']);
      field(body,values,src,['title','제목','글 제목']); field(body,values,src,['body','본문','내용을 작성하세요.','area']);
      const cover = make('div','ed-photo'); body.append(cover);
      photo(cover,values,'image',src.image,'대표 사진');
      const sync = () => {
        name.textContent = values.title.value.trim() || '제목 없는 글';
        meta.textContent = values.category.value + ' · ' + values.date.value;
      };
      body.addEventListener('input',sync); sync(); node.append(summary,body); return row;
    }
    (data.posts || []).forEach(item => { const row = post(item); posts.push(row); list.append(row.node); });
    function valid() {
      for (const group of [inputs,...posts.map(p => p.values)]) {
        for (const [k,el] of Object.entries(group)) {
          if (k === 'image') continue;
          const v = el.value.trim(); let msg = '';
          if (el.required && !v) msg = '필수 항목입니다. 값을 입력하세요.';
          else if (el.maxLength > 0 && v.length > el.maxLength) msg = el.maxLength + '자 이내로 입력하세요.';
          else if (v && k === 'phone' && (!/^[0-9 ()+-]+$/.test(v) || !/^[0-9]{8,15}$/.test(v.replace(/\D/g,'')))) msg = '숫자 8~15자리와 공백, 붙임표, 괄호, +만 사용할 수 있습니다.';
          else if (v && el.type === 'url') {
            try {
              const url = new URL(v);
              if (!/^https:\/\/[^/]/i.test(v) || /[\s\\]/.test(v) || url.username || url.password) throw Error();
            } catch { msg = 'https://로 시작하는 올바른 주소를 입력하세요.'; }
          } else if (k === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(v)) msg = '올바른 날짜를 선택하세요.';
          if (msg) {
            show(sections.indexOf(el.closest('section')),false);
            const item = el.closest('details'); if (item) item.open = true;
            const err = $(el.id+'-error'); err.textContent = msg; err.hidden = false;
            el.setAttribute('aria-invalid','true'); el.focus({preventScroll:true}); el.scrollIntoView({block:'center'});
            message(el.dataset.label + ': ' + msg); return false;
          }
        }
      }
      return true;
    }
    on(fields,'input', () => { message(''); refresh(); });
    on(previewBtn,'click', () => {
      if (pending || saving || !valid()) return;
      try { message(''); preview(collect()); } catch(e) {message(e?.message || '미리보기를 열지 못했습니다.');}
    });
    on(saveBtn,'click',async () => {
      if (pending || saving || !dirty() || !valid()) return;
      const value = collect(), snapshot = JSON.stringify(value);
      saving = true; message(''); refresh();
      try {
        await save(value);
        if (!signal.aborted) { baseline = snapshot; message('변경사항을 저장했습니다.',true); }
      } catch(e) { if (!signal.aborted) message(e?.message || '저장하지 못했습니다. 다시 시도하세요.'); }
      finally { if (!signal.aborted) {saving = false; refresh();} }
    });
    on(window,'beforeunload',e => {
      if (dirty() || pending || saving) { e.preventDefault(); e.returnValue = true; }
    });
    on(logoutBtn,'click', async () => {
      if (dirty() && !await askConfirm('로그아웃할까요?','저장하지 않은 변경사항이 사라집니다.','로그아웃')) return;
      session.abort(); logout();
    });
    on(passBtn,'click', () => {
      if (dirty()) { message('변경사항을 먼저 저장한 뒤 비밀번호를 변경해 주세요.'); return; }
      password();
    });
    baseline = JSON.stringify(collect()); order(); show(0,false); refresh();
  };
})();
