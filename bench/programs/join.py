"""A folder and a name in a line, both in hex. Prints what comes out when they are put together."""

import os.path
import pathlib
import sys

from werkzeug.security import safe_join

for line in sys.stdin:
    base, name = (bytes.fromhex(x[1:]).decode() for x in line.split())
    safe = safe_join(base, name)
    print(
        *("x" + r.encode().hex() for r in (os.path.join(base, name), str(pathlib.Path(base) / name))),
        "none" if safe is None else "x" + safe.encode().hex(),
    )
