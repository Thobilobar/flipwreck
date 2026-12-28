"""The studio: turns written notes into a finished song. Real instruments: FluidR3 GM (MIT licence) through fluidsynth. Drums, bass and leads partly synthesised here."""
import numpy as np, subprocess, os, tempfile, wave
from scipy.signal import butter, sosfilt, lfilter, fftconvolve
import mido
SR=44100; SF='/usr/share/sounds/sf2/FluidR3_GM.sf2'
NOTE={'c':0,'d':2,'e':4,'f':5,'g':7,'a':9,'b':11}
def midi(n):
    p=NOTE[n[0]]; i=1
    while n[i] in '#b': p+=1 if n[i]=='#' else -1; i+=1
    return p+12*(int(n[i:])+1)
CH={'':(0,4,7),'m':(0,3,7),'5':(0,7),'7':(0,4,7,10),'m7':(0,3,7,10),'M7':(0,4,7,11),'sus':(0,5,7),'9':(0,4,7,14)}
def chord(c):
    i=2 if len(c)>1 and c[1] in '#b' else 1; return (midi(c[:i].lower()+'0')%12,CH[c[i:]])
def voice(c,lo=57,n=3):
    r,t=chord(c); return sorted({lo+((r+x-lo)%12) for x in t})[:max(n,3)]
def tune(s):
    """'e5/3 g5/1 r/2' -> per bar lists of (step,len,midi)"""
    out=[]
    for bar in s.split('|'):
        p=0; l=[]
        for w in bar.split():
            n,d=w.split('/'); d=int(d)
            if n!='r': l.append((p,d,midi(n)))
            p+=d
        assert p==16,(bar,p); out.append(l)
    return out
def flt(x,f,kind='low',order=2): return sosfilt(butter(order,f,kind,fs=SR,output='sos'),x,axis=0)
def shelf(x,f,db,hi=True):
    g=10**(db/20); l=flt(x,f,'low',1); return (l+(x-l)*g) if hi else (l*g+(x-l))
def pk(x,f,q,db):
    A=10**(db/40); w=2*np.pi*f/SR; a=np.sin(w)/(2*q); b=[1+a*A,-2*np.cos(w),1-a*A]; c=[1+a/A,-2*np.cos(w),1-a/A]; return lfilter(np.array(b)/c[0],np.array(c)/c[0],x,axis=0)
