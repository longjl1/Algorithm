from math import dist
points = [(-2,0),(-2,0.7),(-1.3,0),(0.5,0),(1,0.6),(1.4,0),(3,2)]
eps = [0.7,1.1,2.2][choice]
labels = [-1]*len(points)
visited = set()
cluster = -1
for seed in range(len(points)):
    if seed in visited:
        continue
    queue = [seed]
    scheduled = {seed}
    for p in queue:
        if p in visited:
            continue
        visited.add(p)
        near = [i for i,q in enumerate(points) if dist(q,points[p])<=eps]
        if len(near)>=3:
            if p==seed:
                cluster += 1
            for q in near:
                if labels[q]<0:
                    labels[q]=cluster
                if q not in visited and q not in scheduled:
                    scheduled.add(q)
                    queue.append(q)
        print("point", p, "neighbors", len(near), "cluster", labels[p])
        # scene: plot([(x,y,(-1 if g<0 else (g*3)%7)) for (x,y),g in zip(points,labels)],rings=[(*points[p],eps)]),rf"\varepsilon={eps},\quad |N(p_{p})|={len(near)}","检查密度邻域","Inspect the neighborhood"
