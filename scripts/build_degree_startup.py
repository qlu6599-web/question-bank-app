"""Embed the small startup assets so the mobile homepage needs no script downloads."""
from pathlib import Path
import re

root=Path(__file__).resolve().parents[1]/'bec/degree'
page=root/'index.html'
start='<!-- DEGREE STARTUP BEGIN -->'
end='<!-- DEGREE STARTUP END -->'
shell=page.read_text(encoding='utf8')
assets=('degree-beginner.js','degree.js')
content='\n'.join((root/name).read_text(encoding='utf-8-sig').strip() for name in assets)
safe=re.sub(r'</script',lambda _:r'<\/script',content,flags=re.I)
head,section=shell.split(start,1)
_,tail=section.split(end,1)
page.write_text(head+start+'\n<script>\n'+safe+'\n</script>\n'+end+tail,encoding='utf8',newline='\n')

