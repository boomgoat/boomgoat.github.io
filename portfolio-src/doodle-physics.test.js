import assert from 'node:assert/strict';
import {test} from 'node:test';
import {seedDoodles,advanceDoodles} from './doodle-physics.js';
const dot=(x,y,vx,vy)=>({x,y,vx,vy,radius:10,size:25,angle:0,spin:4});
test('head-on collision separates the marks and swaps momentum',()=>{
  const a=dot(50,70,20,0),b=dot(69,70,-20,0);
  assert.equal(advanceDoodles([a,b],.01,900,2200),1);
  assert.equal(a.vx,-20); assert.equal(b.vx,20);
  assert.ok(b.x-a.x>=20);
});
test('one mark can drift from hero to footer and wrap the whole page',()=>{
  const p=dot(50,40,0,30);
  for(let i=0;i<3800;i++)advanceDoodles([p],1/60,900,2200);
  assert.ok(p.y>1900&&p.y<2200);
  for(let i=0;i<650;i++)advanceDoodles([p],1/60,900,2200);
  assert.ok(p.y>0&&p.y<100);
});
test('full seeded field generates collisions without fixed section paths',()=>{
  const d=seedDoodles(1300,2200);
  let hits=0,crossed=false;
  const start=d.map(p=>p.y);
  for(let t=0;t<1500;t++)hits+=advanceDoodles(d,1/60,1300,2200);
  d.forEach((p,i)=>{if(start[i]<400&&p.y>800&&p.y<1400)crossed=true;assert.ok(Number.isFinite(p.x+p.y));});
  assert.equal(d.length,70);assert.ok(hits>0);assert.ok(crossed);
});
