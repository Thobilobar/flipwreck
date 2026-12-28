"""Five race songs. Form of each, in bars: 4 coming in | A 8 the hook | B 8 riff and answer | A 8 the hook in two voices | C 8 the lift | D 4 the break, then A again."""
from rig import *
A1,B1,A2,C1,D1,END=4,12,20,28,36,40
def W(s): return s.split()
SCORE={
'canyon':dict(bpm=125,sw=0,key='e',scale='e g a b d',
  A=W('Em C G D Em C G D'),B=W('Em Em G A Em Em C D'),C=W('C D Em G C D B B'),D=W('Em Em Am B'),I=W('Em Em C D'),
  hook='b4/1 e5/2 e5/1 g5/2 e5/2 b5/3 a5/1 g5/2 a5/2|g5/3 e5/1 e5/2 c5/2 d5/2 e5/4 r/2|b4/1 d5/2 d5/1 g5/2 d5/2 b5/3 a5/1 g5/2 a5/2|a5/3 f#5/1 f#5/2 d5/2 e5/2 f#5/4 r/2|b4/1 e5/2 e5/1 g5/2 e5/2 b5/3 a5/1 g5/2 a5/2|g5/3 e5/1 g5/2 a5/2 b5/2 c6/4 b5/2|b5/3 a5/1 g5/2 d5/2 g5/2 a5/2 b5/2 d6/2|a5/3 f#5/1 a5/2 b5/2 a5/2 f#5/2 d5/2 r/2',
  riff='e4/2 r/1 e4/1 g4/2 e4/2 a4/2 g4/2 e4/2 d4/2|e4/6 r/10|g4/2 r/1 g4/1 b4/2 g4/2 d5/2 b4/2 g4/2 a4/2|a4/6 r/10|e4/2 r/1 e4/1 g4/2 e4/2 b4/2 a4/2 g4/2 a4/2|b4/6 r/10|c5/2 b4/2 g4/2 e4/2 g4/2 c5/2 b4/2 g4/2|a4/2 f#4/2 a4/2 d5/2 f#5/4 r/4',
  ans='r/16|r/4 b5/2 b5/1 d6/2 b5/1 a5/2 g5/2 b5/2|r/16|r/4 c#6/2 c#6/1 e6/2 c#6/1 b5/2 a5/2 c#6/2|r/16|r/4 b5/2 b5/1 d6/2 b5/1 e6/2 d6/2 b5/2|r/16|r/8 a5/2 b5/2 c6/2 d6/2',
  lift='e5/6 g5/2 c6/6 b5/2|a5/6 d5/2 f#5/4 a5/4|b5/6 g5/2 e5/4 f#5/2 g5/2|d6/8 b5/4 a5/4|g5/6 a5/2 b5/2 c6/4 b5/2|a5/6 b5/2 c6/2 d6/4 c6/2|b5/6 a5/2 b5/2 d#6/4 b5/2|f#6/8 r/8'),
'frost':dict(bpm=13500/107,sw=0,key='b',scale='b d e f# a',
  A=W('G A Bm D G A Bm A'),B=W('Bm Bm G A Bm Bm G A'),C=W('Em G D A Em G A A'),D=W('G A Bm A'),I=W('G A Bm A'),
  hook='b5/3 a5/3 f#5/2 d5/2 r/2 e5/2 f#5/2|e5/3 e5/1 f#5/2 e5/2 c#5/2 e5/2 a5/4|f#5/3 f#5/3 b5/2 f#5/2 r/2 a5/2 b5/2|a5/3 f#5/1 f#5/2 e5/2 d5/4 e5/2 f#5/2|b5/3 a5/3 f#5/2 d5/2 r/2 e5/2 f#5/2|e5/3 a5/3 c#6/2 a5/2 r/2 b5/2 c#6/2|d6/3 c#6/3 b5/2 f#5/2 r/2 b5/2 c#6/2|c#6/3 b5/1 a5/4 e5/2 f#5/2 a5/2 r/2',
  riff='b4/3 d5/3 f#5/2 e5/2 d5/2 b4/2 d5/2|b4/3 d5/3 f#5/2 a5/4 r/4|g4/3 b4/3 d5/2 e5/2 d5/2 b4/2 d5/2|c#5/3 e5/3 a5/2 e5/4 r/4|b4/3 d5/3 f#5/2 e5/2 d5/2 b4/2 d5/2|b4/3 d5/3 f#5/2 b5/4 r/4|b5/3 a5/3 g5/2 d5/2 g5/2 a5/2 b5/2|a5/3 e5/3 c#5/2 e5/4 r/4',
  ans='r/16|r/12 b6/1 a6/1 f#6/1 e6/1|r/16|r/12 a6/1 e6/1 c#6/1 e6/1|r/16|r/12 b6/1 a6/1 f#6/1 d6/1|r/16|r/8 e6/1 a6/1 c#7/1 e6/1 a6/1 c#7/1 e7/2',
  lift='g5/6 f#5/2 e5/4 b5/4|b5/6 a5/2 g5/4 d5/4|f#5/6 a5/2 d6/6 c#6/2|c#6/8 a5/4 b5/4|b5/6 a5/2 g5/4 e5/4|d6/6 b5/2 g5/4 b5/4|c#6/6 b5/2 c#6/2 e6/4 c#6/2|a5/8 r/8'),
'city':dict(bpm=112.5,sw=.22,key='d',scale='d f g a c',
  A=W('Dm Bb F C Dm Bb C Dm'),B=W('Dm7 Dm7 G Dm7 Dm7 Dm7 Bb C'),C=W('Bb C Dm F Bb C A A'),D=W('Dm Dm Bb A'),I=W('Dm Dm Bb C'),
  hook='a4/2 d5/1 d5/2 f5/1 d5/2 g5/2 f5/1 d5/2 c5/1 d5/2|r/2 d5/1 d5/2 f5/1 d5/2 f5/3 d5/1 c5/2 d5/2|a4/2 c5/1 c5/2 f5/1 c5/2 a5/2 g5/1 f5/2 d5/1 f5/2|g5/3 e5/1 e5/2 c5/2 d5/2 e5/2 g5/2 r/2|a4/2 d5/1 d5/2 f5/1 d5/2 g5/2 f5/1 d5/2 c5/1 d5/2|r/2 d5/1 d5/2 f5/1 a#5/2 a5/3 f5/1 d5/2 f5/2|g5/2 g5/1 a5/2 g5/1 e5/2 g5/2 a5/1 c6/2 a5/1 g5/2|a5/3 f5/1 d5/4 r/2 d6/2 r/4',
  riff='d4/1 r/2 d4/1 r/2 f4/1 g4/1 r/1 g#4/1 g4/1 f4/1 d4/2 c4/2|d4/2 r/14|g4/1 r/2 g4/1 r/2 b4/1 d5/1 r/1 f5/1 d5/1 b4/1 g4/2 f4/2|d4/2 r/14|d4/1 r/2 d4/1 r/2 f4/1 g4/1 r/1 g#4/1 g4/1 f4/1 d4/2 c4/2|d4/2 r/14|a#4/2 r/1 a#4/1 d5/2 f5/2 r/2 d5/2 a#4/2 d5/2|c5/2 r/1 c5/1 e5/2 g5/2 r/8',
  ans='r/16|r/4 a5/1 r/1 c6/1 a5/1 r/1 g5/1 a5/1 f5/1 r/1 d5/3|r/16|r/4 a5/1 r/1 c6/1 d6/1 r/1 c6/1 a5/1 g5/1 r/1 a5/3|r/16|r/4 a5/1 r/1 c6/1 a5/1 r/1 g5/1 a5/1 f5/1 r/1 d5/3|r/16|r/8 c6/1 r/1 a5/1 g5/1 e5/1 g5/1 c6/2',
  lift='d5/4 f5/2 a#5/4 a5/2 f5/2 d5/2|e5/4 g5/2 c6/4 a#5/2 g5/2 e5/2|f5/4 a5/2 d6/4 c6/2 a5/2 f5/2|c6/6 a5/2 f5/4 g5/2 a5/2|a#5/4 a5/2 f5/4 d5/2 f5/2 a#5/2|c6/4 a#5/2 g5/4 e5/2 g5/2 c6/2|c#6/6 a5/2 e5/2 a5/2 c#6/2 e6/2|a5/8 r/8'),
'dunes':dict(bpm=13500/110,sw=0,key='d',scale='d f# g a c',
  A=W('D D Eb D D D Cm D'),B=W('Gm Gm D D Eb Cm D D'),C=W('Gm Eb D D Gm Cm D D'),D=W('D D Eb D'),I=W('D D Eb D'),
  hook='a5/2 a5/1 bb5/1 a5/2 g5/2 f#5/3 g5/1 f#5/2 eb5/2|d5/2 f#5/1 g5/1 a5/2 f#5/2 a5/4 r/2 a5/2|g5/2 g5/1 a5/1 bb5/2 g5/2 g5/3 f#5/1 eb5/2 g5/2|f#5/3 g5/1 f#5/2 eb5/2 d5/4 r/4|a5/2 a5/1 bb5/1 a5/2 g5/2 f#5/3 g5/1 f#5/2 eb5/2|d5/2 f#5/1 g5/1 a5/2 bb5/2 a5/4 r/2 a5/2|c6/2 c6/1 bb5/1 a5/2 g5/2 c6/3 bb5/1 a5/2 g5/2|a5/2 g5/1 f#5/1 eb5/2 f#5/2 d5/4 r/4',
  riff='d4/2 g4/1 a4/1 bb4/2 a4/2 g4/2 a4/1 g4/1 f#4/2 eb4/2|d4/2 g4/6 r/8|d4/2 f#4/1 g4/1 a4/2 g4/2 f#4/2 g4/1 f#4/1 eb4/2 f#4/2|d4/6 r/10|eb4/2 g4/1 a4/1 bb4/2 a4/2 g4/2 bb4/1 a4/1 g4/2 f#4/2|g4/2 c5/6 r/8|d4/2 f#4/1 g4/1 a4/2 bb4/2 a4/2 g4/1 f#4/1 eb4/2 f#4/2|d4/4 r/12',
  ans='r/16|r/8 d6/1 c6/1 bb5/1 a5/1 g5/2 bb5/2|r/16|r/6 a5/1 bb5/1 a5/1 g5/1 f#5/1 g5/1 a5/4|r/16|r/8 g5/1 bb5/1 c6/1 d6/1 eb6/2 c6/2|r/16|r/4 d5/1 eb5/1 f#5/1 g5/1 a5/1 bb5/1 c6/1 d6/1 r/4',
  lift='d6/6 c6/2 bb5/4 g5/4|bb5/6 a5/2 g5/4 eb5/4|f#5/6 g5/2 a5/4 d6/4|a5/8 g5/2 f#5/2 eb5/2 f#5/2|g5/6 a5/2 bb5/4 d6/4|eb6/6 d6/2 c6/4 g5/4|a5/6 bb5/2 a5/2 g5/2 f#5/2 eb5/2|d5/8 r/8'),
'boss':dict(bpm=13500/96,sw=0,key='d',scale='d f g a c',
  A=W('Dm Dm Bb A Dm F Gm A'),B=W('Dm Dm Dm Eb Dm Dm Gm A'),C=W('Bb C Dm Dm Gm Bb A A'),D=W('Dm Dm Bb A'),I=W('Dm Dm Bb A'),
  hook='d5/3 d5/1 f5/2 e5/2 d5/2 a5/4 g#5/2|a5/3 g5/1 f5/2 e5/2 f5/6 r/2|bb5/3 a5/1 g5/2 f5/2 d5/2 f5/4 g5/2|a5/3 g5/1 e5/2 c#5/2 e5/4 a4/2 c#5/2|d5/3 d5/1 f5/2 e5/2 d5/2 a5/4 bb5/2|c6/3 a5/1 a5/2 f5/2 a5/2 c6/4 a5/2|bb5/3 a5/1 bb5/2 d6/2 bb5/2 g5/4 bb5/2|a5/3 c#6/1 e6/2 c#6/2 a5/4 r/4',
  riff='d3/1 d3/1 r/1 d3/1 f3/2 d3/1 d3/1 g3/2 d3/1 d3/1 g#3/2 g3/2|d3/1 d3/1 r/1 d3/1 f3/2 d3/1 d3/1 c4/2 a3/2 g3/2 f3/2|d3/1 d3/1 r/1 d3/1 f3/2 d3/1 d3/1 g3/2 d3/1 d3/1 g#3/2 a3/2|eb3/1 eb3/1 r/1 eb3/1 g3/2 eb3/1 eb3/1 bb3/2 g3/2 f3/2 eb3/2|d3/1 d3/1 r/1 d3/1 f3/2 d3/1 d3/1 g3/2 d3/1 d3/1 g#3/2 g3/2|d3/1 d3/1 r/1 d3/1 f3/2 d3/1 d3/1 c4/2 a3/2 g3/2 f3/2|g3/1 g3/1 r/1 g3/1 bb3/2 g3/1 g3/1 d4/2 bb3/2 a3/2 g3/2|a3/2 r/1 a3/1 c#4/2 e4/2 a4/4 r/4',
  ans='r/16|r/8 a5/2 r/1 a5/1 c6/2 a5/2|r/16|r/8 bb5/2 r/1 bb5/1 g5/2 eb5/2|r/16|r/8 a5/2 r/1 a5/1 d6/2 c6/2|r/16|r/8 e5/1 a5/1 c#6/1 e6/1 a6/4',
  lift='f5/6 g5/2 bb5/4 d6/4|c6/6 bb5/2 g5/4 e5/4|f5/6 a5/2 d6/6 c6/2|a5/8 f5/4 a5/4|bb5/6 a5/2 g5/4 d5/4|d6/6 c6/2 bb5/4 f5/4|e5/6 a5/2 c#6/4 e6/4|a5/8 r/8'),
}
def chords(q): return q['I']+q['A']+q['B']+q['A']+q['C']+q['D']
def third(bars,ch,scale7,below=True):
    """a second voice: the nearest chord or scale note a third (or a fourth) under the tune"""
    o=[]
    for i,b in enumerate(bars):
        r,t=chord(ch[i]); pc={(r+x)%12 for x in t}; l=[]
        for s0,d,n in b:
            c=[n-k for k in (3,4,5) if (n-k)%12 in pc] or [n-k for k in (3,4) if (n-k)%12 in scale7] or [n-5]; l.append((s0,d,c[0]))
        o.append(l)
    return o
