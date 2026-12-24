"""Offline proof, old-photo invariants and portable review pages."""
from inventory import *
import html,shutil
from urllib.parse import urlsplit
root,r=map(Path,sys.argv[1:])
changes=load(Path(__file__).with_name('changes.json'))
b=read(root/'media-before.db')
a=read(root/'work.db')
restored=read(max(root.glob('rollback-*.db'),key=lambda p:p.stat().st_mtime))
qa=read(max(root.glob('qa-*.db'),key=lambda p:p.stat().st_mtime))
def table(db,t,columns='*'):
    return collections.Counter(map(tuple,db.execute(f'SELECT {columns} FROM "{t}"')))
def check(ok):
    if not ok:raise ValueError('Verification failed')
for db in [a,b,restored,qa]:
    check(db.execute('pragma integrity_check').fetchone()[0]=='ok' and not list(db.execute('pragma foreign_key_check')))
for t, in b.execute("select name from sqlite_master where type='table'"):
    check(table(b,t)==table(restored,t))
    if t not in ('candidate_places','place_images','sqlite_sequence'):check(table(b,t)==table(a,t))
before=scan(b,root)
after=scan(a,root)
report(b,root,r,'before')
report(a,root,r,'after')
photos={p['id']:p for p in changes if p['kind']=='photo'}
points={p['id']:p for p in changes if p['kind']=='point'}
for db in [a,qa]:
    old=table(b,'place_images')
    added=table(db,'place_images')-old
    check(not old-table(db,'place_images') and len(added)==len(photos) and {z[1] for z in added}==set(photos))
    for x in b.execute('select * from candidate_places'):
        pid=x['place_id']
        y=db.execute('select * from candidate_places where place_id=?',(pid,)).fetchone()
        diff={k for k in x.keys() if y[k]!=x[k]}
        if pid in photos:
            check(next(z for z in before if z['id']==pid)['image']=='MISSING')
            check(y['image_url']==photos[pid]['url'])
        else:check(not any(k.startswith('image_') for k in diff))
        if pid in points:check((y['lat'],y['lng'])==(points[pid]['lat'],points[pid]['lng']))
        elif db==a:check((y['lat'],y['lng'])==(x['lat'],x['lng']))
        if db==a:
            check(not (diff & set(json.loads(x['locked_fields_json'] or '[]'))))
            check(diff <= ({'image_url','image_verified','image_attribution','image_license','image_source_url'} if pid in photos else
                {'lat','lng','coord_status','coord_source','field_sources_json'} if pid in points else set()))
print('restore, unchanged photos, locks, restart OK')
assets={}
for z in before:
    for origin,url in json.loads(z['refs']):
        if not isinstance(url,str) or not url.startswith('/') or url in assets:continue
        path=(ROOT/'public'/urlsplit(url).path.lstrip('/')).resolve()
        if url.startswith('/uploads/'):
            x=b.execute('SELECT data FROM uploaded_images WHERE filename=?',(url[9:],)).fetchone()
            if x:assets[url]=digest(x[0])
        elif path.is_relative_to(ROOT/'public') and path.is_file():assets[url]=digest(path.read_bytes())
(r/'protected-hashes.json').write_text(encode(assets),encoding='utf8')
print('local hashes',len(assets))
webrows=[]
for f in (root/'web').glob('*.json'):
    p=load(f)
    for x in p['candidatePlaces']:
        webrows.append(dict(id=x['place_id'],province=p['name'],name=x['name'],image=x.get('image_url'),lat=x.get('lat'),lng=x.get('lng'),status=x.get('coord_status'),at=p['at']))
export(r/'web-visible.csv',webrows)
local={z['id']:z for z in after}
export(r/'web-review.csv',[dict(**w,local_name=local.get(w['id'],{}).get('name'),reason='ID only on web' if w['id'] not in local else 'different name') for w in webrows if w['id'] not in local or local[w['id']]['name']!=w['name']])
print('web',len(webrows),sum(bool(x['image']) for x in webrows),sum(x['lat'] is not None and x['lng'] is not None for x in webrows))
# Embedded descriptions are not new canonical stops. Record them separately.
extra=[]
for province,content in load(ROOT/'database/province-details-2026.json').items():
    for group in ['attractions','festivals','craftVillages','cuisine']:
        for item in content.get(group,[]):
            name=item.get('name','') if isinstance(item,dict) else str(item)
            candidates=[p for p in after if p['province']==province and norm(p['name'])==norm(name)]
            extra.append(dict(province=province,group=group,name=name,ref=digest(encode([province,group,name]).encode())[:20],
                exact_ids=','.join(x['id']for x in candidates),state='linked by name only' if candidates else 'CHECK_EXISTING'))
