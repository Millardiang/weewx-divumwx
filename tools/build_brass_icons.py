#!/usr/bin/env python3
"""
build_brass_icons.py -- draws the DivumWX Brass and Enamel weather icons.

    python3 tools/build_brass_icons.py

Writes every icon twice, from one drawing:

    divumwx/brass/live/<name>.svg    animated, for cards showing live readings
    divumwx/brass/still/<name>.svg   the same picture with no movement, for
                                     forecasts, the meteogram and fact cards

THE RULE: animated icons only where the reading is live; still ones
everywhere else. tests/test_brass_icons.py checks it.

The look is the aneroid dial's (divumwx/aneroidDial.js): turned brass, cream
enamel and blued steel. Every colour reads on the light and the dark theme,
so pages need no filter or shadow on the icons. The live icons stand still
for a visitor whose device asks for reduced motion.

To change an icon, change it here and run this again; don't edit the SVGs.

Copyright (C) 2026 Ian Millard, Sean Balfour
GPLv3
"""
import math
import os
import re
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'divumwx', 'brass')

P=lambda r,d,c=(0,0):(c[0]+r*math.sin(math.radians(d)),c[1]-r*math.cos(math.radians(d)))
f=lambda v:('%.2f'%v).rstrip('0').rstrip('.')
pt=lambda p:f(p[0])+' '+f(p[1])
CLOUD='M36 84H92A17 17 0 0 0 95 50.3A26 26 0 0 0 46 42A22 22 0 0 0 36 84Z'
CSS='''@keyframes turn{to{transform:rotate(45deg)}}@keyframes fall{0%{opacity:0;transform:translate(2px,-9px)}30%,70%{opacity:1}100%{opacity:0;transform:translate(-2.5px,11px)}}@keyframes snow{0%{opacity:.15;transform:translate(0,-8px)}30%,70%{opacity:1}100%{opacity:0;transform:translate(3px,9px)}}@keyframes drift{50%{transform:translateX(4px)}}@keyframes glint{50%{opacity:.35}}@keyframes flash{0%,86%,92%,100%{opacity:1}89%,95%{opacity:.65}}
.turn{animation:turn 14s linear infinite}.fall{animation:fall 1.5s linear infinite}.snow{animation:snow 3.4s linear infinite}.drift{animation:drift 7s ease-in-out infinite}.glint{animation:glint 4s ease-in-out infinite}.flash{animation:flash 4s linear infinite}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}'''
def wrap(b,defs=''):return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><style>{CSS}</style><defs>{defs}</defs>{b}</svg>'
def lin(i,st,v='0 0 1 1'):
    a=v.split();return f'<linearGradient id="{i}" x1="{a[0]}" y1="{a[1]}" x2="{a[2]}" y2="{a[3]}">'+''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o,c in st)+'</linearGradient>'
def rad(i,st):return f'<radialGradient id="{i}" cx=".36" cy=".32" r=".75">'+''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o,c in st)+'</radialGradient>'
def at(x,y,s,b):return f'<g transform="translate({x} {y}) scale({s})">{b}</g>'
def seq(cls,i,n,dur,b):return f'<g class="{cls}" style="animation-delay:-{dur*(i/n+.35)%dur:.2f}s">{b}</g>'
# ---------- A: brass, enamel and blued steel
DA=lin('br',[(0,'#F2D488'),(.5,'#B98F3E'),(1,'#7A5A20')])+rad('boss',[(0,'#F8E3A8'),(.55,'#C39A48'),(1,'#7A5A20')])+lin('en',[(0,'#FFFBEF'),(.6,'#F1E7CD'),(1,'#D6C59B')],'0 0 0 1')+lin('sl',[(0,'#7C8DBB'),(1,'#36466F')],'0 0 0 1')+lin('st',[(0,'#8DB6EC'),(1,'#3F78C9')],'0 0 1 1')
def rose(c,R,r,off,hi,lo):
    s=''
    for k in range(8):
        d=k*45+off;t=P(R,d);a=P(r,d-15);b=P(r,d+15)
        s+=f'<path d="M0 0L{pt(a)}L{pt(t)}Z" fill="{hi}"/><path d="M0 0L{pt(b)}L{pt(t)}Z" fill="{lo}"/>'
    return s