class Song:
    def __init__(s,name,bpm,swing=0,intro=4,loop=36,over=2):
        s.name,s.bpm,s.sw,s.intro,s.loop,s.over=name,bpm,swing,intro,loop,over; s.d=60/bpm/4; s.bars=intro+loop+over+1; s.N=int(s.bars*16*s.d*SR)+SR; s.ev={}; s.hits=[]; s.rng=np.random.default_rng(7)
        s.hum=s.rng.random((400,16)) # the same "human" shifts on every pass, so the loop closes
    def abs(s,bar): # a bar of the piece -> every place in the file where it sounds
        return [bar] if bar<s.intro else [b for b in (bar,bar+s.loop) if b<s.bars]
    def t(s,bar,st): return (bar*16+st+(s.sw*(1-st%1) if int(st)%2 else 0))*s.d
    def add(s,part,bar,st,ln,note,vel=100,early=0):
        if isinstance(note,str): note=midi(note)
        bar+=int(st//16); st=st%16; v=max(1,min(127,vel+(s.hum[(bar*7+note)%400][int(st)]-.5)*10)); j=(s.hum[(bar*3+note)%400][int(st)]-.5)*.006
        for b in s.abs(bar): s.ev.setdefault(part,[]).append((max(0,s.t(b,st)+j-early),ln*s.d,note,v))
    def line(s,part,bar,bars,tr=0,vel=100,gate=.92,early=0):
        for i,l in enumerate(bars):
            for st,ln,n in l: s.add(part,bar+i,st,ln*gate,n+tr,vel+(8 if st%4==0 else 0),early)
    def drum(s,kind,bar,pat,vel=1.):
        for i,c in enumerate(pat):
            v={'X':1.,'x':.78,'o':.42,'.':0,' ':0}[c]
            if v:
                j=(s.hum[(bar*5+len(kind))%400][i]-.5)*(.004 if kind in('kick','snare','clap') else .007)
                for b in s.abs(bar): s.hits.append((max(0,s.t(b,i)+j),kind,v*vel*(.94+.12*s.hum[(bar+len(kind)*3)%400][i])))
    # ---- instruments ----
    def gm(s,part,prog,bank=0,ch=0):
        f=tempfile.mktemp(); m=mido.MidiFile(ticks_per_beat=9600); tr=mido.MidiTrack(); m.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo',tempo=500000)); k=19200; L=[]
        if bank: tr.append(mido.Message('control_change',channel=ch,control=0,value=bank))
        tr.append(mido.Message('program_change',channel=ch,program=prog))
        for t,l,n,v in s.ev.get(part,[]): L+=[(int(t*k),1,n,int(v)),(int((t+max(.03,l))*k),0,n,0)]
        L.sort(key=lambda x:(x[0],x[1])); p=0
        for t,on,n,v in L: tr.append(mido.Message('note_on' if on else 'note_off',channel=ch,note=int(n),velocity=v,time=t-p)); p=t
        m.save(f+'.mid'); subprocess.run(['fluidsynth','-ni','-q','-R','0','-C','0','-g','.6','-r',str(SR),'-F',f+'.wav','-T','wav','-O','s16',SF,f+'.mid'],check=True,capture_output=True)
        w=wave.open(f+'.wav'); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2).astype(np.float32)/32768; os.remove(f+'.mid'); os.remove(f+'.wav'); y=np.zeros((s.N,2),np.float32); n=min(len(x),s.N); y[:n]=x[:n]; return norm(y)
    def synth(s,part,fn):
        y=np.zeros((s.N,2),np.float32); C={}
        for t,l,n,v in s.ev.get(part,[]):
            k=(n,round(l,4)); a=C.get(k)
            if a is None: a=C[k]=fn(440*2**((n-69)/12),l)
            i=int(t*SR); m=min(len(a),s.N-i)
            if m>0: y[i:i+m]+=a[:m]*(v/110)**1.5
        return norm(y)
    def kit(s,kinds,kit):
        y=np.zeros((s.N,2),np.float32)
        for t,k,v in s.hits:
            if k in kinds:
                a,g,pan=kit[k]; i=int(t*SR); m=min(len(a),s.N-i); 
                if m>0: y[i:i+m]+=a[:m,None]*g*v*np.array([min(1,1-pan),min(1,1+pan)])
        return y.astype(np.float32)
    def pump(s,depth,rel=.17,kinds=('kick',)):
        e=np.ones(s.N,np.float32); n=int(rel*SR); c=1-depth*(1-np.linspace(0,1,n))**1.6; c[:60]=np.linspace(1,c[60],60)
        for t,k,v in s.hits:
            if k in kinds and v>.5: i=int(t*SR); m=min(n,s.N-i); e[i:i+m]=np.minimum(e[i:i+m],c[:m])
        return e[:,None]
def norm(y):
    a=np.abs(y); p=np.sqrt((y[a.max(1)>.004]**2).mean()) if (a>.004).any() else 1; return y*(.1/p) # every part starts equally loud, the mix decides
# ---- waves without harshness: a table of a saw / square with only the overtones that fit ----
_T={}
def table(f,kind):
    h=min(400,int(17000/f)); k=(kind,h)
    if k not in _T:
        x=np.arange(2049)/2048*2*np.pi; y=np.zeros(2049)
        for i in range(1,h+1):
            if kind=='saw': y+=np.sin(i*x)/i
            elif i%2: y+=np.sin(i*x)/i
        _T[k]=y*.6
    return _T[k]
def osc(f,n,kind='saw',ph=0,vib=None):
    p=(ph+(np.cumsum(f*(1+vib))/SR if vib is not None else np.arange(n)*f/SR))%1*2048; i=p.astype(int); t=table(f*1.02,kind); return t[i]+(t[i+1]-t[i])*(p-i)
