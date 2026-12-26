(() => {
  const START = new Date(2026, 6, 29);
  const NEXT_MILESTONE = new Date(2027, 0, 29);
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const dayMs = 86400000;
  function updateCounters(){
    const now = new Date();
    const days = Math.max(0, Math.floor((new Date(now.getFullYear(),now.getMonth(),now.getDate()) - START)/dayMs));
    const months = Math.max(0,(now.getFullYear()-START.getFullYear())*12 + now.getMonth()-START.getMonth() - (now.getDate()<START.getDate()?1:0));
    ['#heroDays','#daysTogether'].forEach(s=>{const el=$(s);if(el)el.textContent=days.toLocaleString('ru-RU')});
    const m=$('#monthsTogether'); if(m)m.textContent=months;
    const milestone=$('#milestoneDays'); if(milestone) milestone.textContent=Math.max(0,Math.ceil((new Date(NEXT_MILESTONE.getFullYear(),NEXT_MILESTONE.getMonth(),NEXT_MILESTONE.getDate())-new Date(now.getFullYear(),now.getMonth(),now.getDate()))/dayMs));
  }
  updateCounters(); setInterval(updateCounters,60000);

  // Появление секций по мере прокрутки.
  const revealObserver = new IntersectionObserver(entries => entries.forEach(e=>{
    if(e.isIntersecting){e.target.classList.add('visible');revealObserver.unobserve(e.target)}
  }),{threshold:.12});
  $$('.reveal').forEach(el=>revealObserver.observe(el));

  // Лепестки: лёгкая анимация без тяжёлых библиотек.
  const canvas=$('#petals'), ctx=canvas.getContext('2d');
  let w=0,h=0,petals=[];
  function resize(){w=canvas.width=innerWidth*devicePixelRatio;h=canvas.height=innerHeight*devicePixelRatio;ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);w=innerWidth;h=innerHeight;petals=Array.from({length:innerWidth<700?14:25},()=>({x:Math.random()*w,y:Math.random()*h,r:3+Math.random()*5,s:.35+Math.random()*.8,a:Math.random()*6.28,dr:(Math.random()-.5)*.012}))}
  function draw(){ctx.clearRect(0,0,w,h);for(const p of petals){p.y+=p.s;p.x+=Math.sin(p.a)*.55;p.a+=p.dr;if(p.y>h+20){p.y=-20;p.x=Math.random()*w}ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.fillStyle='rgba(236,126,162,.48)';ctx.beginPath();ctx.ellipse(0,0,p.r*.65,p.r,0,0,Math.PI*2);ctx.fill();ctx.restore()}requestAnimationFrame(draw)}
  resize();addEventListener('resize',resize);draw();

  // Галерея.
  const photos=$$('.gallery-photo'), lightbox=$('#lightbox'), lightImg=$('#lightboxImage'), lightCap=$('#lightboxCaption');
  let photoIndex=0;
  function showPhoto(i){photoIndex=(i+photos.length)%photos.length;const b=photos[photoIndex];lightImg.src=b.dataset.photo;lightCap.textContent=b.dataset.caption||'';lightbox.classList.add('open');lightbox.setAttribute('aria-hidden','false')}
  function closePhoto(){lightbox.classList.remove('open');lightbox.setAttribute('aria-hidden','true');lightImg.src=''}
  photos.forEach((b,i)=>b.addEventListener('click',()=>showPhoto(i)));
  $('#lightboxClose').addEventListener('click',closePhoto);$('#photoPrev').addEventListener('click',()=>showPhoto(photoIndex-1));$('#photoNext').addEventListener('click',()=>showPhoto(photoIndex+1));
  lightbox.addEventListener('click',e=>{if(e.target===lightbox)closePhoto()});

  // Письмо.
  const modal=$('#letterModal'), envelope=$('#openLetter');
  function openLetter(){envelope.classList.add('open');modal.classList.add('open');modal.setAttribute('aria-hidden','false')}
  function closeLetter(){modal.classList.remove('open');modal.setAttribute('aria-hidden','true')}
  envelope.addEventListener('click',openLetter);$('#readLetter').addEventListener('click',openLetter);$('#closeLetter').addEventListener('click',closeLetter);
  modal.addEventListener('click',e=>{if(e.target===modal)closeLetter()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closePhoto();closeLetter()}if(e.key==='ArrowRight'&&lightbox.classList.contains('open'))showPhoto(photoIndex+1);if(e.key==='ArrowLeft'&&lightbox.classList.contains('open'))showPhoto(photoIndex-1)});

  // Общие обнимашки: облачный счётчик + локальное сохранение + синхронизация между двумя устройствами.
  const HUG_API='https://api.restful-api.dev/objects/ff808181a2289a8e01a2b480a73c565a';
  const hugKey='masha-hugs-v3';
  const hugCount=$('#hugCount'), hugButton=$('#hugButton');
  let hugs=Number(localStorage.getItem(hugKey)||0), hugPending=0;
  let hugQueue=Promise.resolve();

  function renderHugs(){hugCount.textContent=hugs.toLocaleString('ru-RU')}
  function setHugs(v){hugs=Math.max(0,Number(v)||0);localStorage.setItem(hugKey,String(hugs));renderHugs()}
  async function fetchHugs(){
    const r=await fetch(HUG_API,{cache:'no-store'});
    if(!r.ok) throw new Error('hug fetch');
    const j=await r.json();
    setHugs(j?.data?.hugs);
  }
  async function saveHugs(v){
    const r=await fetch(HUG_API,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'masha-hugs',data:{hugs:v}})});
    if(!r.ok) throw new Error('hug save');
    const j=await r.json();
    if(j?.data?.hugs!==undefined) setHugs(j.data.hugs);
  }
  function addHug(){
    hugPending++;
    hugQueue=hugQueue.then(async()=>{
      try{ await fetchHugs() }catch(_){}
      const next=hugs+1;
      setHugs(next);
      hugCount.animate([{transform:'scale(1)'},{transform:'scale(1.35)',color:'#ff9fbd'},{transform:'scale(1)'}],{duration:420,easing:'ease-out'});
      hugButton.classList.remove('tapped');void hugButton.offsetWidth;hugButton.classList.add('tapped');
      try{ await saveHugs(next) }catch(_){}
      hugPending--;
    });
  }
  renderHugs();
  hugButton.addEventListener('click',addHug);
  fetchHugs().catch(()=>{});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!hugPending)fetchHugs().catch(()=>{})});
  window.addEventListener('focus',()=>{if(!hugPending)fetchHugs().catch(()=>{})});
  setInterval(()=>{if(!document.hidden&&!hugPending)fetchHugs().catch(()=>{})},6000);

  // Терминал-сюрприз.
  const out=$('#terminalOutput'), input=$('#terminalInput');
  const commands={
    help:'Доступные команды: help, cat why.txt, ./hug.sh, git log, surprise',
    'cat why.txt':'Ты делаешь обычные дни особенными. Ты умеешь поддержать. Ты — моё любимое чудо. И я люблю тебя просто за то, что ты есть. ♡',
    './hug.sh':'Обнимашка успешно отправлена Маше. Получатель: самая любимая девушка. Статус: бесконечно. ♡',
    'git log':'29.07.2026 — всё началось\\nавгуст — первое свидание\\nсентябрь — новые воспоминания\\n29.10.2026 — три месяца вместе',
    surprise:'Секрет найден: если бы мне пришлось выбирать снова, я бы снова выбрал тебя. ♡'
  };
  function runCommand(raw){const cmd=raw.trim().toLowerCase();out.textContent=commands[cmd]||'Команда не найдена. Попробуй help.';if(cmd==='surprise'){out.textContent=commands.surprise;out.animate([{opacity:.3,transform:'scale(.98)'},{opacity:1,transform:'scale(1)'}],{duration:500})}}
  $('#terminalForm').addEventListener('submit',e=>{e.preventDefault();if(input.value.trim())runCommand(input.value);input.value=''});
  $$('.terminal-shortcuts button').forEach(b=>b.addEventListener('click',()=>runCommand(b.dataset.command)));

  // Музыка: «Где бы я ни был» — BUSHIDO ZHO, старт с 24-й секунды, автозапуск при входе, тихо (20%).
  const TRACK_START = 24;
  const MUSIC_VOLUME = 0.2;
  const audio=$('#bgMusic'), musicBtn=$('#musicToggle'), musicPrompt=$('#musicPrompt');
  const isIOS=/iP(hone|ad|od)/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  audio.volume = MUSIC_VOLUME;
  let userPaused=false, musicUnlocked=false, iosGain=null, iosCtx=null;

  // На iOS громкость <audio> игнорируется — подключаем трек через GainNode с коэффициентом 0.2.
  function ensureIOSGain(){
    if(!isIOS) return;
    try{
      if(!iosCtx){
        const AC=window.AudioContext||window.webkitAudioContext;
        if(!AC) return;
        iosCtx=new AC();
        const src=iosCtx.createMediaElementSource(audio);
        iosGain=iosCtx.createGain();
        iosGain.gain.value=MUSIC_VOLUME;
        src.connect(iosGain);
        iosGain.connect(iosCtx.destination);
      }
      if(iosCtx.state!=='running') iosCtx.resume().catch(()=>{});
    }catch(_){}
  }
  function seekToStart(){
    try{ if(audio.readyState>=1) audio.currentTime=TRACK_START; }catch(_){}
  }
  function syncMusicUI(){
    const on=!audio.paused && !audio.ended;
    musicBtn.classList.toggle('playing',on);
    musicBtn.setAttribute('aria-label',on?'Выключить музыку':'Включить музыку');
    musicBtn.title=on?'Выключить музыку':'Включить музыку';
    musicPrompt.classList.toggle('show',!on && !userPaused);
  }
  function startMusic(reset){
    if(userPaused) return Promise.resolve();
    ensureIOSGain();
    audio.volume = MUSIC_VOLUME;
    if(reset || !audio.currentTime) seekToStart();
    // play() вызываем синхронно внутри обработчика пользовательского действия — иначе iOS не даст звук.
    return audio.play().then(()=>{musicUnlocked=true;syncMusicUI()}).catch(()=>syncMusicUI());
  }
  function toggleMusic(){
    if(!audio.paused && !audio.ended){userPaused=true;audio.pause();syncMusicUI()}
    else{userPaused=false;startMusic(!audio.currentTime || audio.ended)}
  }

  // Пытаемся сразу при загрузке; если браузер заблокировал звук — запускаем на первом же касании/клике/клавише.
  ['click','touchend','pointerup','keydown'].forEach(evt=>{
    document.addEventListener(evt,e=>{
      if(musicUnlocked || userPaused) return;
      if(e.target && (e.target.closest('#musicToggle')||e.target.closest('#musicPrompt'))) return;
      startMusic(false);
    },{capture:true,passive:true});
  });
  audio.addEventListener('loadedmetadata',()=>{if(!audio.currentTime)seekToStart()},{once:true});
  audio.addEventListener('canplay',()=>{if(!audio.paused)seekToStart();else if(!userPaused&&!musicUnlocked)startMusic(true)},{once:true});
  audio.addEventListener('ended',()=>startMusic(true));
  audio.addEventListener('play',syncMusicUI);
  audio.addEventListener('pause',syncMusicUI);
  audio.addEventListener('error',syncMusicUI);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!userPaused)startMusic(false)});
  window.addEventListener('pageshow',()=>{if(!userPaused)startMusic(false)});
  musicBtn.addEventListener('click',toggleMusic);
  musicPrompt.addEventListener('click',()=>startMusic(true));
  seekToStart();
  startMusic(true);

  // Активный пункт навигации.
  const sections=$$('main section[id]');
  const navObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){$$('.topbar nav a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+e.target.id))}}),{rootMargin:'-35% 0px -55% 0px'});
  sections.forEach(s=>navObserver.observe(s));
})();