def sunA():return f'<g class="turn">{rose(0,40,23,22.5,"#D9B45F","#94702B")}{rose(0,54,24,0,"#F2D488","#A67E33")}</g><circle r="22" fill="url(#boss)" stroke="#7A5A20" stroke-width="1.5"/><circle r="16" fill="none" stroke="#7A5A20" stroke-width="1.2" opacity=".55"/>'
def star4(x,y,r):
    s=''
    for d in range(0,360,90):
        t=P(r,d);s+=f'<path d="M0 0L{pt(P(r*.3,d-45))}L{pt(t)}Z" fill="#F2D488"/><path d="M0 0L{pt(P(r*.3,d+45))}L{pt(t)}Z" fill="#A67E33"/>'
    return f'<g transform="translate({x} {y})"><g class="glint">{s}</g></g>'
CR='M10 -44A45 45 0 1 0 43 14A36 36 0 1 1 10 -44Z'
def moonA(stars=1):
    return f'<path d="{CR}" fill="url(#en)" stroke="url(#br)" stroke-width="4" stroke-linejoin="round"/><path d="M-9 -33A35 35 0 0 0 -24 24M-17 -20A31 31 0 0 0 -17 21" fill="none" stroke="#B59C63" stroke-width="1.6" stroke-linecap="round"/>'+(star4(24,-22,15)+star4(44,-2,8) if stars else '')
def cloudA(dark=0):
    e='#AFBBDD' if dark else '#B59C63'
    return f'<path d="{CLOUD}" fill="url(#{"sl" if dark else "en"})" stroke="url(#br)" stroke-width="4.2" stroke-linejoin="round"/><path d="M34 76.500H91M42 70.500H84" stroke="{e}" stroke-width="1.6" stroke-linecap="round" opacity=".8"/><path d="M50 43A20 20 0 0 1 68 29" fill="none" stroke="#fff" stroke-opacity="{.35 if dark else .9}" stroke-width="3" stroke-linecap="round"/>'
def needle(x,y,L):return f'<g transform="translate({x} {y}) rotate(14)"><path d="M0 0L3.700 {L*.72:.1f}A3.800 3.800 0 1 1 -3.700 {L*.72:.1f}Z" fill="url(#st)"/></g>'
def flake(x,y,r,c='url(#st)',w=3):
    r*=1.12;w*=.95
    s=''.join(f'M{pt(P(r,d))}L{pt(P(r,d+180))}' for d in(0,60,120))
    tips=''.join(f'<circle cx="{f(P(r,d)[0])}" cy="{f(P(r,d)[1])}" r="{w*.85:.2f}" fill="{c}"/>' for d in range(0,360,60))
    return f'<g transform="translate({x} {y})"><path d="{s}" fill="none" stroke="{c}" stroke-width="{w:.2f}" stroke-linecap="round"/>{tips}</g>'
