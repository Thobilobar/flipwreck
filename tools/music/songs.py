"""Five race songs: serious, fast, strong. Form of each, in bars: 4 coming in | A 8 the hook | B 8 riff and answer | A 8 the hook in two voices | C 8 the lift | D 4 the break, then A again."""
from rig import *
A1,B1,A2,C1,D1,END=4,12,20,28,36,40
def W(s): return s.split()
# Dark on purpose: minor and bare fifths, the half step above the home note, tunes that stay low and come in short bursts. No bright major chord anywhere but the dominant.
SCORE={
'canyon':dict(bpm=13500/95,sw=0,A=W('Em Em F5 Em Em G5 F5 Em'),B=W('Em Em F5 F5 Em Em G5 F5'),C=W('Am Am Em Em F5 F5 B5 B5'),D=W('Em Em F5 B5'),I=W('Em Em F5 B5'),
  hook='e4/2 e4/1 g4/1 b4/2 e4/2 a4/2 g4/2 e4/2 g4/2|b4/4 a4/2 g4/2 e4/6 r/2|f4/2 f4/1 a4/1 c5/2 f4/2 c5/2 a4/2 f4/2 a4/2|b4/3 a4/1 g4/2 f4/2 e4/6 r/2|e4/2 e4/1 g4/1 b4/2 e4/2 e5/3 d5/1 b4/2 g4/2|d5/4 b4/2 a4/2 g4/4 b4/2 d5/2|c5/3 c5/1 a4/2 c5/2 f5/4 e5/2 c5/2|b4/2 r/1 b4/1 g4/2 f4/2 e4/4 r/4',
  riff='e3/1 e3/1 r/1 e3/1 g3/2 e3/1 e3/1 bb3/2 a3/2 g3/2 e3/2|e3/1 e3/1 r/1 e3/1 g3/2 f3/2 e3/4 r/4|f3/1 f3/1 r/1 f3/1 a3/2 f3/1 f3/1 c4/2 b3/2 a3/2 f3/2|f3/1 f3/1 r/1 f3/1 a3/2 g3/2 f3/4 r/4|e3/1 e3/1 r/1 e3/1 g3/2 e3/1 e3/1 bb3/2 a3/2 g3/2 e3/2|e3/1 e3/1 r/1 e3/1 g3/2 a3/2 b3/4 r/4|g3/1 g3/1 r/1 g3/1 b3/2 g3/1 g3/1 d4/2 b3/2 a3/2 g3/2|f3/2 f3/1 f3/1 a3/2 c4/2 f3/4 r/4',
  ans='r/16|r/8 e5/1 r/1 e5/1 d5/1 b4/2 g4/2|r/16|r/8 f5/1 r/1 f5/1 e5/1 c5/2 a4/2|r/16|r/8 b4/2 d5/2 e5/2 g5/2|r/16|r/12 c5/2 d5/2',
  lift='e5/6 d5/2 c5/4 a4/4|c5/6 d5/2 e5/8|b4/6 a4/2 g4/4 e4/4|g4/6 a4/2 b4/8|c5/6 b4/2 a4/4 c5/4|f5/6 e5/2 c5/8|b4/6 c5/2 b4/4 f#4/4|b4/8 r/8'),
'frost':dict(bpm=150,sw=0,A=W('Bm Bm Em Em Bm G5 F# F#'),B=W('Bm Bm G5 G5 Bm Bm Em F#'),C=W('Em Em Bm Bm G5 G5 F# F#'),D=W('Bm Bm Em F#'),I=W('Bm Bm Em F#'),
  hook='f#4/3 b4/3 c#5/2 d5/3 c#5/1 b4/4|f#4/3 b4/3 c#5/2 d5/2 c#5/2 b4/2 a4/2|b4/3 e5/3 f#5/2 g5/3 f#5/1 e5/4|g5/3 f#5/3 e5/2 b4/4 e5/4|d5/3 d5/3 b4/2 f#4/3 b4/1 d5/4|d5/3 e5/3 d5/2 b4/4 g4/4|c#5/3 c#5/3 a#4/2 f#4/3 a#4/1 c#5/4|f#5/3 e5/3 c#5/2 a#4/2 c#5/2 r/4',
  riff='b3/1 r/1 b3/1 b3/1 d4/2 b3/1 b3/1 e4/2 d4/2 c#4/2 d4/2|b3/1 r/1 b3/1 b3/1 d4/2 c#4/2 b3/4 r/4|g3/1 r/1 g3/1 g3/1 b3/2 g3/1 g3/1 d4/2 b3/2 a3/2 b3/2|g3/1 r/1 g3/1 g3/1 b3/2 a3/2 g3/4 r/4|b3/1 r/1 b3/1 b3/1 d4/2 b3/1 b3/1 e4/2 d4/2 c#4/2 d4/2|b3/1 r/1 b3/1 b3/1 d4/2 c#4/2 b3/4 r/4|e3/1 r/1 e3/1 e3/1 g3/2 e3/1 e3/1 b3/2 g3/2 f#3/2 g3/2|f#3/1 r/1 f#3/1 f#3/1 a#3/2 c#4/2 f#4/4 r/4',
  ans='r/16|r/8 f#5/1 r/1 f#5/1 e5/1 d5/2 b4/2|r/16|r/8 d5/1 r/1 d5/1 b4/1 g4/2 b4/2|r/16|r/8 f#5/1 r/1 f#5/1 g5/1 f#5/2 d5/2|r/16|r/12 c#5/2 a#4/2',
  lift='g5/6 f#5/2 e5/4 b4/4|e5/6 f#5/2 g5/8|f#5/6 e5/2 d5/4 b4/4|d5/6 c#5/2 b4/8|b4/6 d5/2 g5/4 d5/4|d5/6 b4/2 g4/8|a#4/6 c#5/2 f#5/4 e5/4|c#5/8 r/8'),
'city':dict(bpm=13500/92,sw=0,A=W('Dm Dm Dm Dm Bb5 Bb5 Gm A5'),B=W('Dm Dm Eb5 Dm Dm Dm F5 Eb5'),C=W('Gm Gm Dm Dm Eb5 Eb5 A5 A5'),D=W('Dm Dm Eb5 A5'),I=W('Dm Dm Eb5 A5'),
  hook='d4/2 r/1 d4/1 f4/2 r/1 d4/1 a4/2 g#4/1 g4/1 f4/2 d4/2|a4/3 g4/1 f4/2 d4/2 c4/2 d4/4 r/2|d4/2 r/1 d4/1 f4/2 r/1 d4/1 c5/2 a4/1 g4/1 f4/2 a4/2|d5/3 c5/1 a4/2 f4/2 g4/2 a4/4 r/2|bb4/2 r/1 bb4/1 d5/2 r/1 bb4/1 f5/2 e5/1 d5/1 c5/2 bb4/2|d5/3 c5/1 bb4/2 f4/2 g4/2 bb4/4 r/2|g4/2 r/1 g4/1 bb4/2 r/1 g4/1 d5/2 c5/1 bb4/1 a4/2 g4/2|a4/3 a4/1 g4/2 e4/2 a4/4 r/4',
  riff='d3/1 r/1 d3/1 d3/1 r/1 d3/1 f3/2 g#3/2 g3/2 f3/2 d3/2|d3/1 r/1 d3/1 d3/1 r/1 c3/1 d3/2 r/8|eb3/1 r/1 eb3/1 eb3/1 r/1 eb3/1 g3/2 bb3/2 g3/2 f3/2 eb3/2|d3/1 r/1 d3/1 d3/1 r/1 c3/1 d3/2 r/8|d3/1 r/1 d3/1 d3/1 r/1 d3/1 f3/2 g#3/2 g3/2 f3/2 d3/2|d3/1 r/1 d3/1 d3/1 r/1 c3/1 d3/2 r/8|f3/1 r/1 f3/1 f3/1 r/1 f3/1 a3/2 c4/2 a3/2 g3/2 f3/2|eb3/1 r/1 eb3/1 eb3/1 r/1 eb3/1 g3/2 bb3/4 r/4',
  ans='r/16|r/8 d5/1 r/1 d5/1 f5/1 r/1 d5/1 a4/2|r/16|r/8 d5/1 r/1 c5/1 a4/1 r/1 g#4/1 g4/2|r/16|r/8 a4/1 r/1 d5/1 f5/1 r/1 e5/1 d5/2|r/16|r/12 g4/2 bb4/2',
  lift='bb4/6 a4/2 g4/4 d5/4|d5/6 c5/2 bb4/8|a4/6 g4/2 f4/4 d4/4|f4/6 g4/2 a4/8|g4/6 bb4/2 eb5/4 d5/4|eb5/6 d5/2 bb4/8|c#5/6 d5/2 e5/4 c#5/4|a4/8 r/8'),
'dunes':dict(bpm=13500/94,sw=0,A=W('Dm Dm Eb5 Dm Gm Gm Eb5 Dm'),B=W('Dm Dm Eb5 Dm Dm Dm Cm Dm'),C=W('Gm Gm Dm Dm Eb5 Eb5 A5 A5'),D=W('Dm Dm Eb5 A5'),I=W('Dm Dm Eb5 Dm'),
  hook='a4/2 a4/1 bb4/1 a4/2 g4/2 f4/3 g4/1 f4/2 eb4/2|d4/2 f4/1 g4/1 a4/2 f4/2 d4/4 r/2 a4/2|bb4/2 bb4/1 c5/1 bb4/2 g4/2 eb4/3 f4/1 g4/2 bb4/2|a4/3 g4/1 f4/2 eb4/2 d4/4 r/4|d5/2 d5/1 eb5/1 d5/2 c#5/2 bb4/3 c#5/1 bb4/2 a4/2|g4/2 bb4/1 c#5/1 d5/2 bb4/2 g4/4 r/2 d5/2|eb5/2 d5/1 c#5/1 bb4/2 g4/2 bb4/3 a4/1 g4/2 f4/2|a4/2 g4/1 f4/1 eb4/2 f4/2 d4/4 r/4',
  riff='d3/2 g3/1 a3/1 bb3/2 a3/2 g3/2 a3/1 g3/1 f3/2 eb3/2|d3/1 d3/1 r/1 d3/1 f3/2 eb3/2 d3/4 r/4|eb3/2 g3/1 a3/1 bb3/2 a3/2 g3/2 bb3/1 a3/1 g3/2 f3/2|d3/1 d3/1 r/1 d3/1 f3/2 eb3/2 d3/4 r/4|d3/2 g3/1 a3/1 bb3/2 a3/2 g3/2 a3/1 g3/1 f3/2 eb3/2|d3/1 d3/1 r/1 d3/1 f3/2 eb3/2 d3/4 r/4|c3/2 eb3/1 f3/1 g3/2 f3/2 eb3/2 g3/1 f3/1 eb3/2 c3/2|d3/2 f3/1 g3/1 a3/2 bb3/2 a3/4 r/4',
  ans='r/16|r/8 d5/1 c#5/1 bb4/1 a4/1 bb4/2 a4/2|r/16|r/8 a4/1 bb4/1 c#5/1 d5/1 eb5/2 d5/2|r/16|r/8 f5/1 eb5/1 d5/1 c#5/1 d5/2 a4/2|r/16|r/12 bb4/1 c#5/1 d5/2',
  lift='d5/6 c#5/2 bb4/4 g4/4|bb4/6 a4/2 g4/8|a4/6 bb4/2 a4/4 f4/4|f4/6 eb4/2 d4/8|g4/6 bb4/2 eb5/4 d5/4|eb5/6 d5/2 bb4/8|c#5/6 d5/2 e5/4 c#5/4|a4/8 r/8'),
'boss':dict(bpm=13500/85,sw=0,A=W('Dm Dm Bb5 A5 Dm Dm Eb5 A5'),B=W('Dm Dm Dm Eb5 Dm Dm Gm A5'),C=W('Gm Gm Dm Dm Bb5 Bb5 A5 A5'),D=W('Dm Dm Bb5 A5'),I=W('Dm Dm Bb5 A5'),
  hook='d4/3 d4/1 f4/2 e4/2 d4/2 a4/4 g#4/2|a4/3 g4/1 f4/2 e4/2 d4/6 r/2|bb4/3 a4/1 g4/2 f4/2 d4/2 f4/4 bb4/2|a4/3 g4/1 e4/2 c#4/2 e4/4 a4/2 c#5/2|d5/3 d5/1 f5/2 e5/2 d5/2 a4/4 g#4/2|a4/3 d5/1 c5/2 a4/2 f4/2 a4/4 d5/2|eb5/3 d5/1 bb4/2 g4/2 eb5/2 g5/4 eb5/2|e5/3 c#5/1 a4/2 c#5/2 a4/4 r/4',
  riff='d3/1 d3/1 r/1 d3/1 f3/2 d3/1 d3/1 g3/2 d3/1 d3/1 g#3/2 g3/2|d3/1 d3/1 r/1 d3/1 f3/2 d3/1 d3/1 c4/2 a3/2 g3/2 f3/2|d3/1 d3/1 r/1 d3/1 f3/2 d3/1 d3/1 g3/2 d3/1 d3/1 g#3/2 a3/2|eb3/1 eb3/1 r/1 eb3/1 g3/2 eb3/1 eb3/1 bb3/2 g3/2 f3/2 eb3/2|d3/1 d3/1 r/1 d3/1 f3/2 d3/1 d3/1 g3/2 d3/1 d3/1 g#3/2 g3/2|d3/1 d3/1 r/1 d3/1 f3/2 d3/1 d3/1 c4/2 a3/2 g3/2 f3/2|g3/1 g3/1 r/1 g3/1 bb3/2 g3/1 g3/1 d4/2 bb3/2 a3/2 g3/2|a3/2 r/1 a3/1 c#4/2 e4/2 a3/4 r/4',
  ans='r/16|r/8 d5/2 r/1 d5/1 f5/2 d5/2|r/16|r/8 eb5/2 r/1 eb5/1 d5/2 bb4/2|r/16|r/8 a4/2 r/1 a4/1 d5/2 c5/2|r/16|r/12 c#5/2 e5/2',
  lift='d5/6 eb5/2 d5/4 bb4/4|g5/6 f5/2 d5/8|f5/6 e5/2 d5/4 a4/4|d5/6 e5/2 f5/8|f5/6 d5/2 bb4/4 d5/4|g5/6 f5/2 d5/8|e5/6 f5/2 e5/4 c#5/4|a4/8 r/8'),
}
def chords(q): return q['I']+q['A']+q['B']+q['A']+q['C']+q['D']
def third(bars,ch,scale7,below=True):
    """a second voice: the nearest chord or scale note a third (or a fourth) under the tune"""
    o=[]
    for i,b in enumerate(bars):
        r,t=chord({'A5':'A','Bb5':'Bb'}.get(ch[i],ch[i])); pc={(r+x)%12 for x in t}; l=[]
        for s0,d,n in b:
            c=[n-k for k in (3,4,5) if (n-k)%12 in pc] or [n-k for k in (3,4) if (n-k)%12 in scale7] or [n-5]; l.append((s0,d,c[0]))
        o.append(l)
    return o
