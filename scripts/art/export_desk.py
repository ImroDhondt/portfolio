"""Writes the pictures of the about page to public/about."""
import os
from PIL import Image
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/about/'); os.makedirs(OUT,exist_ok=True)
Image.open('out/desk_plate.png').convert('RGB').save(OUT+'desk.webp',quality=82,method=6)
Image.open('out/desk_hero.png').convert('RGBA').save(OUT+'desk-figures.webp',quality=86,method=6)
# The three stops of the journey, rendered by journey.py.
for stop,name in (('screen','interest'),('school','secondary'),('howest','howest')):
    f=f'out/stop_{stop}_full.png'
    if os.path.exists(f): Image.open(f).convert('RGB').save(OUT+name+'.webp',quality=82,method=6)
