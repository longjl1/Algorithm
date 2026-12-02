"""Run the laboratory's Python examples and serialize the scenes at their print statements."""
from check_ai_math import check
import contextlib
import io
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "app/ai/generated"

def bars(labels, values, active=-1):
    return dict(kind="bars", labels=labels, values=values, active=active)

def grid(values, cols, active=-1, arrows=None, trail=None):
    return dict(kind="grid", values=values, cols=cols, active=active, arrows=arrows or [], trail=trail or [])

def plot(points, lines=(), bounds=(-4,4,-4,4), rings=()):
    return dict(kind="plot",points=points,lines=lines,bounds=bounds,rings=rings)

def graph(nodes, edges):
    return dict(kind="graph",nodes=nodes,edges=edges)

def panels(*items):
    return dict(kind="panels",items=items)

def compile_one(slug, source, choices):
    lines, views = [], {}
    for line in source.strip().splitlines():
        if line.lstrip().startswith("# scene: "):
            views[len(lines)] = compile(line.strip()[9:], slug, "eval")
        else:
            lines.append(line)
    code="\n".join(lines)
    bytecode=compile(code,slug,"exec")
    variants=[]
    for choice in range(len(choices)):
        frames=[]
        def capture(*parts):
            frame=sys._getframe(1)
            line=frame.f_lineno
            scene,tex,zh,en=eval(views[line],{**globals(),**frame.f_globals,**frame.f_locals})
            # Snapshot mutable arrays before the algorithm advances.
            frames.append(json.loads(json.dumps(dict(line=line,scene=scene,tex=tex,note=[zh,en],out=" ".join(map(str,parts))),allow_nan=False)))
        exec(bytecode,{"choice":choice,"print":capture})
        actual=io.StringIO()
        with contextlib.redirect_stdout(actual):
            exec(bytecode,{"choice":choice})
        assert actual.getvalue().splitlines()==[f["out"] for f in frames] and len(frames)>=2,slug
        variants.append(frames)
    check(slug, variants)
    return dict(program=code,variants=variants)

def main():
    OUT.mkdir(parents=True,exist_ok=True)
    catalog=[]
    for module in ("machine-learning","deep-learning","reinforcement-learning"):
        directory=ROOT/"curriculum/ai"/module
        for meta in json.loads((directory/"index.json").read_text()):
            slug=meta["id"]
            data=compile_one(slug,(directory/(slug+".py")).read_text(),meta["options"])
            (OUT/(slug+".json")).write_text(json.dumps(data,ensure_ascii=False,separators=(",",":")))
            catalog.append(dict(**meta,module=module))
    assert len({row["id"] for row in catalog})==len(catalog)==30
    (OUT/"catalog.json").write_text(json.dumps(catalog,ensure_ascii=False,separators=(",",":")))
    print("30 AI experiments: every input and Python frame verified")
if __name__=="__main__":
    main()