SC={'canyon':{4,6,7,9,11,0,2},'frost':{11,1,2,4,6,7,9},'city':{2,4,5,7,9,10,0},'dunes':{2,3,6,7,9,10,0},'boss':{2,4,5,7,9,10,0}}
def base(name):
    q=SCORE[name]; s=Song(name,q['bpm'],q['sw']); s.q=q; s.ch=chords(q); s.H=tune(q['hook']); s.L=tune(q['lift']); s.Rf=tune(q['riff']); s.An=tune(q['ans']); s.H2=third(s.H,q['A'],SC[name]); s.L2=third(s.L,q['C'],SC[name]); return s
def sect(bar): return 'I' if bar<4 else 'A' if bar<12 else 'B' if bar<20 else 'A2' if bar<28 else 'C' if bar<36 else 'D'
def fills(s,kinds=('snare','tomh','tomm','toml'),every=True):
    for b in (3,11,19,27,35,39): s.drum('crash',b+1 if b<39 else 4,'X'); 
    for b,p in ((11,'....'),(27,'....')): s.drum('snare',b,'............o.xX',.8); s.drum('tomm',b,'.............x..'); 
    for b in (19,35): s.drum('tomh',b,'........xx......'); s.drum('tomm',b,'..........xx....'); s.drum('toml',b,'............xxX.'); s.drum('snare',b,'............x.xX',.7)
    for b in (3,39): s.drum('snare',b,'o.o.o.o.xxxxXXXX',.62); s.drum('toml',b,'............X.X.')