SC={'canyon':{4,5,7,9,11,0,2},'frost':{11,1,2,4,6,7,9,10},'city':{2,4,5,7,8,9,10,0},'dunes':{2,3,5,7,9,10,0,1},'boss':{2,4,5,7,8,9,10,0}}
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
def power(s,part,bars,pat,lo=38,vel=108):
    """bare fifths on a guitar. X rings, x is short, o is choked with the palm"""
    for b in bars:
        r,_=chord(s.ch[b]); rt=lo+((r-lo)%12); p=pat(b) if callable(pat) else pat
        for i,c in enumerate(p):
            if c in '.-': continue
            n=1
            while i+n<16 and p[i+n]=='-': n+=1
            for m in ((rt,) if c=='o' else (rt,rt+7,rt+12) if c=='X' else (rt,rt+7)): s.add(part if c!='o' else part+'m',b,i,n*.95 if c!='o' else .7,m,vel if c!='o' else vel-10)
def drums(s,kick,snare,hat,kC=None,ride=False,tom=None):
    D=s.drum; F=(11,19,27,35)
    for b in R(0,40):
        x=sect(b); last=b in F
        if x=='I':
            D('toml',b,(tom or 'X..x..X...x.X...') if b<3 else 'X.x.X.x.XXxxXXXX',.9); D('kick',b,'X.......X.......' if b<2 else 'X...X...X...X...'); D('hat',b,'x.x.x.x.x.x.x.x.' if b<2 else 'xoxoxoxoxoxoxoxo',.8)
            if b==2: D('snare',b,'....x.......x...',.8)
            if b==3: D('snare',b,'o.o.o.o.xxxxXXXX',.75)
            continue
        if x=='D':
            D('kick',b,'X.....X...X.....' if b<38 else 'X...X...X...X...' if b<39 else 'X.X.X.X.XXXXXXXX'); D('toml',b,'..x..x.x..x..x.x',.8); D('snare',b,'....X.......X...' if b<39 else 'o.o.x.x.xxxxXXXX',.9); D('hat',b,'x.x.x.x.x.x.x.x.'); continue
        k=(kC or kick) if x=='C' else kick; D('kick',b,k[b%len(k)])
        D('snare',b,snare[b%len(snare)] if not last else '....X.....x.XXXX'); D('clap',b,'....x.......x...' if not last else '....x...........',.75)
        D('hat',b,hat); D('open',b,'..x...x...x...x.' if x in('A2','C') else '..............x.',.85)
        if ride and x in('A2','C'): D('ride',b,'X.x.X.x.X.x.X.x.')
        if last: D('tomh',b,'........xx......'); D('tomm',b,'..........xx....'); D('toml',b,'............X.X.')
        if x=='C' and b%2==0: D('crash',b,'X',.6)
    for b in (4,12,20,28): D('crash',b,'X'); D('boom',b,'X',.5)