CSS+='''@keyframes sway{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg)}}@keyframes blow{0%,60%{stroke-dashoffset:0}80%{stroke-dashoffset:-185}80.1%{stroke-dashoffset:185}100%{stroke-dashoffset:0}}@keyframes spin{to{transform:rotate(-360deg)}}@keyframes bob{50%{transform:translateY(-4px)}}
.sway{animation:sway 5s ease-in-out infinite}.blow{stroke-dasharray:185;animation:blow 5s ease-in-out infinite}.spin{animation:spin 9s linear infinite}.bob{animation:bob 4s ease-in-out infinite}'''
FG=''.join(f'<linearGradient id="f{i}" gradientUnits="userSpaceOnUse" x1="10" x2="118" y1="0" y2="0"><stop stop-color="#8DB6EC"/><stop offset="1" stop-color="#3F78C9"/></linearGradient>' for i in range(1))+'<linearGradient id="f1" gradientUnits="userSpaceOnUse" x1="10" x2="118" y1="0" y2="0"><stop stop-color="#A3AFD2"/><stop offset="1" stop-color="#5E6F9F"/></linearGradient><linearGradient id="bu" gradientUnits="userSpaceOnUse" x1="10" x2="118" y1="0" y2="0"><stop stop-color="#F2D488"/><stop offset="1" stop-color="#94702B"/></linearGradient>'
icons={}
def put(n,b):icons[n]=wrap(b,DA+FG)
def icons_body(n):return re.search(r'</defs>(.*)</svg>$',icons[n],re.S)[1]
g=lambda x,y,s,b:f'<g transform="translate({x} {y}) scale({s})">{b}</g>'
dr=lambda b:f'<g class="drift">{b}</g>'
BLT='<g class="flash"><path d="M72 60L50 94H64L56 122L86 84H70L80 60Z" fill="#F2D488" stroke="#7A5A20" stroke-width="2" stroke-linejoin="round"/><path d="M80 60L70 84H86L56 122L66 90H58Z" fill="#B98F3E"/></g>'
def precip(k,heavy=0):
    if k=='drizzle':ps=[(34,82),(50,94),(66,82),(82,94),(98,82)] if heavy else [(46,86),(66,94),(86,86)];return ''.join(seq('fall',i,len(ps),1.7,needle(x,y,21)) for i,(x,y) in enumerate(ps))
    if k=='rain':ps=[(36,80),(52,90),(68,80),(84,90),(100,80)] if heavy else [(46,82),(67,90),(88,82)];return ''.join(seq('fall',i,len(ps),1.1 if heavy else 1.5,needle(x,y,34 if heavy else 30)) for i,(x,y) in enumerate(ps))
    if k=='snow':ps=[(28,90,10),(48,108,11),(66,90,10),(84,108,11),(102,90,10)] if heavy else [(40,94,11),(64,107,12),(89,94,11)];return ''.join(seq('snow',i,len(ps),3.4,flake(x,y,r,'#5C92DA',3.4)) for i,(x,y,r) in enumerate(ps))
    if k=='sleet':return seq('fall',0,3,1.5,needle(48,82,28))+seq('snow',1,3,3.4,flake(68,102,11,'#5C92DA',3.4))+seq('fall',2,3,1.5,needle(92,82,28))
    if k=='hail':return ''.join(seq('fall',i,4,1.2,f'<circle cx="{x}" cy="{y}" r="6.500" fill="url(#en)" stroke="url(#br)" stroke-width="2.200"/>') for i,(x,y) in enumerate([(36,86),(56,104),(76,86),(94,104)]))
    if k=='fog':return ''.join(f'<g class="drift" style="animation-delay:-{i*2}s"><path d="M{a} {y}H{c}" stroke="url(#f0)" stroke-width="5.500" stroke-linecap="round"/></g>' for i,(a,c,y) in enumerate([(22,92,86),(34,108,99),(24,84,112)]))
    return ''
up=lambda d=0:g(0,-12,1,cloudA(d))
for t,body in(('day',sunA()),('night',moonA(0))):
    s=1 if t=='day' else 1.05
    put(f'clear-{t}',at(64,64,1.08,sunA()) if t=='day' else at(62,64,1.15,moonA()))
    put(f'mostly-clear-{t}',at(58,54,.98*s,body if t=='day' else moonA())+dr(g(50,56,.64,cloudA())))
    put(f'partly-cloudy-{t}',at(82,46,.78*s,body if t=='day' else moonA())+dr(g(-4,28,.98,cloudA())))
    put(f'fog-{t}',at(88,30,.5*s,body)+g(-4,-8,.94,cloudA())+precip('fog'))
    for k in('drizzle','rain','snow','sleet'):
        put(f'partly-cloudy-{t}-{k}',precip(k)+at(88,30,.54*s,body)+g(-4,-8,.94,cloudA()))
        put(f'overcast-{t}-{k}',precip(k)+g(36,-12,.76,cloudA(1))+g(-4,-8,.94,cloudA()))
        put(f'extreme-{t}-{k}',precip(k,1)+up(1))
    put(f'overcast-{t}',dr(g(34,0,.8,cloudA(1)))+g(-4,26,1,cloudA()))
    for k in('','-rain','-snow'):
        p={'':'','-rain':seq('fall',0,2,1.3,needle(36,82,30))+seq('fall',1,2,1.3,needle(98,82,30)),'-snow':seq('snow',0,2,3.4,flake(34,94,11,'#5C92DA',3.4))+seq('snow',1,2,3.4,flake(100,94,11,'#5C92DA',3.4))}[k]
        put(f'thunderstorms-{t}{k}',p+at(90,28,.5*s,body)+g(-2,-10,.96,cloudA(1))+BLT)
