"""Local-only travel catalog import. Python 3.10+, standard library."""
import argparse, csv, hashlib, json, os, re, sqlite3, tempfile, time, unicodedata
from pathlib import Path
from datetime import datetime
from urllib.parse import urlsplit

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
CHECK = '2026-12-23'
JOLLIBEE = 'https://help.jollibee.com.vn/hc/vi/articles/14378093877775-Danh-s%C3%A1ch-c%E1%BB%ADa-h%C3%A0ng'
XINMAN = 'https://nongthon.vietnamtourism.gov.vn/ha-giang-xin-man-khoi-day-tiem-nang-phat-trien-du-lich/'
CAN = 'https://canthotourism.vn/vi/'
INTERNAL = 'database/province-details-2026.json'
MENU = {'hmong': ['Phở Tráng Kìm', 'Thắng cố', 'Mèn mén'], 'hoang-minh': ['Bánh canh Trảng Bàng'],
        'cay-nhan': ['Bún nước lèo Sóc Trăng'], 'a-khanh': ['Bánh xèo Sóc Trăng'], '68': ['Bánh xèo Sóc Trăng']}
DIGEST = {'venues': 'ff082203db56c8838a429de6efdea3709b23892087b4c4e86b0a389be13189be',
          'specialties': 'ff825e726fc4412a59f98a232eb9917aa53a91220a0419a9a12a8facf43bb1a2'}


def records(group):
    content = (HERE / (group+'.psv')).read_text(encoding='utf-8-sig').strip()
    if hashlib.sha256(content.encode()).hexdigest() != DIGEST[group]:
        raise ValueError('Evidence changed. Review sources before updating digest.')
    return csv.DictReader(content.splitlines(), delimiter='|')


def norm(name):
    return re.sub('[^a-z0-9]+', ' ', unicodedata.normalize('NFD', name.lower().replace('đ','d'))
                  .encode('ascii','ignore').decode()).strip()


def encode(item):
    return json.dumps(item, ensure_ascii=False, separators=(',',':'))


def read(path):
    db = sqlite3.connect(path.resolve(strict=True).as_uri()+'?mode=ro', uri=True)
    db.row_factory = sqlite3.Row
    return db


def backup(src, target):
    target.touch(exist_ok=False)
    d = sqlite3.connect(target)
    s = read(src)
    try:
        s.backup(d)
        if d.execute('pragma integrity_check').fetchone()[0] != 'ok':
            raise RuntimeError('Snapshot integrity check failed')
    finally:
        d.close()
        s.close()


