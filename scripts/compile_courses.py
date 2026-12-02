"""Build the bilingual catalogue and capture each example's real Python output."""
from course_graphs import graph_frame, tree_frame
import ast
import io
import json
from pathlib import Path
import re
import sys
from contextlib import redirect_stdout

ROOT = Path(__file__).resolve().parents[1]
TARGET = ROOT / "app/general/generated"
COUNTS = [2,3,3,7,4,5,4,4,3,3,5,3,4,5,4,4,3,3,4,5,2,5,3,3,3,3,3,3,3,3,8,5,3,5,5]


def compile_example(record):
    heading, intro, equation, source = record.strip().split("\n", 3)
    raw_id, *title = heading.split("|")
    slug = raw_id.rstrip("*")
    formula, *symbols = equation.split("|")
    explanation = intro.split("|")
    assert all(len(pair) == 2 and all(pair) for pair in [title, symbols, explanation]), slug
    frames = []
    statements = {node.lineno for node in ast.walk(ast.parse(source))
                  if isinstance(node, (ast.Assign, ast.AugAssign, ast.If, ast.While, ast.For))}
    recent = []
    def trace(frame, event, arg):
        if frame.f_code.co_filename != slug:
            return None
        if event == "line" and frame.f_lineno in statements:
            recent.append(frame.f_lineno)
        return trace

    def capture(*values):
        line = sys._getframe(1).f_lineno
        # A short trail connects the output to the branch and writes that produced it.
        highlight = list(dict.fromkeys(recent[-3:] + [line]))
        caller = sys._getframe(1)
        scope = {**caller.f_globals, **caller.f_locals}
        frame = {"line": line, "highlight": highlight, "values": list(map(str, values))}
        scene = graph_frame(slug, scope, values, frames) or tree_frame(slug, scope, values, frames)
        if scene is not None:
            frame["graph"] = scene
        frames.append(frame)
        recent.clear()

    program = compile(source, slug, "exec")
    before = sys.gettrace()
    try:
        sys.settrace(trace)
        exec(program, {"print": capture, "__name__": "__main__"})
    finally:
        sys.settrace(before)
    standalone = io.StringIO()
    with redirect_stdout(standalone):
        exec(program, {"__name__": "__main__"})
    assert len(frames) >= 2 and standalone.getvalue().splitlines() == [
        " ".join(frame["values"]) for frame in frames
    ], slug
    meta = {"slug": slug, "title": title, "advanced": raw_id.endswith("*")}
    return meta, dict(**meta, explanation=explanation, formula=formula,
                      symbols=symbols, source=source, frames=frames)


def main():
    complexity = {}
    for row in (ROOT / "curriculum/complexity.tsv").read_text().splitlines():
        slug, bound, zh, en = row.split("\t")
        assert slug not in complexity and all((bound, zh, en)), slug
        complexity[slug] = {"bound": bound, "note": [zh, en]}
    courses = {}
    for path in sorted((ROOT / "curriculum").glob("*.lab")):
        for record in re.split(r"^@(?=\d)", path.read_text(), flags=re.M)[1:]:
            meta, course = compile_example(record)
            slug = meta["slug"]
            assert slug not in courses, slug
            course["complexity"] = complexity[slug]
            courses[slug] = (meta, course)
    expected = {f"{chapter}.{section}" for chapter, count in enumerate(COUNTS, 1)
                for section in range(1, count + 1)}
    assert {k.split("-")[0] for k in courses} == expected
    for slug, (_, course) in courses.items():
        if 20 <= int(slug.split(".")[0]) <= 25:
            graphs = [frame["graph"] for frame in course["frames"]]
            original = {(e["u"], e["v"]) for e in graphs[0]["edges"]}
            assert original and all({(e["u"], e["v"]) for e in g["edges"]} == original for g in graphs), slug
    assert courses.keys() == complexity.keys()
    TARGET.mkdir(parents=True, exist_ok=True)
    def write(name, data):
        (TARGET / (name + ".json")).write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")))
    def order(slug):
        numbers, _, variant = slug.partition("-")
        return (*map(int, numbers.split(".")), variant)
    catalogue = []
    for slug in sorted(courses, key=order):
        meta, course = courses[slug]
        catalogue.append(meta)
        write(slug, course)
    write("catalogue", catalogue)
    print(f"{len(expected)} sections, {len(catalogue)} experiments verified")


if __name__ == "__main__":
    main()
    from compile_ai import main as compile_ai
    compile_ai()
