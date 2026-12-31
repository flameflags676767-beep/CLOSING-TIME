import {io} from 'socket.io-client';
export class Lobby{
 constructor(){this.socket=io(import.meta.env.VITE_SERVER_URL||'http://localhost:3001',{reconnection:true,reconnectionAttempts:8});this.listeners=[];this.eventListeners=[];this.socket.on('room:update',r=>this.emit({message:'방 '+r.code+' · '+r.players.length+'/2명',canStart:r.players.length===2&&r.host===this.socket.id,code:r.code,players:r.players}));this.socket.on('game:event',e=>this.eventListeners.forEach(fn=>fn(e)));this.socket.on('game:checkpoint',i=>this.checkpoint?.(i));this.socket.on('player:state',s=>this.remote?.(s));this.socket.on('game:life',s=>this.life?.(s));this.socket.on('connect_error',()=>this.emit({message:'서버 연결 실패: npm run server 실행을 확인하세요.',canStart:false}));}
 get id(){return this.socket.id;}
 onUpdate(f){this.listeners.push(f);}emit(s){this.listeners.forEach(f=>f(s));}
 request(event,data={}){return new Promise((resolve,reject)=>this.socket.timeout(8000).emit(event,data,(err,r)=>{if(err)return reject(new Error('서버 응답 시간 초과 · 연결 상태를 확인하세요.'));if(!r?.ok)return reject(new Error(r?.error||'요청 실패'));resolve(r);}));}
 create(name){return this.request('room:create',{name});}join(code,name){if(!code)return Promise.reject(new Error('방 번호를 입력하세요.'));return this.request('room:join',{code,name});}start(){return this.request('room:start',{});}
 sendPosition(position,yaw,pitch=0){this.socket.emit('player:move',{position,yaw,pitch});}damageMonster(id,damage){this.socket.emit('monster:damage',{id,damage});}playerDown(){this.socket.emit('player:down');}activateCheckpoint(i){this.socket.emit('checkpoint:activate',i);}
 onCheckpoint(f){this.checkpoint=f;}onEvent(f){this.eventListeners.push(f);}onRemote(f){this.remote=f;}onLife(f){this.life=f;}disconnect(){this.socket.disconnect();}
}