def env(n,l,a=.004,d=.2,su=.7,r=.08):
    t=np.arange(n)/SR; e=np.minimum(1,t/a)*(su+(1-su)*np.exp(-t/d)); m=int(l*SR); e[m:]*=np.exp(-(t[m:]-l)/r*3); e[-200:]*=np.linspace(1,0,200); return e
def sweep(x,f0,f1,tau,res=.0):
    """a low-pass that closes: done with crossfaded fixed filters"""
    n=len(x); t=np.arange(n)/SR; f=f1+(f0-f1)*np.exp(-t/tau); F=np.geomspace(max(60,f1*.98),f0*1.02,7); lay=[flt(x,min(20000,q),'low',2) for q in F]; pos=np.interp(np.log(f),np.log(F),np.arange(7)); i=np.minimum(5,pos.astype(int)); w=pos-i; L=np.array(lay); r=np.arange(n); return L[i,r]*(1-w)+L[i+1,r]*w
def st(l,r): return np.stack([l,r],1)
def supersaw(cut=5200,cl=2600,det=.011,a=.004,d=.25,su=.65,r=.12,sub=.25):
    def f(fr,l):
        n=int((l+r+.02)*SR); L=np.zeros(n); R=np.zeros(n); rg=np.random.default_rng(int(fr*10))
        for k in range(7):
            q=(k-3)/3; o=osc(fr*(1+det*q),n,'saw',rg.random()); p=.5+.45*q*(1 if k%2 else -1); L+=o*(1-p); R+=o*p
        s=osc(fr/2,n,'sq')*sub; e=env(n,l,a,d,su,r); return st(sweep(L*.4+s,cut,cl,.18)*e,sweep(R*.4+s,cut,cl,.18)*e)
    return f
def lead(cut=6000,cl=3200,sq=.6,vibd=.0045,a=.004,d=.18,su=.72,r=.07):
    def f(fr,l):
        n=int((l+r+.02)*SR); t=np.arange(n)/SR; v=vibd*np.sin(2*np.pi*5.6*t)*np.clip((t-.12)*6,0,1)-.018*np.exp(-t/.012); x=osc(fr,n,'saw',0,v)*(1-sq)+osc(fr*1.0035,n,'sq',.3,v)*sq+osc(fr/2,n,'sq',.1,v)*.22; y=osc(fr*.9965,n,'saw',.5,v)*(1-sq)+osc(fr*.998,n,'sq',.6,v)*sq+osc(fr/2,n,'sq',.1,v)*.22; e=env(n,l,a,d,su,r); return st(sweep(x,cut,cl,.12)*e,sweep(y,cut,cl,.12)*e)
    return f
def pluck(cut=7000,cl=700,dec=.16,sq=.5,oct_=.3):
    def f(fr,l):
        n=int((max(l,.12)+.3)*SR); t=np.arange(n)/SR; x=osc(fr*1.003,n,'saw')*(1-sq)+osc(fr,n,'sq',.2)*sq+osc(fr*2,n,'saw',.4)*oct_; y=osc(fr*.997,n,'saw',.6)*(1-sq)+osc(fr,n,'sq',.2)*sq+osc(fr*2.004,n,'saw',.1)*oct_; e=np.minimum(1,t/.002)*np.exp(-t/dec); e[-300:]*=np.linspace(1,0,300); return st(sweep(x,cut,cl,.06)*e,sweep(y,cut,cl,.06)*e)
    return f
def bass(cut=2600,cl=320,tau=.09,drive=2.2,sq=.35,r=.03):
    def f(fr,l):
        n=int((l+r+.01)*SR); x=osc(fr,n,'saw')*(1-sq)+osc(fr,n,'sq',.25)*sq; x=np.tanh(sweep(x,cut,cl,tau)*drive); x=flt(x,120,'high',1)*.8+np.sin(2*np.pi*fr*np.arange(n)/SR)*.75; x*=env(n,l,.003,.16,.75,r); return st(x,x)
    return f
