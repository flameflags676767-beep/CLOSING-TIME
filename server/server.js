import express from 'express';
import {createServer} from 'node:http';
import {Server} from 'socket.io';
import {RoomManager} from './rooms.js';
import {GameState} from './gameState.js';
const app=express();app.get('/health',(_,res)=>res.json({ok:true,service:'closing-time',time:Date.now()}));
const http=createServer(app),io=new Server(http,{cors:{origin:process.env.CLIENT_ORIGIN?.split(',')||'*'}}),rooms=new RoomManager(),games=new Map();
io.on('connection',socket=>{
 socket.on('room:create',(data,cb=()=>{})=>{if(rooms.bySocket(socket.id))return cb({ok:false,error:'이미 방에 참가했습니다.'});const room=rooms.create(socket.id,data?.name);socket.join(room.code);const game=new GameState();game.registerPlayer(socket.id,data?.name);games.set(room.code,game);cb({ok:true,code:room.code});io.to(room.code).emit('room:update',room);});
 socket.on('room:join',(data,cb=()=>{})=>{const out=rooms.join(socket.id,data?.code,data?.name);if(!out.ok)return cb(out);socket.join(out.room.code);games.get(out.room.code)?.registerPlayer(socket.id,data?.name);cb({ok:true,code:out.room.code});io.to(out.room.code).emit('room:update',out.room);io.to(out.room.code).emit('game:life',games.get(out.room.code).snapshot());});
 socket.on('room:start',(_,cb=()=>{})=>{const room=rooms.bySocket(socket.id);if(!room||room.players.length!==2)return cb({ok:false,error:'두 명이 모두 참가해야 시작할 수 있습니다.'});if(room.host!==socket.id)return cb({ok:false,error:'방장만 시작할 수 있습니다.'});room.started=true;const game=games.get(room.code);game.started=true;io.to(room.code).emit('game:event',{type:'start'});io.to(room.code).emit('game:life',game.snapshot());cb({ok:true});});
 socket.on('player:move',data=>{const room=rooms.bySocket(socket.id);if(!room||!room.started)return;const game=games.get(room.code),state=game?.updatePosition(socket.id,data||{});if(!state)return;io.to(room.code).emit('player:state',state);const scare=game.triggerScare(state.position);if(scare)io.to(room.code).emit('game:event',{type:'jumpscare',zone:scare});});
 socket.on('player:down',()=>{const room=rooms.bySocket(socket.id);if(!room||!room.started)return;const game=games.get(room.code);io.to(room.code).emit('game:life',game.downPlayer(socket.id));});
 socket.on('monster:damage',data=>{const room=rooms.bySocket(socket.id);if(!room||!room.started)return;const game=games.get(room.code);if(game?.damageMonster(data?.id,data?.damage))io.to(room.code).emit('game:event',{type:'monster:damage',id:data.id,hp:game.monsters.get(data.id)});});
 socket.on('checkpoint:activate',index=>{const room=rooms.bySocket(socket.id);if(!room||!room.started)return;const game=games.get(room.code);const value=game.setCheckpoint(Number(index));io.to(room.code).emit('game:checkpoint',value);});
 socket.on('disconnect',()=>{const room=rooms.leave(socket.id);if(room){games.get(room.code)?.removePlayer(socket.id);io.to(room.code).emit('room:update',room);io.to(room.code).emit('game:life',games.get(room.code)?.snapshot());}else{for(const [code,game]of games){if(!game.players.has(socket.id))continue;game.removePlayer(socket.id);}}});
});
setInterval(()=>{for(const [code,game]of games){if(!game.started)continue;const event=game.tick();if(event){io.to(code).emit('game:life',event.state);if(event.type==='wipe')io.to(code).emit('game:event',{type:'wipe',checkpoint:event.state.checkpoint});else io.to(code).emit('game:event',{type:'revived'});}}},250);
const port=Number(process.env.PORT||3001);http.listen(port,()=>console.log('CLOSING TIME server on '+port));