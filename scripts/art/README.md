# Project artwork

Blender scenes behind `public/art`, written as Python. Everything is modelled in these files.

```bash
python3.13 -m venv .venv && .venv/bin/pip install bpy pillow numpy
mkdir -p out
.venv/bin/python edge.py            # quick draft in out/d_edge_full.png
.venv/bin/python edge.py --final    # background, subject and depth as separate layers
.venv/bin/python export.py          # writes the web images to public/art
```

`ghost.py` needs the game's map: set `GHOST_MAP` to `map/Map.json` of the Ghost Haunter repository.
