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
published=head+start+'\n<script>\n'+safe+'\nwindow.mountEnglishStudy();\n</script>\n'+end+tail
page.write_text(published,encoding='utf8',newline='\n')

# Reuse the same application code inside the native BEC tabs. Word and question
# files are still loaded only when the learner opens the related activity.
home=root.parent/'index.html'
shell=home.read_text(encoding='utf8')
start='<!-- STUDY TABS BEGIN -->'
end='<!-- STUDY TABS END -->'
head,section=shell.split(start,1)
_,tail=section.split(end,1)
css=(root/'degree.css').read_text(encoding='utf-8-sig')
home.write_text(head+start+'\n<style>\n'+css+'\n</style>\n<script>\n'+safe+'\n</script>\n'+end+tail,
                encoding='utf8',newline='\n')