# ---- drums ----
def T(s): return np.arange(int(s*SR))/SR
def nz(n,seed): return np.random.default_rng(seed).standard_normal(n)*.35
def fo(x,m=300): x=x.copy(); x[-m:]*=np.linspace(1,0,m); return x
def mkkick(f=49,punch=5.2,dec=.2,click=.5,drive=1.8):
    t=T(.42); x=np.sin(2*np.pi*(f*t+punch*(1-np.exp(-t*42))/2/np.pi*3))*np.exp(-t/dec); x=np.tanh(x*drive)/np.tanh(drive); c=flt(nz(len(t),1),2500,'high')*np.exp(-t/.0035)*click*2+np.sin(2*np.pi*1700*t)*np.exp(-t/.003)*click*.5; return fo(x+c)
def mksnare(tone=196,dec=.11,body=.6,crack=1.):
    t=T(.36); n=nz(len(t),2); hi=flt(n,1800,'high'); mi=flt(flt(n,500,'high'),3500,'low'); x=(np.sin(2*np.pi*(tone*t+.9*(1-np.exp(-t*60))))*np.exp(-t/.075)+.5*np.sin(2*np.pi*tone*1.72*t)*np.exp(-t/.045))*body+hi*np.exp(-t/dec)*1.1*crack+mi*np.exp(-t/(dec*.7))*.8; return fo(np.tanh(x*1.5))
def mkclap():
    t=T(.34); n=flt(flt(nz(len(t),3),850,'high'),7000,'low'); e=np.exp(-np.maximum(0,t-.031)/.075); q=t<.031; e[q]=np.exp(-(t[q]%.0105)/.0032); return fo(np.tanh(n*e*3.2))
def mkhat(dec,seed=4,f=7200):
    t=T(max(.08,dec*5)); m=sum(np.sign(np.sin(2*np.pi*q*t)) for q in (3170,4270,5410,6320,8030,8890))/6; return fo((flt(nz(len(t),seed)*1.1+m*.45,f,'high',3))*np.exp(-t/dec),200)
def mkcrash(dec=.75,seed=5):
    t=T(2.6); m=sum(np.sin(2*np.pi*q*t+q) for q in (2873,3541,4417,5233,6151,7919,9203))/7; return fo(flt(nz(len(t),seed)+m*.4,2600,'high')*np.exp(-t/dec)*np.minimum(1,t/.001),9000)
def mktom(f,dec=.17):
    t=T(.55); return fo(np.tanh((np.sin(2*np.pi*(f*t+1.1*(1-np.exp(-t*26))))*np.exp(-t/dec)+flt(nz(len(t),6),900,'high')*np.exp(-t/.012)*.7)*1.5),2000)
def mkshake(): t=T(.1); return flt(nz(len(t),8),5200,'high')*np.sin(np.minimum(1,t/.1)*np.pi)**2
def mktamb(): t=T(.22); m=sum(np.sin(2*np.pi*q*t*(1+.002*np.sin(90*t))) for q in (6100,7350,8900,10400,12100))/5; return fo((m*1.1+flt(nz(len(t),9),7500,'high')*.9)*np.exp(-t/.05))
def mkdarb(k):
    t=T(.4 if k=='D' else .2)
    if k=='D': return fo(np.tanh((np.sin(2*np.pi*(96*t+.7*(1-np.exp(-t*40))))*np.exp(-t/.13)+flt(nz(len(t),10),1200,'low')*np.exp(-t/.01))*1.6))
    s=1 if k=='T' else .8; return fo((np.sin(2*np.pi*870*s*t)*np.exp(-t/.022)*.6+np.sin(2*np.pi*1390*s*t)*np.exp(-t/.016)*.4+flt(nz(len(t),11),2600,'high')*np.exp(-t/.02)*1.2))
def riser(sec,seed=20):
    t=T(sec); u=t/sec; n=nz(len(t),seed); F=np.geomspace(500,9000,7); L=np.array([flt(n,q,'low')-flt(n,q*.35,'low') for q in F]); pos=u*5.99; i=pos.astype(int); w=pos-i; r=np.arange(len(t)); x=(L[i,r]*(1-w)+L[i+1,r]*w)*u**2; return x+np.sin(2*np.pi*(220*t+330*t*t/sec))*.12*u**2
