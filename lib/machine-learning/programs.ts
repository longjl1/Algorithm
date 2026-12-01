// Named markers are removed from displayed/copied code and identify its active line.
import type { Experiment } from "./catalog";
export const programs: Record<Experiment, string> = {
  knn: `def classify(samples, q, k):
    def distance(i):
        x, y, _ = samples[i]
        return (x - q[0])**2 + (y - q[1])**2  # @distance
    order = sorted(range(len(samples)), key=distance)  # @rank
    votes = [samples[i][2] for i in order[:k]]  # @votes
    return "A" if votes.count("A") > k / 2 else "B"
print(classify(samples, q, k))`,
  "linear-regression": `mx = sum(x for x, y in samples) / len(samples)  # @mean
my = sum(y for x, y in samples) / len(samples)
w = sum((x-mx)*(y-my) for x,y in samples) / sum((x-mx)**2 for x,y in samples)  # @fit
b = my - w*mx
residuals = [y - (w*x + b) for x,y in samples]  # @residual
mse = sum(e*e for e in residuals) / len(samples)
print(f"w={w:.4f}  b={b:.4f}  MSE={mse:.4f}")`,
  "logistic-regression": `from math import exp
def sigmoid(z):
    return 1 / (1 + exp(-z))
wx = wy = b = 0.0  # @start
for _ in range(rounds):
    err = [sigmoid(wx*x + wy*y + b) - (c == "B") for x,y,c in samples]  # @train
    wx -= 0.35 * sum(e*p[0] for e,p in zip(err,samples)) / len(err)
    wy -= 0.35 * sum(e*p[1] for e,p in zip(err,samples)) / len(err)
    b -= 0.35 * sum(err) / len(err)
p = sigmoid(wx*q[0] + wy*q[1] + b)  # @prob
prediction = "B" if p >= threshold else "A"  # @predict
print(f"p(B)={p:.4f}  {prediction}")`,
  "decision-tree": `def gini(rows):
    p = sum(r[2] == "B" for r in rows) / len(rows)
    return 2*p*(1-p)  # @gini

def grow(rows, depth=0):
    best, split = gini(rows), None
    if depth < 2 and best > 0:
        for axis in (0, 1):
            values = sorted({r[axis] for r in rows})
            for a, b in zip(values, values[1:]):
                cut = (a+b)/2
                left = [r for r in rows if r[axis] <= cut]
                right = [r for r in rows if r[axis] > cut]
                score = (len(left)*gini(left) + len(right)*gini(right))/len(rows)  # @split
                if score < best - 1e-12:
                    best, split = score, (axis, cut, left, right)
    if split:
        axis, cut, left, right = split
        return (axis, cut, grow(left, depth+1), grow(right, depth+1))  # @grow
    return "B" if sum(r[2] == "B" for r in rows) > len(rows)/2 else "A"

node = grow(samples)
while isinstance(node, tuple):
    axis, cut, left, right = node
    node = left if q[axis] <= cut else right  # @predict
print(node)`,
  "k-means": `def dist(p, c):
    return sum((x-y)**2 for x,y in zip(p,c))
groups = [-1] * len(samples)  # @start
for t in range(step):
    if t % 2 == 0:
        groups = [min(range(len(centers)), key=lambda j: dist(p, centers[j])) for p in samples]  # @assign
    else:
        for j in range(len(centers)):
            members = [p for p,g in zip(samples, groups) if g == j]
            if members:
                centers[j] = [sum(col)/len(members) for col in zip(*members)]  # @center
if step:
    cost = sum(dist(p, centers[g]) for p,g in zip(samples,groups))
    print(f"J={cost:.2f}")
else:
    print("—")`,
  pca: `from math import cos, sin, radians, atan2, degrees
n = len(samples)
mx, my = [sum(col)/n for col in zip(*samples)]  # @mean
delta = [(x-mx, y-my) for x,y in samples]
xx, yy, xy = sum(x*x for x,y in delta), sum(y*y for x,y in delta), sum(x*y for x,y in delta)
optimum = degrees(atan2(2*xy, xx-yy))/2  # @axis
a = radians(angle)
scores = [x*cos(a) + y*sin(a) for x,y in delta]  # @project
energy = sum(t*t for t in scores)
variance, ratio = energy/(n-1), energy/(xx+yy)  # @variance
print(f"s²={variance:.4f}  {100*ratio:.2f}%")`,
};
