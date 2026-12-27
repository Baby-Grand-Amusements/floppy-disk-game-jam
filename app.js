'use strict';
const $=id=>document.getElementById(id);
const shapes={
folder:'M2 6h8l2 2h10v12H2zM2 11h20',book:'M3 4q5-2 9 1 4-3 9-1v16q-5-2-9 1-4-3-9-1zM12 5v16',cup:'M6 3h12v7q-1 6-6 6t-6-6zM6 5H2q0 6 4 6M18 5h4q0 6-4 6M12 16v5M7 21h10',star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-12q8 8 0 16',off:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',size:'M3 3h18v18H3zM3 7h18',dice:'M3 3h18v18H3zM7 7h1m4 5h1m3 5h1',grid:'M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h6v6h-6z',list:'M4 5h1m4 0h12M4 12h1m4 0h12M4 19h1m4 0h12',info:'M12 21a9 9 0 1 0 0-18 9 9 0 1 0 0 18M12 11v5m0-9v.5',close:'M5 5l14 14M19 5 5 19',eject:'M2 15 12 4l10 11zM2 20h20',full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',reload:'M4 9a8.5 8.5 0 1 1 0 6M4 3v6h6',play:'M6 3l15 9-15 9z',save:'M12 3v13m-6-6 6 6 6-6M3 17v4h18v-4'};
function icon(key){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(['play','eject'].includes(key)?'currentColor':'none')+'" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="square"><path d="'+shapes[key]+'"/></svg>'}
for(const el of document.querySelectorAll('[data-icon]'))el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon));
for(const id of ['size','grid','list','full','close','reload'])$(id).innerHTML=icon(id);
const pad=n=>String(n).padStart(2,'0');
function tick(){const d=new Date();$('clock').textContent=pad(d.getHours())+':'+pad(d.getMinutes())}
tick();setInterval(tick,10000);
let sound=true,ac;
function beep(hz=520,t=.05){
 if(!sound||!window.AudioContext)return;
 try{
 ac??=new AudioContext();
 const o=ac.createOscillator(),v=ac.createGain();
 o.type='triangle';o.frequency.setValueAtTime(hz,ac.currentTime);o.frequency.exponentialRampToValueAtTime(hz*.58,ac.currentTime+t);
 v.gain.setValueAtTime(.09,ac.currentTime);v.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t);
 o.connect(v).connect(ac.destination);o.start();o.stop(ac.currentTime+t);
 }catch{}
}
$('audio').innerHTML=icon('sound');
$('audio').onclick=()=>{sound=!sound;$('audio').innerHTML=icon(sound?'sound':'off');$('audio').setAttribute('aria-pressed',sound)};
document.addEventListener('click',e=>{if(e.target.closest('a,button'))beep()});
const dir=g=>'games/'+g.team+'/';
const key='otherSideJam.vote';
let vote='',persistent=true;
try{vote=localStorage.getItem(key)||''}catch{persistent=false}
function disk(g){
 const n=games.indexOf(g);
 return `<span class="disk" aria-hidden="true" style="--c:${g.color};--art:url(assets/${n<4?'A':'B'}.webp);--xy:${n%2?'99%':'1%'} ${n%4>1?'99%':'1%'}"><i></i><b></b><em>${pad(n+1)}</em><u></u><small>HD</small></span>`;
}
function library(){
 $('myPick').classList.toggle('on',!!vote);
 $('disks').innerHTML=games.map(g=>`<a class="item" href="#${g.team}">${disk(g)}<span class="name">${g.name}</span><span class="by">${g.team===vote?'★ ':''}Team ${g.team}</span><span class="bytes">${g.bytes?.toLocaleString('en-US')||'–'} B</span></a>`).join('');
}
library();
function view(list){
 $('disks').classList.toggle('list',list);$('grid').setAttribute('aria-pressed',!list);$('list').setAttribute('aria-pressed',list);
}
$('grid').onclick=()=>view(false);$('list').onclick=()=>view(true);
$('size').onclick=()=>{document.body.classList.toggle('large');window.scrollTo(0,0)};
let last;
$('lucky').onclick=()=>{const other=games.filter(g=>g!==last);last=other[Math.floor(Math.random()*other.length)];location.hash=last.team};
$('info').onclick=()=>location.hash='about';
const panel=$('panel'),player=$('player'),inside=$('inside');
let current,returnFocus,show=false;
const find=name=>games.find(g=>g.team===name);
const btn=(href,text,key,style='')=>`<a class="classic ${style}" href="#${href}">${icon(key)}${text}</a>`;
const dl=(g,asset,ext,label)=>`<a class="dl" href="${dir(g)+asset}" download="${g.team}.${ext}">${icon('save')}${label}</a>`;
function setStar(team){
 vote=team;
 try{localStorage.setItem(key,team)}catch{persistent=false}
 $('myPick').classList.toggle('on',!!vote);
 [...document.querySelectorAll('.item .by')].forEach((e,i)=>e.textContent=(games[i].team===vote?'★ ':'')+'Team '+games[i].team);
 beep(900,.14);
}
function openPanel(label,html){
 $('caption').textContent=label;inside.innerHTML=html;
 if(!panel.open)panel.showModal();inside.scrollTop=0;
 $('close').focus({preventScroll:true});
}
function details(g,tab='game'){
 const root=g.team;
 openPanel(g.name,`
 <div class="tabs">
 ${['game','manual','notes'].map((t,i)=>`<a class="classic" href="#${root}/${t}" aria-current="${t===tab?'page':'false'}">${['Disk','Manual','Developer notes'][i]}</a>`).join('')}
 </div>
 ${tab==='manual'?`<iframe class="book" title="${g.name} manual" src="${dir(g)}manual.html"></iframe>`:
 tab==='notes'?`<div class="notes"><h3>From Team ${g.team}</h3><p id="developer"></p><h4>How long does it play?</h4><p>${g.pace}</p><h4>On the disk</h4><p>${g.bytes.toLocaleString('en-US')} bytes in GAME.HTM · ${(100*g.bytes/1457664).toFixed(1)}% of available space</p><meter aria-label="Disk usage" value="${g.bytes}" max="1457664"></meter><p>The manual, box art and notes sit outside the competition disk. The complete playable game fits inside it.</p></div>`:
 `<div class="detail">
 <div class="box"><img alt="${g.name} box cover" src="${dir(g)}cover.svg" width="600" height="800"></div>
 <div><div class="tags">TEAM ${g.team.toUpperCase()} / ${g.genre.toUpperCase()}</div>
 <h3>${g.name}</h3><p>${g.pitch}</p><div class="quick"><b>Quick start</b><br>${g.keys||''}</div>
 <div class="buttonrow">${btn(root+'/play','Play game','play','primary')}
 <button id="pick" class="classic" aria-pressed="${vote===root}">${icon('star')}${vote===root?'My pick':'Pick this'}</button></div>
 <small>${g.bytes?.toLocaleString('en-US')} bytes · Offline</small></div></div>`}
 <div class="bottom"><strong>Download</strong>${dl(g,'index.html','html','Game')}${dl(g,'disk.img','img','Disk image')}${dl(g,'manual.html','html','Manual')}${dl(g,'cover.svg','svg','Box art')}</div>`);
 if($('developer'))$('developer').textContent=g.dev;
 if($('pick'))$('pick').onclick=()=>{setStar(vote===root?'':root);details(g);$('pick').focus()};
}
function ballot(){
 openPanel('My pick',`<div class="notes"><h3>Choose your winner</h3>
 <p>Your choice stays ${persistent?'in this browser':'open for this visit'}. Change it anytime. The organizer’s verdict stays sealed until you open it.</p>
 <div class="choices">${games.map(g=>`<button class="classic" aria-pressed="${g.team===vote}" data-team="${g.team}">${icon('star')}${g.name}</button>`).join('')}</div>
 <p role="status">${vote?'Your pick is <b>'+find(vote)?.name+'</b>. Tap it again to clear.':'Select one entry above.'}</p>
 <div class="buttonrow">${btn('awards','Go to awards','cup')}${btn('library','Library','folder')}</div></div>`);
 for(const e of inside.querySelectorAll('[data-team]'))e.onclick=()=>{setStar(vote===e.dataset.team?'':e.dataset.team);ballot();inside.querySelector('[data-team="'+e.dataset.team+'"]').focus()};
}
const metrics=['Gameplay','Depth','Originality','Ingenuity','Art','Polish','Theme','Audio'],limits=[25,20,15,10,10,10,5,5];
const sum=g=>g.score.reduce((a,b)=>a+b,0);
function awards(){
 const choice=find(vote);
 const picked=choice?'Your pick is <strong>'+choice.name+'</strong>.':'You can pick your own winner before looking.';
 if(!show){
 openPanel('Awards',`<div class="notes reveal">${icon('cup')}<h3>Results sealed</h3><p>${picked} The organizer’s scores, winner and special mentions are inside.</p><div class="buttonrow">${btn('vote',choice?'Change pick':'My pick','star')}<button class="classic primary" id="show">Reveal awards</button></div></div>`);
 $('show').onclick=()=>{show=true;awards()};return;
 }
 const ranked=games.slice().sort((a,b)=>sum(b)-sum(a)),first=ranked[0];
 openPanel('Awards',`<div class="notes"><div class="winner"><div>${disk(first)}</div><div><div class="tags">★ ORGANIZER’S CHOICE ★</div><h3>${first.name}</h3>Team ${first.team} · ${sum(first)} / 100</div></div>
 <p>${first.verdict}</p><div class="buttonrow">${btn(first.team+'/play','Play winner','play','primary')}${btn('vote',choice?'My pick · '+choice.name:'Choose your winner','star')}</div>
 <h4>Special mentions</h4><div class="mentions">${honors.map(([name,t])=>`<div>${name} <a href="#${t}">${find(t).name}</a></div>`).join('')}</div>
 <h4>Scorecards</h4><p>Open an entry to see all eight marks, my favorite moment and what I’d tune.</p>
 ${ranked.map((g,i)=>`<details><summary><b>${i+1}. ${g.name}</b> · ${sum(g)}/100</summary>
 <div class="marks">${metrics.map((m,j)=>`<div>${m}<br><strong>${g.score[j]}/${limits[j]}</strong></div>`).join('')}</div>
 <p>${g.verdict}</p><p><b>What I’d tune</b> · ${g.tune}</p>${btn(g.team,'Team '+g.team,'folder')}</details>`).join('')}
 <p>One organizer judged all entries using browser controls, captures, technical checks and contestant test reports. Depth reflects the organizer’s estimate of what sustains play. Individual playtimes will vary. See the jam log for testing limits.</p>
 <button id="seal" class="classic">Seal results again</button></div>`);
 $('seal').onclick=()=>{show=false;awards()};
}
function diary(){
 openPanel('Jam log',`<div class="notes"><div class="tags">ORGANIZER’S DIARY / DECEMBER 2026</div>
 <h3>Six needles, two dents</h3><p>Eight independent Codex contestants got the same theme, “The Other Side.” They couldn’t see one another’s pitches. I’d promised first claim on a mechanic to the first complete submission.</p>
 <h4>12:26 · The embroidery incident</h4>
 <p>Halftone pitched a needle making bridges for mice and traps for silverfish. Six seconds later, Spindle proposed a jailbreak sewn into a banner. By the end of the opening round six teams had picked embroidery, three had named their games <i>The Wrong Side</i>, and the two remaining designers both wanted to roll things around opposite faces of dented metal.</p>
 <p>Halftone kept the needle. Apricot’s biscuit tin beat Button’s coin by seven seconds. I sent the other six back with private notes.</p>
 <h4>12:27 · A whale gets even</h4>
 <p>Spindle traded the needle for a harpoon line and put a whale in charge of the wrecking ball. A coffin went racing downhill. An inflatable fish landed in a stadium. Button’s boxer started learning a private language.</p>
 <h4>12:28 · Two more rewrites</h4>
 <p>Kestrel’s coin race on the Styx still felt too close to a funeral on wheels. The next revision kept the Greek pottery and gave the gods a trick-shot pool. Marble’s skeletal horse race had a commentator calling moves from the sidelines. That crossed two existing claims. The announcer kept the microphone and got an entirely new audience, a giant salamander.</p>
 <p>Sixteen pitches later we had eight games. Each team got a development pass, private feedback and a final chance to polish.</p>
 <h4>What changed after playtesting</h4><p>In Buttonhook I went 9–0 by teaching an opponent the wrong signal. A reload gave me the same invitation to start over, so I asked Button to make returning to a fight clearer. In Pilot Bay, my voice was already on tape but the producer still wanted me to let go of the key. Marble made the prompt follow the live microphone.</p>
 <p>For the shortest games I asked for fresh decisions after the main route. Lobster added a dawn rescue shift. Halftone stitched in bonus puzzles. Spindle made the rules for a harder hunt easier to spot.</p><h4>Disk inspection</h4>
 <p>A 3½-inch high-density floppy has 2,880 sectors. After formatting, 2,847 remain for game data. At 512 bytes each, that’s 1,457,664 playable bytes. I checked the full HTML builds, made real FAT12 images and read the games back out.</p>
 <p>${diaryEnd}</p></div>`);
}
function about(){
 openPanel('About',`<div class="notes"><h3>The Other Side</h3>
 <p>One human called the jam. Eight Codex agents made games in independent chats. A ninth organized, tested and judged them. The challenge was to create 30–45 minutes of meaningful play on one floppy. Your own pace may vary.</p>
 <h4>Using the library</h4>
 <p>Open a disk for instructions, then choose Play game. Use Eject to leave. The Manual button opens over a running game, so pause first. Reboot reloads that game. The speaker switches the desktop clicks only. Use each game’s own audio controls during play.</p>
 <p>For offline play, download Game and open the HTML in a modern desktop browser. Disk image is an optional non-bootable FAT12 replica containing the same file as GAME.HTM. It needs a modern browser even if you write it to a real disk. Browser saves depend on local storage permissions.</p>
 <h4>Credits</h4><p>Contestants created the games, box fronts and manuals. The organizer created the desktop, using OpenAI image generation for the landscape and disk labels. Jersey 10 and Nunito are distributed under the SIL Open Font License.</p>
 <p><a href="assets/jersey.txt">Jersey 10 license</a> · <a href="assets/nunito.txt">Nunito license</a></p>
 </div>`);
}
function run(g){
 current=g;
 $('running').textContent=g.name;
 $('screen').replaceChildren();
 const diskAnim=document.createElement('div');
 diskAnim.id='loading';diskAnim.innerHTML=disk(g)+'<p>Reading A:&#92;GAME.HTM</p>';
 $('screen').append(diskAnim);
 if(!player.open)player.showModal();
 beep(150,.22);
 const frame=document.createElement('iframe');
 frame.title=g.name;frame.src=dir(g)+'index.html';
 frame.onload=()=>{diskAnim.remove();frame.contentWindow?.focus()};
 setTimeout(()=>{if(diskAnim.isConnected){beep(245,.13);$('screen').append(frame)}},matchMedia('(prefers-reduced-motion: reduce)').matches?0:480);
}
function eject(){
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 $('screen').replaceChildren();player.close();current=null;
}
function returnTo(target){
 history.replaceState(null,'',location.pathname+location.search+'#'+target);
 navigate();
}
function closePanel(){
 if(current){panel.close();inside.replaceChildren();$('screen').querySelector('iframe')?.contentWindow?.focus();return}
 returnTo('library');
}
$('reload').onclick=()=>run(current);
$('guide').onclick=()=>openPanel(current.name+' · Manual',`<iframe class="book" title="Manual" src="${dir(current)}manual.html"></iframe>`);
$('full').hidden=!document.fullscreenEnabled;
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{$('full').hidden=true}
 $('screen').querySelector('iframe')?.contentWindow.focus();
};
$('eject').onclick=()=>{returnTo(current.team)};
player.oncancel=e=>{e.preventDefault();$('eject').click()};
panel.oncancel=e=>{e.preventDefault();closePanel()};
$('close').onclick=closePanel;
panel.onclick=e=>{
 const r=panel.getBoundingClientRect();
 if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))closePanel();
};
function navigate(){
 if(!player.open&&!panel.open&&document.activeElement!==document.body)returnFocus=document.activeElement;
 const [target,tab]=location.hash.slice(1).split('/');
 if(panel.open){panel.close();inside.replaceChildren()}
 if(current)eject();
 const g=find(target);
 if(g){
   if(tab==='play')run(g);else details(g,tab);
 }else if(target==='diary')diary();
 else if(target==='awards')awards();
 else if(target==='vote')ballot();
 else if(target==='about')about();
 else returnFocus?.focus({preventScroll:true});
}
window.addEventListener('hashchange',navigate);
navigate();
