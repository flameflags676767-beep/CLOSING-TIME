export class BossSystem{
 constructor(g){this.g=g;this.hp=1000;this.active=false;this.defeated=false;this.phase=1;this.cooldown=0;}
 activate(){if(this.active||this.defeated)return;this.active=true;document.querySelector('#boss').hidden=false;this.g.notify('THE MANAGER가 나타났습니다.');}
 damage(n){if(!this.active||this.defeated)return false;this.hp=Math.max(0,this.hp-Math.max(0,n));this.phase=this.hp<300?3:this.hp<650?2:1;document.querySelector('#bossHealth').textContent=Math.ceil(this.hp/10)+'%';if(!this.hp){this.active=false;this.defeated=true;document.querySelector('#boss').hidden=true;this.g.flow?.bossDefeatedNow();}return true;}
 update(dt){if(!this.active||this.g.player.downed)return;this.cooldown-=dt;if(this.cooldown<=0){this.cooldown=5/this.phase;if(Math.hypot(this.g.player.position.x,this.g.player.position.z)<7)this.g.player.hp=Math.max(0,this.g.player.hp-7*this.phase);}}
}