def voices(s,strings='0.0.1.0.0.2.0.1.'):
    """what every song has: the tune and its shadow an octave lower, the second voice, the riff, the answer, and low strings that saw away in eighths"""
    for b0 in (A1,A2): s.line('lead',b0,s.H,0,110); s.line('low',b0,s.H,-12,106)
    s.line('hi',A2,s.H,12,92); s.line('lead2',A2,s.H2,0,96); s.line('lead',C1,s.L,0,112); s.line('low',C1,s.L,-12,100); s.line('lead2',C1,s.L2,0,96)
    s.line('riff',B1,s.Rf,0,114,.85); s.line('riff5',B1,s.Rf,7,100,.85); s.line('rifl',B1,s.Rf,-12,110,.85); s.line('ans',B1,s.An,0,108,.85)
    for b0,k in ((0,(0,1,2,7)),(36,(0,1,2,7))):
        l=[s.Rf[i] for i in k]; ch=[s.ch[b0+i] for i in range(4)]; ref=[s.q['B'][i] for i in k]
        # the riff follows the chords of these bars
        l=[[(a,d,m+((chord(c)[0]-chord(o)[0]+6)%12-6)) for a,d,m in bar] for bar,c,o in zip(l,ch,ref)]
        s.line('riff',b0,l,0,106,.85); s.line('riff5',b0,l,7,92,.85); s.line('rifl',b0,l,-12,104,.85)
    arp(s,'ost',list(R(0,12))+list(R(20,40)),strings,50,98,.8)
    for b in list(R(20,36)): [s.add('pad',b,0,15.6,m,90) for m in voice(s.ch[b],57,3)]
    arp(s,'h_arp',R(0,40),'0010020010020123',62,100,.7); octbass(s,'h_chug',R(0,40),'rrrrrrrrrrrrrrrr',38,104); stabs(s,'h_hit',R(0,40),'X.....X.....X...',50,3,106,1.)
    for b in R(0,40): s.drum('h_tom',b,'X.xxX.xxX.xxX.xx'); s.drum('h_sh',b,'XoxoXoxoXoxoXoxo')
