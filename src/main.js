import './style.css';
import {Game} from './game.js';
import {Lobby} from './multiplayer.js';
import {LocalSession} from './localSession.js';

const menu=document.querySelector('#menu');
const status=document.querySelector('#lobbyStatus');
const start=document.querySelector('#startGame');
const coopPanel=document.querySelector('#coopPanel');
const playerName=()=>document.querySelector('#playerName')?.value.trim()||'SURVIVOR';
let mode='solo',lobby=null,launched=false;

function showError(error){
  console.error('[CLOSING TIME]',error);
  if(status) status.textContent='실행 오류: '+(error?.message||String(error))+' · 브라우저 새로고침 후 다시 시도하세요.';
  if(start){start.disabled=false;start.innerHTML='다시 시작 <span>↻</span>';}
}
function launch(session){
  if(launched)return;
  let game;
  try{
    // Keep the menu visible until the game has been constructed successfully.
    game=new Game(session);
    game.start();
    window.game=game;
    launched=true;
    menu.hidden=true;
    document.querySelector('#hud').hidden=false;
  }catch(error){
    try{game?.renderer?.dispose();game?.renderer?.domElement?.remove();}catch{}
    showError(error);
  }
}
function setMode(next){
  if(launched)return;
  mode=next==='coop'?'coop':'solo';
  document.querySelectorAll('.mode-card').forEach(card=>{
    const selected=card.dataset.mode===mode;
    card.classList.toggle('selected',selected);
    card.setAttribute('aria-pressed',String(selected));
  });
  coopPanel.hidden=mode!=='coop';
  if(mode==='solo'){
    lobby?.disconnect();lobby=null;
    start.disabled=false;
    start.innerHTML='쇼핑몰 진입 <span>→</span>';
    status.textContent='싱글 플레이 · 서버 연결 없이 바로 시작할 수 있습니다.';
  }else{
    start.disabled=true;
    start.innerHTML='2인 방에서 시작 <span>→</span>';
    status.textContent='방을 만들거나 친구가 만든 방 번호를 입력하세요.';
    if(!lobby){
      try{
        lobby=new Lobby();
        lobby.onUpdate(s=>{status.textContent=s.message;start.disabled=!s.canStart;});
        lobby.onEvent(e=>{if(e.type==='start')launch(lobby);});
      }catch(error){lobby=null;showError(error);}
    }
  }
}

// Delegated click handling keeps the mode buttons responsive even if menu markup changes.
document.addEventListener('click',event=>{
  const card=event.target.closest?.('.mode-card');
  if(card){event.preventDefault();setMode(card.dataset.mode);}
});
document.querySelector('#createRoom')?.addEventListener('click',async()=>{
  if(!lobby)return;
  try{const r=await lobby.create(playerName());status.textContent='방 번호: '+r.code+' · 친구에게 공유하세요. 두 명이 모이면 시작할 수 있습니다.';}
  catch(error){showError(error);}
});
document.querySelector('#joinRoom')?.addEventListener('click',async()=>{
  if(!lobby)return;
  try{const r=await lobby.join(document.querySelector('#roomCode').value.trim().toUpperCase(),playerName());status.textContent='방 '+r.code+' 참가 완료 · 방장이 시작할 때까지 대기하세요.';}
  catch(error){showError(error);}
});
start?.addEventListener('click',event=>{
  event.preventDefault();
  if(launched)return;
  if(mode==='solo'){launch(new LocalSession());return;}
  if(!lobby){showError(new Error('협동 서버에 연결되지 않았습니다.'));return;}
  lobby.start().catch(showError);
});
window.addEventListener('error',event=>showError(event.error||event.message));
window.addEventListener('unhandledrejection',event=>showError(event.reason));
setMode('solo');
window.addEventListener('beforeunload',()=>lobby?.disconnect());
