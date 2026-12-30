atlasScene((el, ctx) => {
  let w,h,waterline,moon
  const sea = new Image()
  const {sin, cos} = Math
  return {
    resize(width,height) {
      w = width; h = height
      const mobile = matchMedia('(max-aspect-ratio:4/5)').matches
      waterline = Math.round(h * (mobile ? .536 : .575))
      moon = w * (mobile ? .759 : .755)
      const source = new URL('assets/ocean' + (mobile ? '-mobile' : '') + '.webp', location.href)
      if (sea.src !== source.href) sea.src = source.href
    },
    draw(t) {
      if (!sea.complete || !sea.naturalWidth) return
      const height = h-waterline
      const step = Math.max(1,Math.round(height/220))
      // Short ripples at the horizon lengthen as they approach the viewer.
      const sx = sea.width/w, sy = sea.height/h
      ctx.clearRect(0,waterline,w,height)
      for (let y=0; y<height; y+=step) {
        const depth = y/height
        const wave = 49*Math.log1p(6*depth) - 2*t
        const dx = (.9 + 5*depth)*(sin(wave)+.55*cos(1.7*wave+t))
        const dy = depth*(sin(wave*.5)+cos(wave*1.2-t))*2
        ctx.drawImage(sea,0,(waterline+y+dy)*sy,sea.width,(step+1)*sy,dx-8,waterline+y,w+16,step+1)
      }
      // Highlights follow the reflection, leaving the moon and chart perfectly still.
      for (let i=0;i<95;i++) {
        const d = (i+.5)/95
        const x = moon + w*(.015+.05*d)*sin(41*i+.35*t)
        const y = waterline+d*height + d*3*sin(3*t+i)
        ctx.fillStyle='rgba(185,241,255,'+(.38*(1-d)*(.5+.5*cos(2.5*t+5*i)))+')'
        ctx.fillRect(x,y,2+10*d,1)
      }
    }
  }
})
