'use client'
import { useEffect, useRef } from 'react'

const ANIMATIONS: Record<string, (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => void> = {
  
  diya: (ctx, w, h, t) => {
    // Diwali — floating diyas
    for (let i = 0; i < 12; i++) {
      const x = (w/12)*i + Math.sin(t*0.5+i)*20
      const y = h*0.6 + Math.sin(t*0.8+i*0.5)*30
      // Diya base
      ctx.beginPath()
      ctx.ellipse(x, y+10, 18, 8, 0, 0, Math.PI*2)
      ctx.fillStyle = `rgba(210,140,30,0.9)`
      ctx.fill()
      // Flame
      const flicker = Math.sin(t*3+i)*3
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.bezierCurveTo(x-6+flicker, y-15, x+6-flicker, y-15, x, y-25+flicker)
      ctx.fillStyle = `rgba(255,${180+flicker*5},0,0.95)`
      ctx.fill()
      // Inner flame
      ctx.beginPath()
      ctx.moveTo(x, y-2)
      ctx.bezierCurveTo(x-3, y-12, x+3, y-12, x, y-18)
      ctx.fillStyle = 'rgba(255,255,200,0.9)'
      ctx.fill()
      // Glow
      const g = ctx.createRadialGradient(x,y-10,0,x,y-10,30)
      g.addColorStop(0,'rgba(255,200,0,0.3)')
      g.addColorStop(1,'transparent')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(x,y-10,30,0,Math.PI*2)
      ctx.fill()
    }
  },

  colors: (ctx, w, h, t) => {
    // Holi — color splashes
    const cols = ['#ff0080','#ff6600','#00ff88','#0088ff','#ff00ff','#ffff00','#00ffff']
    for (let i = 0; i < 40; i++) {
      const angle = (i/40)*Math.PI*2 + t*0.3
      const r = 80 + Math.sin(t*2+i)*40
      const x = w/2 + Math.cos(angle)*r*2
      const y = h/2 + Math.sin(angle)*r
      const size = 8 + Math.sin(t+i)*5
      ctx.beginPath()
      ctx.arc(x, y, size, 0, Math.PI*2)
      ctx.fillStyle = cols[i%cols.length] + 'cc'
      ctx.fill()
      // Splatter
      for (let j=0;j<3;j++) {
        ctx.beginPath()
        ctx.arc(x+Math.cos(j*2)*size*1.5, y+Math.sin(j*2)*size*1.5, size*0.4, 0, Math.PI*2)
        ctx.fillStyle = cols[(i+j)%cols.length] + '88'
        ctx.fill()
      }
    }
  },

  snow: (ctx, w, h, t) => {
    // Christmas — snowflakes
    for (let i = 0; i < 60; i++) {
      const x = (w/60*i + t*20*(i%3+1)*0.3) % w
      const y = (h/60*i + t*30*(i%2+1)*0.5) % h
      const size = 2 + (i%4)
      ctx.beginPath()
      ctx.arc(x, y, size, 0, Math.PI*2)
      ctx.fillStyle = `rgba(255,255,255,${0.4+Math.sin(t+i)*0.3})`
      ctx.fill()
    }
    // Star
    const sx=w/2, sy=h/4
    for (let i=0;i<8;i++) {
      const a = (i/8)*Math.PI*2+t
      ctx.beginPath()
      ctx.moveTo(sx,sy)
      ctx.lineTo(sx+Math.cos(a)*40,sy+Math.sin(a)*40)
      ctx.strokeStyle=`rgba(255,220,100,${0.6+Math.sin(t*2+i)*0.3})`
      ctx.lineWidth=2; ctx.stroke()
    }
  },

  cake: (ctx, w, h, t) => {
    // Birthday — confetti + cake
    const confColors = ['#ff6b9d','#fbbf24','#7c6fff','#34d399','#f97316']
    for (let i=0;i<80;i++) {
      const x = (w/80*i*7+t*50*(i%3+1)*0.2)%w
      const y = (t*40*(i%4+1)*0.3+i*15)%h
      const rot = t+i
      ctx.save()
      ctx.translate(x,y)
      ctx.rotate(rot)
      ctx.fillStyle = confColors[i%5]+'cc'
      ctx.fillRect(-4,-2,8,4)
      ctx.restore()
    }
    // Cake
    const cx=w/2, cy=h*0.65
    ctx.beginPath()
    ctx.roundRect(cx-50,cy-30,100,60,8)
    ctx.fillStyle='rgba(255,182,193,0.9)'; ctx.fill()
    ctx.beginPath()
    ctx.roundRect(cx-40,cy-50,80,25,6)
    ctx.fillStyle='rgba(255,105,180,0.9)'; ctx.fill()
    // Candles
    for (let i=0;i<3;i++) {
      const cx2=cx-20+i*20
      ctx.fillStyle='rgba(255,255,100,0.9)'
      ctx.fillRect(cx2-3,cy-70,6,20)
      // flame
      const fl=Math.sin(t*4+i)*2
      ctx.beginPath()
      ctx.ellipse(cx2+fl,cy-72,4,8,0,0,Math.PI*2)
      ctx.fillStyle='rgba(255,150,0,0.9)'; ctx.fill()
    }
  },

  dance: (ctx, w, h, t) => {
    // Navratri — garba circles
    const cols=['#ff6b35','#f7c59f','#efefd0','#004e89','#1a936f']
    for (let ring=1;ring<=3;ring++) {
      const r=ring*60, dots=ring*8
      for (let i=0;i<dots;i++) {
        const angle=(i/dots)*Math.PI*2+t*(ring%2===0?1:-1)*0.5
        const x=w/2+Math.cos(angle)*r
        const y=h/2+Math.sin(angle)*r*0.6
        ctx.beginPath()
        ctx.arc(x,y,8-ring,0,Math.PI*2)
        ctx.fillStyle=cols[i%5]+'ee'; ctx.fill()
        ctx.beginPath()
        ctx.arc(x,y,4-ring*0.5,0,Math.PI*2)
        ctx.fillStyle='rgba(255,255,255,0.8)'; ctx.fill()
      }
    }
    // Center lamp
    const g=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,40)
    g.addColorStop(0,'rgba(255,200,0,0.8)')
    g.addColorStop(1,'transparent')
    ctx.fillStyle=g
    ctx.beginPath(); ctx.arc(w/2,h/2,40,0,Math.PI*2); ctx.fill()
  },

  moon: (ctx, w, h, t) => {
    // Eid — crescent moon + stars
    const mx=w/2, my=h/3
    // Moon glow
    const g=ctx.createRadialGradient(mx,my,0,mx,my,80)
    g.addColorStop(0,'rgba(255,220,100,0.4)')
    g.addColorStop(1,'transparent')
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(mx,my,80,0,Math.PI*2); ctx.fill()
    // Crescent
    ctx.beginPath(); ctx.arc(mx,my,50,0,Math.PI*2)
    ctx.fillStyle='rgba(255,220,100,0.95)'; ctx.fill()
    ctx.beginPath(); ctx.arc(mx+20,my-10,42,0,Math.PI*2)
    ctx.fillStyle='rgba(4,4,26,1)'; ctx.fill()
    // Stars
    for (let i=0;i<30;i++) {
      const sx=(w/30*i*3+50)%w
      const sy=(h/30*i*2+30)%h
      const ss=1+Math.sin(t*2+i)*1
      ctx.beginPath(); ctx.arc(sx,sy,ss,0,Math.PI*2)
      ctx.fillStyle=`rgba(255,255,200,${0.5+Math.sin(t+i)*0.4})`; ctx.fill()
    }
  },

  celebration: (ctx, w, h, t) => {
    // Generic celebration — sparkles
    for (let i=0;i<50;i++) {
      const x=w/2+Math.cos(t*0.5+i*0.3)*w*0.4
      const y=h/2+Math.sin(t*0.7+i*0.2)*h*0.35
      const s=2+Math.sin(t*2+i)*2
      const hue=(t*50+i*20)%360
      ctx.beginPath(); ctx.arc(x,y,s,0,Math.PI*2)
      ctx.fillStyle=`hsla(${hue},90%,70%,0.8)`; ctx.fill()
    }
  },

  ganesh: (ctx, w, h, t) => {
    // Ganesh Chaturthi — om symbol + flowers
    ctx.save()
    ctx.translate(w/2,h/2)
    ctx.rotate(Math.sin(t*0.3)*0.1)
    ctx.font=`${80+Math.sin(t)*5}px serif`
    ctx.fillStyle=`rgba(255,${150+Math.sin(t)*50},0,0.9)`
    ctx.textAlign='center'; ctx.textBaseline='middle'
    ctx.fillText('ॐ',0,0)
    ctx.restore()
    // Marigold petals
    for (let i=0;i<16;i++) {
      const a=(i/16)*Math.PI*2+t*0.2
      const r=100
      const x=w/2+Math.cos(a)*r, y=h/2+Math.sin(a)*r
      ctx.beginPath(); ctx.ellipse(x,y,8,16,a,0,Math.PI*2)
      ctx.fillStyle=`rgba(255,${140+i*5},0,0.7)`; ctx.fill()
    }
  }
}

interface Props {
  animationType: string
  size?: number
}

export default function FestivalAnimation({ animationType, size = 200 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const c = ref.current!
    const ctx = c.getContext('2d')!
    let t = 0, id: number

    const fn = ANIMATIONS[animationType] || ANIMATIONS.celebration

    const draw = () => {
      ctx.clearRect(0,0,c.width,c.height)
      fn(ctx, c.width, c.height, t)
      t += 0.05
      id = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(id)
  }, [animationType])

  return (
    <canvas
      ref={ref}
      width={size}
      height={size}
      style={{ borderRadius: 16, display: 'block' }}
    />
  )
}