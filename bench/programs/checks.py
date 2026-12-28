"""The checks that people write behind os.path.join: 1 if a check lets the name through."""

import sys
from os.path import join, normpath

for line in sys.stdin:
    folder, name = (bytes.fromhex(x[1:]).decode() for x in line.split())
    path = join(folder, name)
    found = (
        ".." not in name,
        path.startswith(folder),
        normpath(path).startswith(folder),
        normpath(path).startswith(folder + "/"),
    )
    print("".join(str(int(x)) for x in found))
