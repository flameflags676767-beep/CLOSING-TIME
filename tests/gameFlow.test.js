import test from 'node:test';
import assert from 'node:assert/strict';
import {GameFlow} from '../src/gameFlow.js';
function setup(){
 const elements=new Map();
 globalThis.document={
  querySelector(selector){if(!elements.has(selector))elements.set(selector,{textContent:'',hidden:true,disabled:false,addEventListener(){}});return elements.get(selector);},
  querySelectorAll(){return [];}
 };
 const game={player:{hp:50,battery:20,reserve:0},boss:{activate(){}},notify(){}};
 return {flow:new GameFlow(game),cleanup(){delete globalThis.document;}};
}
test('evidence, facility and boss unlock the true ending',()=>{const {flow,cleanup}=setup();assert.equal(flow.disableFacility(),false);for(let i=0;i<5;i++)flow.collectRecord(i);assert.equal(flow.disableFacility(),true);flow.bossDefeatedNow();assert.equal(flow.escape(),'TRUE END');cleanup();});
test('monster rewards cannot be farmed twice',()=>{const {flow,cleanup}=setup();flow.monsterDefeated('THE CRAWLER');flow.monsterDefeated('THE CRAWLER');assert.equal(flow.credits,20);cleanup();});
test('shop purchases spend credits and restore the selected resource',()=>{const {flow,cleanup}=setup();flow.credits=60;assert.equal(flow.buy('medkit'),true);assert.equal(flow.game.player.hp,100);assert.equal(flow.credits,15);assert.equal(flow.buy('ammo'),false);cleanup();});