def cab(x,top=4200,mid=3.):
    """a guitar speaker: no fizz above, no mud below, a voice in the middle"""
    return pk(pk(flt(flt(x,top,'low',4),95,'high'),850,.7,mid),3000,.9,-2.5)
def wall(s,part='gtr',a=30,b_=29,gr=2.):
    """two guitars, one for each ear, and the palm-muted strokes between them"""
    x=crunch(s.gm(part,a)*3.4+s.gm(part,b_)*2,gr) if s.ev.get(part) else np.zeros((s.N,2),np.float32); m=crunch(s.gm(part+'m',a)*3+s.gm(part+'m',28)*3,gr) if s.ev.get(part+'m') else 0
    y=x+m*.8; y=flt(y,85,'high'); y=np.stack([y[:,0],np.roll(y[:,1],int(.014*SR))],1); return cab(y,4800,0.)*.13
def bigsnare(tone=178,dec=.15): return crisp(mksnare(tone,dec,.95,1.05),3,.18)
def heatx(s): g=s.gm; return dict(x=.55*g('h_arp',45)+.5*s.synth('h_arp',supersaw(3800,1100,.008,.003,.09,.3,.05))+crunch(g('h_chug',30)*3.2,1.8)*.2+.5*g('h_hit',55)*.7,d=s.kit(('h_tom','h_sh'),dict(h_tom=(mktom(82,.15),1.,-.2),h_sh=(mkhat(.026,33,6200),.42,.3))))
def growl(cut=4200,cl=2000,sq=.35,sub=.5):
    """the dark hero: a saw with a square under it, driven, that slides into its note"""
    f0=lead(cut,cl,sq,.006,.003,.2,.78,.05); f1=bass(1500,500,.1,2.6,.5)
    def f(fr,l): a=f0(fr,l); b=f1(fr/2,l); n=min(len(a),len(b)); a=a.copy(); a[:n]+=b[:n]*sub*.5; return np.tanh(a*1.9)*.8
    return f
