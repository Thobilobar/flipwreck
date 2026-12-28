import sys,wave; from rig import *; from songs import loud,SCORE,cut,Song
def ld(f): w=wave.open(f); return np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,w.getnchannels()).astype(float)/32768,w.getframerate()
def bands(m,sr=SR):
    S=np.abs(np.fft.rfft(m))**2; f=np.fft.rfftfreq(len(m),1/sr); return [round(float(10*np.log10(S[(f>=a)&(f<z)].sum()/S.sum())),1) for a,z in ((30,90),(90,250),(250,700),(700,2000),(2000,5000),(5000,11000))]
def pulse(m,sr=SR):
    h=441; n=len(m)//h; e=np.log(1e-4+np.abs(flt(m,300,'high'))[:n*h].reshape(n,h).mean(1)); o=np.maximum(0,np.diff(e)); return round(float((o>o.mean()+1.2*o.std()).sum()/(n*h/sr)),2),round(float(o.mean()*100),2)
if __name__=='__main__':
  for n in sys.argv[1:] or SCORE:
    for tag in ('','_heat'):
        x,_=ld(f'out/{n}{tag}.wav'); q=SCORE[n]; B=16*60/q['bpm']/4*SR; m=x.mean(1); L=36*B; a,b=round(6*B),round(42*B); j=np.abs(m[a:a+11000]-m[b:b+11000]).max(); jj=abs(m[b]-m[a])
        print(f"{n+tag:13} K {loud(x):.1f} peak {np.abs(x).max():.2f} crest {20*np.log10(np.abs(x).max()/np.sqrt((x**2).mean())):.1f} bands {bands(m)} hits/s,edge {pulse(m)} side {((x[:,0]-x[:,1])/2).std()/m.std():.2f} seam diff {j:.3f} step {jj:.4f}")
        if not tag:
            for k,(s,e) in dict(intro=(0,4),hook=(4,12),riff=(12,20),hook2=(20,28),lift=(28,36),brk=(36,40)).items(): y=x[int(s*B):int(e*B)]; print(f"     {k:6} K {loud(y):.1f} {bands(y.mean(1))}")
