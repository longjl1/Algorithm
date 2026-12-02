right = [0,1,2][choice]
negative = [(-3,0),(-1,-1),(-1,1)]
positive = [(right,-1),(right,1),(3,0)]
left = max(x for x,y in negative)
edge = min(x for x,y in positive)
w = 2/(edge-left)
b = -w*(edge+left)/2
for phase in range(3):
    cuts = [[],[left,edge],[left,edge,-b/w]][phase]
    print("margin width =", round(2/w,3), "lines =", len(cuts))
    # scene: plot([(x,y,0) for x,y in negative]+[(x,y,5) for x,y in positive],[[(x,-2),(x,2)] for x in cuts]),rf"w={w:.3f},\quad b={b:.3f},\quad 2/w={2/w:.2f}",["查看样本","标出支撑列","平分间隔"][phase],["Inspect samples","Mark support columns","Bisect the margin"][phase]
