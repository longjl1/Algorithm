mask = globals().get("mask", [292, 448, 16][choice])
pixels = [(mask >> i) & 1 for i in range(9)]
for i in range(4):
    r,c = divmod(i,2)
    patch = [pixels[(r+y)*3+c+x] for y in range(2) for x in range(2)]
    value = sum(a*b for a,b in zip(patch, [-1,1,-1,1]))
    print("Y", r, c, "=", value)
    # scene: grid(pixels,3,r*3+c),rf"Y_{{{r},{c}}}=-{patch[0]}+{patch[1]}-{patch[2]}+{patch[3]}={value}","滑动卷积核","Slide the kernel"
