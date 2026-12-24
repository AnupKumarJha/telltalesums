# Written independently for Telltale Sums from the 1985 report. Kept unchanged for comparison.
import random, itertools
class Quit(Exception): pass
class P:
    def __init__(s,a,b):
        s.T=[int(x) for x in str(a)][::-1]; s.n=len(s.T)
        s.B=[int(x) for x in str(b)][::-1]+[None]*(s.n-len(str(b)))
        s.O=s.T[:]; s.dec=[False]*s.n; s.ans=[None]*s.n; s.borrowed=False
def run(bug,a,b):
    p=P(a,b); T,B=p.T,p.B; last=p.n-1
    def lt(c): return c<p.n and B[c] is not None and T[c]<B[c]
    def decr(c): T[c]-=1; p.dec[c]=True
    def frm(c):
        if c>last: return
        r=bug.get('from')
        if r and r(p,c,frm,decr): return
        if T[c]==0 and not bug.get('stop0'):
            if bug.get('bfz'): return bug['bfz'](p,c,frm,decr)
            frm(c+1); T[c]=9; p.dec[c]=True; return
        if T[c]==0: return
        decr(c)
    def into(c):
        r=bug.get('into')
        if r and r(p,c): return
        T[c]+=10
    def borrow(c):
        if not bug.get('nodec'): frm(c+1)
        into(c); p.borrowed=True; p.ans[c]=T[c]-(B[c] or 0)
    p.borrow=borrow
    try:
        for c in range(p.n):
            r=bug.get('col')
            if r and r(p,c): continue
            if B[c] is None: p.ans[c]=T[c]
            elif T[c]<B[c]:
                if bug.get('noborrow'): p.ans[c]=abs(T[c]-B[c])
                else: borrow(c)
            else: p.ans[c]=T[c]-B[c]
    except Quit: pass
    s=''.join(str(x) for x in p.ans[::-1] if x is not None)
    try: return int(s) if s else None
    except ValueError: return None
def col(cond,val):
    def r(p,c):
        if cond(p,c): p.ans[c]=val(p,c); return True
    return r
def fr(cond,act):
    def r(p,c,frm,decr):
        if cond(p,c): act(p,c,frm,decr); return True
    return r
def setv(v):
    def a(p,c,f,d): p.T[c]=v; p.dec[c]=True
    return a
nop=lambda p,c,f,d:None
skip=lambda p,c,f,d:f(c+1)
def quitcol(cond):
    def r(p,c):
        if cond(p,c): raise Quit
    return r
def bcol(cond):
    def r(p,c):
        if cond(p,c): p.borrow(c); return True
    return r
