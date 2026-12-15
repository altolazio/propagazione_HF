# Immagini del Sole per la pagina, copiate sul nostro sito (dal 15/12/2026).
# Fonte NOAA/SWPC: risponde da GitHub e in fretta (il sito NASA/SDO da GitHub va in timeout).
#  - macchie solari: SDO/HMI in luce visibile, 512 px, copiata così com'è
#  - corona e brillamenti: GOES/SUVI 195 Å, ridotta da 1280 a 512 px in JPEG (da ~700 a ~60 KB)
import io, json, sys, urllib.request
from datetime import datetime, timezone
N = 'https://services.swpc.noaa.gov/images/animations/'
OUT = 'data/img/'
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'PropagazioneHF-Italia/1.0'}), timeout=30) as r:
        return r.read()
meta = {}
try: meta = json.load(open(OUT + 'meta.json'))
except Exception: pass
ora = datetime.now(timezone.utc).isoformat(timespec='seconds').replace('+00:00', 'Z')
try:
    b = get(N + 'sdo-hmii/latest.jpg'); assert b[:2] == b'\xff\xd8'
    open(OUT + 'sole-macchie.jpg', 'wb').write(b); meta['sole-macchie'] = ora
except Exception as e: print('::warning title=Immagine del Sole non copiata::macchie:', e)
try:
    from PIL import Image
    im = Image.open(io.BytesIO(get(N + 'suvi/primary/195/latest.png'))).convert('RGB').resize((512, 512), Image.LANCZOS)
    im.save(OUT + 'sole-corona.jpg', quality=82); meta['sole-corona'] = ora
except Exception as e: print('::warning title=Immagine del Sole non copiata::corona:', e)
json.dump(meta, open(OUT + 'meta.json', 'w'))
