import * as THREE from 'three';
export class Interaction{
 constructor(g){this.g=g;this.ray=new THREE.Raycaster();addEventListener('keydown',e=>{if(e.code==='KeyE'&&!e.repeat)this.use();});}
 actionRoot(o){while(o&&!o.userData?.action)o=o.parent;return o||null;}
 update(){this.ray.setFromCamera(new THREE.Vector2(0,0),this.g.camera);const h=this.ray.intersectObjects(this.g.mall.interactables,true)[0];this.target=h&&h.distance<3.2?h.object:null;const a=this.actionRoot(this.target)?.userData.action;const labels={checkpoint:'체크포인트',shop:'생존자 상점',record:'사고 기록',facility:'시설 제어 장치',boss:'관리자 구역',exit:'탈출구'};document.querySelector('#prompt').textContent=a?'[E] '+labels[a]:'';}
 use(){const o=this.actionRoot(this.target);if(!o)return;const d=o.userData;if(d.action==='checkpoint'){this.g.net.activateCheckpoint(d.index);this.g.notify('체크포인트 활성화');}if(d.action==='shop')this.g.flow.openShop();if(d.action==='record')this.g.flow.collectRecord(d.index);if(d.action==='facility')this.g.flow.disableFacility();if(d.action==='boss')this.g.flow.canStartBoss();if(d.action==='exit')this.g.flow.escape();}
}