export class BossSystem{
 constructor(g){this.g=g;this.hp=1000;this.maxHp=1000;this.active=false;this.defeated=false;this.phase=1;this.cooldown=0;}
 activate(){if(this.active||this.defeated)return;if(this.g.net.isLocal)this.applyState({active:true,hp:this.maxHp,defeated:false});else this.g.net.activateBoss?.();this.g.notify('THE MANAGER가 나타났습니다.');}
 damage(n){if(!this.active||this.defeated)return false;if(this.g.net.isLocal)this.applyDamageLocal(n);else this.g.net.damageBoss?.(n);return true;}
 applyDamageLocal(n){const hp=Math.max(0,this.hp-Math.max(0,n));this.applyState({active:hp>0,hp,defeated:hp===0});}
 applyState(s){if(!s)return;this.hp=Math.max(0,Math.min(this.maxHp,Number(s.hp)||0));this.active=!!s.active&&!s.defeated;this.defeated=!!s.defeated||this.hp===0;this.phase=this.hp<300?3:this.hp<650?2:1;const panel=document.querySelector('#boss'),health=document.querySelector('#bossHealth');if(panel)panel.hidden=!this.active;if(health)health.textContent=Math.ceil(this.hp/this.maxHp*100)+'%';if(this.defeated)this.g.flow?.bossDefeatedNow();}
 update(dt){if(!this.active||this.g.player.downed)return;this.cooldown-=dt;if(this.cooldown<=0){this.cooldown=5/this.phase;if(Math.hypot(this.g.player.position.x,this.g.player.position.z)<7)this.g.player.hp=Math.max(0,this.g.player.hp-7*this.phase);}}
}