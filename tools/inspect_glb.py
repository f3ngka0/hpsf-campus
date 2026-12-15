# -*- coding: utf-8 -*-
import struct, json, sys

p = sys.argv[1] if len(sys.argv) > 1 else r'D:\code\sfhp\tools\_campus.glb'
f = open(p, 'rb')
magic = f.read(4)
ver, length = struct.unpack('<II', f.read(8))
clen, ctype = struct.unpack('<II', f.read(8))
data = json.loads(f.read(clen))

print('extensionsUsed', data.get('extensionsUsed'))
print('nodes', len(data['nodes']), 'meshes', len(data['meshes']), 'materials', len(data['materials']))
for n in data['nodes'][:80]:
    print(n.get('name'), '| mesh', n.get('mesh'), '| children', len(n.get('children', [])), '| t', n.get('translation'), '| s', n.get('scale'))
print('\nmeshes:')
for i, m in enumerate(data['meshes'][:40]):
    prims = m.get('primitives', [])
    print(i, m.get('name'), '| prims', len(prims), '| attrs', [list(pp['attributes']) for pp in prims][:1], '| idx count', [data['accessors'][pp['indices']]['count'] for pp in prims if 'indices' in pp][:1])
print('\nmaterials sample')
for m in data['materials'][:15]:
    pbr = m.get('pbrMetallicRoughness', {})
    print(m.get('name'), pbr.get('baseColorFactor'), 'tex', pbr.get('baseColorTexture'))
print('\nimages', [(i.get('name'), i.get('mimeType'), i.get('bufferView')) for i in data.get('images', [])])
print('accessor count', len(data['accessors']))