put('overcast',dr(g(34,0,.8,cloudA(1)))+g(-4,26,1,cloudA()))
put('cloudy',dr(g(36,2,.76,cloudA()))+g(-4,26,1,cloudA()))
put('fog',up()+precip('fog'));put('snow',precip('snow')+up());put('hail',precip('hail')+up(1))
# instruments
DROP='M64 14C64 14 28 58 28 80A36 36 0 0 0 100 80C100 58 64 14 64 14Z'
drop=f'<path d="{DROP}" fill="url(#st)" stroke="url(#br)" stroke-width="5" stroke-linejoin="round"/><path d="M42 78A22 22 0 0 0 58 101" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="5" stroke-linecap="round"/>'
put('raindrop',f'<g class="bob">{drop}</g>')
num=lambda t,y,s,c='#2B2418':f'<text x="64" y="{y}" text-anchor="middle" font-family="Georgia,\'Times New Roman\',serif" font-weight="700" font-size="{s}" fill="{c}">{t}</text>'
put('humidity',f'<path d="{DROP}" fill="url(#st)" stroke="url(#br)" stroke-width="5" stroke-linejoin="round"/>'+num('%',96,44,'#FFFBEF'))
put('raindrops',f'<g class="bob">{g(2,-2,.72,drop)}</g><g class="bob" style="animation-delay:-1.5s">{g(62,40,.5,drop)}</g><g class="bob" style="animation-delay:-2.6s">{g(20,74,.4,drop)}</g>')
put('wind',''.join(f'<path class="blow" style="animation-delay:-{d}s" d="{p}" fill="none" stroke="url(#{c})" stroke-width="9" stroke-linecap="round"/>' for p,c,d in[('M12 48H70A16 16 0 1 0 54 32','f0',0),('M12 68H98A18 18 0 1 0 80 50','bu',1.7),('M28 88H76A15 15 0 1 1 61 103','f0',3.4)]))
face='<circle cx="64" cy="64" r="58" fill="url(#br)"/><circle cx="64" cy="64" r="47" fill="url(#en)" stroke="#7A5A20" stroke-width="2"/>'
tk=''.join(f'<path d="M{pt(P(36,-135+k*33.75,(64,64)))}L{pt(P(43,-135+k*33.75,(64,64)))}" stroke="#2B2418" stroke-width="4"/>' for k in range(9))
put('barometer',face+tk+'<g transform="translate(64 64) rotate(25)"><g class="sway"><path d="M0 -37L5 10H-5Z" fill="#2E4A7C"/><circle cy="14" r="5" fill="none" stroke="#2E4A7C" stroke-width="4"/></g></g><circle cx="64" cy="64" r="8" fill="url(#boss)" stroke="#7A5A20"/>')
for n in range(13):put(f'wind-beaufort-{n}',face+num(n,84,58))
sunN=lambda t:at(64,64,1.1,f'<g class="turn">{rose(0,42,30,22.5,"#D9B45F","#94702B")}{rose(0,55,31,0,"#F2D488","#A67E33")}</g><circle r="31" fill="url(#en)" stroke="url(#br)" stroke-width="5"/>')+t
put('uv-index',sunN(num('UV',76,34)))
for n in range(1,12):put(f'uv-index-{n}',sunN(num(n,80,46)))
put('lightning-bolt',g(-60,-102,1.82,'<g class="flash">'+BLT[17:]))
put('snowflake',f'<g style="transform-origin:64px 64px" class="sway">{flake(64,64,42,"url(#st)",8).replace("url(#st)","#5C92DA")}</g>')
put('rainbow',''.join(f'<path d="M{64-r} 92A{r} {r} 0 0 1 {64+r} 92" fill="none" stroke="{c}" stroke-width="9"/>' for r,c in[(54,'#B4413A'),(45,'#D9B45F'),(36,'#2E8B57'),(27,'#3F78C9')])+dr(g(-6,62,.5,cloudA()))+g(70,62,.5,cloudA()))
th=lambda fill,y:f'<path d="M50 28A14 14 0 0 1 78 28V74A24 24 0 1 1 50 74Z" fill="url(#en)" stroke="url(#br)" stroke-width="5"/><path d="M64 {y}V94" stroke="{fill}" stroke-width="9" stroke-linecap="round"/><circle cx="64" cy="94" r="15" fill="{fill}"/>'+''.join(f'<path d="M72 {v}H78" stroke="#7A5A20" stroke-width="3"/>' for v in(34,46,58))
put('thermometer-mercury-cold',th('#3F78C9',70));put('thermometer-snow',g(-18,0,1,th('#3F78C9',70))+seq('snow',0,2,3.4,flake(98,38,14,'#5C92DA',4))+seq('snow',1,2,3.4,flake(104,82,11,'#5C92DA',4)))
put('hurricane','<g style="transform-origin:64px 64px" class="spin"><path d="M64 34A30 30 0 1 0 94 64C94 30 70 12 34 14C50 18 58 24 64 34Z" fill="url(#sl)" stroke="url(#br)" stroke-width="4.500" stroke-linejoin="round"/><path d="M64 94A30 30 0 1 0 34 64C34 98 58 116 94 114C78 110 70 104 64 94Z" fill="url(#sl)" stroke="url(#br)" stroke-width="4.500" stroke-linejoin="round"/><circle cx="64" cy="64" r="27" fill="url(#sl)"/><circle cx="64" cy="64" r="12" fill="url(#en)" stroke="url(#br)" stroke-width="4"/></g>')
put('tornado',''.join(f'<g class="drift" style="animation-delay:-{i*1.1}s"><path d="M{a} {22+i*17}H{b}" stroke="url(#{"bu" if i%2 else "f0"})" stroke-width="10" stroke-linecap="round"/></g>' for i,(a,b) in enumerate([(18,110),(28,100),(42,92),(54,82),(58,70),(64,66)])))