def build(db):
    areas = {x['old_code']:dict(x) for x in db.execute('select * from admin_unit_mappings')}
    if len(areas) != 63:
        raise ValueError('Expected 63 area mappings')
    details = json.loads((ROOT/INTERNAL).read_text(encoding='utf8'))
    changes = []
    def emit(table, key, fields, url, reason, before=None):
        changes.append(dict(table=table, key=key, before=before, after=fields, source=url,
                            checked=CHECK, effective=None, confidence='editorial' if url.startswith(INTERNAL) else 'direct',
                            revisit='2027-01-22' if table=='dining_venues' else '2027-03-23', reason=reason))

    def area(code):
        m = areas[code]
        return dict(destination_id=m['current_destination_id'],former_province=m['former_name'],former_province_code=code)

    dishes = {}
    def dish(code, name, role, url, provider):
        name = unicodedata.normalize('NFC', name)
        sid = 'spec:tt:'+code+':'+norm(name).replace(' ','-')
        if sid not in dishes:
            values = dict(**area(code),name=name,food_role=role,meal_slots_json='[]',source_name=provider,
                          source_url=None if url.startswith(INTERNAL) else url,checked_at=CHECK)
            emit('regional_specialties',dict(specialty_id=sid),values,url,'Tên món và vùng, không suy ra giá, giờ hoặc chế độ ăn')
            dishes[sid] = values
        return sid

    for row in records('specialties'):
        code = row.pop('code')
        province = areas[code]['current_name']
        for role,names in row.items():
            for name in filter(None,names.split(',')):
                found = [i for i,c in enumerate(details[province]['cuisine']) if name in c['name']]
                if not found:
                    raise ValueError(name)
                dish(code,name,role,f'{INTERNAL}#/{province}/cuisine/{found[0]}','Travel Trip · danh mục biên tập, chưa đối soát ngoài')
    for row in records('venues'):
        code, slug, name, address, hours, coords, src = row.values()
        vid = 'venue:tt:'+slug
        url = JOLLIBEE if src=='jb' else src if src.startswith('https://') else 'https://'+src+'.muongthanh.com/'
        provider = urlsplit(url).hostname
        if not provider or not address or not name:
            raise ValueError(slug)
        # Hours are local publication windows, not promises for a specific date.
        slots, spans = [], []
        if hours:
            start,end = hours.split('-')
            for clock in [start,end]:
                datetime.strptime(clock,'%H:%M')
            spans = [dict(open=start,close=end)]
            for slot,when in [('breakfast','07:30'),('lunch','12:00'),('dinner','18:30')]:
                if start<=when<end:
                    slots.append(slot)
        lat,lng = map(float,coords.split(',')) if coords else (None,None)
        fields = dict(**area(code), name=name,address=address,lat=lat,lng=lng,coord_status='verified' if coords else 'missing',
                      opening_hours=hours.replace('-',' - ') or None,hours_json=encode(spans),
                      hours_verified=int(bool(hours) and end!='23:59'),meal_slots_json=encode(slots),
                      dietary_tags_json=encode(['vegetarian_friendly'] if slug in ['thien-tam','hoang-lam'] else []),
                      open_status='unknown', source_name=provider,source_url=url,checked_at=CHECK)
        emit('dining_venues',dict(venue_id=vid),fields,url,'Cơ sở và địa chỉ công bố, khung bữa suy từ giờ, không xác nhận đang mở')
        for item in MENU.get(slug, []):
            sid = dish(code,item,'main_meal',url,provider)
            emit('specialty_venues',dict(specialty_id=sid,venue_id=vid),{},url,'Món được cơ sở hoặc cổng du lịch nêu rõ')

    for slug,title in [('thao-nguyen-suoi-thau-va-thac-tien-deo-gio','Thảo nguyên Suôi Thầu và Thác Tiên – Đèo Gió (Xín Mần)'),
                       ('bai-da-co-nam-dan-va-cho-phien-coc-pai','Bãi đá cổ Nấm Dẩn và Chợ phiên Cốc Pài (Xín Mần)')]:
        emit('candidate_places',dict(place_id='poi:3:att26:'+slug),
             dict(former_province='Hà Giang',former_province_code='02',field_sources_json=encode({'former_province_code':XINMAN})),
             XINMAN,'Xín Mần nằm trong Hà Giang cũ',dict(name=title,destination_id=3,former_province_code='08',former_province='Tuyên Quang',field_sources_json='{}'))
    for pid,title,slug,lat,lng in [('khu-di-tich-tam-vu','Tầm Vu','tamvu',9.913092,105.699420),
                                    ('di-tich-chien-thang-chuong-thien','Chương Thiện','ditichchuongthien',9.793075,105.478886)]:
        url = CAN+slug
        emit('candidate_places',dict(place_id='poi:cantho:'+pid),
             dict(lat=lat,lng=lng,coord_status='verified',coord_source=url,field_sources_json=encode({'lat':url,'lng':url})),
             url,'Điểm tham chiếu bản đồ du lịch Cần Thơ, không xác nhận cổng vào',
             dict(destination_id=33,former_province_code='93',name='Khu di tích Chiến thắng '+title,
                  lat=None,lng=None,coord_status='missing',coord_source=None,field_sources_json='{}'))
    for pid,title,code,slug,lat,lng in [
        ('poi:3:att:8','Thác Khuổi Nhi','08','khuoinhi',22.495999,105.361509),
        ('poi:3:att:9','Thác Mơ','08','thacmo',22.353602,105.419230),
        ('poi:tuyenquang:thanh-nha-mac-tuyen-quang','Thành nhà Mạc Tuyên Quang','08','thanhnhamac',21.819194,105.214949),
        ('poi:8:att:3','Không gian văn hóa trà Tân Cương','19','tancuong',21.539175,105.764602),
        ('poi:8:att:13','Đền Đuổm','19','denduom',21.754912,105.708168)]:
        url = ('https://mytuyenquang.vn/vi/' if code=='08' else 'https://mythainguyen.vn/vi/')+slug
        fields = dict(lat=lat,lng=lng,coord_status='verified',coord_source=url)
        before = dict(destination_id=area(code)['destination_id'],former_province_code=code,name=title,
                      lat=None,lng=None,coord_status='missing',coord_source=None,field_sources_json='{}')
        if code=='08':
            fields['recommended_duration_min']=120
            before['recommended_duration_min']=None
        fields['field_sources_json']=encode({k:url for k in fields})
        emit('candidate_places',dict(place_id=pid),fields,url,'Điểm tham chiếu do cổng du lịch công bố, chưa xác nhận cổng vào',before)
    return changes


def apply_row(db,c):
    table,key,fields = c['table'],c['key'],c['after']
    where = ' AND '.join(k+'=?' for k in key)
    row = db.execute(f'SELECT * FROM {table} WHERE {where}',tuple(key.values())).fetchone()
    if row and all(row[k]==v for k,v in fields.items()):
        return 'same' if 'is_active' not in row.keys() or row['is_active'] else 'inactive'
    if c['before']:
        if not row or not row['is_active'] or row['record_origin'] not in ('existing','added_2026','added_verified'):
            return 'locked/missing'
        locks=json.loads(row['locked_fields_json'] or '[]')
        if not isinstance(locks,list) or set(locks).difference({'image_url'}):
            return 'locked'
        if any(row[k]!=v for k,v in c['before'].items()):
            return 'conflict'
        db.execute('UPDATE candidate_places SET '+','.join(k+'=?' for k in fields)+' WHERE '+where,(*fields.values(),*key.values()))
    else:
        if row:
            return 'conflict'
        if 'name' in fields:
            for other in db.execute(f'SELECT * FROM {table} WHERE destination_id=?',(fields['destination_id'],)):
                if norm(other['name']) == norm(fields['name']) and ('address' not in fields or norm(other['address'])==norm(fields['address'])):
                    return 'duplicate'
        data = {**key,**fields}
        db.execute(f"INSERT INTO {table} ({','.join(data)}) VALUES ({','.join('?' for k in data)})",tuple(data.values()))
    return 'applied'


