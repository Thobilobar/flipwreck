import sys,time,json; from songs import *; import songs
for n in sys.argv[1:] or list(SCORE):
    t=time.time(); s,b,h=getattr(songs,n)(); m,x,p=finish(s,b,h); save(s,m,f'out/{n}.wav'); save(s,x,f'out/{n}_heat.wav')
    B=16*s.d; print(n,f'{time.time()-t:.0f}s','file %.1f loop %.4f-%.4f'%((s.intro+s.loop+s.over)*B,(s.intro+s.over)*B,(s.intro+s.over+s.loop)*B),{k:round(v,3) for k,v in p.items()},flush=True)
