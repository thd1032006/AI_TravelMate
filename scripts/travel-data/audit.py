"""Compare two isolated Travel Trip snapshots without writing to SQLite."""
import argparse, collections, csv, hashlib, json, re, math
from urllib.parse import urlsplit
from catalog import ROOT, Path, read, norm, build, encode

def export(path, rows):
    with path.open('w',encoding='utf-8-sig',newline='') as out:
        w = csv.DictWriter(out,fieldnames=rows[0].keys())
        w.writeheader()
        w.writerows(rows)

def inside(point,ring):
    x,y=point
    odd=False
    a,b=ring[-1][:2]
    for vertex in ring:
        c,d=vertex[:2]
        if (b>y)!=(d>y) and x < (c-a)*(y-b)/(d-b)+a:
            odd=not odd
        a,b=c,d
    return odd

def contains(polygons,x,y):
    return any(inside((x,y),poly[0]) and not any(inside((x,y),hole) for hole in poly[1:]) for poly in polygons)

def audit(db,stage,args):
    out=args.output
    after=stage=='after'
    issues=[]
    matrix=[]
    def issue(level,pk,problem,impact,action,source='SQLite',state='pending'):
        issues.append(dict(priority=level,id=pk,issue=problem,impact=impact,action=action,state=state,evidence=source))
    def rows(query):
        return [dict(x) for x in db.execute(query)]
    def scalar(sql):
        return db.execute(sql).fetchone()[0]
    geo=json.loads((ROOT/'public/vietnam-provinces.geojson').read_text(encoding='utf8'))
    boundaries={}
    for f in geo['features']:
        g=f['geometry']
        boundaries[int(f['properties']['destination_id'])]=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    provinces=rows('select * from destinations order by id')
    areas=rows('select * from admin_unit_mappings order by old_code')
    codes={(a['current_destination_id'],a['old_code']) for a in areas}
    tables={'candidate_places':'place_id','regional_specialties':'specialty_id','dining_venues':'venue_id'}
    groups={k:rows('select * from '+k) for k in tables}
    places={p['place_id']:p for p in groups['candidate_places']}
    photos=rows("select * from place_images where status='active'")
    links=rows('select l.*,s.destination_id,s.former_province_code,s.name,s.is_active*v.is_active as is_active,v.destination_id as vid from specialty_venues l join regional_specialties s using(specialty_id) join dining_venues v using(venue_id)')
    linked={l['venue_id'] for l in links if l['is_active']}
    for l in links:
        if l['destination_id']!=l['vid']:
            issue('P0',l['venue_id'],'Liên kết khác tỉnh','Sai thực đơn','Kiểm tra liên kết')
    valid_images=set()
    media=collections.Counter()
    probes=args.root/'probes.jsonl'
    probe={r['hash']:r for r in map(json.loads,probes.read_text().splitlines())} if probes.exists() else {}
    urls=collections.defaultdict(set)
    def image(url):
        if not url: return 'none'
        if url.startswith('/'):
            if url.startswith('/uploads/'):
                import io
                from PIL import Image
                record=db.execute('select data from uploaded_images where filename=?',(url[9:],)).fetchone()
                if record:
                    try:
                        with Image.open(io.BytesIO(record[0])) as im: im.verify()
                        return 'sqlite-decoded'
                    except Exception:return 'broken'
            file=(ROOT/'public'/urlsplit(url).path.lstrip('/')).resolve()
            if not file.is_relative_to(ROOT/'public') or not file.is_file():return 'missing'
            if file.suffix.lower()=='.svg':return 'svg'
            from PIL import Image
            try:
                with Image.open(file) as im:im.verify()
                return 'decoded'
            except Exception:return 'broken'
        result=probe.get(hashlib.sha256(url.encode()).hexdigest())
        return 'unchecked' if not result else str(result['status'])+' '+str(result.get('mime',''))
    for f in photos:
        pid=f['place_id']
        status=image(f['local_path'] or f['url'])
        media[status]+=1
        urls[f['sha256_hash'] or f['url']].add(pid)
        if pid not in places or f['destination_id']!=places[pid]['destination_id']:
            issue('P0',pid,'Ảnh khác tỉnh/mồ côi','Sai ảnh','Kiểm tra chủ thể','place_images')
        if status not in ('decoded','svg','sqlite-decoded') and not status.startswith('200 image/'):
            issue('P2',pid,'Ảnh '+status,'Chưa chứng minh tải được','Mở lại bản gốc, không xóa',f['url'])
        if f['is_verified_location'] and not f['is_illustration']:
            valid_images.add(pid)
        if not (f['author'] and f['license'] and f['source_url']):
            issue('P1',pid,'Thiếu metadata ảnh','Chưa đủ ghi công','Đối chiếu giấy phép',f['url'])
    for key,pids in urls.items():
        if len(pids)>1:issue('P1',' '.join(sorted(pids)),'Ảnh dùng chung','Có thể sai chủ thể','So ảnh',key)
    repeated=collections.defaultdict(list)
    centers={d['id']:(d['lat'],d['lng']) for d in provinces}
    for table,items in groups.items():
        seen=set()
        for p in items:
            pk=p[tables[table]]
            p['key']=(norm(p['name']),p['former_province_code'],norm(p.get('address') or ''))
            p['coord']=False
            p['inside']=False
            p['source']=bool(str(p.get('source_url') or p.get('coord_source') or '').startswith('https://'))
            p['visible']=bool(p['is_active'] and p['name'].strip() and p.get('open_status') not in ['closed','temp_closed'] and p['destination_id'] in centers)
            for k,v in p.items():
                if (k.endswith('_json') or k in ('tags','aliases','meal_slots','dietary_tags')) and v:
                    try: json.loads(v)
                    except ValueError: issue('P1',pk,'JSON lỗi '+k,'Mất bộ lọc','Sửa cấu trúc')
            if not p['is_active']:continue
            if p['key'] in seen:issue('P1',pk,'Có thể trùng','Lặp lịch','Đối chiếu ID, địa chỉ và tọa độ')
            seen.add(p['key'])
            if (p['destination_id'],p['former_province_code']) not in codes:issue('P0',pk,'Mã sai','Lọc vùng sai','Đối chiếu ánh xạ')
            if re.search('�|Ã¡|á»|Ä‘',p['name']):issue('P1',pk,'Lỗi mã hóa','Khó tìm','Kiểm tra Unicode')
            if p.get('coord_status')=='verified':
                x,y=p['lng'],p['lat']
                p['coord']=bool(x and y and 101<x<118 and 6<y<24)
                p['inside']=p['coord'] and contains(boundaries[p['destination_id']],x,y)
                if not p['inside']:issue('P0',pk,'Ngoài polygon hoặc tọa độ lỗi','Rủi ro chỉ đường','Kiểm tra cả đảo và biên giản lược',f'public/vietnam-provinces.geojson {y},{x}')
                repeated[y,x].append(pk)
                if (y,x)==centers[p['destination_id']]:issue('P0',pk,'Trùng tâm tỉnh','Sai điểm đến','Đối chiếu địa chỉ')
            elif 'coord_status' in p:issue('P1',pk,'Thiếu tọa độ xác minh','Không đủ định tuyến','Kiểm tra điểm con hoặc cổng vào',p.get('source_url') or table)
            if table=='candidate_places' and p['image_verified'] and not (p['image_license'] and p['image_attribution'] and p['image_source_url']):
                issue('P1',pk,'Cờ ảnh thiếu chứng từ trong candidate_places','Kiểm tra trước khi tái sử dụng','Đối chiếu place_images hoặc quyền ảnh quản trị')
            if table=='candidate_places' and pk not in valid_images and not p['image_verified']:
                issue('P2',pk,'Thiếu ảnh gắn cờ đúng điểm','Cần ảnh minh họa','Tìm ảnh có giấy phép')
            if table=='regional_specialties' and not p['source']:
                issue('P2',pk,'Thiếu nguồn công khai cho món','Nội dung biên tập','Đối chiếu cổng du lịch hoặc thực đơn',p.get('source_name') or table)
            if table=='dining_venues' and not p['price_verified']:
                issue('P1',pk,'Thiếu giá theo suất/người','Không tính trọn ngân sách','Kiểm tra thực đơn có ngày và đơn vị',p.get('source_url') or table)
            if table=='dining_venues' and pk not in linked:
                issue('P1',pk,'Thiếu liên kết thực đơn','Chưa gắn món','Xem thực đơn chi nhánh',p['source_url'])
            for lo,hi in [('price_min_vnd','price_max_vnd'),('typical_price_min','typical_price_max'),('avg_cost_vnd','avg_cost_vnd')]:
                if (p.get(lo) or 0)<0 or (p.get(hi) is not None and p[hi]<(p.get(lo) or 0)):
                    issue('P0',pk,'Giá lỗi','Sai ngân sách','Kiểm tra VND')
            if table=='dining_venues':
                for span in json.loads(p['hours_json'] or '[]'):
                    if not all(re.fullmatch(r'([01]\d|2[0-3]):[0-5]\d',span.get(t,'')) for t in ('open','close')):
                        issue('P1',pk,'Sai giờ','Sai bữa','Kiểm tra khung giờ')
                if p['venue_id'].startswith('venue:tt:') and not p['hours_verified']:
                    issue('P1',pk,'Chưa rõ giờ hoặc mốc 23:59','Có thể là giờ mặc định','Liên hệ trước',p['source_url'])
    for k,v in repeated.items():
        if len(v)>1:issue('P1',' '.join(v),'Trùng điểm','Có thể là quần thể','Kiểm tra từng cổng',str(k))
    for p in provinces:
        for f in ['attractions','cuisine','sections','highlights','travel_tips','articles','tourism_types']:
            if p[f] and p[f].strip().startswith(('[','{')):
                try:json.loads(p[f])
                except ValueError:issue('P1',p['name'],'JSON lỗi '+f,'Mất nội dung','Kiểm tra cấu trúc')
    # Geographic screening only. Each anchor has its own neighbourhood, so areas may overlap.
    def nearby(a,b):
        dy=math.radians(a['lat']-b['lat'])
        dx=math.radians(a['lng']-b['lng'])
        h=math.sin(dy/2)**2+math.cos(math.radians(a['lat']))*math.cos(math.radians(b['lat']))*math.sin(dx/2)**2
        return 12742*math.asin(math.sqrt(h))<=args.radius
    neighbourhoods=[]
    needs=[]
    types=[x['code'] for x in rows('select * from tourism_types')]
    groups['specialty_venues']=links
    for d in provinces:
        did=d['id']
        for reg in [None]+[a for a in areas if a['current_destination_id']==did]:
            code=reg['old_code'] if reg else ''
            ident=d['name']+('/'+reg['former_name'] if reg else '')
            for table,items in groups.items():
                subset=[p for p in items if p['destination_id']==did and (not code or code==p['former_province_code'])]
                active=[p for p in subset if p['is_active']]
                visible=[p for p in active if p.get('visible',True)]
                num=len(active)
                def ratio(n):return f'{n}/{num}'
                isvenue=table=='dining_venues'
                isplace=table=='candidate_places'
                linked_count=sum(p.get('venue_id') in linked for p in visible)
                ready=[p for p in visible if p.get('inside') and (isplace and p['category'] in ('tham_quan','vui_choi') and p['avg_duration_min']>0 or isvenue and p['hours_verified'] and p['address'])]
                meals={s:sum(s in json.loads(p['meal_slots_json']) for p in ready) if isvenue else '' for s in ['breakfast','lunch','dinner']}
                verified=sum(p.get('coord',False) for p in active)
                matrix.append(dict(id=did,province=d['name'],admin=d['admin_code'],region=d['region'],old_code=code,former=reg['former_name'] if reg else '',
                    group=table,raw=len(subset),active=num,unique=len({p.get('key',(p.get('specialty_id'),p.get('venue_id'))) for p in active}),
                    visible=len(visible),verified_coords=ratio(verified) if isplace or isvenue else '',inside=sum(p.get('inside',False) for p in active) if isplace or isvenue else '',
                    photo_table=ratio(sum(p['place_id'] in valid_images for p in active)) if isplace else '',
                    photo_union=ratio(sum(bool(p['image_verified'] and p['image_url']) or p['place_id'] in valid_images for p in active)) if isplace else '',
                    source_url=ratio(sum(p.get('source',False) for p in active)) if table!='specialty_venues' else '',
                    linked=linked_count if isvenue else '',ready=len(ready) if isplace or isvenue else '',
                    price_verified=sum(p.get('price_verified',0) for p in active),hours_verified=sum(p.get('hours_verified',0) for p in active),**meals))
                if isplace:
                    diners=[v for v in groups['dining_venues'] if v['visible'] and v['destination_id']==did and
                            (not code or code==v['former_province_code']) and v['inside'] and v['hours_verified'] and v['address']]
                    tags=[norm(p['tags'] or '') for p in visible]
                    signals={'family':'gia dinh|tre em|tre nho','indoors':'trong nha|ngay mua',
                             'elderly':'cao tuoi|nguoi gia','mobility':'xe lan|khuyet tat|han che di chuyen',
                             'night':'buoi toi|ban dem|cho dem','trekking':'trekking|di bo|leo nui'}
                    needs.append(dict(province=d['name'],old_code=code,former=reg['former_name'] if reg else '',
                        active=num,**{t:sum(t in str(p.get('tourism_types_json')) for p in visible) for t in types},
                        **{k:sum(bool(re.search(rx,s)) for s in tags) for k,rx in signals.items()},
                        ferry_flag=sum(bool(p['ferry_required']) for p in visible),
                        verified_venue_base=len(diners),veg_tag=sum('vegetarian' in str(v['dietary_tags_json']) for v in diners)))
                    if code:
                        for anchor in ready:
                            local=[v for v in diners if nearby(anchor,v)]
                            neighbourhoods.append(dict(province=d['name'],former=reg['former_name'],id=anchor['place_id'],
                                name=anchor['name'],km=args.radius,other_stops=sum(nearby(anchor,b) for b in ready)-1,
                                venues=len(local),**{s:sum(s in v['meal_slots_json'] for v in local) for s in meals}))
                count=len(ready) if isplace else sum(bool(p['address']) for p in visible) if isvenue else len(visible)
                threshold={'candidate_places':args.places,'regional_specialties':args.dishes,'dining_venues':args.venues,'specialty_venues':1}[table]
                if count<threshold:issue('P1',ident,table+f' {count}/{threshold}','Ít lựa chọn','Kiểm tra nguồn địa phương')
                if isvenue:
                    for slot,n in meals.items():
                        if n<args.meals:issue('P1',ident,slot+f' {n}/{args.meals}','Thiếu quán định vị được','Kiểm tra địa chỉ, giờ, khung bữa')
    export(out/f'coverage-{stage}.csv',matrix)
    export(out/f'needs-{stage}.csv',needs)
    if neighbourhoods:export(out/f'nearby-{stage}.csv',neighbourhoods)
    summary={'integrity':scalar('pragma integrity_check'),'fk':len(rows('pragma foreign_key_check')),
        'media':dict(media),'image_urls':len(urls),'locked':scalar("select count(*) from candidate_places where locked_fields_json!='[]'"),
        'place_images':len(photos),'photo_flags':dict(collections.Counter(image(p['image_url']) for p in places.values() if p['is_active'] and p['image_url'])),
        'totals':{t:scalar('select count(*) from '+t) for t in ['destinations','admin_units_2025','admin_unit_mappings','tourism_types','destination_tourism_types','enrichment_jobs','enrichment_queue','enrichment_locks','news','reviews','user_favorites','trips','trip_activities','community_trips','place_images',*groups]},
        'mismatched_reviews':scalar('select count(*) from reviews r join candidate_places p using(place_id) where r.destination_id<>p.destination_id'),
        'missing_parents':scalar('select count(*) from candidate_places c left join candidate_places p on c.parent_place_id=p.place_id where c.parent_place_id is not null and p.place_id is null'),
        'approved_reviews':scalar('select count(*) from reviews where is_approved=1'),
        'published_posts':scalar("select count(*) from community_trips where status='published'"),
        'published_news':scalar('select count(*) from news where is_published=1'),
        'categories':dict(collections.Counter(p['category'] for p in places.values() if p['is_active'])),
        'issue_counts':dict(collections.Counter(i['issue'].split(' ')[0] for i in issues))}
    details=json.loads((ROOT/'database/province-details-2026.json').read_text(encoding='utf8'))
    summary['json']={k:sum(len(v.get(k,[])) for v in details.values()) for k in ('attractions','cuisine','festivals','craftVillages')}
    (out/f'metrics-{stage}.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),encoding='utf8')
    if after:
        before=read(args.root/'before.db')
        applied=[]
        for c in build(before):
            query='select * from '+c['table']+' where '+' and '.join(k+'=?' for k in c['key'])
            original=before.execute(query,tuple(c['key'].values())).fetchone()
            actual=db.execute(query,tuple(c['key'].values())).fetchone()
            if not actual or any(actual[k]!=v for k,v in c['after'].items()):
                issue('P1',encode(c['key']),'Chưa nhập hoặc đã thay đổi','Lệch gói','Kiểm tra xung đột',c['source'])
            elif not original or any(original[k]!=v for k,v in c['after'].items()):
                applied.append(encode(c))
                if original:issue('P0',next(iter(c['key'].values())),c['reason'],'Định vị/lọc vùng',encode(c['after']),c['source'],'fixed')
        (out/'changes.jsonl').write_text('\n'.join(applied)+'\n',encoding='utf8')
        issue('P0','explore-suggestions','Sai cột description','Ẩn đặc sản','Đọc origin_story','api/routes/places.db.js','fixed')
        for key,url,reason in [
            ('Lý Sơn','candidate_places 15.38091,109.117459','Đảo Bé dùng chung ghim với Đảo Lớn, cần xác nhận bến'),
            ('poi:8:att:1','https://mythainguyen.vn/vi/honuicoc','Hồ Núi Cốc khác khu du lịch 21.580961,105.697135'),
            ('poi:3:att:17','https://mytuyenquang.vn/vi/thangcanhdongtien','Động Tiên khác quần thể Yên Phú 22.144343,104.977630'),
            ('poi:8:att:9','https://mythainguyen.vn/vi/hangphuonghoang','Hang trên núi khác điểm khu sinh thái'),
            ('poi:3:att:15','https://mytuyenquang.vn/vi/suoikhoangmylam','Trùng tiềm năng với poi:3:att:ext_6'),
            ('poi:8:att:ext_6','https://mythainguyen.vn/vi/thaihai','Trùng tên vùng, đã có tọa độ khác')]:
            issue('P0',key,reason,'Nguy cơ sai lối vào','Đối chiếu thực địa, không thay tự động',url)
        for key,problem,impact,action in [
            ('planner','Có thể giữ tên quán do AI tạo','Sai quán, giá','Đối chiếu ứng viên và thực đơn sau xử lý'),
            ('planner-map','Đường ô tô qua biển','Chỉ đường sai','Chặn đoạn đảo nhận diện được và hiện cảnh báo phà'),
            ('old-code','Tên vùng cũ trả cả tỉnh mới','Sai địa bàn','Lọc trước khi phân trang'),
        ]:
            issue('P0',key,problem,impact,action,'scripts/travel-data/verify.js hoặc tests/planner-map.test.js','fixed')
        for key in ['JBVN070','JBVN076','JBVN080']:
            from catalog import JOLLIBEE
            issue('P1',key,'Mốc đóng 1:30 không rõ','Nguy cơ gợi ý ăn đêm sai','Xác nhận trước khi nhập',JOLLIBEE)
        for d in provinces:
            did=d['id']
            for field,label in [('hours_verified','Giờ, lịch đóng cửa và giờ nhận khách cuối'),('price_verified','Giá vé và điều kiện miễn giảm')]:
                gaps=[p for p in places.values() if p['is_active'] and p['destination_id']==did and not p[field]]
                if gaps: issue('P1',d['name'],f'{label} chưa xác minh cho {len(gaps)} điểm','Lịch và ngân sách chưa trọn vẹn','Tra đơn vị vận hành','candidate_places.'+field)
        export(out/'issues.csv',issues)
        export(out/'needs-review.csv',[i for i in issues if i['state']=='pending'])

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('root',type=Path)
    p.add_argument('output',type=Path)
    for k,n in [('places',15),('dishes',5),('venues',6),('meals',2)]:p.add_argument('--'+k,type=int,default=n)
    p.add_argument('--radius',type=float,default=10)
    args=p.parse_args()
    args.output.mkdir(exist_ok=True,parents=True)
    for stage,file in [('before','before.db'),('after','work.db')]:
        audit(read(args.root/file),stage,args)
