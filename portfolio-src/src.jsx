import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {seedDoodles, advanceDoodles, pushCursorRipple} from './doodle-physics.js';
import {createRoot} from 'react-dom/client';
import './style.css';

const work=[
  ['VIP catering platform rewrite','I delivered an AI-assisted rewrite of a legacy VIP catering application into production, while keeping testing, security review, and release controls in place.'],
  ['Agentic Transformation Factory','I designed and built ATF, a local multi-agent platform that takes requirements through implementation, testing, and review. The released alpha supports parallel workflows, reusable skills, and persistent workflow state.'],
  ['Document automation','I built an Azure Document Intelligence pipeline to extract information from operational documents. It cut processing time by 98%.'],
  ['Airline equipment tracking','I designed and delivered a tracking system for more than 6 million airline assets. It added an audit trail and cut manual tracking and reconciliation effort by more than 98%.'],
];
const roles=[
  ['2023–Now','Emirates Flight Catering','Senior Software Engineer'],
  ['2022–23','CuddlyNest','Senior Frontend Engineer'],
  ['2021','Yilu','Frontend Engineer · contract'],
  ['2020–22','Nordic Systems','Full Stack Team Lead'],
  ['2017–20','Squaberry Studios','Frontend Developer'],
];

const pen = {
  whirl:'M32 10C19-2 4 8 5 21c1 12 20 16 25 5 4-8-6-15-12-10-4 4 2 9 6 6',
  skip:'M3 23c10 4 17-14 23-11 7 3-5 12 2 14 5 1 10-5 12-7',
  star:'M20 4l3 31M4 21l31-5M9 8l21 22M10 31L30 9',
  loop:'M4 21C2 11 15 6 25 8c13 3 15 13 7 19C20 35 5 31 4 21Z',
  wave:'M3 22c5-9 10-9 15-1s10 7 18-3',
  sparks:'M11 13l-4 12M21 10l-1 12M33 14l-6 11',
  bend:'M5 28c12 2 15-20 25-20 4 0 8 3 8 8',
  twist:'M3 30c12 0 25-14 20-22-4-5-10 2-6 9 5 7 14 3 20-2',
  zig:'M4 26l9-14 7 13 8-12 7 13',
  eyes:'M5 21q14-16 29-1-15 15-29 1Zm14-2 1 4',
  beans:'M5 24c0-7 9-8 11-1 2 7-11 9-11 1Zm18-8c0-6 9-8 11-3 4 7-10 10-11 3Z',
  arch:'M3 27c8-10 20-17 34-15M13 30c7-7 13-10 21-12',
  curl:'M5 12c7 1 9 16 18 17 8 1 12-8 7-12-4-3-8 0-8 4',
  ticks:'M5 12l8 6m8-2 5 8m8 0 3 8',
  knot:'M5 25c14-3 26-19 18-19-12 1-4 28 9 23 6-2 3-10-3-8-7 3-13 13-22 8',
};
const shapes=Object.values(pen);
const guardSelector='h1,h2,.intro,.work-list h3,.work-list p,.roles li,.email,.contact-note,.motion-toggle';
function DoodleField({moving}){
  const art=useRef(null);
  const live=useRef(null);
  useLayoutEffect(()=>{
    const layer=art.current;
    const main=layer.parentElement;
    const nodes=Array.from(layer.children);
    const world={width:0,height:0,dots:[],guards:[],frame:0,last:0};
    live.current=world;
    const resize=()=>{
      const width=document.documentElement.clientWidth,height=main.offsetHeight;
      if(!width||!height) return;
      layer.style.setProperty('--art-width',width+'px');
      if(!world.dots.length) world.dots=seedDoodles(width,height,nodes.length);
      else for(const p of world.dots){
        p.x*=width/world.width; p.y*=height/world.height;
        p.radius=p.size*(width<680?.30:.40);
      }
      world.width=width; world.height=height;
      const origin=layer.getBoundingClientRect();
      world.guards=[...main.querySelectorAll(guardSelector)].flatMap(e=>{
        const r=document.createRange();
        r.selectNodeContents(e);
        return [...r.getClientRects()].filter(b=>b.width>0&&b.height>0).map(b=>
          [b.left-origin.left-13,b.top-origin.top-12,b.right-origin.left+13,b.bottom-origin.top+12]);
      });
      draw(true);
    };
    function draw(all){
      const box=layer.getBoundingClientRect();
      const start=Math.max(0,-box.top-65),end=window.innerHeight-box.top+65;
      world.dots.forEach((p,i)=>{
        const node=nodes[i];
        const visible=p.y>=start&&p.y<=end;
        if (node.hidden===visible) node.hidden=!visible;
        if(!all&&!visible) return;
        const overType=world.guards.some(([l,t,r,b])=>p.x>l&&p.x<r&&p.y>t&&p.y<b);
        node.style.transform='translate3d('+p.x.toFixed(2)+'px,'+p.y.toFixed(2)+'px,0) translate(-50%,-50%) rotate('+p.angle.toFixed(1)+'deg)';
        node.style.opacity=overType?'.16':'1';
        if(all) node.style.setProperty('--size',Math.round(p.size*(world.width<680?.78:1))+'px');
      });
    }
    world.draw=draw;
    const onScroll=()=>draw(false);
    const observer=new ResizeObserver(resize);
    observer.observe(main);
    window.addEventListener('resize',resize);
    window.addEventListener('scroll',onScroll,{passive:true});
    resize();
    return()=>{
      observer.disconnect();
      window.removeEventListener('resize',resize);
      window.removeEventListener('scroll',onScroll);
      cancelAnimationFrame(world.frame);
      live.current=null;
    };
  },[]);
  useEffect(()=>{
    const world=live.current;
    if(!world||!moving) return;
    world.last=0;
    const layer=art.current;
    let previous=null;
    const trail=[];
    const clearTrail=()=>{previous=null;trail.length=0;};
    const onPointer=event=>{
      // Touch scrolling is not a ripple gesture. Don’t consume clicks or focus.
      if(event.pointerType!=='mouse') return;
      if(document.hidden) return;
      const box=layer.getBoundingClientRect();
      const point={x:event.clientX-box.left,y:event.clientY-box.top};
      if(previous){
        if(trail.length<12) trail.push([previous,point]);
        else trail[trail.length-1][1]=point;
      }
      previous=point;
    };
    window.addEventListener('pointermove',onPointer,{passive:true});
    document.documentElement.addEventListener('pointerleave',clearTrail);
    window.addEventListener('blur',clearTrail);
    window.addEventListener('scroll',clearTrail,{passive:true});
    document.addEventListener('visibilitychange',clearTrail);
    const tick=now=>{
      if(world.last&&world.width&&world.height){
        for(const [from,to] of trail) pushCursorRipple(world.dots,from,to);
        trail.length=0;
        advanceDoodles(world.dots,Math.min((now-world.last)/1000,.05),world.width,world.height);
        world.draw(false);
      }
      world.last=now;
      world.frame=requestAnimationFrame(tick);
    };
    world.frame=requestAnimationFrame(tick);
    return()=>{
      cancelAnimationFrame(world.frame);
      window.removeEventListener('pointermove',onPointer);
      document.documentElement.removeEventListener('pointerleave',clearTrail);
      window.removeEventListener('blur',clearTrail);
      window.removeEventListener('scroll',clearTrail);
      document.removeEventListener('visibilitychange',clearTrail);
    };
  },[moving]);
  return <div ref={art} className="doodle-world" aria-hidden="true">{Array.from({length:70},(_,i)=>
    <svg key={i} className="world-mark" viewBox="0 0 42 39" focusable="false"><path d={shapes[(i*7+Math.floor(i/4))%shapes.length]} vectorEffect="non-scaling-stroke"/></svg>
  )}</div>;
}

