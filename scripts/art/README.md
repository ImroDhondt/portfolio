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

`desk.py` is the scene on the about page. It takes the figures out of the other scripts and puts them
around one laptop; `export_desk.py` writes it to `public/about`.

`journey.py` renders the three stops of the journey on the same page (`screen`, `school`, `howest`).
