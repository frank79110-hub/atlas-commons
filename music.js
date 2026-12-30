atlasScene((el,ctx) => {
  let w,h,ink,amp,phase,count
  const {sin,cos,exp} = Math
  const background = document.createElement('canvas')
  const bg = background.getContext('2d')
  function wave(i,a,t) {
    const u=phase[i]
    return h*(.46+.05*cos(10*u+1.4+.5*sin(t*.7))+
      amp[i]*(.082*sin(18*u+3*a-1.1*t)+.035*cos(32*u-3.9*a+.86*t)+a*.054))
  }
  return {
    resize(width,height) {
      w=width; h=Math.min(height,Math.max(730,innerHeight))
      count=Math.min(420,Math.round(w/3))
      phase=Array.from({length:count+1},(_,i)=>i/count)
      amp=phase.map(u=>.16+1.25*exp(-(((u-.11)/.10)**2))+1.3*exp(-(((u-.87)/.105)**2)))
      background.width=w; background.height=h
      bg.fillStyle='#100f29'; bg.fillRect(0,0,w,h)
      for (const [x,y,r,color] of [[.14,.4,.45,'#772cb4'],[.5,.58,.32,'#802e83'],[.96,.44,.43,'#d34e57']]) {
        const glow=bg.createRadialGradient(w*x,h*y,0,w*x,h*y,Math.max(w,h)*r)
        glow.addColorStop(0,color);glow.addColorStop(1,'transparent')
        bg.fillStyle=glow;bg.fillRect(0,0,w,h)
      }
      const fade=bg.createLinearGradient(0,h*.61,0,h)
      fade.addColorStop(0,'transparent');fade.addColorStop(1,'#050c19')
      bg.fillStyle=fade;bg.fillRect(0,0,w,h)
      ink=ctx.createLinearGradient(0,0,w,0)
      ink.addColorStop(0,'#bc88ff'); ink.addColorStop(.48,'#f1b0f5'); ink.addColorStop(1,'#ffb765')
    },
    draw(t) {
      ctx.drawImage(background,0,0)
      ctx.save()
      ctx.globalCompositeOperation='lighter'
      ctx.strokeStyle=ctx.fillStyle=ink
      ctx.lineWidth=1
      for (let j=0;j<50;j++) {
        ctx.beginPath()
        for(let i=0;i<=count;i++) ctx.lineTo(phase[i]*w,wave(i,j/49,t))
        ctx.globalAlpha=.095+.06*sin(j*.27-t*1.5)
        ctx.stroke()
      }
      for(let i=0;i<count;i++) {
        const x=w*phase[i],y=wave(i,.65,t)
        const size=amp[i]*h*(.009+.035*(1+cos(i*17+3*t))*.5)
        ctx.globalAlpha=.19
        ctx.fillRect(x,y-size,1,2*size)
        for(let j=0;j<3;j++) {
          ctx.globalAlpha=.26+.25*sin(t*2+i+5*j)
          ctx.fillRect(x,wave(i,(i%37)/36,t)+h*.065*sin(21*i+j*8+t*.36),1.4,1.4)
        }
      }
      ctx.restore()
    }
  }
})
