pixels=[0,1,2,0,1,5,1,0,3,0,0,4,1,2,1,1]
out=[0.]*4
for i in range(4):
    r,c=divmod(i,2)
    indices=[(2*r+y)*4+2*c+x for y in (0,1) for x in (0,1)]
    patch=[pixels[j] for j in indices]
    out[i]=sum(patch)/4 if choice else max(patch)
    print("Y",r,c,"=",out[i])
    # scene: panels(grid(pixels,4,indices[0],trail=indices),grid(out,2,i)),rf"Y_{{{r},{c}}}={out[i]:.2f}","聚合当前窗口","Pool this window"