def boomfx(): t=T(1.8); return fo(np.tanh(np.sin(2*np.pi*(38*t+4*(1-np.exp(-t*9))))*np.exp(-t/.5)*2)+flt(nz(len(t),21),900,'low')*np.exp(-t/.25)*.5,8000)
# ---- space ----
def room(x,dec=1.1,pre=.012,hp=350,lp=6500,seed=30):
    n=int(dec*1.4*SR); t=np.arange(n)/SR; o=[]
    for c in range(2):
        h=nz(n,seed+c)*np.exp(-t*6.9/dec); h=flt(flt(h,lp,'low',1),hp,'high'); h[:int(pre*SR)]=0; h/=np.sqrt((h**2).sum()); o.append(fftconvolve(x[:,c]*.7+x[:,1-c]*.3,h)[:len(x)])
    return np.stack(o,1).astype(np.float32)
def echo(x,sec,fb=.38,lp=3800,hp=400,taps=6):
    n=int(sec*SR); y=np.zeros_like(x); s=flt(flt(x,lp,'low',1),hp,'high'); g=1.
    for k in range(1,taps+1):
        if n*k>=len(x): break
        z=s[:len(x)-n*k]; y[n*k:]+=(z if k%2 else z[:,::-1])*g*np.array([1,.55] if k%2 else [.55,1]); g*=fb*1.6 if k==1 else fb*1.35
    return y
