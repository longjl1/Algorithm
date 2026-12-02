yellow, long = [(True, True), (True, False), (False, False)][choice]
scores = [0.5, 0.5]  # banana, apple
for cue in [None, ([0.8, 0.3], yellow), ([0.9, 0.2], long)]:
    if cue:
        rates, present = cue
        scores = [s*(p if present else 1-p) for s,p in zip(scores,rates)]
    posterior = [s/sum(scores) for s in scores]
    print("P(banana) =", round(posterior[0], 4))
    # scene: bars(["Banana","Apple"],posterior),rf"P(B\mid x)=\frac{{{scores[0]:.3f}}}{{{sum(scores):.3f}}}\approx {posterior[0]:.4f}",("读取先验" if cue is None else "更新后验"),("Read priors" if cue is None else "Update posterior")
