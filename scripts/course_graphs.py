"""Build a complete, seekable diagram from the Python state at each printed step."""
from itertools import combinations
from math import dist, isinf


def display(value):
    return "∞" if isinstance(value, float) and isinf(value) else str(value)


def diagram(columns, edges, *, directed=False, current=(), selected=(), active=(),
            marked=(), notes=None, labels=None, colors=None, caption=()):
    """Columns give positions only. Edges always describe the entire input or current tree."""
    nodes = []
    notes, labels, colors = notes or {}, labels or {}, colors or {}
    for i, column in enumerate(columns):
        for j, v in enumerate(column):
            x = .5 if len(columns)==1 else .08+.84*i/(len(columns)-1)
            y = .5 if len(column)==1 else .17+.66*j/(len(column)-1)
            nodes.append(dict(id=str(v), label=str(labels.get(v, v)), x=x, y=y,
                              detail=display(notes.get(v, "")), color=colors.get(v, ""),
                              state="current" if v in current else "selected" if v in selected else "idle"))
    def contains(pairs, u, v):
        return (u, v) in pairs or (not directed and (v, u) in pairs)
    links = []
    ids = {node["id"] for node in nodes}
    for u, v, *weight in edges:
        assert str(u) in ids and str(v) in ids, (u,v,ids)
        links.append(dict(u=str(u), v=str(v), label=display(weight[0]) if weight else "",
                          state="current" if contains(active,u,v) else
                          "selected" if contains(marked,u,v) else "idle"))
    assert len(ids) == len(nodes)
    return dict(nodes=nodes, edges=links, directed=directed, caption=list(caption))


def neighbors(graph):
    return [(u,v) for u,adj in graph.items() for v in adj]


