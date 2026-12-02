xs = [0,1,4,6,10]
groups = [[i] for i in range(len(xs))]
ids = list(range(len(xs)))
nodes = [(10+20*i,90,str(x),0) for i,x in enumerate(xs)]
edges = []
remaining = len(xs)
for step in range(len(xs)-1):
    d,i,j = min((min(abs(xs[a]-xs[b]) for a in g for b in h),i,j)
                for i,g in enumerate(groups) for j,h in enumerate(groups) if i<j)
    a,b = ids[i],ids[j]
    parent = len(nodes)
    nodes.append(((nodes[a][0]+nodes[b][0])/2,90-18*d,str(d),5 if d<=choice else 2))
    edges += [(parent,a),(parent,b)]
    groups[i] += groups.pop(j)
    ids[i] = parent
    ids.pop(j)
    remaining -= int(d<=choice)
    print("cut =", choice, "clusters =", remaining)
    # scene: graph(nodes,edges),rf"h={choice},\quad d={d},\quad k={remaining}","合并最近的两簇","Merge the closest pair"
