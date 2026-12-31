import './style.css';
import {Game} from './game.js';
import {Lobby} from './multiplayer.js';
import {LocalSession} from './localSession.js';
const menu=document.querySelector('#menu'),status=document.querySelector('#lobbyStatus'),start=document.querySelector('#startGame'),coopPanel=document.querySelector('#coopPanel'),name=()=>document.querySelector('#playerName').value.trim()||'SURVIVOR';
let mode='solo',lobby=null,launched=false;
function launch(session){if(launched)return;launched=true;menu.hidden=true;document.querySelector('#hud').hidden=false;window.game=new Game(session);window.game.start();}
function setMode(next){if(launched)return;mode=next;document.querySelectorAll('.mode-card').forEach(card=>{const selected=card.dataset.mode===mode;card.classList.toggle('selected',selected);card.setAttribute('aria-pressed',String(selected));});coopPanel.hidden=mode!=='coop';if(mode==='solo'){lobby?.disconnect();lobby=null;start.disabled=false;start.innerHTML='쇼핑몰 진입 <span>→</span>';status.textContent='싱글 플레이 · 서버 연결 없이 바로 시작할 수 있습니다.';}else{if(!lobby){lobby=new Lobby();lobby.onUpdate(s=>{status.textContent=s.message;start.disabled=!s.canStart;});lobby.onEvent(e=>{if(e.type==='start')launch(lobby);});}start.disabled=true;start.innerHTML='2인 방에서 시작 <span>→</span>';status.textContent='방을 만들거나 친구가 만든 방 번호를 입력하세요.';}}
document.querySelectorAll('.mode-card').forEach(card=>card.addEventListener('click',()=>setMode(card.dataset.mode)));
document.querySelector('#createRoom').onclick=async()=>{if(!lobby)return;try{const r=await lobby.create(name());status.textContent='방 번호: '+r.code+' · 친구에게 공유하세요. 두 명이 모이면 시작할 수 있습니다.';}catch(e){status.textContent=e.message;}};
document.querySelector('#joinRoom').onclick=async()=>{if(!lobby)return;try{const r=await lobby.join(document.querySelector('#roomCode').value.trim().toUpperCase(),name());status.textContent='방 '+r.code+' 참가 완료 · 방장이 시작할 때까지 대기하세요.';}catch(e){status.textContent=e.message;}};
start.onclick=async()=>{if(mode==='solo'){launch(new LocalSession());return;}if(!lobby)return;try{await lobby.start();}catch(e){status.textContent=e.message;}};
window.addEventListener('beforeunload',()=>lobby?.disconnect());