"""Pins Newsreader's weight axis to 400 (the only weight the site uses), keeping the optical-size axis.
Source files: @fontsource-variable/newsreader (OFL). Usage: python scripts/fonts/pin-newsreader.py
Requires: pip install fonttools brotli"""
import pathlib, subprocess, sys
src = pathlib.Path('node_modules/@fontsource-variable/newsreader/files')
dst = pathlib.Path('src/assets/fonts')
for name in ['newsreader-latin-wght-normal', 'newsreader-latin-ext-wght-normal', 'newsreader-latin-wght-italic']:
    out = dst / f'{name}.woff2'
    subprocess.run([sys.executable, '-m', 'fontTools.varLib.instancer', str(src / f'{name}.woff2'), 'wght=400', '-o', str(out)], check=True)
    print(name, out.stat().st_size)