def mixdown(s,ld,mus,bs,k,rf=None,dk=.64,ds=.72,dh=.4):
    """the frame around the colours of one song"""
    g=s.gm; pm=s.pump(.38,.12)
    if rf is None: rf=cab(crunch(g('riff',30)*3.4+g('riff5',30)*1.3+g('rifl',34)*1.4,1.8),3600,4.)*.2+.6*cab(s.synth('riff',growl(3000,1400,.3,.3)),3800,2.)
    tun=ld+rf
    dr=s.kit(('kick',),k)*dk+s.kit(('snare','clap','tomh','tomm','toml'),k)*ds+s.kit(('hat','open','crash','ride'),k)*dh+s.kit(('boom',),k)*.5
    return s,dict(dr=dr,bs=bs*s.pump(.5,.1),mus=mus*pm,tun=tun,send=(ld*.8+mus*.3,.1,.2)),heatx(s)
CHUG='r.rrr.rrr.rrr.rr'
def canyon():
    """outlaws: a galloping beat, a baritone guitar with dust on it"""
    s=base('canyon'); drums(s,('X..xX.xxX..xX.x.','X..xX.xxX.xxX.xx'),('....X.......X..o','....X..o....X.o.'),'x.xxx.xxx.xxx.xx',('X.xxX.xxX.xxX.xx',)); voices(s,'0.012.0.0.012.10')
    octbass(s,'bass',list(R(4,12))+list(R(20,36)),'r.rrr.rrr.rrr.rr',28,108); octbass(s,'bass',R(0,4),'r-----r-r-r-r-r-',28,100); octbass(s,'bass',R(36,40),'rrrrrrrrrrrrrrrr',28,102)
    power(s,'gtr',list(R(4,12))+list(R(20,28)),'X..ox.ooX..ox.oo',40); power(s,'gtr',R(28,36),'X-----x.X---x.x.',40,112)
    g=s.gm; sy=s.synth; k=KIT(kick=(mkkick(50,5.6,.17,.8,2.4),1.,0),snare=(bigsnare(182),.78,.02))
    ld=.95*sy('lead',growl(4600,2200))+.55*g('lead',26)+.35*g('low',27)+cab(crunch(g('lead',29)*3,1.7),4500)*.13+.3*g('hi',26)+.6*sy('lead2',growl(3200,1500,.3,.2))+.9*(sy('ans',growl(4600,2000))+.5*g('ans',26))
    mus=wall(s)+.5*g('ost',48)+.35*g('ost',45)+.35*g('pad',48); bs=g('bass',34)*.45+sy('bass',bass(2200,480,.08,3.2,.35))*.75
    return mixdown(s,ld,mus,bs,k)
