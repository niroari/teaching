import re,numpy as np
def parse(d,n=6):
    """SVG path (m l h v c s z, abs/rel) -> list of point arrays"""
    t=re.findall(r'[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?',d); i=0;cur=np.zeros(2);subs=[];cmd=None
    def num():
        nonlocal i; v=float(t[i]); i+=1; return v
    while i<len(t):
        if t[i].isalpha():
            cmd=t[i]; i+=1
            if cmd in "zZ": subs[-1].append(subs[-1][0]); cur=np.array(subs[-1][0]); continue
        r=cmd.islower(); c=cmd.lower(); b=cur if r else np.zeros(2)
        if c=="m": cur=b+[num(),num()]; subs.append([cur]); cmd="l" if r else "L"
        elif c=="l": cur=b+[num(),num()]; subs[-1].append(cur)
        elif c=="h": cur=np.array([num()+b[0],cur[1]]); subs[-1].append(cur)
        elif c=="v": cur=np.array([cur[0],num()+b[1]]); subs[-1].append(cur)
        elif c=="c":
            p=[b+[num(),num()] for _ in range(3)]
            for k in range(1,n+1):
                u=k/n; subs[-1].append((1-u)**3*cur+3*(1-u)**2*u*p[0]+3*(1-u)*u*u*p[1]+u**3*p[2])
            cur=p[2]
        else: raise ValueError(cmd)
    return [np.array(s) for s in subs]
def get(svg,id):
    m=re.search(r'<path[^>]*?id="%s"[^>]*?>'%id,svg,re.S).group(0)
    return parse(re.search(r'\sd="([^"]*)"',m).group(1))