def graph_frame(slug, s, values, history):
    step = len(history)
    earlier = [frame["values"] for frame in history]
    past = earlier + [list(map(str,values))]
    if slug == "20.1":
        g=s["graph"]
        edges=[(u,v) for u,row in enumerate(g) for v in row]
        return diagram([[0],[1,2]],edges,directed=True,current=[step],active=[e for e in edges if e[0]==step],
                       notes={v:str(cell) for v,cell in enumerate(values)},caption=("节点旁为当前邻接矩阵行的值","Node annotations show the current adjacency row"))
    if slug == "20.2":
        edges=neighbors(s["graph"])
        reached={v for f in earlier for v in f}
        return diagram(["A","BC","DE","F"],edges,directed=True,current=values,selected=reached,
                       active=[(u,v) for u,v in edges if step and u in earlier[-1] and v in values],
                       notes={v:"d="+str(d) for d,row in enumerate(past) for v in row})
    if slug == "20.3":
        return diagram(["A","BC","D"],neighbors(s["graph"]),directed=True,current=values[-1:],selected=s["seen"],
                       active=list(zip(values,values[1:])),caption=("高亮连线为当前递归路径","Highlighted edges trace the current recursion path"))
    if slug == "20.4":
        edges=s["dependencies"]
        return diagram(["A","BC","D"],edges,directed=True,current=values[-1:],selected=values,
                       marked=[e for e in edges if e[0] in values],notes={v:"#"+str(i+1) for i,v in enumerate(values)})
    if slug == "20.5":
        edges=neighbors(s["g"])
        return diagram(["A","B","C","D"],edges,directed=True,current=values,active=[e for e in edges if set(e)<=set(values)])
    if slug in ("21.1","21.2","21.2-prim"):
        chosen=[tuple(row[:2]) for row in past]
        return diagram(["A","BC","D"],[(u,v,w) for w,u,v in s["edges"]],current=values[:2],
                       selected={x for e in chosen for x in e},active=chosen[-1:],marked=chosen)
    if slug in ("22.1","22.2","22.3","22.4"):
        constraint=slug=="22.4"
        edges=s["constraints"] if constraint else s["edges"] if slug=="22.1" else [
            (u,v,w) for u,adj in enumerate(s["g"]) for v,w in adj]
        initial=[0]*len(values) if constraint else [0]+[float("inf")]*(len(values)-1)
        previous=list(map(float,earlier[-1])) if step else initial
        changed=[v for v,d in enumerate(values) if d!=previous[v]]
        phased=slug in ("22.2","22.3")
        active=[(u,v) for u,v,w in edges if u==s["u"]] if phased else [
            (u,v) for u,v,w in edges if v in changed and values[u]+w==values[v]]
        return diagram([[0],[1,2],[3]] if not constraint else [[0],[1],[2]],edges,directed=True,
                       current=[s["u"]] if phased else changed,active=active,
                       notes={v:("x=" if constraint else "d=")+display(d) for v,d in enumerate(values)})
    if slug=="22.5":
        mids="ABC"
        edges=[("s","t",9)]+[(u,v,w) for m,(a,b) in zip(mids,s["routes"]) for u,v,w in [("s",m,a),(m,"t",b)]]
        # Place the direct edge above all three intermediate vertices.
        g=diagram(["s",mids,"t"],edges,directed=True,active=[("s",mids[step]),(mids[step],"t")],notes={"t":"d="+str(s["direct"])})
        for n in g["nodes"]:
            if n["id"] in ("s","t"): n["y"]=.14
            else: n["y"]+=.06
        return g
    if slug in ("23.1","23.2","23.3"):
        johnson=slug=="23.3"
        if johnson:
            es=s["edges"]
            edges=[(u,v,f"{w}→{w+s['h'][u]-s['h'][v]}" if j<=step else w) for j,(u,v,w) in enumerate(es)]
            return diagram([[0],[1,2]],edges,directed=True,active=[tuple(es[step][:2])],notes={u:"h="+str(h) for u,h in enumerate(s["h"])})
        matrix=s["w"] if slug=="23.1" else s["weights"]
        edges=[(u,v,w) for u,row in enumerate(matrix) for v,w in enumerate(row) if u!=v and not isinf(w)]
        return diagram([[0],[1,2]],edges,directed=True,current=[step],notes={v:"d="+display(d) for v,d in enumerate(values)},
                       caption=("节点旁为从 "+str(step if slug=="23.1" else 0)+" 出发的距离","Nodes show distances from "+str(step if slug=="23.1" else 0)))
    if slug in ("24.1","24.2"):
        if slug=="24.1":
            capacities={(u,v):w for mid,branch in zip("AB",s["branches"]) for (u,v),w in zip([("S",mid),(mid,"T")],branch)}
            flow={e:min(s["branches"][j]) if j<=step else 0 for j,mid in enumerate("AB") for e in [("S",mid),(mid,"T")]}
            active=[("S","AB"[step]),("AB"[step],"T")]
        else:
            capacities=s["capacity"]
            flow={e:c-s["r"][e] for e,c in capacities.items()}
            active=s["path"]
        g = diagram(["S","AB","T"],[(u,v,f"{flow[u,v]}/{c}") for (u,v),c in capacities.items()],directed=True,
                       active=active,marked=[e for e,f in flow.items() if f],caption=(f"流量 / 容量　·　总流量 {s['total']}",f"Flow / capacity　·　total flow {s['total']}"))
        if slug=="24.2":
            residual=[(u,v,w) for (u,v),w in s["r"].items() if w>0]
            g["companion"]=diagram(["S","AB","T"],residual,directed=True,
                                   marked=[(u,v) for u,v,w in residual if (u,v) not in capacities],
                                   caption=("增广后的剩余网络 · 虚线为反向边","Residual network after augmentation · dashed reverse edges"))
        return g
    if slug=="24.3":
        es=[("S",u) for u in "AB"]+s["edges"]+[(v,"T") for v in (1,2)]
        paths=[[("S",row[1]),(row[1],int(row[2])),(int(row[2]),"T")] for row in past]
        used=[e for path in paths for e in path]
        return diagram(["S","AB",[1,2],"T"],[(u,v,f"{int((u,v) in used)}/1") for u,v in es],
                       directed=True,active=paths[-1],marked=used,caption=("每条边容量为 1","Each edge has unit capacity"))
    if slug=="25.1":
        pairs=[(u,v) for v,u in s["m"].items()]
        return diagram(["AB",[1,2]],neighbors(s["g"]),marked=pairs,selected=[v for e in pairs for v in e])
    if slug=="25.2":
        return diagram(["AB","XY"],neighbors(s["choices"]),active=[(s["u"],s["v"])],
                       marked=[(u,v) for v,u in s["held"].items()],current=[s["u"],s["v"]],
                       caption=("暖色为本轮提议，虚线为此前保留的配对","Warm edge: current proposal · dashed: other held pairs"))
    if slug=="25.3":
        left,right="ABC","XYZ"
        edges=[(u,v,(s["b"] if j<=step else s["a"])[j][k]) for j,u in enumerate(left) for k,v in enumerate(right)]
        chosen=[(left[j],right[k]) for j,k in enumerate(s.get("p",()))]
        return diagram([left,right],edges,current=left[step:step+1],active=chosen or [(u,v) for u,v,w in edges if u==left[step]],
                       caption=("边上显示分配成本，已处理行显示约化成本","Edge labels show costs, reduced for processed rows"))
    if slug=="26.1":
        es=[("S","a"),("S","b"),("a","c"),("b","c")]
        active=[e for e in es if ("a" in e and s["a"]>=s["b"]) or ("b" in e and s["b"]>=s["a"])]
        return diagram(["S","ab","c"],es,directed=True,active=active,notes={k:s[k] for k in "abc"},
                       caption=("高亮为关键路径","Highlighted edges form the critical path"))
    if slug=="34.2":
        return diagram(["AC","BD"],s["edges"],selected=s["cover"],active=[(s["u"],s["v"])])
    if slug=="34.3":
        es=sorted(s["edges"])
        complementary=[e for e in combinations("ABCD",2) if e not in es]
        g=diagram(["AB","DC"],es,current=s["pair"],active=[s["pair"]],caption=("原图 G","Original G"))
        g["companion"]=diagram(["AB","DC"],complementary,current=s["pair"],active=[s["pair"]],caption=("补图 G̅","Complement G̅"))
        return g
    if slug=="34.4":
        edges=[tuple(sorted(e)) for e in s["E"]]
        return diagram(["A","B","C"],edges,current=s["I"],selected=s["V"]-s["I"],
                       caption=("暖色为候选独立集，紫色为其补集","Warm: candidate independent set · purple: its complement"))
    if slug=="35.1":
        return diagram([[1],[2],[3],[4],[5]],s["graph"],selected=s["cover"],active=[(s["u"],s["v"])])
    if slug=="35.2":
        points=s["points"]
        edges=[(u,v,"1" if dist(points[u],points[v])==1 else "√2") for u,v in combinations(range(len(points)),2)]
        return diagram([[0,3],[1,2]],edges,marked=neighbors(s["tree"]),active=list(zip(values,values[1:])),current=values[-1:],
                       caption=("虚线为生成树，暖色为当前路线","Dashed: spanning tree · warm: tour so far"))
    if slug=="35.4":
        return diagram(["A","BC"],s["edges"],current=[s["u"]],selected=s["cover"],notes=s["fraction"])
    return None