def frost():
    """cold machines: a hard straight beat, a saw that cuts like wind"""
    s=base('frost'); drums(s,('X...X...X...X.x.','X...X...X..xX...'),('....X.......X...','....X..o.o..X..o'),'xoXoxoXoxoXoxoXo',('X.x.X.x.X.x.X.xx',)); voices(s,'0.1.2.1.0.1.2.3.')
    octbass(s,'bass',list(R(4,12))+list(R(20,36)),'.rrr.rrr.rrr.rrr',28,108); octbass(s,'bass',R(0,4),'r---r---r---r---',28,98); octbass(s,'bass',R(36,40),'.rrr.rrr.rrr.rrr',28,102)
    arp(s,'arp',list(R(4,12))+list(R(20,40)),'0102010301020103',59,92,.7); power(s,'gtr',R(20,36),'X-----X-----X-x-',42,106); power(s,'gtr',R(4,12),'X.....x.....x...',42,100)
    g=s.gm; sy=s.synth; k=KIT(kick=(mkkick(48,6.,.19,.9,2.6),1.,0),snare=(bigsnare(200,.14),.72,.02))
    ld=.8*sy('lead',supersaw(6200,3000,.012,.003,.25,.7,.07,.3))+.75*sy('lead',growl(5200,2400,.2,.3))+.4*sy('low',growl(2600,1200))+.3*sy('hi',fmbell(2.,1.6,.3))+.55*sy('lead2',supersaw(4200,2000,.01))+.9*sy('ans',growl(5200,2200,.6))
    mus=.8*wall(s)+.6*sy('arp',pluck(4200,600,.09,.6,.1))+.45*g('ost',48)+.4*g('pad',52)+.25*sy('pad',supersaw(2600,1400,.014,.05,.4,.8,.2)); bs=sy('bass',bass(2600,420,.07,3.4,.25))*.9+sy('bass',fmbass(3.2,.05,1.,2.))*.35
    return mixdown(s,ld,mus,bs,k)
