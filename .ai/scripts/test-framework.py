"""Offline integrity test, Python 3.11+; no network or writes."""
import copy, importlib.util, json, tomllib
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
MAP = json.loads((ROOT/'.ai/config/agent-map.json').read_text())
AGENTS = list((ROOT/'.codex/agents').glob('*.toml'))
assert len(AGENTS)==12 and len(MAP)==12
assert {tomllib.loads(p.read_text())['name'] for p in AGENTS}==set(MAP.values())
for p in AGENTS:
    d=tomllib.loads(p.read_text())
    assert set(d)=={'name','description','developer_instructions'}
    assert (ROOT/'.github/agents'/f'{d["name"]}.agent.md').is_file()
    assert f'name: {d["name"]}\n' in (ROOT/'.github/agents'/f'{d["name"]}.agent.md').read_text()
for p in ROOT.rglob('*.toml'):
    tomllib.loads(p.read_text())
cfg=tomllib.loads((ROOT/'.codex/config.toml').read_text())
assert cfg['agents']['max_concurrent_threads_per_session']==4
assert 'model_provider' not in cfg
skills=list((ROOT/'.agents/skills').glob('*/SKILL.md'))
assert len(skills)==14
for p in skills:
    assert p.read_text().startswith(f'---\nname: {p.parent.name}\ndescription: ')
    assert p.read_text().count('---\n')>=2
spec=importlib.util.spec_from_file_location('dag', ROOT/'.ai/scripts/validate-plan.py')
mod=importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
plan=json.loads((ROOT/'.ai/examples/student-enrollment/task-plan.json').read_text())
assert len(mod.validate(plan,MAP)['topologicalWaves'])==4
for mutate in [
    lambda p:p['tasks'][0]['dependencies'].append(p['tasks'][-1]['taskId']),
    lambda p:p['tasks'][0]['dependencies'].append('missing'),
    lambda p:p['tasks'].append(copy.deepcopy(p['tasks'][0])),
    lambda p:p['tasks'][0].update(agent='Unknown'),
    lambda p:p['tasks'][0].update(ownedPaths=['../outside']),
    lambda p:p['tasks'][0].update(taskId='EXAMPLE-STUDENT-001:bad id')
]:
    test=copy.deepcopy(plan); mutate(test)
    try: mod.validate(test,MAP)
    except ValueError: pass
    else: raise AssertionError('Invalid plan accepted')
test=copy.deepcopy(plan)
test['tasks'][1]['dependencies']=[]
test['tasks'][1]['ownedPaths']=['src/Backend/Infrastructure']
assert mod.validate(test,MAP)['warnings']
print('PASS: 12 Codex profiles, 12 Copilot profiles, 14 skill headers, TOML parsing, role map, DAG positive and 6 negative cases, overlap detection.')