def octbass(s,part,bars,pat,root_lo=28,vel=100):
    """pat: 16 letters: r root, o octave, 5 fifth, 3 third, s seventh, . rest, - hold"""
    for b in bars:
        r,t=chord(s.ch[b]); rt=root_lo+((r-root_lo)%12); p=pat(b) if callable(pat) else pat
        for i,c in enumerate(p):
            if c in '.-': continue
            n=1
            while i+n<16 and p[i+n]=='-': n+=1
            s.add(part,b,i,n*.9,rt+{'r':0,'o':12,'5':7,'3':t[1]-0,'s':10,'4':5,'n':11,'u':19}[c],vel+(8 if i%4==0 else -6))
def stabs(s,part,bars,pat,lo=57,n=3,vel=95,ln=1.4):
    for b in bars:
        for i,c in enumerate(pat(b) if callable(pat) else pat):
            if c in 'xXo':
                for m in voice(s.ch[b],lo,n): s.add(part,b,i,ln if c!='o' else .7,m,vel+(12 if c=='X' else 0 if c=='x' else -25))
def arp(s,part,bars,pat,lo=69,vel=85,ln=.9):
    for b in bars:
        v=voice(s.ch[b],lo,3); v=v+[x+12 for x in v]
        for i,c in enumerate(pat):
            if c!='.': s.add(part,b,i,ln,v[int(c)],vel+(10 if i%4==0 else 0))
