import sys; from ana import *; from songs import *
def salience(n,phone):
    x,_=ld(f'out/{n}.wav'); m=x.mean(1); 
    if phone: m=flt(flt(m,380,'high',3),9000,'low')
    s=base(n); d=s.d; out={}
    for sec,b0,L in (('hook',4,s.H),('hook2',20,s.H),('riff',12,s.Rf),('answer',12,s.An),('lift',28,s.L)):
        r=[]
        for i,bar in enumerate(L):
            for st0,ln,note in bar:
                a=int(s.t(b0+i,st0)*SR)+500; w=max(2400,int(min(ln,3)*d*SR)-500); y=m[a:a+w]*np.hanning(min(w,len(m)-a)); S=np.abs(np.fft.rfft(y,16384))**2; f=np.fft.rfftfreq(16384,1/SR); f0=440*2**((note-69)/12)
                band=(f>250)&(f<5000); mine=np.zeros(len(f),bool)
                for h in (.5,1,2,3,4,5): mine|=abs(f-f0*h)<max(12,f0*h*.02)
                r.append(10*np.log10(S[band&mine].sum()/S[band&~mine].sum()))
        r=np.array(r); out[sec]=(round(float(np.median(r)),1),f'{(r>-3).mean()*100:.0f}%')
    return out
if __name__=='__main__':
    for n in sys.argv[1:] or SCORE: print(f'{n:7}',salience(n,0),'| phone',{k:v for k,v in salience(n,1).items() if k in('hook','hook2','lift')})