def city():
    """a chase at night: broken beat, a bass that growls, steel being hit"""
    s=base('city'); drums(s,('X.x...x.X.x..x..','X.x..xx...x.X.x.'),('....X..o.o..X...','....X..o.o..X.oo'),'XoxoXoxoXoxoXoxo',('X.x...x.X.x.x.x.',)); voices(s,'0..0..0.1..0..2.')
    octbass(s,'bass',list(R(4,12))+list(R(20,28)),'r.rr.r.rr.rr.rsr',28,110); octbass(s,'bass',R(28,36),'r.rrr.rrr.rrr.rr',28,108); octbass(s,'bass',R(0,4),'r.rr.r..r.rr.r..',28,100); octbass(s,'bass',R(36,40),'r.rr.r.rr.rr.r.r',28,104)
    power(s,'gtr',list(R(4,12))+list(R(20,28)),'x..x..o.x..x..oo',38,110); power(s,'gtr',R(28,36),'X-----x-X-----x-',38,110)
    for b in list(R(4,12))+list(R(20,36)): s.drum('steel',b,'......x.......xo')
    g=s.gm; sy=s.synth; t=T(.3); st_=fo((np.sin(2*np.pi*412*t)*.5+np.sin(2*np.pi*1117*t+.4)*.6+np.sin(2*np.pi*2371*t)*.4+flt(nz(len(t),44),2500,'high')*.8*np.exp(-t/.01))*np.exp(-t/.06))
    k=KIT(kick=(mkkick(54,5.4,.16,.9,2.8),1.,0),snare=(bigsnare(170,.17),.82,.02),steel=(st_,.5,.3))
    ld=1.05*sy('lead',growl(4800,1700,.8,.8))+cab(crunch(g('lead',30)*3,2.),4500)*.16+.35*g('low',38)+.25*sy('hi',chip(.25,5000,.01,.03,.004,0,.0))+.6*sy('lead2',growl(3400,1500,.7,.2))+.7*sy('ans',growl(5000,1500,.8,.5))
    mus=wall(s)+.45*g('ost',48)+.3*sy('ost',pluck(3200,500,.08,.8,0))+.4*g('pad',48)+s.kit(('steel',),k)*.09; bs=sy('bass',bass(3000,360,.06,4.2,.6))*.95+g('bass',38)*.3
    return mixdown(s,ld,mus,bs,k)
