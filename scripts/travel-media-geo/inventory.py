import sys,json,hashlib,collections,csv,argparse,os
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'travel-data'))
from catalog import read,ROOT,norm,encode,backup
from audit import contains,export
def load(f):return json.loads(Path(f).read_text(encoding='utf-8-sig'))
def digest(b):return hashlib.sha256(b).hexdigest()
def scan(db,root):
    bounds={}
    for f in load(ROOT/'public/vietnam-provinces.geojson')['features']:
        g=f['geometry']
        bounds[f['properties']['destination_id']]=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    provinces={p['id']:dict(p) for p in db.execute('select * from destinations')}
    areas={a['old_code']:dict(a) for a in db.execute('select * from admin_unit_mappings')}
    details=load(ROOT/'database/province-details-2026.json')
    media=load(ROOT/'database/verified-media-2026.json')['records']
    photos=collections.defaultdict(list)
    for a in db.execute('select * from place_images'):photos[a['place_id']].append(dict(a))
    inputs=[]
    for table,kind in [('candidate_places','place'),('dining_venues','venue'),('regional_specialties','specialty')]:
        for row in db.execute('select * from '+table+' where is_active'):
            inputs.append((kind,dict(row)))
    repeat=collections.Counter((x.get('lat'),x.get('lng')) for _,x in inputs if x.get('lat'))
    web={}
    index=collections.defaultdict(list)
    remote={}
    for i,p in provinces.items():
        file=root/'web'/f'{i}.json'
        if file.exists():web[i]=load(file)
        for origin,src in [('db',p),('json',details.get(p['name'],{})),('web',web.get(i,{}))]:
            for k in ['attractions','cuisine','candidatePlaces','search','festivals','craftVillages']:
                rows=src.get(k) or []
                if isinstance(rows,str):rows=json.loads(rows)
                for a in rows:
                    if not isinstance(a,dict):continue
                    pid=a.get('place_id') or a.get('placeId')
                    if origin=='web' and pid:remote[pid]=a
                    img=a.get('image') or a.get('image_url') or a.get('imageUrl')
                    if img:
                        for key in [pid,norm(a.get('name',''))]:
                            if key:index[i,key].append((origin+':'+k,img))
    out=[]
    for kind,x in inputs:
        i=x['destination_id']
        pid=x[kind+'_id']
        name=x['name']
        code=x['former_province_code']
        keys={pid,norm(name),*(norm(a) for a in json.loads(x.get('aliases') or '[]') if isinstance(a,str))}
        refs=[z for key in sorted(keys) for z in index[i,key]]
        if x.get('image_url'):refs.append(('direct',x['image_url']))
        if media.get(pid,{}).get('image'):refs.append(('verified-media',media[pid]['image']['url']))
        refs.extend(('album',a['url']) for a in photos[pid] if a['status']=='active')
        w=remote.get(pid,{})
        state='KEEP' if refs else 'CHECK_EXISTING' if not w or kind!='place' or photos[pid] or 'image_url' in x.get('locked_fields_json','') else 'MISSING'
        if refs and all('unsplash' in str(z[1]) or '.svg' in str(z[1]) for z in refs):state='CHECK_EXISTING'
        lat,lng=x.get('lat'),x.get('lng')
        pin='NA'
        if kind!='specialty':
            if (lat,lng) in [(21.90088,106.4649),(21.3298,105.11764)]:pin='disputed'
            elif lat is None or lng is None:pin='missing'
            elif not (6<lat<24 and 101<lng<118) or (lat,lng)==(provinces[i]['lat'],provinces[i]['lng']):pin='invalid'
            elif not contains(bounds[i],lng,lat):pin='outside'
            elif repeat[lat,lng]>1:pin='shared'
            elif x['coord_status']!='verified':pin='approximate'
            else:pin='catalog'
            if areas.get(code,{}).get('current_destination_id')!=i:pin='area'
        out.append(dict(kind=kind,id=pid,name=name,province=provinces[i]['name'],did=i,former=code,category=x.get('category') or x.get('food_role') or kind,
            image=state,refs=encode(refs),web='same' if w and w.get('name')==name else 'name differs' if w else 'not returned' if i in web and kind=='place' else 'unknown',
            webLat=w.get('lat'),webLng=w.get('lng'),pin=pin,lat=lat,lng=lng,address=x.get('address'),locks=x.get('locked_fields_json','[]'),
            source=x.get('coord_source') or x.get('source_url'),access='NA' if kind=='specialty' else 'unconfirmed'))
    return out
def report(db,root,r,stage):
    rows=scan(db,root)
    export(r/(stage+'.csv'),rows)
    for tag in ['KEEP','MISSING','CHECK_EXISTING']:
        items=[x for x in rows if x['image']==tag]
        if items:export(r/(stage+'-'+tag+'.csv'),items)
    groups=[]
    for a in list(db.execute("select id,name,'' code from destinations"))+list(db.execute("select current_destination_id,former_name,old_code from admin_unit_mappings")):
        for k in ['place','venue','specialty']:
            ss=[x for x in rows if x['kind']==k and x['did']==a[0] and (not a[2] or a[2]==x['former'])]
            groups.append(dict(area=a[1],code=a[2],kind=k,n=len(ss),**{v:sum(v in [x['image'],x['pin']] for x in ss) for v in ['KEEP','MISSING','CHECK_EXISTING','catalog','missing','outside','shared','disputed','invalid','approximate']}))
    export(r/('coverage-'+stage+'.csv'),groups)
    export(r/('review-'+stage+'.csv'),[x for x in rows if x['pin'] not in ['NA','catalog'] or x['image']!='KEEP'])
    for key in ['image','pin','web']:print(key,collections.Counter(x[key] for x in rows))
if __name__=='__main__':
    root,r,stage=sys.argv[1:]
    report(read(Path(root)/'work.db'),Path(root),Path(r),stage)
