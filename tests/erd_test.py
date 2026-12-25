"""Compare the editable diagram with the field list and explicit edges in the design."""
import re
from pathlib import Path
import xml.etree.ElementTree as ET
from PIL import Image

docs = Path(__file__).resolve().parents[1] / 'docs'
source = (docs/'05-projekt-systemu.md').read_text(encoding='utf-8').split('erDiagram')[1].split(chr(96)*3)[0]
cells = ET.parse(docs/'diagramy/erd-baza-danych.drawio').findall('.//mxCell')
assert len(cells) == len({n.get('id') for n in cells})
entities = {name: [line.split('"')[0].split() for line in body.strip().splitlines()]
            for name, body in re.findall(r'^    (\w+) \{\n(.*?)^    }', source, re.S | re.M)}
assert entities and set(entities) == {x.get('id') for x in cells if 'swimlane;' in x.get('style', '')}
for name, fields in entities.items():
    actual = [x.get('value').replace('·', ' ').split() for x in cells if x.get('parent') == name]
    assert actual == [[v[1], v[0], *v[2:]] for v in fields], name

edges = [(x.get('source'), x.get('target'), x.get('value')) for x in cells if x.get('edge')]
expected = [(a, b, ('1' if op.startswith('||') else '0..1') + ' : ' + ('*' if op.endswith('{') else '0..1'))
            for a, op, b in re.findall(r'^    (\w+) (\S+) (\w+) :', source, re.M)]
assert edges and sorted(edges) == sorted(expected)
with Image.open(docs/'diagramy/erd-baza-danych.png') as image:
    assert image.format == 'PNG'
    image.verify()
print('PASS ERD', len(entities), 'entities,', sum(map(len, entities.values())), 'fields,', len(edges), 'relations')
