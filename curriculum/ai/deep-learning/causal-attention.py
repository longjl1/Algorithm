from math import exp,sqrt
v=[[1,0],[0,1],[1,1]]
weights=[]
for i,q in enumerate(v):
    logits=[sum(a*b for a,b in zip(q,k))/sqrt(2) for k in v]
    row=[0 if choice==0 and j>i else exp(z) for j,z in enumerate(logits)]
    weights.append([p/sum(row) for p in row])
for i,row in enumerate(weights):
    print("row",i,[round(a,4) for a in row])
    # scene: grid(sum(weights,[]),3,3*i+i,trail=list(range(3*i,3*i+3))),rf"\sum_j a_{{{i+1},j}}={sum(row):.2f},\quad a_{{{i+1},3}}={row[2]:.3f}","检查当前词可见的位置","Inspect visible positions"
