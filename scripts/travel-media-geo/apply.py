"""Apply reviewed entries on an isolated local copy only, never on a running service."""
import sqlite3,tempfile,time
from datetime import datetime
from inventory import *
from PIL import Image
HERE=Path(__file__).resolve().parent
def update(db,root,p):
    pid=p['id']
    x=db.execute("SELECT * FROM candidate_places WHERE place_id=?",(pid,)).fetchone()
    if not x or not x['is_active'] or (x['name'],x['destination_id'],x['former_province_code'],x['address'])!=(p['name'],p['did'],p['former'],p['address']):
        return 'identity'
    v=next(z for z in scan(db,root) if z['id']==pid)
    locks=json.loads(x['locked_fields_json'] or '[]')
    if p['kind']=='photo':
        if x['image_url']==p['url'] and db.execute('SELECT 1 FROM place_images WHERE place_id=? AND sha256_hash=?',(pid,p['sha256'])).fetchone():return 'same'
        for src in [load(root/'web'/f"{p['did']}.json"),dict(db.execute('select attractions from destinations where id=?',(p['did'],)).fetchone())]:
            items=src['attractions']
            for item in (json.loads(items) if isinstance(items,str) else items):
                if isinstance(item,dict) and (item.get('image') or item.get('image_url')) and norm(p['name']) in norm(item.get('name','')):
                    return 'protected'
        if v['image']!='MISSING' or locks or any(x[k] for k in ['image_verified','image_license','image_attribution','image_source_url']):return 'protected'
        path=(ROOT/'public'/p['url'].lstrip('/')).resolve()
        if not path.is_relative_to(ROOT/'public/images/travel-20261223') or digest(path.read_bytes())!=p['sha256']:raise ValueError(pid)
        with Image.open(path) as im:im.verify()
        if db.execute("select 1 from place_images where place_id=? or url=? or sha256_hash=? or source_url=?",(pid,p['url'],p['sha256'],p['source'])).fetchone():return 'duplicate'
        album=[json.loads(line) for line in (root/'albums.jsonl').read_text().splitlines()]
        last=next((a for a in reversed(album) if a['id']==pid),None)
        if not last or abs(time.time()-datetime.fromisoformat(last['at']).timestamp())>900:return 'refresh-album'
        if last['count'] or any(a['count'] for a in album if a['id']==pid):return 'album'
        credit=p['author']+' · '+p['license']+' · Wikimedia Commons · JPEG tối ưu'
        db.execute('UPDATE candidate_places SET image_url=?,image_verified=1,image_source_url=?,image_attribution=?,image_license=? WHERE place_id=?',(p['url'],p['source'],credit,p['license'],pid))
        db.execute("""INSERT INTO place_images(place_id,destination_id,former_province_code,url,caption,author,license,license_url,attribution,
            source_name,source_url,is_verified_location,is_illustration,is_cover,width,height,sha256_hash,checked_at)
            VALUES(?,?,?,?,?,?,?,?,?,'Wikimedia Commons',?,1,0,1,?,?,?,?)""",
            (pid,p['did'],p['former'],p['url'],p['alt'],p['author'],p['license'],p['license_url'],credit,p['source'],p['width'],p['height'],p['sha256'],p['checked']))
    else:
        if (x['lat'],x['lng'],x['coord_source'])==(p['lat'],p['lng'],p['source']):return 'same'
        if set(locks)-{'image_url'} or x['record_origin'] not in ('existing','merged_former') or v['pin']!='missing' or x['coord_source'] or any(x[k]!=val for k,val in p['before'].items()):return 'protected'
        if v['webLat'] is not None or v['webLng'] is not None:return 'web-pin'
        if any(z.get('place_id')==pid and (z.get('lat') is not None or z.get('lng') is not None)
               for z in load(root/'web'/f"{p['did']}.json")['candidatePlaces']):return 'web-pin'
        refs=json.loads(x['field_sources_json'] or '{}')
        if set(refs)&{'lat','lng','coord_status'}:return 'protected'
        refs.update(lat=p['source'],lng=p['source'])
        db.execute("UPDATE candidate_places SET lat=?,lng=?,coord_status='verified',coord_source=?,field_sources_json=? WHERE place_id=?",(p['lat'],p['lng'],p['source'],encode(refs),pid))
        if next(z for z in scan(db,root) if z['id']==pid)['pin']!='catalog':raise ValueError(pid)
    return 'applied'
def main():
    a=argparse.ArgumentParser()
    a.add_argument('folder',type=Path)
    a.add_argument('--apply',action='store_true')
    a.add_argument('--race',action='store_true')
    a.add_argument('--kind',choices=['photo','point'])
    a.add_argument('--province',nargs='+',type=int)
    a.add_argument('--restore',action='store_true')
    options=a.parse_args()
    root=options.folder.resolve()
    dbfile=root/'work.db'
    if root.parent!=Path(tempfile.gettempdir()).resolve() or not root.name.startswith('trip-audit-') or dbfile.resolve()!=dbfile or dbfile.stat().st_nlink!=1:raise ValueError('Unsafe target')
    if options.restore:
        backup(root/'media-before.db',root/('rollback-'+str(time.time_ns())+'.db'))
        return
    lock=root/'import.lock'
    lock.touch(exist_ok=False)
    try:
        write=options.apply and not options.race
        if write:
            backup(dbfile,root/('media-before.db' if not (root/'media-before.db').exists() else 'media-'+str(time.time_ns())+'.db'))
        db=sqlite3.connect(dbfile.as_uri()+'?mode=rw',uri=True) if write else sqlite3.connect(':memory:')
        if not write:read(dbfile).backup(db)
        if write and Path(db.execute('pragma database_list').fetchone()[2]).resolve()!=dbfile:raise ValueError('target')
        db.row_factory=sqlite3.Row
        db.execute('pragma foreign_keys=on')
        for p in load(HERE/'changes.json'):
            if options.kind and p['kind']!=options.kind or options.province and p['did'] not in options.province:continue
            web=load(root/'web'/f"{p['did']}.json")
            if not any(x['place_id']==p['id'] and x['name']==p['name'] for x in web['candidatePlaces']):raise ValueError('Web identity mismatch')
            if write and abs(time.time()-datetime.fromisoformat(web['at']).timestamp())>900:raise ValueError('Refresh web snapshots first')
            with db:
                db.execute('BEGIN IMMEDIATE')
                if options.race and p['kind']=='photo':
                    db.execute("update candidate_places set image_url='/admin-test.jpg' where place_id=?",(p['id'],))
                result=update(db,root,p)
                if options.race and p['kind']=='photo' and result!='protected':raise ValueError('race')
            print(p['id'],result)
            if write:
                with (root/'media-progress.jsonl').open('a',encoding='utf8') as log:log.write(encode([p['id'],result])+'\n')
        if list(db.execute('pragma foreign_key_check')) or db.execute('pragma integrity_check').fetchone()[0]!='ok':raise ValueError('Integrity')
        db.close()
    finally:lock.unlink()
if __name__=='__main__':main()