def dunes():
    """raiders: war drums, a saz and a horn, the scale with the wide step"""
    s=base('dunes'); drums(s,('X..xX...X..xX.x.','X..xX.x.X.xxX...'),('....X.......X...','....X.......X..o'),'x.x.x.x.x.x.x.x.',('X.xxX.xxX.xxX.xx',),tom='X.xX.xX.X.xX.xxx'); voices(s,'0.010.0.0.010.21')
    for b in R(0,40):
        p='D.kkT.kkD.D.T.kk' if b%2==0 else 'D.kkT.kkDkD.TkTk'
        for K in 'DTk': s.drum(K,b,''.join('x' if c==K else '.' for c in p))
    octbass(s,'bass',list(R(4,12))+list(R(20,36)),lambda b:'r..rr.r.r.rrr.rr' if sect(b)!='C' else 'r.rrr.rrr.rrr.rr',28,108); octbass(s,'bass',R(0,4),'r..r..r.r.r.r.r.',28,100); octbass(s,'bass',R(36,40),'rrrrrrrrrrrrrrrr',28,102)
    power(s,'gtr',list(R(4,12))+list(R(20,28)),'X..xo.ooX.oxo.oo',38); power(s,'gtr',R(28,36),'X-----x.X-----x.',38,112)
    g=s.gm; sy=s.synth; k=KIT(kick=(mkkick(50,5.4,.19,.7,2.3),1.,0),snare=(bigsnare(190,.13),.7,.02),toml=(mktom(74,.24),.9,-.2))
    ld=.8*sy('lead',growl(4600,2000,.5))+.65*g('lead',104)+.4*g('low',106)+cab(crunch(g('lead',29)*3,1.7),4500)*.12+.25*g('hi',111)+.6*sy('lead2',growl(3200,1500,.4,.2))+1.1*(sy('ans',growl(4600,1900,.5))*.7+g('ans',106)*.8)
    mus=wall(s)+.5*g('ost',48)+.3*g('ost',106)+.45*g('pad',52)+s.kit(('D','T','k'),k)*.13; bs=g('bass',34)*.35+sy('bass',bass(2300,440,.08,3.2,.35))*.8
    return mixdown(s,ld,mus,bs,k)
def boss():
    """the duel: double bass drums, a choir, horns below"""
    s=base('boss'); drums(s,('X.xxX.xxX.xxX.xx','X.xxX.xxXxXxXxXx'),('....X.......X...','....X..o....X.oo'),'x.x.x.x.x.x.x.x.',('XxXxXxXxXxXxXxXx',),True,'X.xxX.x.X.xxX.xx'); voices(s,'0.012.0.0.012.10')
    octbass(s,'bass',list(R(4,12))+list(R(20,36)),'rrrrrrrrrrrrrrrr',26,108); octbass(s,'bass',R(0,4),'r-----r-r-----r-',26,102); octbass(s,'bass',R(36,40),'rrrrrrrrrrrrrrrr',26,106)
    power(s,'gtr',list(R(4,12))+list(R(20,28)),'X.oox.ooX.oox.oo',38,112); power(s,'gtr',R(28,36),'X-----X-X-----X-',38,114)
    for b in list(R(0,12))+list(R(20,40)): [s.add('cho',b,0,15.4,m,96) for m in voice(s.ch[b],55,3)]
    g=s.gm; sy=s.synth; k=KIT(kick=(mkkick(53,5.8,.13,1.,2.8),1.,0),snare=(bigsnare(186,.16),.84,.02))
    ld=.9*sy('lead',growl(5000,2300,.4,.6))+.5*g('lead',60)+.45*g('low',57)+cab(crunch(g('lead',30)*3,2.),4500)*.17+.3*g('hi',48)+.6*sy('lead2',growl(3600,1700,.4,.2))+1.7*(sy('ans',growl(5000,2000,.5))+.4*g('ans',60))
    mus=1.1*wall(s)+.5*g('ost',48)+.5*g('cho',52)+.25*g('pad',48); bs=g('bass',34)*.45+sy('bass',bass(2300,520,.07,3.8,.35))*.75
    return mixdown(s,ld,mus,bs,k,ds=.76)
def loud(x): return float(10*np.log10((flt(shelf(x[::1],1600,4),60,'high')**2).mean()+1e-9))
def cut(s,x,a,b): return x[int(a*16*s.d*SR):int(b*16*s.d*SR)]
# how loud each group should be for the ear, against the drums: the tune almost as loud as the beat, everything else behind it
GOAL=dict(dr=0,tun=1.,bs=-4.2,mus=-5.)
def balance(s,b):
    ref=-17.; dr=b['dr']; b['dr']=dr*10**((ref-loud(cut(s,dr,4,12)))/20); g={}
    for k in ('tun','bs','mus'):
        x=b[k]; y=x*10**((ref+GOAL[k]-loud(cut(s,x,20,28)))/20)
        # a section that would sink or stick out is brought closer to the others
        c=np.ones(s.N,np.float32); lv=[]
        for a,z in ((0,4),(4,12),(12,20),(20,28),(28,36),(36,40)):
            want=ref+GOAL[k]+(0 if k!='tun' else {4:-.5,12:.3,28:.5,0:-2,36:-1.5}.get(a,0)); l=loud(cut(s,y,a,z)); e=np.clip((want-l)*.8,-5,7) if l>-60 else 0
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
