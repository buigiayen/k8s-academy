#!/usr/bin/env python3
"""Offline DAG validation. No network or GitHub writes. Python 3.9+."""
import argparse, json, sys, re
from pathlib import Path, PurePosixPath
from collections import Counter
def validate(plan, roles):
    if not isinstance(plan, dict) or not isinstance(plan.get("runId"), str) or not plan["runId"].strip():
        raise ValueError("runId is required")
    run = plan["runId"]
    tasks = plan.get("tasks")
    if not isinstance(tasks, list) or not tasks:
        raise ValueError("nonempty tasks array required")
    ids = []
    for t in tasks:
        if not isinstance(t, dict): raise ValueError("each task must be an object")
        for key in ("taskId","title","description","acceptanceCriteria","agent","priority"):
            if not isinstance(t.get(key), str) or not t[key].strip(): raise ValueError(f"missing {key}: {t}")
        tid=t["taskId"]; ids.append(tid)
        if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._:-]{0,127}",tid): raise ValueError(f"invalid task ID: {tid}")
        if "<!-- ai-task-v1:" in (t["description"]+" "+t["acceptanceCriteria"]): raise ValueError("reserved metadata marker")
        if not tid.startswith(run+":") or len(tid)<=len(run)+1: raise ValueError(f"invalid run namespace: {tid}")
        if t["agent"] not in roles: raise ValueError(f"unknown agent: {t['agent']}")
        if t["priority"] not in ("P0","P1","P2","P3"): raise ValueError(f"invalid priority: {tid}")
        for k in ("dependencies","ownedPaths"):
            if not isinstance(t.get(k),list) or any(not isinstance(x,str) or not x.strip() for x in t[k]):
                raise ValueError(f"invalid {k}: {tid}")
            if len(set(t[k]))!=len(t[k]): raise ValueError(f"duplicate {k}: {tid}")
        for path in t["ownedPaths"]:
            p=PurePosixPath(path)
            if p.is_absolute() or ".." in p.parts or chr(92) in path or ":" in path or str(p)==".": raise ValueError(f"invalid owned path: {path}")
    duplicates=[k for k,v in Counter(ids).items() if v>1]
    if duplicates: raise ValueError(f"duplicate task IDs: {duplicates}")
    deps={t["taskId"]:set(t["dependencies"]) for t in tasks}
    for k,v in deps.items():
        if k in v or v-set(ids): raise ValueError(f"self/missing dependency: {k}: {v}")
    done=set(); waves=[]
    while len(done)<len(ids):
        wave=[i for i in ids if i not in done and deps[i]<=done]
        if not wave: raise ValueError(f"cycle among {set(ids)-done}")
        waves.append(wave); done.update(wave)
    # Flag potentially overlapping same-wave paths; not a concurrency guarantee.
    by_id={t["taskId"]:t for t in tasks}; warnings=[]
    for wave in waves:
        for i,a in enumerate(wave):
            for b in wave[i+1:]:
                for x in by_id[a]["ownedPaths"]:
                    for y in by_id[b]["ownedPaths"]:
                        x1=PurePosixPath(x.casefold()); y1=PurePosixPath(y.casefold())
                        if x1==y1 or x1 in y1.parents or y1 in x1.parents:
                            warnings.append(f"Serialize {a} & {b}: {x} overlaps {y}")
    return {"runId":run,"taskCount":len(tasks),"topologicalWaves":waves,"warnings":warnings}
def main():
    p=argparse.ArgumentParser(); p.add_argument("plan",type=Path); a=p.parse_args()
    try:
        roles=json.loads((Path(__file__).resolve().parent.parent/"config/agent-map.json").read_text())
        result=validate(json.loads(a.plan.read_text(encoding="utf-8-sig")),roles)
        print(json.dumps(result,indent=2)); return 0
    except (ValueError,OSError,TypeError) as e:
        print(f"Invalid plan: {e}",file=sys.stderr); return 1
if __name__=="__main__": sys.exit(main())
