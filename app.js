/* Galeri Perkahwinan Haiqal & Farhanah
   Peranan: TETAMU (hantar gambar + ucapan) dan PEMILIK MAJLIS (log masuk, lihat, muat turun, padam).
   Konfigurasi ada dalam firebase-config.js. Panduan penuh ada dalam README.md. */
(function(){
 const $=id=>document.getElementById(id);
 let col=null,storage=null,auth=null,unsub=null,photos=[],pendingFile=null,current=null;
 const urls={};
 const status=(t,w)=>{const s=$('status');s.textContent=t;s.className='status'+(w?' warn':'')};
 const busy=b=>{$('bar').style.display=b?'block':'none';$('camBtn').disabled=$('galBtn').disabled=b};
 const fmt=t=>new Date(t).toLocaleString('ms-MY',{dateStyle:'medium',timeStyle:'short'});
 const safe=s=>(s||'tetamu').replace(/[^\w\-]+/g,'_').slice(0,30);
 const save=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};
 const getUrl=async p=>urls[p.path]||(urls[p.path]=await storage.ref(p.path).getDownloadURL());

 // ---- Hiasan 3D ----
 const fl=(x,y,s,r,d,z,inner)=>`<div class="fl" style="--x:${x};--y:${y};--s:${s};--r:${r}deg;--d:${d}s;--z:${z}">${inner}</div>`;
 const lf=(a,l,t,w,h)=>`<svg viewBox="0 0 60 100" style="left:${l};top:${t};width:${w};height:${h};transform:rotate(${a}deg)"><use href="#leaf"/></svg>`;
 const rs=(l,t,w,h,id)=>`<svg viewBox="-50 -50 100 100" style="left:${l};top:${t};width:${w};height:${h}"><use href="#${id||'rose'}"/></svg>`;
 const group=(l1,l2)=>lf(-55,'-25%','5%','55%','80%')+lf(60,'55%','8%','55%','80%')+lf(-15,'15%','-22%','50%','70%')+rs('10%','10%','80%','80%')+(l1||'')+(l2||'');
 $('decor').innerHTML=
  fl('-14%','-5%','46vmin',-20,0,14,group())+
  fl('78%','-6%','34vmin',25,1.4,10,group()+rs('55%','60%','50%','50%','bud'))+
  fl('-12%','72%','40vmin',200,.7,12,group())+
  fl('80%','76%','42vmin',160,2.1,16,group()+rs('-10%','50%','45%','45%','bud'));
 $('cluster').innerHTML=
  fl('0%','8%','80px',-10,0,6,lf(-60,'-20%','20%','45%','70%')+rs('0','0','100%','100%'))+
  fl('34%','-14%','110px',0,.6,10,lf(30,'60%','10%','45%','70%')+rs('0','0','100%','100%'))+
  fl('64%','12%','76px',14,1.2,7,rs('0','0','100%','100%','bud'));
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
  addEventListener('pointermove',e=>{const r=document.documentElement.style;
   r.setProperty('--px',(e.clientX/innerWidth-.5)*2);r.setProperty('--py',(e.clientY/innerHeight-.5)*2)},{passive:true});
  addEventListener('deviceorientation',e=>{if(e.gamma==null)return;const r=document.documentElement.style;
   r.setProperty('--px',Math.max(-1,Math.min(1,e.gamma/30)));r.setProperty('--py',Math.max(-1,Math.min(1,(e.beta-45)/30)))},{passive:true});
 }

 // Skala gambar: kembalikan dataURL atau Blob
 function scaled(file,max,q,blob){return new Promise((res,rej)=>{
  const u=URL.createObjectURL(file),im=new Image();
  im.onload=()=>{const r=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');
   c.width=Math.round(im.width*r);c.height=Math.round(im.height*r);
   c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
   blob?c.toBlob(b=>b?res(b):rej(),'image/jpeg',q):res(c.toDataURL('image/jpeg',q))};
  im.onerror=()=>rej(new Error('bad'));im.src=u})}


 // ---- Peranan 1: TETAMU ----
 async function pick(file){
  if(!file)return;
  try{pendingFile=file;$('prevImg').src=await scaled(file,700,.7);$('wish').value='';$('prev').classList.add('open')}
  catch(e){status('Gambar tidak dapat dibuka. Cuba lagi.',1)}
 }
 $('camBtn').onclick=()=>$('camIn').click();
 $('galBtn').onclick=()=>$('galIn').click();
 $('camIn').onchange=e=>{pick(e.target.files[0]);e.target.value=''};
 $('galIn').onchange=e=>{pick(e.target.files[0]);e.target.value=''};
 $('prevNo').onclick=()=>{$('prev').classList.remove('open');pendingFile=null};
 $('prevOk').onclick=async()=>{
  const f=pendingFile;if(!f)return;
  if(!col){status('Laman belum disambungkan ke Firebase. Isi FIREBASE_CONFIG dalam app.js.',1);$('prev').classList.remove('open');return}
  $('prev').classList.remove('open');busy(true);status('Menghantar ke awan…');
  try{
   const ts=Date.now(),path='photos/'+ts+'-'+Math.random().toString(36).slice(2,8)+'.jpg';
   const thumb=await scaled(f,420,.65),full=await scaled(f,1800,.85,true);
   await storage.ref(path).put(full,{contentType:'image/jpeg'});
   await col.add({name:$('gname').value.trim(),cap:$('wish').value.trim(),ts,thumb,path});
   pendingFile=null;status('');$('formCard').hidden=true;$('thanks').hidden=false;
  }catch(e){status('Penghantaran gagal. Semak internet dan cuba lagi.',1)}
  busy(false);
 };
 $('again').onclick=()=>{$('thanks').hidden=true;$('formCard').hidden=false};

 // ---- Peranan 2: PEMILIK MAJLIS ----
 function renderOwner(){
  const g=$('ogrid');g.textContent='';
  $('ocount').textContent=photos.length+' gambar & ucapan diterima';
  $('oempty').style.display=photos.length?'none':'block';
  photos.forEach(p=>{
   const it=document.createElement('div');it.className='it';
   const im=document.createElement('img');im.src=p.thumb;im.alt='Gambar tetamu';it.appendChild(im);
   const n=document.createElement('b');n.textContent=p.name||'Tetamu';it.appendChild(n);
   const c=document.createElement('p');c.textContent=p.cap||'(tiada ucapan)';it.appendChild(c);
   const t=document.createElement('small');t.textContent=fmt(p.ts);it.appendChild(t);
   it.onclick=()=>openView(p);g.appendChild(it);
  });
 }
 async function openView(p){
  current=p;$('viewImg').src=p.thumb;$('vName').textContent=p.name||'Tetamu';
  $('vCap').textContent=p.cap||'(tiada ucapan)';$('vTime').textContent=fmt(p.ts);
  $('view').classList.add('open');
  try{$('viewImg').src=await getUrl(p)}catch(e){}
 }
 $('viewNo').onclick=()=>$('view').classList.remove('open');
 $('view').onclick=e=>{if(e.target.id==='view')$('view').classList.remove('open')};
 const blobOf=async p=>(await fetch(await getUrl(p))).blob();
 $('dl').onclick=async()=>{
  try{save(await blobOf(current),'haiqal-farhanah-'+safe(current.name)+'-'+current.ts+'.jpg')}
  catch(e){try{window.open(await getUrl(current),'_blank')}catch(_){}}
 };
 $('del').onclick=async()=>{
  if(!confirm('Padam gambar dan ucapan ini secara kekal?'))return;
  try{await storage.ref(current.path).delete().catch(()=>{});await col.doc(current.id).delete();$('view').classList.remove('open')}
  catch(e){alert('Gagal memadam.')}
 };
 const wishText=()=>photos.map((p,i)=>(i+1)+'. '+(p.name||'Tetamu')+' ('+fmt(p.ts)+')\n   '+(p.cap||'(tiada ucapan)')).join('\n\n');
 $('dlWish').onclick=()=>save(new Blob(['UCAPAN TETAMU - HAIQAL & FARHANAH\n\n'+wishText()],{type:'text/plain'}),'ucapan-tetamu.txt');
 $('dlAll').onclick=async()=>{
  if(!photos.length||!window.JSZip)return;
  const zip=new JSZip();zip.file('ucapan-tetamu.txt',wishText());
  $('dlAll').disabled=true;
  try{
   for(let i=0;i<photos.length;i++){
    $('ostatus').textContent='Menyediakan ZIP '+(i+1)+' / '+photos.length+'…';
    zip.file(String(i+1).padStart(3,'0')+'-'+safe(photos[i].name)+'.jpg',await blobOf(photos[i]));
   }
   save(await zip.generateAsync({type:'blob'}),'galeri-haiqal-farhanah.zip');$('ostatus').textContent='ZIP siap dimuat turun.';
  }catch(e){$('ostatus').textContent='ZIP gagal. Pastikan CORS Storage telah ditetapkan (lihat langkah 5 dalam app.js).'}
  $('dlAll').disabled=false;
 };

 // ---- Log masuk pemilik ----
 const openLogin=()=>{$('lerr').textContent='';$('pw').value='';$('login').classList.add('open');setTimeout(()=>$('pw').focus(),50)};
 $('ownerLink').onclick=e=>{e.preventDefault();openLogin()};
 $('loginNo').onclick=()=>$('login').classList.remove('open');
 const doLogin=async()=>{
  if(!auth){$('lerr').textContent='Firebase belum disambungkan.';return}
  try{await auth.signInWithEmailAndPassword(OWNER_EMAIL,$('pw').value);$('login').classList.remove('open')}
  catch(e){$('lerr').textContent='Kata laluan salah. Cuba lagi.'}
 };
 $('loginOk').onclick=doLogin;$('pw').onkeydown=e=>{if(e.key==='Enter')doLogin()};
 $('logout').onclick=()=>auth&&auth.signOut();
 const mode=owner=>{$('guest').hidden=owner;$('owner').hidden=!owner;$('decor').style.display=owner?'none':'';
  $('ownerLink').style.display=owner?'none':'';window.scrollTo(0,0)};

 // ---- Sambungan Firebase ----
 (function(){
  try{
   if(!window.firebase||FIREBASE_CONFIG.apiKey.startsWith('ISI')){status('Mod pratonton: isi FIREBASE_CONFIG dalam app.js untuk mengaktifkan penghantaran.',1);return}
   firebase.initializeApp(FIREBASE_CONFIG);
   col=firebase.firestore().collection('photos');storage=firebase.storage();auth=firebase.auth();
   auth.onAuthStateChanged(u=>{
    if(unsub){unsub();unsub=null}
    if(u){mode(true);unsub=col.orderBy('ts','desc').onSnapshot(s=>{photos=s.docs.map(d=>({...d.data(),id:d.id}));renderOwner()},()=>{$('ostatus').textContent='Gagal memuatkan data.'})}
    else{photos=[];mode(false)}
   });
   if(location.hash==='#pemilik')openLogin();
  }catch(e){}
 })();
})();
