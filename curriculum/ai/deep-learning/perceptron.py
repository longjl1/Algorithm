w,b = 1,[-2,0,2][choice]
samples = [(-1,-1),(1,1),(-2,-1),(2,1)]
for x,y in samples:
    changed = y*(w*x+b)<=0
    if changed:
        w,b = w+y*x,b+y
    cut = -b/w
    print("w =", w, "b =", b)
    # scene: plot([(a,0,0 if c<0 else 5,str(a)) for a,c in samples],[[(cut,-1),(cut,1)]],(-3,3,-2,2)),rf"w={w},\quad b={b},\quad x_0={cut:.2f}",("修正分界线" if changed else "保持分界线"),("Correct boundary" if changed else "Keep boundary")
