# printed labels (pictures) for the tools and tins
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os, math, random
D='/home/user/Conduit/fonts/makers/'; O=os.path.dirname(os.path.abspath(__file__))+'/tex/'; os.makedirs(O,exist_ok=True)
def font(n,s): return ImageFont.truetype(D+n+'.woff2',s)
def fit(d,t,f,w,h):
    s=h
    while True:
        F=font(f,s); b=d.textbbox((0,0),t,font=F)
        if b[2]-b[0]<=w or s<8: return F,b
        s-=2
def put(d,t,f,cx,cy,w,h,c):
    F,b=fit(d,t,f,w,h); d.text((cx-(b[0]+b[2])/2,cy-(b[1]+b[3])/2),t,font=F,fill=c)
def grudge(word='TORCH', out='grudge.png'):   # the bottle's paint: orange, a black band, hazard stripes; wraps twice round
    W,H=3000,1500; i=Image.new('RGB',(W,H),'#e8480c'); d=ImageDraw.Draw(i)
    d.rectangle((0,560,W,1130),fill='#111215')
    for x in range(-200,W+200,120): d.polygon([(x,560),(x+60,560),(x+30,510),(x-30,510)],fill='#ffc21a')
    d.rectangle((0,500,W,512),fill='#111215'); 
    for x in range(-200,W+200,120): d.polygon([(x,1180),(x+60,1180),(x+30,1130),(x-30,1130)],fill='#ffc21a')
    for k in (0,1):
        c=W*(k+.5)/2; put(d,'GRUDGE','saira-stencil-one',c,790,1120,380,'#ffffff'); put(d,'HEAVY  DUTY  '+word,'saira-stencil-one',c,1035,900,120,'#ff7a2a')
        put(d,'BUILT ANGRY','saira-stencil-one',c,1300,560,110,'#141518')
    i.save(O+out)
def ruler():
    W,H=4000,400; i=Image.new('L',(W,H),255); d=ImageDraw.Draw(i)
    for k in range(0,201):
        x=40+k*19.6; h=170 if k%10==0 else 125 if k%5==0 else 85; d.rectangle((x-2.4,H-h,x+2.4,H),fill=0)
        if k%10==0: put(d,str(k//10),'michroma',x+(44 if k<100 else 60),H-205,120,62,0)
    i.save(O+'ruler.png')
def kelvin():
    i=Image.new('L',(1200,240),255); d=ImageDraw.Draw(i); put(d,'KELVIN+CROSS','michroma',600,120,1120,150,0); i.save(O+'kelvin.png')
grudge(); grudge('BREAKER','grudge_d.png'); ruler(); kelvin()
def grudge_h():   # the same paint for a tool lying down: its words run along it
    W,H=1500,2400; i=Image.new('RGB',(H,W),'#e8480c'); d=ImageDraw.Draw(i)
    for k in range(3):
        y=W*(k+.5)/3; d.rectangle((500,y-150,1900,y+150),fill='#111215'); put(d,'GRUDGE  HEAVY','saira-stencil-one',1200,y,1260,190,'#ffffff')
    for x in range(-100,W+100,100): d.polygon([(300,x),(300,x+50),(380,x+90),(380,x+40)],fill='#ffc21a'); d.polygon([(2020,x),(2020,x+50),(2100,x+90),(2100,x+40)],fill='#ffc21a')
    i.rotate(90,expand=True).save(O+'grudge_h.png')
grudge_h()
D8C={'fire':'#ffb21a','electric':'#6a2ae0','ice':'#1f6fe0','flux':'#ffd21a','core':'#ffd21a','toxic':'#ffd21a','blossom':'#ffe9a0','water':'#ffd21a','ground':'#ffd21a','rock':'#ff5a1a','metal':'#ffd21a','none':'#ffd21a'}
NAME={'none':'NEUTRAL','blossom':'BLOOM'}
def eight(el):   # the big firework's paper: red and yellow rays, the element, 88s, gold bands; the front is a third of the way round
    W,H=3600,1500; i=Image.new('RGB',(W,H),'#e3141c'); d=ImageDraw.Draw(i)
    for c in (W//6, W//2, W*5//6):
        for k in range(24):
            a=k*math.pi/12; b=a+math.pi/24
            x0,x1=c-W//6,c+W//6; L=Image.new('L',(W//3,H),0); q=ImageDraw.Draw(L); q.polygon([(W//6,760),(W//6+2000*math.cos(a),760+2000*math.sin(a)),(W//6+2000*math.cos(b),760+2000*math.sin(b))],fill=255); i.paste('#ffd21a',(x0,0),L)
        P=[(c+(470 if k%2==0 else 390)*math.cos(k*math.pi/20),760+(470 if k%2==0 else 390)*math.sin(k*math.pi/20)) for k in range(40)]; d.polygon(P,fill='#ffffff'); d.ellipse((c-352,408,c+352,1112),fill='#14121a'); d.ellipse((c-338,422,c+338,1098),fill={'fire':'#ffe37a','electric':'#5a22c8','ice':'#1b4fb8','flux':'#2a0f55','core':'#0b3b46','toxic':'#1c4a12','blossom':'#fff0b8','water':'#ffe9a0','ground':'#7fd6ee','rock':'#4a2410','metal':'#ff8a3a','none':'#ffb0a0'}[el])
        e=Image.open(O+'emb-%s.png'%el).resize((640,640)); i.paste(e,(c-320,440),e)
    d.rectangle((0,0,W,190),fill='#b80d14'); d.rectangle((0,190,W,206),fill='#ffd21a'); d.rectangle((0,1294,W,1310),fill='#ffd21a'); d.rectangle((0,1310,W,H),fill='#b80d14')
    for c in (W//6, W//2, W*5//6): put(d,'DOUBLE EIGHT','dela-gothic-one',c,96,980,120,'#ffe11f'); put(d,'88 88 88 88','dela-gothic-one',c,1406,980,110,'#ffe11f')
    i.save(O+'eight-%s.png'%el)
import sys
if len(sys.argv)>1:
    for e in sys.argv[1].split(','): eight(e)