NX=lambda p,c:p.T[c+1] if c+1<p.n else None
def b10(p,c,f,d): f(c+1); p.T[c]=10
lt=lambda p,c:p.B[c] is not None and p.T[c]<p.B[c]
L=lambda p,c:c==p.n-1
absd=lambda p,c:abs(p.T[c]-p.B[c])
bot=lambda p,c:p.B[c]; zero=lambda p,c:0
nb=lambda p,c:p.B[c] is not None
BUGS={
'smaller-from-larger':(dict(noborrow=1),253,118,145),
'stops-borrow-at-zero':(dict(stop0=1),203,178,35),
'borrow-across-zero':({'from':fr(lambda p,c:p.T[c]==0,skip)},303,78,135),
'borrow-across-zero-over-blank':({'from':fr(lambda p,c:p.T[c]==0 and p.B[c] is None,skip)},103,8,5),
'borrow-across-zero-over-zero':({'from':fr(lambda p,c:p.T[c]==0 and p.B[c]==0,skip)},303,208,5),
'diff-0-n=n':({'col':col(lambda p,c:p.T[c]==0 and nb(p,c),bot)},140,21,121),
'diff-0-n=0':({'col':col(lambda p,c:p.T[c]==0 and nb(p,c),zero)},140,21,120),
'diff-0-n=0&n-0=0':({'col':col(lambda p,c:nb(p,c) and (p.T[c]==0 or p.B[c]==0),zero)},308,293,105),
'diff-n-0=0':({'col':col(lambda p,c:p.B[c]==0,zero)},403,208,105),
'diff-n-n=n':({'col':col(lambda p,c:p.T[c]==p.B[c],bot)},235,134,131),
'borrow-no-decrement':(dict(nodec=1),143,28,125),
'borrow-no-decrement-except-last':({'from':fr(lambda p,c:not L(p,c),nop)},313,228,95),
'borrow-from-zero':({'from':fr(lambda p,c:p.T[c]==0,setv(9))},103,45,158),
'borrow-from-zero-is-ten':({'from':fr(lambda p,c:p.T[c]==0,setv(10))},800,168,742),
'borrow-from-one-is-nine':({'from':fr(lambda p,c:p.T[c]==1,setv(9))},113,58,145),
'borrow-from-one-is-ten':({'from':fr(lambda p,c:p.T[c]==1,setv(10))},913,78,935),
'borrow-from-all-zero':({'from':fr(lambda p,c:p.T[c]==0 and NX(p,c)!=0,setv(9))},203,98,205),
'borrow-into-one=ten':({'into':lambda p,c:(p.T.__setitem__(c,10),True)[1] if p.T[c]==1 else False},321,89,221),
'borrow-once-then-sfl':({'col':col(lambda p,c:lt(p,c) and p.borrowed,absd)},133,38,115),
'borrow-only-once':({'from':fr(lambda p,c:p.borrowed,nop)},1250,1088,262),
'borrow-skip-equal':({'from':fr(lambda p,c:p.T[c]==p.B[c],skip)},293,198,5),
'borrow-dont-decrement-unless-bottom-smaller':({'from':fr(lambda p,c:nb(p,c) and p.T[c]<=p.B[c],nop)},563,388,185),
'dont-decrement-zero':({'bfz':b10},603,138,475),
'dont-decrement-zero-over-blank':({'from':fr(lambda p,c:p.T[c]==0 and p.B[c] is None,nop)},103,8,105),
'forget-borrow-over-blanks':({'from':fr(lambda p,c:p.B[c] is None,nop)},143,88,155),
'ignore-leftmost-one-over-blank':({'col':quitcol(lambda p,c:L(p,c) and p.B[c] is None and p.T[c]==1)},188,33,55),
'quit-when-bottom-blank':({'col':quitcol(lambda p,c:p.B[c] is None)},178,59,19),
'n-n-causes-borrow':({'col':bcol(lambda p,c:p.T[c]==p.B[c] and not L(p,c))},288,83,1105),
'n-n-after-borrow-causes-borrow':({'col':bcol(lambda p,c:p.T[c]==p.B[c] and p.dec[c] and not L(p,c))},1073,168,8105),
'n-n=1-after-borrow':({'col':col(lambda p,c:p.O[c]==p.B[c] and p.dec[c],lambda p,c:1)},354,159,215),
'only-do-units':({'col':quitcol(lambda p,c:c>0)},78,52,6),
'sfl-except-last':({'col':col(lambda p,c:lt(p,c) and c!=p.n-2,absd)},313,228,95),
'sfl-instead-of-borrow-from-zero':({'col':col(lambda p,c:lt(p,c) and NX(p,c)==0,absd)},101,56,55),
'sfl-unless-bottom-smaller':({'col':col(lambda p,c:lt(p,c) and c+1<p.n and (p.B[c+1] is None or lt(p,c+1)),absd)},300,39,339),
'sfl-when-borrowed-from':({'col':col(lambda p,c:lt(p,c) and p.dec[c],absd)},133,38,115),
'stops-borrow-at-multiple-zero':({'from':fr(lambda p,c:p.T[c]==0 and NX(p,c)==0,nop)},1003,358,655),
'sub-one-over-blank':({'col':col(lambda p,c:p.B[c] is None,lambda p,c:p.T[c]-1)},343,28,215),
'top-instead-of-borrow-from-zero':({'col':col(lambda p,c:lt(p,c) and NX(p,c)==0,lambda p,c:p.T[c])},300,39,270),
'treat-top-zero-as-ten':({'col':col(lambda p,c:lt(p,c) and p.T[c]==0,lambda p,c:10-p.B[c])},109,81,128),
'x-n=0-after-borrow':({'col':col(lambda p,c:p.dec[c] and not L(p,c),zero)},313,98,305),
'x-n=n-after-borrow':({'col':col(lambda p,c:p.dec[c] and nb(p,c),bot)},313,98,395),
'zero-instead-of-borrow':({'col':col(lt,zero)},140,28,120),
'decrement-top-leq-is-eight':({'from':fr(lambda p,c:nb(p,c) and p.T[c]<=p.B[c],setv(8))},283,198,95),
}
if __name__=='__main__':
    for a,b in [(random.randint(100,9999),random.randint(1,99)) for _ in range(20000)]:
        assert run({},a,b)==a-b
    ok=0
    for k,(g,a,b,e) in BUGS.items():
        r=run(g,a,b); ok+=r==e
        if r!=e: print('MISMATCH',k,f'{a}-{b}: report {e}, engine {r}')
    print(ok,'of',len(BUGS),'report examples reproduced; correct algorithm ok on 20000')
    print('15300-9522',{k:run(BUGS[k][0],15300,9522) for k in ['borrow-from-one-is-nine','borrow-no-decrement','forget-borrow-over-blanks','smaller-from-larger','zero-instead-of-borrow','borrow-from-zero','diff-0-n=n','diff-0-n=0','borrow-across-zero']})
    random.seed(1); names=list(BUGS)
    pool=[(a,b) for a,b in {(random.randint(100,9999),random.randint(10,999)) for _ in range(6000)} if a>b]
    pool+= [(a,b) for a in (300,400,602,703,800,1003,2001,5006) for b in (39,98,158,208,256,305) if a>b]
    for limit in (999,9999):
        pl=[q for q in pool if q[0]<=limit]
        cls={n:() for n in ['correct']+names}; sheet=[]
        res={q:{n:run(BUGS[n][0],*q) if n!='correct' else q[0]-q[1] for n in cls} for q in pl}
        while len(sheet)<20:
            before=len(set(cls.values()))
            best=max(pl,key=lambda q:len({cls[n]+(res[q][n],) for n in cls}))
            new={n:cls[n]+(res[best][n],) for n in cls}
            if len(set(new.values()))==before: break
            cls=new; sheet.append(best)
        g={}
        for n,v in cls.items(): g.setdefault(v,[]).append(n)
        print(limit,'sheet',sheet,'distinct',len(g),'of',len(cls),'merged',[v for v in g.values() if len(v)>1])
    import statistics
    rnd=[]
    for _ in range(200):
        s=random.sample([q for q in pool if q[0]<=999],10); rnd.append(len({tuple(res_ for res_ in (run(BUGS[n][0],*q) if n!='correct' else q[0]-q[1] for q in s)) for n in ['correct']+names}))
    print('random 10-item 3-digit sheets: distinct classes median',statistics.median(rnd),'min',min(rnd),'max',max(rnd))