R=range
def ripples(s,part,bars,lo=72,pat='x.x.x.x.x.x.x.x.',vel=88,n=3):
    """a chord played one note at a time, faster than the ear can count"""
    for b in bars:
        v=voice(s.ch[b],lo,3); v=v+[v[0]+12]
        for i,c in enumerate(pat):
            if c=='.': continue
            for j in range(3): s.add(part,b,i+j/3,.34,v[(j+(i//2)%2)%(n+1)],vel+(10 if i%4==0 and j==0 else 0)-j*2)
RUN={'canyon':'b4 d5 e5 g5 a5 b5 d6 e6','frost':'f#5 a5 b5 c#6 d6 e6 f#6 a6','city':'d5 f5 g5 a5 c6 d6 f6 g6','dunes':'d5 eb5 f#5 g5 a5 bb5 c6 d6','boss':'d5 e5 f5 g5 a5 bb5 c#6 d6'}
def runs(s):
    q=[midi(x) for x in RUN[s.name].split()]
    for b in (11,27): 
        for i,m in enumerate(q): s.add('run',b,12+i*.5,.45,m,84+i*4)
    for b in (3,19,39):
        for i,m in enumerate([q[0]-12+0,*[x-12 for x in q[1:]],*q]): s.add('run',b,8+i*.5,.45,m,70+i*3)
    # sparks: three quick notes that answer the tune at the end of every second bar
    for b in list(R(5,12,2))+list(R(21,28,2)):
        v=voice(s.ch[b],79,3)
        if not any(x[0]>=13 for x in s.H[(b-4)%8 if b<12 else (b-20)%8]): [s.add('spark',b,13+i*.5,.45,x,86) for i,x in enumerate(v+[v[0]+12])]
def canyon():
    s=base('canyon'); D=s.drum
    for b in R(0,40):
        x=sect(b)
        if x=='I':
            D('kick',b,'X...X...X...X...',.9 if b>0 else .7); D('shake',b,'x.X.x.X.x.X.x.X.')
            if b>0: D('snare',b,'o.ooo.ooo.ooo.oo' if b<3 else '................',.5)
            continue
        if x=='D':
            D('kick',b,'X.......X.....x.' if b<38 else 'X...X...X...X...'); D('snare',b,'....X.......X...' if b<39 else '................',.9); D('hat',b,'x.x.x.x.x.x.x.x.'); D('tamb',b,'....x.......x...'); continue
        D('kick',b,'X..xX...X..xX.x.' if b%2 else 'X..xX...X..xX...'); last=b in(11,19,27,35)
        D('snare',b,('o.ooX.ooo.ooX.oo' if not last else 'o.ooX.oo........')); D('clap',b,'....X.......X...' if not last else '....X...........')
        D('hat',b,'xoXoxoXoxoXoxoXo'); D('open',b,'..x...x...x...x.' if x in('A2','C') else '..............x.'); D('tamb',b,'..x...x...x...x.',.8)
    fills(s); runs(s)
    octbass(s,'bass',R(4,36),lambda b:'r.rrr.r.r.rrr.5.' if sect(b)!='C' else 'r.ror.ror.ror.ro',34); octbass(s,'bass',R(0,4),'r-------r-------',34,85); octbass(s,'bass',R(36,38),'r---------r-r-r-',34); octbass(s,'bass',R(38,40),'r.r.r.r.r.r.r.r.',34)
    # guitars: an off-beat skank, and the low twang riff
    stabs(s,'skank',list(R(4,12))+list(R(20,36)),'..x...x...x..xx.',59,3,92,.9)
    for b0 in (B1,): s.line('riff',b0,s.Rf,0,112); s.line('ans',b0,s.An,0,100)
    s.line('riff',36,tune('e4/2 r/1 e4/1 g4/2 e4/2 a4/2 g4/2 e4/2 d4/2|e4/3 e4/1 g4/2 e4/2 b4/2 a4/2 g4/2 a4/2|a4/2 r/1 a4/1 c5/2 a4/2 e5/2 c5/2 a4/2 c5/2|b4/2 r/1 b4/1 d#5/2 f#5/2 b5/8'),0,110)
    s.line('riff',0,tune('e4/2 r/1 e4/1 g4/2 e4/2 a4/2 g4/2 e4/2 d4/2|e4/2 r/1 e4/1 g4/2 e4/2 b4/2 a4/2 g4/2 a4/2|c5/2 r/1 c5/1 e5/2 c5/2 g4/2 c5/2 e5/2 g5/2|d5/2 r/1 d5/1 f#5/2 a5/2 d6/4 r/4'),0,108)
    for b0,tr in ((A1,0),(A2,0)): s.line('lead',b0,s.H,tr,108)
    s.line('lead2',A2,s.H2,0,96); s.line('lead',C1,s.L,0,110); s.line('lead2',C1,s.L2,0,96); s.line('low',A1,s.H,-12,95); s.line('low',A2,s.H,-12,95)
    stabs(s,'brass',list(R(20,28)),'x..x............',58,3,100,1.6); stabs(s,'brass',R(28,36),'x-----..x..x....',58,3,100,2.6); arp(s,'banjo',list(R(4,12))+list(R(20,36)),'0.12.10.2.13.210',67,86)
    for b in R(28,36): [s.add('str',b,0,15.6,m,88) for m in voice(s.ch[b],62,3)]
    # the fight on top
    arp(s,'h_arp',R(0,40),'0120120120120121',64,92); octbass(s,'h_chug',R(0,40),'rrrrrrrrrrrrrrrr',40,96)
    for b in R(0,40): s.drum('h_tom',b,'x..xx..xx..xx.xx'); s.drum('h_sh',b,'XoxoXoxoXoxoXoxo')
    P={}; kk=mkkick(50,5.4,.19); k=KIT(kick=(kk,1.,0),snare=(crisp(mksnare(205,.1)),.6,.03)); pm=s.pump(.42)
    g=s.gm; ripples(s,'rip',list(R(4,12))+list(R(20,36)),71,'..x...x...x...x.'); ripples(s,'rip',R(36,40),71,'x.x.x.x.x.x.x.x.'); ripples(s,'h_rip',R(0,40),76,'x.xxx.xxx.xxx.xx')
    ld=1.*s.synth('lead',chip(.25,8500,.012,.04,.005,.25))+.26*g('lead',78)+.4*g('lead',27); low=g('low',26)*.55+g('low',28)*.3
    mus=.5*g('skank',28)*1.+.5*s.synth('banjo',ripple(.25,7000,.07))+.3*g('banjo',105)+1.15*s.synth('rip',ripple(.125,9500,.055))+.6*g('brass',61)+.35*s.synth('brass',supersaw(5000,2200,.008,.003,.16,.5,.07))+.4*g('str',48); rf=crunch(g('riff',26)*4+g('riff',27)*3,1.6)*.17
    tun=ld*1.25+low+.7*s.synth('lead2',chip(.5,6500,.01,.03,.006,0,.1))+rf*.75+.55*s.synth('riff',chip(.125,8000,.008,.03,.004,0,.35))+.75*(.6*g('ans',61)+.7*s.synth('ans',chip(.5,8000,.01,.03,.006,.2)))+.5*s.synth('run',ripple(.25,9000,.08))+.45*s.synth('spark',fmbell())
    dr=s.kit(('kick',),k)*.62+s.kit(('snare','clap','tomh','tomm','toml'),k)*.6+s.kit(('hat','open','shake','tamb','crash'),k)*.5
    bs=(s.synth('bass',fmbass(3.6,.05,1.,1.6))*.75+s.synth('bass',bass(2300,420,.08,2.4))*.45+g('bass',34)*.2)*s.pump(.55,.12)
    return s,dict(dr=dr,bs=bs*1.18,mus=mus*pm*.85,tun=tun,send=(tun*.8+mus*.5,.15,.16)),dict(x=.3*g('h_arp',25)+.55*s.synth('h_rip',ripple(.125,9000,.045))+.35*s.synth('h_arp',ripple(.25,8000,.08))+crunch(g('h_chug',30)*3,1.5)*.13+.25*s.synth('h_arp',pluck(6000,900,.09)),d=hk(s))
def hk(s,extra=0): 
    k=dict(h_tom=(mktom(98,.13),.9,-.25),h_sh=(mkhat(.03,33,6000),.5,.3)); return s.kit(('h_tom','h_sh'),k)
def frost():
    s=base('frost'); D=s.drum
    for b in R(0,40):
        x=sect(b)
        if x=='I': D('kick',b,'X...X...X...X...',.85) if b>1 else D('kick',b,'X.......X.......',.7); D('hat',b,'..x...x...x...x.'); D('clap',b,'....x.......x...' if b in(1,2) else '................',.7); continue
        if x=='D': D('kick',b,'X..x..x.X..x..x.' if b<38 else 'X...X...X...X...'); D('clap',b,'....X.......X...' if b<39 else '................'); D('hat',b,'x.xxx.xxx.xxx.xx'); continue
        last=b in(11,19,27,35); D('kick',b,'X...X...X...X...' if x!='B' else 'X..x..X.X..x..X.'); D('clap',b,'....X.......X...' if not last else '....X...........'); D('snare',b,'....x.......x..o' if not last else '....x...........',.8)
        D('hat',b,'xoxoxoxoxoxoxoxo'); D('open',b,'..X...X...X...X.'); D('shake',b,'x.xxx.xxx.xxx.xx')
    fills(s); runs(s)
    octbass(s,'bass',R(4,36),lambda b:'r.oor.oor.oor.oo' if sect(b)!='B' else 'r..r..o.r..r..oo',34); octbass(s,'bass',R(0,4),'r---------------',34,84); octbass(s,'bass',R(36,40),'r..r..r.r..r..r.',34)
    stabs(s,'saw',list(R(4,12))+list(R(20,28)),'x..x..x..x..x.x.',59,3,96,1.6); stabs(s,'saw',R(28,36),'X..x..x.X..x..x.',62,3,104,2.4); stabs(s,'saw',R(12,20),'..x...x...x...x.',59,3,84,1.); stabs(s,'saw',R(0,4),'x..x..x..x..x.x.',59,3,80,1.2); stabs(s,'saw',R(36,40),'x..x..x..x..x.x.',59,3,92,1.4)
    for b0 in (A1,A2): s.line('lead',b0,s.H,0,108); s.line('ice',b0,s.H,0,100)
    s.line('lead2',A2,s.H2,0,96); s.line('riff',B1,s.Rf,0,106); s.line('ans',B1,s.An,0,96); s.line('lead',C1,s.L,0,110); s.line('lead2',C1,s.L2,0,98); s.line('ice',C1,s.L,12,84)
    s.line('riff',0,[s.H[0],s.H[1],s.H[2],s.H[7]],0,92); s.line('riff',36,[s.H[4],s.H[5],s.H[6],s.H[7]],0,104)
    arp(s,'arp',list(R(4,40)),'0210321032104321',71,84)
    for b in R(28,36): [s.add('str',b,0,15.6,m,88) for m in voice(s.ch[b],64,3)]
    arp(s,'h_arp',R(0,40),'0123210301232103',74,94); octbass(s,'h_b',R(0,40),'rrorrrorrrorrror',42,92)
    for b in R(0,40): s.drum('h_tom',b,'x...x..xx...x.xx'); s.drum('h_sh',b,'XoxoXoxoXoxoXoxo')
    k=KIT(kick=(mkkick(48,5.6,.2,.6),1.,0),snare=(crisp(mksnare(210,.12,.4)),.42,.03)); g=s.gm; pm=s.pump(.6,.2); sy=s.synth
    ripples(s,'rip',list(R(4,12))+list(R(20,36)),76,'x..x..x..x..x.x.'); ripples(s,'rip',R(36,40),76,'x.x.x.x.x.x.x.x.'); ripples(s,'h_rip',R(0,40),79,'xxx.xxx.xxx.xxxx')
    ld=.95*sy('lead',chip(.5,9500,.012,.03,.006,.35,.12))+.35*sy('lead',supersaw(6500,3400,.009))+.6*sy('ice',fmbell(3.01,2.6,.38))+.2*g('ice',9)
    tun=ld*1.2+.6*sy('lead2',chip(.25,7000,.01,.03,.006,0,.05))+.9*(.75*sy('riff',chip(.25,8500,.009,.025,.005,.2,.2))+.45*sy('riff',fmbell(2.,2.2,.3)))+.6*sy('ans',ripple(.25,9500,.1))+.3*g('ans',9)+.5*sy('run',ripple(.25,9000,.08))+.5*sy('spark',fmbell())
    mus=.75*sy('saw',supersaw(5400,2000,.013,.003,.16,.45,.09))+.4*sy('arp',ripple(.25,7500,.08))+1.15*sy('rip',ripple(.125,9500,.055))+.45*g('str',48)
    dr=s.kit(('kick',),k)*.64+s.kit(('snare','clap','tomh','tomm','toml'),k)*.56+s.kit(('hat','open','shake','tamb','crash'),k)*.46
    bs=(sy('bass',fmbass(3.4,.06,1.,1.5))*.7+sy('bass',bass(2600,500,.07,2.,.5))*.5)*s.pump(.7,.14)
    return s,dict(dr=dr,bs=bs*1.2,mus=mus*pm*.95,tun=tun,send=(tun*.9+mus*.5,.2,.2)),dict(x=.5*sy('h_arp',ripple(.25,8500,.08))+.55*sy('h_rip',ripple(.125,9500,.045))+.5*sy('h_b',bass(3600,700,.05,3.))*s.pump(.6),d=hk(s))
def city():
    s=base('city'); D=s.drum
    for b in R(0,40):
        x=sect(b); last=b in(11,19,27,35)
        if x=='I': D('hat',b,'xoxoxoxoxoxoxoxo'); D('kick',b,'X.....x...X.....' if b else '................'); D('clap',b,'....X.......X...' if b in(1,2) else '................',.9); continue
        if x=='D': D('kick',b,'X..x......X..x..' if b<38 else 'X...X...X...X...'); D('clap',b,'....X.......X...' if b<39 else '................'); D('hat',b,'xoxoxoxoxoxoxoxo'); D('shake',b,'..x...x...x...x.'); continue
        D('kick',b,'X..x..x...X..x..' if b%2==0 else 'X..x..x...X.x.x.'); D('snare',b,'....X..o.o..X..o' if not last else '....X...........'); D('clap',b,'....X.......X...' if not last else '....X...........')
        D('hat',b,'XoxxXoxxXoxxXoxx'); D('open',b,'......x.......x.'); D('tamb',b,'....x.......x...' if x!='C' else '..x...x...x...x.')
    fills(s); runs(s)
    octbass(s,'bass',list(R(4,12))+list(R(20,28)),lambda b:'r..r.o.r..s.o.5o' if b%2==0 else 'r..r.o.r..5.s.oo',34,104); octbass(s,'bass',R(12,20),'r..r..o.r.s.o.r.',34,106); octbass(s,'bass',R(28,36),'r.ro..r.r.ro..5o',34,104); octbass(s,'bass',R(1,4),'r......o..s.o...',34,98); octbass(s,'bass',R(36,40),'r..r.o.r..s.o.5o',34,102)
    stabs(s,'wah',list(R(4,36)),'..o.x..o..o.x.xo',62,3,98,.6); stabs(s,'wah',R(0,4),'..o.x..o..o.x.xo',62,3,84,.6); stabs(s,'hits',list(R(4,12,2))+list(R(20,28,2)),'X..x............',60,3,106,1.); stabs(s,'hits',R(28,36),'X.....x...x.....',60,3,102,1.8)
    for b0 in (A1,A2): s.line('lead',b0,s.H,0,110,.8); s.line('low',b0,s.H,-12,94,.8)
    s.line('lead2',A2,s.H2,0,96,.8); s.line('riff',B1,s.Rf,0,110,.85); s.line('riffb',B1,s.Rf,-12,104,.85); s.line('ans',B1,s.An,0,106,.8); s.line('lead',C1,s.L,0,108); s.line('lead2',C1,s.L2,0,94)
    s.line('riff',0,[s.Rf[0],s.Rf[0],s.Rf[6],s.Rf[7]],0,100,.85); s.line('riff',36,[s.Rf[0],s.Rf[4],s.Rf[6],tune('a4/2 r/1 a4/1 c#5/2 e5/2 a5/8')[0]],0,108,.85); s.line('riffb',36,[s.Rf[0],s.Rf[4],s.Rf[6],tune('a4/2 r/1 a4/1 c#5/2 e5/2 a5/8')[0]],-12,100,.85)
    arp(s,'org',R(28,36),'0.1.2.1.0.1.2.3.',65,80)
    arp(s,'h_arp',R(0,40),'0101202101012021',69,96); octbass(s,'h_b',R(0,40),'r.rr..rrr.rr..rr',40,96)
    for b in R(0,40): s.drum('h_tom',b,'..xx..x...xx.xxx'); s.drum('h_sh',b,'XoxxXoxxXoxxXoxx')
    k=KIT(kick=(mkkick(52,4.6,.17,.6,2.2),1.,0),snare=(crisp(mksnare(188,.13,.7)),.7,.03),hat=(mkhat(.018),.36,.22)); g=s.gm; pm=s.pump(.35); sy=s.synth
    ripples(s,'rip',list(R(4,12))+list(R(20,36)),74,'..x...x...x.x...'); ripples(s,'rip',R(36,40),74,'x..x..x.x..x..x.'); ripples(s,'h_rip',R(0,40),77,'x.xxx.xxx.xxx.xx')
    ld=1.*sy('lead',chip(.25,8500,.012,.045,.005,.3,.2))+.5*g('lead',12)+.22*g('lead',78)
    tun=ld*1.15+.4*g('low',12)+.65*(.3*g('lead2',12)+.75*sy('lead2',chip(.5,6500,.01,.03,.006,0,.08)))+.5*sy('riff',chip(.125,8000,.008,.03,.004,0,.3))+.5*sy('run',ripple(.25,9000,.08))+.45*sy('spark',fmbell())+crunch(g('riff',27)*3+g('riffb',34)*2.4,1.7)*.17+.8*(.75*g('ans',61)+.55*sy('ans',chip(.5,8000,.01,.03,.006,.2)))
    mus=.5*g('wah',28)+.45*g('wah',7)+.6*g('hits',61)+.45*sy('hits',supersaw(5200,2200,.008,.003,.16,.5,.07))+.3*sy('org',ripple(.5,6000,.12))+1.15*sy('rip',ripple(.125,9500,.055))
    dr=s.kit(('kick',),k)*.66+s.kit(('snare','clap','tomh','tomm','toml'),k)*.64+s.kit(('hat','open','shake','tamb','crash'),k)*.46
    bs=(g('bass',36)*.4+sy('bass',fmbass(4.6,.05,1.,1.9))*.85+sy('bass',bass(2400,380,.07,2.6))*.3)*s.pump(.5,.12)
    return s,dict(dr=dr,bs=bs*1.22,mus=mus*pm*.9,tun=tun,send=(tun*.7+mus*.4,.11,.14)),dict(x=.35*g('h_arp',7)+.4*sy('h_arp',ripple(.25,8000,.08))+.5*sy('h_rip',ripple(.125,9000,.045))+crunch(g('h_b',29)*3,1.5)*.11,d=hk(s))
def dunes():
    s=base('dunes'); D=s.drum
    for b in R(0,40):
        x=sect(b); last=b in(11,19,27,35); dp='D.kkT.kkD.D.T.kk'; 
        def darb(p,v=1.):
            for K in 'DTk': s.drum(K,b,''.join('x' if c==K else '.' for c in p),v)
        if x=='I': darb(dp,.9); D('kick',b,'X...X...X...X...' if b>1 else 'X.......X.......',.8); D('tamb',b,'..x...x...x...x.' if b else '................'); continue
        if x=='D': darb('D.kkT.kTD.DkT.TT'); D('kick',b,'X.......X.......' if b<38 else 'X...X...X...X...'); D('tamb',b,'..x...x...x...x.'); continue
        darb(dp if b%2==0 else 'D.kkT.kkDkD.TkTk'); D('kick',b,'X...X...X...X...' if x!='B' else 'X..x..X.X..xX...'); D('clap',b,'....X.......X...' if not last else '....X...........',.95); D('snare',b,'....x.......x...' if not last else '....x...........',.6)
        D('hat',b,'..x...x...x...x.'); D('open',b,'..x...x...x...x.' if x in('A2','C') else '................'); D('tamb',b,'xoxxxoxxxoxxxoxx',.9)
    fills(s); runs(s)
    octbass(s,'bass',R(4,36),lambda b:'r..r..r.o.r.r.5.' if sect(b)!='C' else 'r.oor.oor.oor.oo',34,102); octbass(s,'bass',R(0,4),'r.....r.r.......',34,92); octbass(s,'bass',R(36,40),'r..r..r.o.r.r.r.',34,100)
    stabs(s,'stab',list(R(4,12))+list(R(20,28)),'..x..x..x..x..x.',57,3,92,.9); stabs(s,'stab',R(28,36),'x..x..x.x..x..x.',60,3,98,1.6); stabs(s,'stab',R(12,20),'x.....x.........',57,3,92,1.6)
    for b0 in (A1,A2): s.line('lead',b0,s.H,0,110,.85); s.line('oud',b0,s.H,0,106,.85); s.line('oudl',b0,s.H,-12,98,.85)
    s.line('lead2',A2,s.H2,0,92,.85); s.line('riff',B1,s.Rf,0,112,.85); s.line('riff2',B1,s.Rf,12,96,.85); s.line('ans',B1,s.An,0,102,.85); s.line('lead',C1,s.L,0,110); s.line('lead2',C1,s.L2,0,92); s.line('oud',C1,s.L,0,92)
    i4=[s.Rf[2],s.Rf[2],s.Rf[4],s.Rf[6]]; s.line('riff',0,i4,0,106,.85); s.line('riff',36,i4,0,110,.85); s.line('riff2',36,i4,12,96,.85)
    for b in R(28,36): [s.add('str',b,0,15.6,m,90) for m in voice(s.ch[b],62,3)]
    for b in R(0,40): [s.add('dr',b,0,15.9,m,80) for m in (38,45)] if s.ch[b]=='D' else None
    arp(s,'h_arp',R(0,40),'0012001200120121',69,98); octbass(s,'h_b',R(0,40),'rrrrrrrrrrrrrrrr',38,92)
    for b in R(0,40): s.drum('h_tom',b,'x..xx.x.x..xx.xx'); s.drum('h_sh',b,'XoxoXoxoXoxoXoxo')
    k=KIT(kick=(mkkick(50,5.,.19,.5),1.,0),snare=(crisp(mksnare(220,.08)),.5,.03)); g=s.gm; pm=s.pump(.45); sy=s.synth
    ripples(s,'rip',list(R(4,12))+list(R(20,36)),74,'..x..x..x..x..x.'); ripples(s,'rip',R(36,40),74,'x..x..x.x..x..x.'); ripples(s,'h_rip',R(0,40),78,'x.xxx.xxx.xxx.xx')
    ld=1.*sy('lead',chip(.25,8000,.017,.05,.005,.25,.15))+.2*g('lead',111)+.45*g('oud',104)+.35*g('oud',106)
    tun=ld*1.15+.45*g('oudl',106)+.6*sy('lead2',chip(.5,6500,.014,.04,.006,0,.05))+.5*sy('riff',chip(.125,8000,.012,.04,.004,0,.3))+.5*sy('run',ripple(.25,9000,.08))+.45*sy('spark',fmbell())+.7*(crunch(g('riff',106)*3+g('riff',25)*2,1.4)*.16+.35*g('riff2',107))+.7*(g('ans',107)+.5*g('ans',111)*.7)
    mus=.55*sy('stab',supersaw(4200,1500,.012,.003,.14,.4,.08))+1.15*sy('rip',ripple(.125,9500,.055))+.5*g('stab',45)+.55*g('str',48)+.22*g('dr',104)
    dr=s.kit(('kick',),k)*.62+s.kit(('snare','clap','tomh','tomm','toml'),k)*.55+s.kit(('D','T','k'),k)*.62+s.kit(('hat','open','shake','tamb','crash'),k)*.42
    bs=(sy('bass',fmbass(3.8,.055,1.,1.7))*.75+sy('bass',bass(2300,400,.08,2.3))*.5)*s.pump(.6,.13)
    return s,dict(dr=dr,bs=bs*1.15,mus=mus*pm*.85,tun=tun,send=(tun*.8+mus*.5,.15,.16)),dict(x=.35*g('h_arp',105)+.4*sy('h_arp',ripple(.25,8000,.08))+.5*sy('h_rip',ripple(.125,9000,.045))+crunch(g('h_b',29)*3,1.5)*.11,d=hk(s))
def boss():
    s=base('boss'); D=s.drum
    for b in R(0,40):
        x=sect(b); last=b in(11,19,27,35)
        if x=='I': D('toml',b,'X..x..X.x..x..X.'); D('tomm',b,'....x.......x.x.'); D('kick',b,'X.......X.......' if b<2 else 'X...X...X...X...'); continue
        if x=='D': D('toml',b,'X..xX.xxX..xX.xx'); D('kick',b,'X.......X.......' if b<38 else 'XXXXXXXXXXXXXXXX',.9); D('snare',b,'....X.......X...' if b<39 else '................'); continue
        D('kick',b,'X.x...x.X.x..xxx' if b%2 else 'X.x...x.X.x..x..'); 
        if x=='C': D('kick',b,'..x...x...x...x.',.8)
        D('snare',b,'....X..o....X.oo' if not last else '....X...........'); D('clap',b,'....x.......x...' if not last else '....x...........',.7); D('ride',b,'X.x.X.x.X.x.X.x.'); D('hat',b,'x.x.x.x.x.x.x.x.'); D('open',b,'..x...x...x...x.' if x in('A2','C') else '................')
        if x=='C' and b%2==0: D('crash',b,'X',.7)
    fills(s); runs(s)
    octbass(s,'bass',list(R(4,12))+list(R(20,28)),'rrrrr.rrrrrrr.55',26,104); s.line('bass',B1,s.Rf,0,106,.85); octbass(s,'bass',R(28,36),'r.rrr.rrr.rrr.rr',34,104); octbass(s,'bass',R(0,4),'r-----r-r-------',34,96); octbass(s,'bass',R(36,40),'rrrrrrrrrrrrrrrr',34,100)
    def pow_(part,bars,pat,vel=108,ln=1.5):
        for b in bars:
            r,_=chord(s.ch[b]); rt=38+((r-38)%12)
            for i,c in enumerate(pat):
                if c!='.': [s.add(part,b,i,ln if c=='X' else .8,m,vel if c=='X' else vel-12) for m in ((rt,rt+7,rt+12) if c=='X' else (rt,rt+7))]
    pow_('gtr',list(R(4,12))+list(R(20,28)),'X.xxX.xxX.xxX.X.'); pow_('gtr',R(28,36),'X--...X.X--...X.'.replace('-','.'),112,3.4); pow_('gtr',R(0,4),'X.....X.X.......',104,3.2); pow_('gtr',R(36,40),'X.xxX.xxX.xxX.xx')
    s.line('gr',B1,s.Rf,0,114,.85); s.line('gr5',B1,s.Rf,7,104,.85)
    for b0 in (A1,A2): s.line('lead',b0,s.H,0,112); s.line('low',b0,s.H,-12,106)
    s.line('lead2',A2,s.H2,0,98); s.line('ans',B1,s.An,0,108,.8); s.line('lead',C1,s.L,0,114); s.line('lead2',C1,s.L2,0,98); s.line('low',C1,s.L,-12,104)
    for b in list(R(0,4))+list(R(20,40)): [s.add('cho',b,0,15.4,m,92) for m in voice(s.ch[b],62,3)]
    arp(s,'ost',list(R(0,12))+list(R(20,40)),'0.012.0.0.012.10',62,96,.7)
    arp(s,'h_arp',R(0,40),'0121012101210123',74,96); stabs(s,'h_hit',R(0,40),'X.....X.....X...',58,3,104,1.)
    for b in R(0,40): s.drum('h_tom',b,'x.xxx.xxx.xxx.xx'); s.drum('h_sh',b,'XoxoXoxoXoxoXoxo')
    k=KIT(kick=(mkkick(52,5.6,.15,.8,2.4),1.,0),snare=(crisp(mksnare(200,.14,.7,1.1)),.74,.02)); g=s.gm; pm=s.pump(.32,.12); sy=s.synth
    ripples(s,'rip',R(20,36),74,'x..x..x..x..x.x.'); ripples(s,'rip',R(36,40),74,'x.x.x.x.x.x.x.x.'); ripples(s,'h_rip',R(0,40),77,'xxx.xxx.xxx.xxxx')
    ld=1.*sy('lead',chip(.5,8500,.014,.05,.007,.25,.3,saw=.45))+.45*g('lead',61)+.25*g('lead',56)
    gt=crunch(g('gtr',30)*3.4+g('gtr',29)*2,1.7); gt=np.stack([gt[:,0],np.roll(gt[:,1],int(.013*SR))],1)
    rf=crunch(g('gr',30)*3+g('gr5',30)*2,1.8); tun=ld*1.15+.5*g('low',60)+.35*g('low',58)+.65*(.35*g('lead2',61)+.75*sy('lead2',chip(.25,7000,.012,.04,.006,0,.1,saw=.3)))+rf*.17+.5*sy('gr',chip(.25,6000,.006,.02,.006,0,.5))+.8*(.7*g('ans',61)+.6*sy('ans',chip(.5,8500,.012,.04,.006,.2)))+.5*sy('run',ripple(.25,9000,.08))
    mus=pk(shelf(flt(gt,95,'high'),4500,-2),700,.8,-2)*.105*1.+.45*g('cho',52)+.4*g('ost',48)+.5*sy('ost',ripple(.25,7000,.07))+1.15*sy('rip',ripple(.125,9500,.055))
    dr=s.kit(('kick',),k)*.62+s.kit(('snare','clap','tomh','tomm','toml'),k)*.62+s.kit(('hat','open','shake','tamb','crash','ride'),k)*.42
    bs=(g('bass',34)*.35+sy('bass',fmbass(4.4,.05,1.,2.2))*.65+sy('bass',bass(2200,520,.09,3.4,.3))*.5)*s.pump(.5,.1)
    return s,dict(dr=dr,bs=bs*1.1,mus=mus*pm*.95,tun=tun,send=(tun*.8+mus*.4,.13,.2)),dict(x=.4*sy('h_arp',ripple(.25,8000,.08))+.5*sy('h_rip',ripple(.125,9000,.045))+.35*g('h_arp',45)+.6*g('h_hit',55),d=hk(s))
def loud(x): return float(10*np.log10((flt(shelf(x[::1],1600,4),60,'high')**2).mean()+1e-9))
def cut(s,x,a,b): return x[int(a*16*s.d*SR):int(b*16*s.d*SR)]
# how loud each group should be for the ear, against the drums: the tune almost as loud as the beat, everything else behind it
GOAL=dict(dr=0,tun=.6,bs=-5,mus=-5.2)
def balance(s,b):
    ref=-17.; dr=b['dr']; b['dr']=dr*10**((ref-loud(cut(s,dr,4,12)))/20); g={}
    for k in ('tun','bs','mus'):
        x=b[k]; y=x*10**((ref+GOAL[k]-loud(cut(s,x,20,28)))/20)
        # a section that would sink or stick out is brought closer to the others
        c=np.ones(s.N,np.float32); lv=[]
        for a,z in ((0,4),(4,12),(12,20),(20,28),(28,36),(36,40)):
            want=ref+GOAL[k]+(0 if k!='tun' else {4:-.5,12:-1.5,28:.5,0:-2,36:-1.5}.get(a,0)); l=loud(cut(s,y,a,z)); e=np.clip((want-l)*.8,-5,7) if l>-60 else 0
            for q in ((a,z),) if a==0 else ((a,z),(a+s.loop,min(z+s.loop,s.bars))): c[int(q[0]*16*s.d*SR):int(q[1]*16*s.d*SR)+1]=10**(e/20)
        w=int(.02*SR); c=np.convolve(c,np.ones(w)/w,'same'); b[k]=y*c[:s.N,None]
        if k=='tun': sn=b['send']; b['send']=(sn[0]*10**((ref-3-loud(cut(s,sn[0],20,28)))/20),sn[1],sn[2])
def finish(s,b,h):
    balance(s,b); d=s.d; dr,bs,mus,tun=b['dr'],b['bs'],b['mus'],b['tun']; snd,ec,rv=b['send']
    tun=comp(flt(tun,180,'high'),-20,2.4,.006,.1); tun=pk(tun,2800,.8,2.5); mus=flt(mus,150,'high'); mus=pk(mus,2300,.7,-2.5); bs=flt(bs,3800,'low',1); dr=comp(dr,-13,2.6,.018,.09)
    fxs=np.zeros((s.N,2),np.float32)
    def at(bar,a,v,end=False):
        for q in s.abs(bar):
            i=int(q*16*d*SR)-(len(a) if end else 0); a0=a[max(0,-i):]; i=max(0,i); m=min(len(a0),s.N-i)
            if m>0: fxs[i:i+m]+=a0[:m,None]*v
    r2,r1=riser(2*16*d),riser(16*d,23); at(3,r2[-int(32*d*SR):],.0); 
    for q in (4,20): at(q,r1 if q!=4 else r2,.3,True)
    for q in (28,): at(q,r1,.34,True)
    for q0 in (s.intro+s.loop,): i=int(q0*16*d*SR)-len(r2); fxs[i:i+len(r2)]+=r2[:,None]*.32
    bo=boomfx(); [at(q,bo,.32) for q in (4,20,28)]
    # everything holds its breath for an instant before the hook comes back
    gate=np.ones(s.N,np.float32)
    for q in (4,20,s.intro+s.loop):
        a=int((q*16-1.5)*d*SR); z=int(q*16*d*SR); f=int(.012*SR); gate[a:z]=0; gate[a-f:a]=np.linspace(1,0,f); gate[z-60:z]=np.linspace(0,1,60)
    G=gate[:,None]
    space=room(snd*G+dr*.08,.85)*rv*2.0+echo(snd*G,3*d,.34)*ec*2.2+room(dr,.35,.004,500,8000,40)*.12
    mix=dr*1.05*G+bs*G+mus*G+tun*G*.95+space*s.pump(.3)+fxs*1.
    parts={k:float(np.sqrt((v**2).mean())) for k,v in dict(dr=dr,bs=bs,mus=mus,tun=tun).items()}
    hx=flt(h['x'],220,'high'); hx=hx*s.pump(.4)*G+room(hx*G,.8)*.35; hd=h['d']*G; hm=hx*1.15+shelf(hd,140,-7,False)*.4; hm=pk(hm,2600,.8,-1.5)
    return master(mix),limit(hm/np.sqrt((hm**2).mean())*.085),parts
