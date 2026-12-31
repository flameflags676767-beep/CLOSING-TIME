import './style.css';import {Game} from './game.js';import {Lobby} from './multiplayer.js';
const net=new Lobby(),status=document.querySelector('#lobbyStatus'),start=document.querySelector('#startGame'),name=()=>document.querySelector('#playerName').value.trim()||'SURVIVOR';let launched=false;
function launch(){if(launched)return;launched=true;document.querySelector('#menu').hidden=true;document.querySelector('#hud').hidden=false;window.game=new Game(net);window.game.start();}
net.onUpdate(s=>{status.textContent=s.message;start.disabled=!s.canStart;});
net.onEvent(e=>{if(e.type==='start')launch();});
document.querySelector('#createRoom').onclick=async()=>{try{const r=await net.create(name());status.textContent='방 번호: '+r.code+' · 친구에게 공유하세요.';}catch(e){status.textContent=e.message;}};
document.querySelector('#joinRoom').onclick=async()=>{try{const r=await net.join(document.querySelector('#roomCode').value.trim(),name());status.textContent='방 '+r.code+' 참가 완료 · 방장이 시작할 때까지 대기';}catch(e){status.textContent=e.message;}};
start.onclick=async()=>{try{await net.start();}catch(e){status.textContent=e.message;}};
window.addEventListener('beforeunload',()=>net.disconnect());