const SCARE_ZONES=[{id:'clothing',x:-11,z:-20,r:3.6},{id:'atrium',x:0,z:-12,r:3.2},{id:'foodcourt',x:11,z:-20,r:3.5},{id:'cinema',x:22,z:-20,r:3.5}];
export class LocalSession{
 constructor({respawnDelayMs=2600}={}){this.id='LOCAL_PLAYER';this.isLocal=true;this.respawnDelayMs=respawnDelayMs;this.scared=new Set();this.handlers={checkpoint:null,life:null,event:[],remote:null};this.game=null;this.checkpoint=0;this.respawnTimer=null;}
 attach(game){this.game=game;}onCheckpoint(fn){this.handlers.checkpoint=fn;}onLife(fn){this.handlers.life=fn;}onEvent(fn){this.handlers.event.push(fn);}onRemote(fn){this.handlers.remote=fn;}
 sendPosition(position){for(const z of SCARE_ZONES){if(this.scared.has(z.id))continue;if(Math.hypot(position[0]-z.x,position[2]-z.z)<z.r){this.scared.add(z.id);this.handlers.event.forEach(fn=>fn({type:'jumpscare',zone:z.id}));break;}}}
 damageMonster(id,damage){const target=this.game?.monsters?.list.find(m=>m.name===id);if(!target||target.hp<=0)return;target.hp=Math.max(0,target.hp-damage);if(target.hp===0){target.root.visible=false;this.game?.notify(id+' 격퇴');}}
 playerDown(){if(this.respawnTimer)return;this.respawnTimer=setTimeout(()=>{this.respawnTimer=null;const p=this.game?.mall?.checkpoints?.[this.checkpoint]||[0,8];this.handlers.life?.({checkpoint:this.checkpoint,players:[{id:this.id,alive:true,hp:100,position:[p[0],0,p[1]]}]});},this.respawnDelayMs);}
 activateCheckpoint(index){if(Number.isInteger(index)&&index>=this.checkpoint&&index<5){this.checkpoint=index;this.handlers.checkpoint?.(index);}}
 disconnect(){if(this.respawnTimer)clearTimeout(this.respawnTimer);this.respawnTimer=null;}
}