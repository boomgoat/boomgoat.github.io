const SIZE = 70;
function rng(seed) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function seedDoodles(width, height, count=SIZE) {
  const random = rng(28491);
  return Array.from({length:count}, (_,i) => {
    // Scatter loose, uneven groups along the full page with a few outliers.
    const pocket = random();
    const spreadY = random();
    const y = pocket < .46 ? Math.pow(spreadY,1.7)
      : pocket < .73 ? .34+.66*spreadY : spreadY;
    const pick = random();
    const scatterX = random();
    const x = pick < .35 ? .04+.27*scatterX
      : pick < .76 ? .64+.32*scatterX : .15+.70*scatterX;
    const size = 21+18*random();
    const radius = size*(width<680?.30:.40);
    return {
      x:x*width, y:y*height, size, radius,
      vx:(random()<.5?-1:1)*(6+18*random()),
      vy:(random()<.52?1:-1)*(18+15*random()),
      angle:random()*70-35,
      spin:(random()<.5?-1:1)*(2+7*random()),
      glyph:i
    };
  });
}

// A moving pointer sweeps a capsule through the field. Push away from the
// nearest point on its path, not just the event endpoint (fast moves still hit).
const CURSOR_RADIUS = 120;
const DRIFT_SPEED = 42;
const RIPPLE_SPEED_LIMIT = 125;

export function pushCursorRipple(dots, from, to) {
  const dx=to.x-from.x,dy=to.y-from.y;
  const length=Math.hypot(dx,dy);
  if(length<2) return 0;
  const ux=dx/length,uy=dy/length;
  const amount=Math.min(length,32)*2.1;
  let hits=0;
  for(const p of dots){
    const along=Math.max(0,Math.min(length,(p.x-from.x)*ux+(p.y-from.y)*uy));
    const px=p.x-(from.x+ux*along),py=p.y-(from.y+uy*along);
    const distance=Math.hypot(px,py),reach=CURSOR_RADIUS+p.radius;
    if(distance>=reach) continue;
    const side=p.glyph%2===0?1:-1;
    const nx=distance>.01?px/distance:-uy*side;
    const ny=distance>.01?py/distance:ux*side;
    const kick=amount*(1-distance/reach)**2;
    p.vx+=kick*(nx+.14*ux);
    p.vy+=kick*(ny+.14*uy);
    const speed=Math.hypot(p.vx,p.vy);
    if(speed>RIPPLE_SPEED_LIMIT){
      p.vx*=RIPPLE_SPEED_LIMIT/speed;
      p.vy*=RIPPLE_SPEED_LIMIT/speed;
    }
    hits++;
  }
  return hits;
}

export function advanceDoodles(dots, seconds, width, height) {
  let collisions=0;
  for (const p of dots) {
    // Ripple energy settles back to a slow drift; bumping neighbors still works.
    const speed=Math.hypot(p.vx,p.vy);
    if(speed>DRIFT_SPEED){
      const scale=(DRIFT_SPEED+(speed-DRIFT_SPEED)*Math.exp(-2.3*seconds))/speed;
      p.vx*=scale; p.vy*=scale;
    }
    p.x+=p.vx*seconds;
    p.y+=p.vy*seconds;
    p.angle=(p.angle+p.spin*seconds)%360;
  }
  for (let i=0; i<dots.length; i++) {
    const a=dots[i];
    for (let j=i+1; j<dots.length; j++) {
      const b=dots[j];
      const dx=b.x-a.x,dy=b.y-a.y,reach=a.radius+b.radius;
      if (Math.abs(dx)>=reach||Math.abs(dy)>=reach) continue;
      const square=dx*dx+dy*dy;
      if (square>=reach*reach) continue;
      const distance=Math.sqrt(square);
      const nx=distance>0.001?dx/distance:1;
      const ny=distance>0.001?dy/distance:0;
      const correction=(reach-distance+.02)*.5;
      a.x-=nx*correction; a.y-=ny*correction;
      b.x+=nx*correction; b.y+=ny*correction;
      const approach=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
      if (approach<0) {
        a.vx+=approach*nx; a.vy+=approach*ny;
        b.vx-=approach*nx; b.vy-=approach*ny;
        a.spin=-a.spin; b.spin=-b.spin;
        collisions++;
      }
    }
  }
  // Wrap only around the whole page perimeter, never at section lines.
  for (const p of dots) {
    const r=p.size*.6;
    if (p.x < -r) p.x+=width+r*2;
    if (p.x > width+r) p.x-=width+r*2;
    if (p.y < -r) p.y+=height+r*2;
    if (p.y > height+r) p.y-=height+r*2;
  }
  return collisions;
}