def main():
    p = argparse.ArgumentParser()
    p.add_argument('folder',type=Path)
    p.add_argument('--init',action='store_true')
    p.add_argument('--apply',action='store_true')
    p.add_argument('--direct-only',action='store_true',help='Skip editorial-only specialties')
    p.add_argument('--restore-copy',action='store_true',help='Restore snapshot into a fresh file, never overwrite any database')
    p.add_argument('--province',type=int,nargs='+')
    p.add_argument('--group',choices=['candidate_places','regional_specialties','dining_venues','specialty_venues'])
    p.add_argument('--fail-at',type=int)
    args = p.parse_args()
    os.environ.update(TURSO_DATABASE_URL='',TURSO_AUTH_TOKEN='')
    root = args.folder.resolve()
    temp = Path(tempfile.gettempdir()).resolve()
    if root.parent!=temp or not root.name.startswith('trip-audit-') or root.is_symlink():
        raise ValueError('Only isolated trip-audit-* folders under TEMP')
    if args.init:
        root.mkdir()
        backup(ROOT/'database/travelmate.db', root/'before.db')
        backup(root/'before.db',root/'work.db')
    file = root/'work.db'
    if file.resolve()!=file or file.stat().st_nlink!=1 or not (root/'before.db').is_file():
        raise ValueError('Unsafe target')
    if args.restore_copy:
        target = root/('restored-'+str(time.time_ns())+'.db')
        backup(root/'before.db',target)
        print('Restored:',target.name)
        return
    lock = root/'import.lock'
    lock.touch(exist_ok=False)
    try:
        if args.apply:
            backup(file,root/(str(time.time_ns())+'.db'))
        db = sqlite3.connect(file.as_uri()+'?mode=rw',uri=True) if args.apply else sqlite3.connect(':memory:')
        if not args.apply:
            read(file).backup(db)
        db.row_factory = sqlite3.Row
        if args.apply and Path(db.execute('pragma database_list').fetchone()[2]).resolve()!=file:
            raise ValueError('Target mismatch')
        db.execute('pragma foreign_keys=on')
        changes = build(db)
        parents = {next(iter(c['key'].values())):c['after'] for c in changes if c['table'] in ('regional_specialties','dining_venues')}
        ids = {c['key']['venue_id']:c['after']['destination_id'] for c in changes if c['table']=='dining_venues'}
        stats = {}
        blocked = set()
        with (root/('progress.jsonl' if args.apply else 'preview.jsonl')).open('a' if args.apply else 'w',encoding='utf8') as log:
            for i in range(0,len(changes),12):
                pending = []
                with db:
                    db.execute('begin immediate')
                    for j,c in enumerate(changes[i:i+12],i+1):
                        if args.direct_only and c['confidence']!='direct':
                            continue
                        did = c['after'].get('destination_id') or (c['before'] or {}).get('destination_id') or ids.get(c['key'].get('venue_id'))
                        if (args.province and did not in args.province) or (args.group and args.group!=c['table']):
                            continue
                        if not db.execute('select 1 from destinations where id=? and is_active=1',(did,)).fetchone():
                            raise ValueError('Inactive destination')
                        if args.fail_at==j:
                            raise RuntimeError('Simulated interruption')
                        deps = blocked.intersection(c['key'].values())
                        if c['table']=='specialty_venues':
                            for k,t in [('specialty_id','regional_specialties'),('venue_id','dining_venues')]:
                                parent = parents[c['key'][k]]
                                item = db.execute(f'SELECT * FROM {t} WHERE {k}=?',(c['key'][k],)).fetchone()
                                if not item or not item['is_active'] or any(item[a]!=b for a,b in parent.items()):
                                    deps.add(c['key'][k])
                        result = 'dependency' if deps else apply_row(db,c)
                        if result not in ('applied','same'):
                            if c['table']!='specialty_venues': blocked.update(c['key'].values())
                            print(c['key'],result)
                        stats[result] = stats.get(result,0)+1
                        pending.append(encode(dict(id=c['key'],result=result)))
                if pending:
                    log.write('\n'.join(pending)+'\n')
                    log.flush()
        print('apply' if args.apply else 'preview',stats)
        db.close()
    finally:
        lock.unlink()


if __name__=='__main__':
    main()
