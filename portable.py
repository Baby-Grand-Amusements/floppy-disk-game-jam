"""Pack the complete exhibit into one optional local launcher, separate from the games."""
import json, base64, re, sys
from pathlib import Path
root=Path('_site')
output=root/'downloads'
def uri(path,kind):
    file=root/path
    if '--compact' in sys.argv and Path(path).suffix=='.webp' and Path(path).name in ('A.webp','B.webp','portal.webp'):
        file=Path('compact')/file.name
    return 'data:'+kind+';base64,'+base64.b64encode(file.read_bytes()).decode()
def read(path):
    return (root/path).read_text()
assets={}
for t in sorted(root.glob('games/*')):
    assets[t.name]={f:uri(str(t.relative_to(root)/f),kind) for f,kind in [('index.html','text/html;charset=utf-8'),('manual.html','text/html;charset=utf-8'),('cover.svg','image/svg+xml')]}
    assets[t.name]['prefix']=base64.b64encode((t/'disk.img').read_bytes()[:16896]).decode()
html=re.sub('<a class="download"[^>]*>.*?</a>', '', read('index.html'))
style=re.sub(r'url\((assets/[\w.]+)\)',lambda m:'url('+uri(m[1],'font/woff2' if m[1].endswith('.woff2') else 'image/webp')+')',read('style.css'))
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+style+'</style>')
html=html.replace('assets/disk.svg',uri('assets/disk.svg','image/svg+xml'))
js=read('app.js').replace("const dir=g=>'games/'+g.team+'/';",'')
adapt="""
const asBytes=uri=>Uint8Array.from(atob(uri.split(',').pop()),c=>c.charCodeAt(0));
const asText=uri=>new TextDecoder().decode(asBytes(uri));
for(const files of Object.values(pack)){
  const image=new Uint8Array(1474560);
  image.set(asBytes(files.prefix));image.set(asBytes(files['index.html']),16896);
  files['disk.img']=URL.createObjectURL(new Blob([image],{type:'application/octet-stream'}));
}
const inlineManual=g=>{
 const frame=inside.querySelector('iframe.book');
 if(frame)frame.srcdoc=asText(pack[g.team]['manual.html']);
};
"""
js=js.replace("frame.src=dir(g)+'index.html'","frame.srcdoc=asText(pack[g.team]['index.html'])")
js=js.replace('${dir(g)+asset}',"${pack[g.team][asset]}").replace('${dir(g)}cover.svg',"${pack[g.team]['cover.svg']}")
js=js.replace(' src="${dir(g)}manual.html"','').replace("if($('developer'))","inlineManual(g);if($('developer'))")
js=js.replace(' src="${dir(current)}manual.html"','').replace("onclick=()=>openPanel(current.name+", "onclick=()=>{openPanel(current.name+").replace("</iframe>`);\n$('full')","</iframe>`);inlineManual(current)};\n$('full')")
assert 'dir(' not in js and 'inlineManual(current)' in js
for s in ('jersey','nunito'):
  f='assets/'+s+'.txt'
  js=js.replace('href="'+f+'"','download="'+s+'-license.txt" href="'+uri(f,'text/plain')+'"')
js=js.replace("assets/${n<4?'A':'B'}.webp","${labels[n<4?0:1]}")
js="const labels="+json.dumps([uri('assets/'+s+'.webp','image/webp') for s in ['A','B']])+";\n"+js
js=read('data.js')+'\nconst pack='+json.dumps(assets)+';\n'+adapt+js
assert '</script' not in js.lower()
html=re.sub('<script defer src=".*?</script>','',html)
html=html.replace('</body>','<script>'+js+'</script>\n<!--\n'+read('NOTICE.md')+read('LICENSE')+read('assets/jersey.txt')+read('assets/nunito.txt')+'\n-->\n</body>')
target=output/'The-Other-Side.html'
assert len(assets)==8
if '--compact' in sys.argv:
    import gzip
    from fat12 import disk, readback, LIMIT
    # Store binary resources as bytes and rebuild data URIs at launch.
    resources=[]
    def extract(match):
        token='~DATA'+str(len(resources))+'~'
        resources.append(base64.b64decode(match[1],validate=True))
        return ';base64,'+token
    text=re.sub(r';base64,([A-Za-z0-9+/=]{90,})',extract,html)
    raw=json.dumps([len(b) for b in resources]).encode()+b'\n'+b''.join(resources)+text.encode()
    archive=base64.b64encode(gzip.compress(raw,compresslevel=9,mtime=0)).decode()
    html='''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>The Other Side • 8-in-1</title>
<style>body{background:#100c30;color:#fef2da;font:20px monospace;text-align:center;padding:15vh 1em}</style></head>
<body><p id="status">Reading 8 games from A:…</p>
<script>
// This gzip archive contains the complete offline exhibition, including all games.
const packed="'''+archive+'''";
async function boot(){
 const raw=Uint8Array.from(atob(packed),c=>c.charCodeAt(0));
 const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'));
 const bytes=new Uint8Array(await new Response(stream).arrayBuffer());
 const header=bytes.indexOf(10), decode=b=>new TextDecoder().decode(b);
 let at=header+1;
 const values=JSON.parse(decode(bytes.subarray(0,header))).map(length=>{
   let s='',end=at+length;
   while(at<end){let j=Math.min(at+8192,end);s+=String.fromCharCode(...bytes.subarray(at,j));at=j}
   return btoa(s);
 });
 const html=decode(bytes.subarray(at)).replace(/~DATA([0-9]+)~/g,(_,i)=>values[i]);
 document.open();document.write(html);document.close();
}
boot().catch(()=>{document.getElementById('status').textContent="Open this disk in a modern browser with gzip decompression support or use the extracted collection."});
</script></body></html>'''
    target=output/'The-Other-Side-8-in-1.html'
    html+='\n<!--\n'+read('NOTICE.md')+read('LICENSE')+'-->\n'
    data=html.encode()
    if len(data)>LIMIT:
        raise ValueError('Collection exceeds the FAT12 data budget')
    image=disk(data,'ALL EIGHT')
    assert readback(image)==data
    target.with_suffix('.img').write_bytes(image)
target.write_text(html)
print('Packed',len(assets),'disks into',target,target.stat().st_size)
