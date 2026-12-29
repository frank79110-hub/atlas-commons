function draw(){
  const canvas=document.querySelector('canvas')
  const w=canvas.clientWidth,h=canvas.clientHeight
  canvas.width=w*2
  canvas.height=h*2
  const ctx=canvas.getContext('2d')
  ctx.translate(w,h)
  const scale=Math.min(w/520,h/363)
  ctx.scale(2*scale,2*scale)
  function stroke(points,color,width){
    ctx.beginPath()
    for(const [x,y] of points)ctx.lineTo(x,y)
    ctx.strokeStyle=color
    ctx.lineWidth=width
    ctx.stroke()
  }
  function circle(x,y,r,fill){
    ctx.beginPath()
    ctx.arc(x,y,r,0,Math.PI*2)
    ctx.fillStyle=fill
    ctx.fill()
  }
  const community = document.documentElement.dataset.community
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent')
  const ink = '#272d33'
  const paper = '#faf9f5'
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  if (community === 'infra') {
    ctx.rotate(-.16)
    for (let side = 0; side < 4; side++) {
      for (let i = -4; i <= 4; i++) {
        const x = i * 19
        const end = 131 + (i % 2 === 0 ? 15 : 0)
        stroke([[x, 86], [x, 112], [x * 1.26, end]], ink, 2.5)
        circle(x * 1.26, end, 4, accent)
      }
      ctx.rotate(Math.PI / 2)
    }
    ctx.fillStyle = paper
    ctx.fillRect(-96, -96, 192, 192)
    ctx.strokeStyle = ink
    ctx.lineWidth = 5
    ctx.strokeRect(-96, -96, 192, 192)
    ctx.fillStyle = accent
    for (const x of [-76, 4]) {
      for (const y of [-76, 4]) ctx.fillRect(x, y, 72, 72)
    }
    circle(-86, -86, 4, ink)
    return
  }
  if (community === 'music') {
    stroke([[-222, 0], [222, 0]], ink, 2)
    for (let i = -25; i <= 25; i++) {
      const height = 5 + Math.cos(i / 17) ** 2 * (72 + 58 * Math.sin(.78 * i) * Math.cos(.24 * i))
      stroke([[i * 8, -height], [i * 8, height]], i > 0 ? ink : accent, 5)
    }
    stroke([[0, -140], [0, 140]], accent, 2)
    circle(0, -140, 6, accent)
    return
  }
  if (community === 'robotics') {
    const joints = [[-98, 93], [-39, -104], [112, -26]]
    stroke([[-178, 132], [169, 132]], ink, 3)
    stroke([[-157, 120], [-41, 120]], ink, 22)
    stroke([[112, -26], [112, 30]], ink, 17)
    stroke([[74, 63], [74, 28], [150, 28], [150, 63]], ink, 9)
    ctx.fillStyle = accent
    ctx.fillRect(90, 86, 44, 44)
    stroke(joints, ink, 53)
    stroke(joints, accent, 44)
    for (const [x,y] of joints) {
      circle(x, y, 35, ink)
      circle(x, y, 30, paper)
      circle(x, y, 13, accent)
    }
    return
  }
  const orange='#e95623'
  function chart(){
    for(let i=0;i<6;i++)stroke([[-108,18+i*12],[66,18+i*12]],'#dddcd4',1)
    for(let i=0;i<2;i++){
      const points=[]
      for(let j=0;j<13;j++){
        points.push([-106+j*14,74-4*j+Math.sin(1.7*j)*7+i*(j<6?3:17)])
      }
      stroke(points,i?orange:'#303232',2)
      for(const [x,y] of points)circle(x,y,2.4,i?orange:'#303232')
    }
  }
  ctx.rotate(-.14)
  for(const angle of [.37,.16,0]){
    ctx.save()
    ctx.rotate(angle)
    ctx.shadowColor='#45281322'
    ctx.shadowOffsetY=9
    ctx.shadowBlur=20
    ctx.fillStyle=angle?'#fff0de':'#fffefa'
    ctx.fillRect(-151,-138,224,282)
    ctx.shadowBlur=ctx.shadowOffsetY=0
    ctx.strokeStyle=angle?'#d87745':'#3e3832'
    ctx.strokeRect(-151,-138,224,282)
    ctx.restore()
  }
  ctx.fillStyle=orange
  ctx.fillRect(-126,-113,37,5)
  ctx.fillStyle='#252624'
  ctx.font='bold 17px Georgia'
  ctx.fillText('Experimental Results',-126,-82)
  for(let i=0;i<6;i++){
    for(const x of [-126,-34]){
      stroke([[x,-66+i*8],[x+(i%3===2?52:79),-66+i*8]],'#aaa69d',2)
    }
  }
  chart()
  for(let i=0;i<3;i++)stroke([[-126,100+i*8],[i===2?-28:46,100+i*8]],'#aaa69d',2)
  ctx.lineCap='round'
  stroke([[58,68],[145,153]],'#302921',23)
  stroke([[76,86],[145,153]],orange,19)
  stroke([[78,82],[144,146]],'#ffac70',4)
  circle(5,18,84,'#242522')
  circle(5,18,81,orange)
  circle(5,18,74,'#fffaf1')
  ctx.clip()
  ctx.scale(1.6,1.6)
  ctx.translate(15,-26)
  chart()
}
window.addEventListener('resize',draw)
draw()