export(r/'embedded.csv',extra)
print('embedded',len(extra))
esc=html.escape
style="""<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>
body{background:#f5f6ee;color:#153932;font:16px/1.5 system-ui;margin:4vw auto;padding:0 4vw;max-width:1150px}a{color:#075d50}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:18px}
article{background:white;padding:16px;border-radius:16px;overflow-wrap:anywhere}img{width:100%;aspect-ratio:4/3;object-fit:contain}small{display:block;color:#43645b}svg{width:100%;height:auto}h2{font-size:20px}circle{stroke:white;stroke-width:1.4}path{stroke:#c2d2c7;fill:#e2ebe1}a:hover{color:#9c4929}</style>"""
cards=[]
(r/'photos').mkdir(exist_ok=True)
for p in photos.values():
    src=ROOT/'public'/p['url'][1:]
    check(digest(src.read_bytes())==p['sha256'])
    shutil.copyfile(src,r/'photos'/src.name)
    place=next(x for x in after if x['id']==p['id'])
    cards.append(f"""<article><a href="photos/{src.name}"><img src="photos/{src.name}" alt="{esc(p['alt'])}"></a><h2>{p['name']}</h2>
    {place['province']} · {p['width']} × {p['height']}<small>{p['id']}</small><p>{p['alt']}</p>
    <a href="{p['source']}">{p['author']}</a> · <a href="{p['license_url']}">{p['license']}</a><small>Wikimedia Commons · Đã tối ưu JPEG, bỏ EXIF · 23/12/2026</small>
    <a href="{src.name}-1366.png">Máy tính</a> · <a href="{src.name}-390.png">Điện thoại</a></article>""")
(r/'photos.html').write_text(style+'<title>Ảnh mới</title><h1>Ảnh đã đối chiếu</h1><main>'+''.join(cards)+'</main></html>',encoding='utf8')
snap=load(root/'snap.json')
route=load(root/'route.json')
leg=route['routes'][0]
line=leg['geometry']['coordinates']
def svg(coords,w,h,geo=False):
    xx,yy=zip(*coords)
    scale=min((w-42)/(max(xx)-min(xx)),(h-42)/(max(yy)-min(yy)))
    def xy(x,y):return round(21+(x-min(xx))*scale,2),round(21+(max(yy)-y)*scale,2)
    s=f'<svg viewBox="0 0 {w} {h}" role="img">'
    if geo:
        for f in load(ROOT/'public/vietnam-provinces.geojson')['features']:
            g=f['geometry']
            for poly in g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]:
                pts=[xy(*v[:2]) for v in poly[0]]
                s+='<path d="M'+' L'.join(f'{x} {y}' for x,y in pts)+'Z"/>'
        for i,p in enumerate(points.values(),1):
            x,y=xy(p['lng'],p['lat'])
            s+=f'<circle cx="{x}" cy="{y}" r="6" fill="#b34c2a"><title>{i}. {p["name"]}</title></circle>'
    else:
        s+='<polyline stroke="#0e715a" stroke-width="4" fill="none" points="'+' '.join('%s,%s'%xy(*v) for v in coords)+'"/>'
        for i,v in enumerate([coords[0],coords[-1]]):
            x,y=xy(*v)
            s+=f'<circle cx="{x}" cy="{y}" r="8" fill="#a84925"/><text x="{x-6}" y="{y-10}">{i+1}</text>'
    return s+'</svg>'
items=''.join(f"""<li><a href="{p['source']}">{p['name']}</a> · <a href="https://www.openstreetmap.org/?mlat={p['lat']}&amp;mlon={p['lng']}#map=17/{p['lat']}/{p['lng']}">Xem ghim</a> · lệch {snap[p['id']]['distance']:.1f} m</li>""" for p in points.values())
(r/'map.html').write_text(style+f"""<title>Vị trí và tuyến</title><h1>Kiểm tra ghim và đường đi</h1><main><article><h2>Ghim nhận diện mới</h2>{svg([(101,8),(113,24)],480,640,True)}</article>
<article><h2>1. Chùa Som Rong → 2. Bánh xèo A Khánh</h2>{svg(line,520,250)}
<p>OSRM ô tô · {leg['distance']/1000:.3f} km · {leg['duration']/60:.1f} phút mô phỏng. Không có giao thông trực tiếp. Sơ đồ đường giữa hai điểm bắt đường, chưa xác minh cổng.</p>
<h2>Khoảng cách ghim đến mạng đường</h2><ol>{items}</ol>
<p>Đa giác dự án được giản lược. Các ghim tại Sa Đéc gần nhau ở tỷ lệ toàn quốc. Xem từng ghim bằng liên kết.</p>
<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a> · <a href="https://routing.openstreetmap.de/">OSRM</a></article></main></html>""",encoding='utf8')
for k in ['snap','route']:
    z=load(root/(k+'.json'))
    for x in z.get('waypoints',[]):x.pop('hint',None)
    (r/(k+'.json')).write_text(encode(z),encoding='utf8')
export(r/'photos.csv',list(photos.values()))
export(r/'points.csv',[dict(**p,snap_m=snap[p['id']]['distance'])for p in points.values()])
print('done')