def comp(x,thr=-16,ratio=2.5,att=.012,rel=.12,make=0):
    m=np.abs(x).max(1); ds=16; e=m[:len(m)//ds*ds].reshape(-1,ds).max(1); a=np.exp(-ds/SR/att); r=np.exp(-ds/SR/rel); y=np.empty_like(e); v=0.
    for i,q in enumerate(e.tolist()):
        k=a if q>v else r; v=q+(v-q)*k; y[i]=v
    db=20*np.log10(y+1e-6); g=10**((np.minimum(0,(thr-db)*(1-1/ratio))+make)/20); G=np.interp(np.arange(len(m)),np.arange(len(g))*ds+ds/2,g); return x*G[:,None]
def width(x,w): m=x.mean(1,keepdims=True); return m+(x-m)*w
def crunch(x,g): return shelf(np.tanh(x*g)/np.tanh(g),2400,-5)
def master(x,target=.17):
    x=shelf(flt(x,38,'high',3),95,-4.5,False); x=pk(x,190,.9,-1.5); x=comp(x/np.sqrt((x**2).mean())*.16,-13,2.2,.02,.16); x=pk(shelf(x,4200,3.5),1500,.6,1.5); g=target/np.sqrt((x**2).mean()); return limit(x*g)
def limit(x,c=.93):
    x=np.tanh(x*1.05)*.98; m=np.abs(x).max(1); k=int(.003*SR); from_=np.maximum.reduce([np.roll(m,-j*22) for j in range(7)]); g=np.minimum(1,c/np.maximum(from_,1e-6)); a=np.exp(-1/SR/.05); y=np.minimum(g,lfilter([1-a],[1,-a],g,zi=[g[0]*a])[0]); y=lfilter(np.ones(60)/60,1,y); return np.clip(x*y[:,None],-.97,.97)
def save(s,x,path):
    n=int((s.intro+s.loop+s.over)*16*s.d*SR+.3*SR); y=(np.clip(x[:n],-1,1)*32767).astype(np.int16); w=wave.open(path,'wb'); w.setparams((2,2,SR,0,'NONE','')); w.writeframes(y.tobytes()); w.close()
# ---- the sound of a games console, built cleanly: pulse waves, fast ripples, bells and basses of two sines ----
def pulse_(f,n,w=.25,ph=0,vib=None):
    a=osc(f,n,'saw',ph,vib); return a-osc(f,n,'saw',ph+w,vib)
def chip(w=.25,cut=9000,vib=.012,slide=.035,det=.004,oct_=.0,sub=.18,d=.22,su=.72,r=.05,saw=.0):
    """the hero: slides into its note, stands still, then wobbles when it is held"""
    def f(fr,l):
        n=int((l+r+.02)*SR); t=np.arange(n)/SR; v=vib*np.sin(2*np.pi*6.1*np.maximum(0,t-.16))*np.clip((t-.16)*7,0,1)-slide*np.exp(-t/.014); e=env(n,l,.002,d,su,r)
        W=w+.05*np.sin(2*np.pi*.9*t[0]); o=[]
        for s_ in (1,-1):
            x=pulse_(fr*(1+s_*det/2),n,W,.13*(s_+1),v)*(1-saw)+osc(fr*(1+s_*det),n,'saw',.3,v)*saw*1.4+pulse_(fr/2,n,.5,.2,v)*sub
            if oct_: x+=pulse_(fr*2,n,.125,.4,v)*oct_*np.exp(-t/.09)
            o.append(flt(x,cut,'low',1)*e)
        return st(*o)
    return f
def ripple(w=.125,cut=8000,dec=.05):
    def f(fr,l):
        n=int((l+.05)*SR); t=np.arange(n)/SR; e=np.minimum(1,t/.0015)*np.exp(-t/dec); e[-120:]*=np.linspace(1,0,120); a=flt(pulse_(fr*1.002,n,w),cut,'low',1)*e; b=flt(pulse_(fr*.998,n,w,.3),cut,'low',1)*e; return st(a,b)
    return f
def fmbell(ratio=3.01,idx=3.2,dec=.45,tau=.09):
    def f(fr,l):
        n=int((max(l,.2)+dec*1.6)*SR); t=np.arange(n)/SR; m=np.sin(2*np.pi*fr*ratio*t)*idx*np.exp(-t/tau); e=np.minimum(1,t/.0015)*np.exp(-t/dec); e[-400:]*=np.linspace(1,0,400); x=np.sin(2*np.pi*fr*t+m)*e; y=np.sin(2*np.pi*fr*1.003*t+m*.96)*e; return st(x,y)
    return f
def fmbass(idx=4.2,tau=.055,ratio=1.,grit=1.7,r=.025):
    """the popping bass of the sixteen-bit days"""
    def f(fr,l):
        n=int((l+r+.01)*SR); t=np.arange(n)/SR; m=np.sin(2*np.pi*fr*ratio*t)*(idx*np.exp(-t/tau)+.9)+np.sin(2*np.pi*fr*3*t)*1.6*np.exp(-t/.02); x=np.tanh(np.sin(2*np.pi*fr*t+m)*grit)+.55*np.sin(2*np.pi*fr*t); x*=env(n,l,.002,.16,.68,r); return st(x,x)
    return f
def ztom(f0,f1,dec=.12):
    """an electronic tom that falls: pew"""
    t=T(.36); p=2*np.pi*(f1*t+(f0-f1)*.05*(1-np.exp(-t/.05))); return fo(np.tanh((np.sin(p)+.35*np.sign(np.sin(p))*np.exp(-t/.04))*np.exp(-t/dec)*1.6),1500)
def crisp(a,every=4,mix=.35):
    """a layer of held noise over a drum, as the old sound chips made it"""
    b=np.repeat(a[::every],every)[:len(a)]; return a*(1-mix)+np.pad(b,(0,len(a)-len(b)))*mix
KIT=lambda **k:{**dict(kick=(mkkick(),1.,0),snare=(crisp(mksnare()),.62,.03),clap=(mkclap(),.5,-.05),hat=(mkhat(.022),.34,.22),open=(mkhat(.11,7,6500),.3,.2),crash=(mkcrash(),.4,-.2),ride=(mkhat(.2,12,5200),.16,.35),tomh=(ztom(620,175),.6,.35),tomm=(ztom(460,128),.62,0),toml=(ztom(330,88,.17),.72,-.35),shake=(mkshake(),.35,-.4),tamb=(mktamb(),.3,.4),D=(mkdarb('D'),.8,-.1),T=(mkdarb('T'),.5,.25),k=(mkdarb('k'),.34,-.3),boom=(boomfx(),.9,0)),**k}
