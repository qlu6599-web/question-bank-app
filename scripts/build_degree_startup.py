"""Embed the small startup assets so the mobile homepage needs no script downloads."""
from pathlib import Path
import json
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
published=head+start+'\n<script>\n'+safe+'\n</script>\n'+end+tail
page.write_text(published,encoding='utf8',newline='\n')

# Keep the installed phone shortcut on its current page even if its network
# cannot fetch a second document. Topic and dictionary downloads stay on demand.
embedded=published.replace('<head>','<head>\n<base href="./degree/">',1)
for stylesheet in ('mobile.css','degree.css'):
    css=(root/stylesheet).read_text(encoding='utf-8-sig')
    embedded=re.sub(r'<link rel="stylesheet" href="\./'+re.escape(stylesheet)+r'(?:\?[^"]*)?">',
                    lambda _: '<style>\n'+css+'\n</style>',embedded,count=1)
payload=json.dumps(embedded,ensure_ascii=False).replace('<',r'\u003c')
home=root.parent/'index.html'
shell=home.read_text(encoding='utf8')
start='<!-- DEGREE IN-PAGE BEGIN -->'
end='<!-- DEGREE IN-PAGE END -->'
head,section=shell.split(start,1)
_,tail=section.split(end,1)
home.write_text(head+start+'\n<script type="application/json" id="bec-degree-document">'+payload+'</script>\n'+end+tail,
                encoding='utf8',newline='\n')