# plain names (METAR reports and the forecast pages)
put('rain',precip('rain')+up());put('drizzle',precip('drizzle')+up());put('sleet',precip('sleet')+up())
put('extreme-rain',precip('rain',1)+up(1));put('overcast-rain',icons_body('overcast-day-rain'))
put('extreme-day-hail',precip('hail')+up(1));put('extreme-night-hail',precip('hail')+up(1))
for t in('','-day','-night'):put(f'thunderstorms{t}-extreme',precip('rain',1)+up(1)+BLT)
put('thunderstorms',up(1)+BLT)
bars=lambda c,ys:''.join(f'<g class="drift" style="animation-delay:-{i*1.6}s"><path d="M{a} {y}H{b}" stroke="url(#{c})" stroke-width="7" stroke-linecap="round"/></g>' for i,(a,b,y) in enumerate(ys))
put('mist',bars('f0',[(26,90,34),(38,108,50),(20,84,66),(32,104,82),(44,94,98)]))
dots=lambda ps:''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#bu)"/>' for x,y,r in ps)
for t,body in(('day',sunA()),('night',moonA(0))):
    put(f'haze-{t}',at(64,44,.72,body)+bars('bu',[(24,96,84),(36,108,99),(28,88,114)]))
    put(f'dust-{t}',at(64,42,.68,body)+bars('bu',[(20,84,84),(40,108,102)])+dots([(98,84,4),(110,90,3),(24,102,4),(52,116,4),(72,118,3),(92,116,4)]))
put('smoke',up(1)+bars('f1',[(24,88,86),(38,106,99),(28,82,112)]))
put('not-available',up()+'<path d="M50 98H78" stroke="url(#bu)" stroke-width="7" stroke-linecap="round"/>')
# moon phases: an enamel disc, the unlit part slate
LIT={'new':None,'waxing-crescent':(1,.55),'first-quarter':(1,0),'waxing-gibbous':(1,-.55),'full':0,'waning-gibbous':(-1,-.55),'last-quarter':(-1,0),'waning-crescent':(-1,.55)}
for n,v in LIT.items():
    r=50;b=f'<circle cx="64" cy="64" r="{r}" fill="url(#{"en" if v==0 else "sl"})" stroke="url(#br)" stroke-width="5"/>'
    if v:
        side,k=v;sw=1 if side>0 else 0;rx=abs(k)*(r-2)
        b+=f'<path d="M64 {64-r+2}A{r-2} {r-2} 0 0 {sw} 64 {64+r-2}A{rx} {r-2} 0 0 {(1-sw) if k>=0 else sw} 64 {64-r+2}Z" fill="url(#en)"/>'
    put(f'moon-{n}',b)


def still(svg):
    """The same picture with every trace of movement taken out."""
    svg = re.sub(r'<style>.*?</style>', '', svg, flags=re.S)
    svg = re.sub(r' style="[^"]*(?:animation|transform-origin)[^"]*"', '', svg)
    return re.sub(r' class="[^"]*"', '', svg)


def main():
    shutil.rmtree(OUT, ignore_errors=True)
    for kind, f in (('live', lambda s: s), ('still', still)):
        os.makedirs(os.path.join(OUT, kind))
        for name, svg in sorted(icons.items()):
            with open(os.path.join(OUT, kind, name + '.svg'), 'w', encoding='utf-8') as fh:
                fh.write(f(svg) + '\n')
    print('%d icons, live and still, in %s' % (len(icons), os.path.relpath(OUT, ROOT)))


if __name__ == '__main__':
    main()
