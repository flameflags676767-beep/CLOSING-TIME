import {io} from 'socket.io-client';
export class Lobby{
 constructor(){this.socket=io(import.meta.env.VITE_SERVER_URL||'http://localhost:3001',{reconnection:true,reconnectionAttempts:8});this.listeners=[];this.eventListeners=[];this.socket.on('room:update',r=>this.emit({message:'방 '+r.code+' · '+r.players.length+'/2명',canStart:r.players.length===2&&r.host===this.socket.id,code:r.code,players:r.players}));this.socket.on('game:event',e=>this.eventListeners.forEach(fn=>fn(e)));this.socket.on('game:checkpoint',i=>this.checkpoint?.(i));this.socket.on('player:state',s=>this.remote?.(s));this.socket.on('game:life',s=>this.life?.(s));this.socket.on('connect_error',()=>this.emit({message:'서버 연결 실패: npm run server 실행을 확인하세요.',canStart:false}));}
 get id(){return this.socket.id;}
 onUpdate(f){this.listeners.push(f);}emit(s){this.listeners.forEach(f=>f(s));}
 create(name){return new Promise((ok,no)=>this.socket.emit('room:create',{name},r=>r?.ok?ok(r):no(Error(r?.error||'방 생성 실패'))));}
 join(code,name){return new Promise((ok,no)=>this.socket.emit('room:join',{code,name},r=>r?.ok?ok(r):no(Error(r?.error||'방 참가 실패'))));}
 start(){return new Promise((ok,no)=>this.socket.emit('room:start',{},r=>r?.ok?ok(r):no(Error(r?.error||'게임 시작 실패'))));}
 sendPosition(position,yaw,pitch=0){this.socket.emit('player:move',{position,yaw,pitch});}damageMonster(id,damage){this.socket.emit('monster:damage',{id,damage});}playerDown(){this.socket.emit('player:down');}activateCheckpoint(i){this.socket.emit('checkpoint:activate',i);}
 onCheckpoint(f){this.checkpoint=f;}onEvent(f){this.eventListeners.push(f);}onRemote(f){this.remote=f;}onLife(f){this.life=f;}disconnect(){this.socket.disconnect();}
}