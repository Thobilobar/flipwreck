from songs import *
for n,q in SCORE.items():
    s=base(n); bad=[]
    for sec,ln,ch in (('hook',s.H,q['A']),('lift',s.L,q['C']),('riff',s.Rf,q['B']),('ans',s.An,q['B']),('harm',s.H2,q['A'])):
        assert len(ln)==len(ch),(n,sec,len(ln))
        for i,b in enumerate(ln):
            r,t=chord(ch[i]); pc=[(r+x)%12 for x in t]
            for st0,d,m in b:
                if m%12 not in SC[n] and m%12 not in pc: bad.append((sec,i,st0,'out of key',m%12))
                if (st0%8==0 or d>=4) and m%12 not in pc:
                    k=min((m-p)%12 for p in pc); bad.append((sec,i,st0,d,ch[i],m%12, 'CLASH' if any((m-p)%12 in(1,11) for p in pc) and d>1 else 'color'))
    print(n,len(bad)); [print('   ',*b) for b in bad]