def forest(children, roots, **style):
    """Space leaves in traversal order and center each parent over its children."""
    points, edges = {}, []
    leaf = 0
    def visit(v, depth):
        nonlocal leaf
        kids=[c for c in children.get(v,[]) if c is not None]
        if kids:
            xs=[]
            for c in kids:
                edges.append((v,c))
                xs.append(visit(c,depth+1))
            x=(xs[0]+xs[-1])/2
        else:
            x=leaf
            leaf+=1
        points[v]=(x,depth)
        return x
    for root in roots:
        visit(root,0)
    g=diagram([list(points)],edges,**style)
    height=max((d for _,d in points.values()),default=0)
    for node,(x,d) in zip(g["nodes"],points.values()):
        node.update(x=(x+.5)/leaf,y=(d+.5)/(height+1))
    return g


def tree_frame(slug,s,values,history):
    if slug.startswith("6."):
        a=s.get("a",s.get("jobs",[]))
        children={i:list(range(2*i+1,min(len(a),2*i+3))) for i in range(len(a))}
        caption=()
        if slug in ("6.4","6.5"):
            out=" · ".join(map(str,values))
            caption=("已取出　"+out,"Extracted　"+out)
        return forest(children,[0] if a else [],labels={i:(str(x[0])+x[1] if isinstance(x,tuple) else str(x)) for i,x in enumerate(a)},
                      current=[s.get("i")],caption=caption)
    if slug=="4.4":
        children={i:[2*i+1,2*i+2] for i in range(7)}
        depth=s["depth"]
        return forest(children,[0],labels={v:8//(2**((v+1).bit_length()-1)) for v in range(15)},
                      current=list(range(2**depth-1,2**(depth+1)-1)))
    if slug in ("10.3","12.1","12.2","12.3","12.3-successor","13.2","17.2"):
        tree=s.get("tree",s.get("children",{}))
        root={"10.3":"A","12.1":5,"12.2":5,"12.3":5,"12.3-successor":4 if 4 in tree else 6,
              "13.2":4 if s.get("y") else 2,"17.2":5}[slug]
        focus=s.get("x",values[0])
        if slug=="12.3": focus=s["key"] if not history else 2
        return forest(tree,[root],current=[focus],notes=s.get("size",{}))
    if slug=="13.1":
        # A single valid red-black tree containing all three example path patterns.
        tree={6:[2,8],2:[1,4],1:[0,None],4:[3,None],8:[None,9]}
        colors={6:"black",2:"red",8:"black",1:"black",4:"black",0:"red",3:"red",7:"red",9:"red"}
        # Each highlighted path can end at an implicit black NIL leaf.
        paths=[[6,8],[6,2,1],[6,8,9]]
        return forest(tree,[6],colors=colors,current=paths[len(history)],active=list(zip(paths[len(history)],paths[len(history)][1:])))
    if slug=="13.3":
        return forest({4:[2,6],2:[1]},[4],colors={k:"red" if c=="R" else "black" for k,c in zip((4,2,6,1),values)})
    if slug=="13.4":
        return forest({8:[4,12],4:["NIL",6]},[8],colors={8:"black",12:"black",4:"red" if values[0]=="R" else "black",6:"red" if values[1]=="R" else "black","NIL":"black"})
    if slug=="14.5":
        children={}
        def subtree(lo,hi):
            if lo>hi: return None
            root=s["roots"][lo,hi]
            children[root]=[subtree(lo,root-1),subtree(root+1,hi)]
            return root
        root=subtree(s["i"],s["j"])
        return forest(children,[root],current=[root],notes={i:"w="+str(w) for i,w in enumerate(s["w"])},
                      caption=("当前键区间的最优搜索树","Optimal search tree for the current key interval"))
    if slug=="15.3":
        rows=[f["values"] for f in history]+[values]
        children={int(r[-1]):[int(r[0]),int(r[1])] for r in rows}
        return forest(children,sorted(s["q"]),current=[int(values[-1])])
    if slug=="17.1":
        tree={u:[v for v in row[:2] if v] for u,row in s["tree"].items() if u}
        return forest(tree,[4],current=[s["x"]],notes={u:"n="+str(row[2]) for u,row in s["tree"].items()})
    if slug=="17.3":
        tree=s["tree"]
        return forest({i:row[3:] for i,row in enumerate(tree)},[0],current=[s["x"]],
                      labels={i:f"{l}–{r}" for i,(l,r,*_) in enumerate(tree)},
                      notes={i:"max="+str(row[2]) for i,row in enumerate(tree)})
    if slug=="18.1":
        return forest({"root":[0,1,2]},["root"],labels={"root":"4 | 8",0:"<4",1:"4…8",2:">8"},current=[values[-1]])
    if slug in ("18.2","18.3"):
        keys=" | ".join(map(str,values))
        if "/" not in values:
            return forest({},["root"],labels={"root":keys},current=["root"])
        left,center,right=keys.split(" | / | ")
        return forest({"root":["l","r"]},["root"],labels={"root":center,"l":left,"r":right},current=["root"])
    if slug in ("19.3","19.4"):
        parent=s["p"]
        return forest({u:[v for v,p in enumerate(parent) if p==u and v!=u] for u in range(len(parent))},
                      [v for v,p in enumerate(parent) if p==v],caption=("根节点代表各自的集合","Each root represents one set"))
    return None
