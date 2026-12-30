atlasScene((el, ctx) => {
  const title=el.querySelector('h1')
  const name=title.textContent
  const {min,max,sin,cos,PI}=Math
  // The heading keeps its original accessible name and a faint outline at each pickup point.
  title.setAttribute('aria-label',name)
  const slots=[name[0],name.at(-1)].map(letter=>{
    const slot=document.createElement('span')
    slot.className='letter-slot'
    slot.setAttribute('aria-hidden','true')
    const glyph=document.createElement('span')
    glyph.dataset.letter=letter
    slot.append(letter,glyph)
    return slot
  })
  title.replaceChildren(slots[0],name.slice(1,-1),slots[1])
  const grid=document.createElement('canvas')
  const bg=grid.getContext('2d')
  let w,h,floor,scale,arms
  const mint='#7bfce1', amber='#ffd68b'
  function line(c,points,color,width=1) {
    c.beginPath()
    for(const p of points)c.lineTo(...p)
    c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function ring(c,x,y,rx,ry,stroke,fill,width=1) {
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*PI)
    if(fill){c.fillStyle=fill;c.fill()}
    c.lineWidth=width;c.strokeStyle=stroke;c.stroke()
  }
  function background() {
    grid.width=w;grid.height=h
    const step=max(24,w/40)
    bg.fillStyle='#050c19';bg.fillRect(0,0,w,h)
    for(const x of [0,w]){
      const glow=bg.createRadialGradient(x,floor*.72,0,x,floor*.72,max(w*.64,floor*.95))
      glow.addColorStop(0,'#12526a');glow.addColorStop(.63,'#0d2c44');glow.addColorStop(1,'#0c293f00')
      bg.fillStyle=glow; bg.fillRect(0,0,w,h)
    }
    for(let x=0;x<w;x+=step)line(bg,[[x,0],[x,floor]],'#8ae5ff0d')
    for(let y=floor;y>0;y-=step)line(bg,[[0,y],[w,y]],'#8ae5ff0d')
    for(let x=0;x<=w;x+=step/2)line(bg,[[x,floor],[(x-w/2)*3+w/2,h]],'#75e9ed26')
    for(let y=0;floor+y*y<h;y+=2.75)line(bg,[[0,floor+y*y],[w,floor+y*y]],'#75e9ed2b')
    for(const {base,drop} of arms){
      for(let i=1;i<=3;i++)ring(bg,base,floor,25*i*scale,5*i*scale,'#6dffe078')
      for(let r of [120,126,182])ring(bg,base,floor*.66,r*scale,r*scale,'#85def127')
      for(let i=0;i<60;i++) {
        const p=r=>[base+r*scale*cos(i*PI/30),floor*.66+r*scale*sin(i*PI/30)]
        line(bg,[p(130),p(i%5?134:143)],'#93edff55')
      }
      ring(bg,drop,floor,48*scale,8*scale,'#ffc76a99','#ffb35012')
      ring(bg,drop,floor,38*scale,5*scale,'#ffc76aaa')
    }
    const fade=bg.createLinearGradient(0,floor+30,0,h)
    fade.addColorStop(0,'#050c1900');fade.addColorStop(1,'#050c19')
    bg.fillStyle=fade;bg.fillRect(0,0,w,h)
  }
  function joint(p,r,t){
    const [x,y]=p
    ring(ctx,x,y,r*1.17,r*1.17,'#77eedd66')
    ring(ctx,x,y,r,r,mint,'#0c3349',1.5)
    ring(ctx,x,y,.74*r,.74*r,'#9be8f5','#061625')
    ring(ctx,x,y,.39*r,.39*r,mint,'#26bda9')
    for(let i=0;i<6;i++){
      const angle=t+i*PI/3
      ring(ctx,x+.86*r*cos(angle),y+.86*r*sin(angle),1,1,'#b0fff2')
    }
  }
  function beam(p,q,r){
    for(const [weight,paint] of [[1,'#89ebe6'],[.91,'#0b344b'],[.7,'#1a6975'],[.59,'#071d2f'],[.18,'#276b7b'],[.045,mint]])
      line(ctx,[p,q],paint,max(1,r*weight))
  }
  function move(arm,t){
    const {start,base,drop,sign,font,half,glyph}=arm
    // Smooth approach, grip, lift, traverse, set down, release. Reverse the path to return.
    const phase=t%12
    const s=min(phase,12-phase)
    const ease=(lo,hi)=>{
      const k=min(1,max(0,(s-lo)/(hi-lo)))
      return k*k*(3-2*k)
    }
    const carry=ease(1.85,4.25)
    const slide=ease(1.65,2.84)
    const lower=ease(2.55,4.38)
    const letterX=start[0]+(drop-start[0])*slide
    const letterY=start[1]+(floor-font*.37-start[1])*lower -font*.21*sin(PI*min(1,2*carry))
    glyph.style.transform='translate('+(letterX-start[0])+'px,'+(letterY-start[1])+'px)'
    const approach=ease(.28,1.4)
    const grasp=ease(1.4,1.65)-ease(4.4,4.72)
    const retreat=ease(4.72,5.6)
    const x=drop+(letterX-drop)*approach
    const y=(floor*.52)*(1-approach)+(letterY-font*.74)*approach-retreat*font*.95
    const shoulder=[base,floor-34*scale], wrist=[x,y]
    const dx=x-base,dy=y-shoulder[1]
    const reach=Math.hypot(dx,dy)
    // The elbow folds outwards. The telescoping lower link stays outside the copy.
    const bend=min(130*scale,reach*.55)
    const elbow=[base+dx*.5+sign*min(Math.abs(dy)/reach*bend,Math.abs(dx)*.5+24*scale),
      shoulder[1]+dy*.5-Math.abs(dx)/reach*bend]
    ctx.lineCap='round';ctx.lineJoin='round'
    beam([base,floor-4],shoulder,47*scale)
    beam(shoulder,elbow,32*scale)
    beam(elbow,wrist,23*scale)
    const spread=half+(1-grasp)*font*.12
    for (const dir of [-1,1]) {
      const finger=[[x+dir*6*scale,y],[x+dir*spread,y+.24*font],[x+dir*spread,y+.56*font]]
      line(ctx,finger,'#062a39',7*scale)
      line(ctx,finger,mint,4*scale)
      line(ctx,[[x+dir*spread,y+.5*font],[x+dir*spread,y+.59*font]],grasp>.6?amber:mint,6*scale)
    }
    joint(shoulder,25*scale,t*.22)
    joint(elbow,20*scale,t*-.45)
    joint(wrist,12*scale,t*.9)
  }
  return {
    resize(width,height){
      w=width;h=height
      const top=el.getBoundingClientRect().top
      const font=parseFloat(getComputedStyle(title).fontSize)
      scale=min(1.45,font/80,w/900)
      floor=el.querySelector('.connect').getBoundingClientRect().top-top-32
      arms=slots.map((slot,i)=>{
        const bounds=slot.getBoundingClientRect()
        const sign=i?1:-1
        const edge=distance=>w/2+sign*(w/2-distance)
        return {sign,font,base:edge(.073*w),drop:edge(w*(w<760?.14:.165)),
          start:[bounds.left+bounds.width/2,bounds.top-top+bounds.height/2],
          half:bounds.width/2+font*.015,glyph:slot.lastChild}
      })
      background()
    },
    draw(t){
      ctx.drawImage(grid,0,0)
      move(arms[0],t); move(arms[1],t+.65)
    },
    destroy(){title.textContent=name;title.removeAttribute('aria-label')}
  }
})