function useDoodleMotion(){
  const [override,setOverride]=useState(null);
  const [reduced,setReduced]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(()=>{
    const query=window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync=()=>setReduced(query.matches);
    query.addEventListener('change',sync);
    return()=>query.removeEventListener('change',sync);
  },[]);
  const moving=override ?? !reduced;
  return {
    moving,
    toggle:()=>setOverride(!moving)
  };
}
function App(){
  const doodles=useDoodleMotion();
  return <><a href="#main" className="skip">Skip to content</a>
    <header className="mast"><div className="shell nav-inner"><a href="#main" className="home" aria-label="Talha Iqbal Syed, home">T.</a><nav aria-label="Main navigation"><a href="#work">Work</a><a href="#experience">Experience</a><a href="#contact">Contact</a></nav></div></header>
    <main id="main" className="shell">
      <DoodleField moving={doodles.moving}/>
      <section className="hero" aria-label="Introduction">
        <button type="button" className="motion-toggle" onClick={doodles.toggle}>
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">{doodles.moving?<path d="M5 3v10m6-10v10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>:<path d="m5 3 8 5-8 5z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>}</svg>
          {doodles.moving?'Pause doodles':'Play doodles'}
        </button>
        <h1>Talha Iqbal<br/>Syed.</h1>
        <p className="intro">I’m a Senior Software Engineer based in Dubai.<br/>I lead the AI Lab at Emirates Flight Catering.</p>
        <p className="intro intro-detail">I work with engineering and operations teams to find where AI can help, test what works, and take the right projects into production.</p>
        
      </section>
      <section id="work" className="section">
        <h2>Selected work</h2>
        <div className="work-list">{work.map(([title,blurb])=><article key={title}><h3>{title}</h3><p>{blurb}</p></article>)}</div>
        
      </section>
      <section id="experience" className="section">
        <h2>Experience</h2>
        <ul className="roles">{roles.map(([date,company,role])=><li key={company}><span className="date">{date}</span><div><h3>{company}</h3><p>{role}</p></div></li>)}</ul>
      </section>
      <section id="contact" className="section contact">
        <h2>Let’s grab a coffee!</h2>
        <p className="contact-note">Talk shop, trade ideas or just hang out!</p>
        <div className="contact-links">
          <a className="email" href="mailto:talhaiqbal11@gmail.com">talhaiqbal11@gmail.com</a>
          <a className="email" href="https://github.com/boomgoat">Find me on GitHub <span aria-hidden="true">↗</span></a>
        </div>
        
      </section>
    </main></>;
}
createRoot(document.getElementById('root')).render(<App/>);
