"""Convierte un GLB en el formato compacto que lee js/space.js.
Uso: python tools/art/meshes.py modelo.glb models/modelo.bin
Posición y uv van en 16 bits y la normal en 8. Cada columna guarda la diferencia con el vértice
anterior, separada en bytes: así gzip la reduce mucho más."""
import gzip, json, struct, sys
import numpy as np

raw = open(sys.argv[1], "rb").read()
size = struct.unpack_from("<I", raw, 12)[0]
gltf = json.loads(raw[20:20 + size])
blob = raw[28 + size:]
TYPES = {5120: "i1", 5121: "u1", 5122: "<i2", 5123: "<u2", 5125: "<u4", 5126: "<f4"}
WIDTH = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}


def accessor(i):
    a = gltf["accessors"][i]
    view = gltf["bufferViews"][a["bufferView"]]
    dtype, width = np.dtype(TYPES[a["componentType"]]), WIDTH[a["type"]]
    start = view.get("byteOffset", 0) + a.get("byteOffset", 0)
    stride = view.get("byteStride", dtype.itemsize * width)
    rows = np.lib.stride_tricks.as_strided(np.frombuffer(blob, "u1", offset=start), (a["count"], dtype.itemsize * width), (stride, 1))
    return np.ascontiguousarray(rows).view(dtype).reshape(a["count"], width)


def delta(column, dtype):
    d = np.diff(column.astype("i8"), prepend=0).astype(dtype)
    return d.view("u1").reshape(-1, d.itemsize).T.tobytes()


header, body = [], b""
for node in gltf["nodes"]:
    primitive, = gltf["meshes"][node["mesh"]]["primitives"]
    a = primitive["attributes"]
    position, normal, uv = (accessor(a[k]).astype("f8") for k in ("POSITION", "NORMAL", "TEXCOORD_0"))
    index = accessor(primitive["indices"]).ravel()
    order = np.unique(index, return_index=True)  # vértices en el orden en que se usan
    order = order[0][np.argsort(order[1])]
    remap = np.empty(len(position), "i8")
    remap[order] = np.arange(len(order))
    position, normal, uv, index = position[order], normal[order], uv[order], remap[index]
    low = position.min(0)
    scale = (position.max(0) - low).max()
    header.append(dict(name=node["name"].split(".")[0], vertices=len(position), indices=len(index), min=low.round(5).tolist(), scale=round(float(scale), 5)))
    for column in ((position - low) / scale * 65535).round().T:
        body += delta(column, "<u2")
    for column in (normal * 127).round().T:
        body += delta(column, "i1")
    for column in (uv.clip(0, 1) * 65535).round().T:
        body += delta(column, "<u2")
    body += delta(index, "<i4")

head = json.dumps(header, separators=(",", ":")).encode()
packed = gzip.compress(struct.pack("<I", len(head)) + head + body, 9, mtime=0)
open(sys.argv[2], "wb").write(packed)
print(sys.argv[2], len(packed), header)
