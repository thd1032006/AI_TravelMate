"""Build a reviewable offline SQLite delta. Test both variants twice in RAM."""
import argparse
import sqlite3
from catalog import Path, build, read, encode, norm

def quote(value):
    if value is None:
        return "NULL"
    if isinstance(value, (int, float)):
        return str(value)
    return "'" + value.replace("'", "''") + "'"

def match(fields):
    return ' AND '.join(f'{k} IS {quote(v)}' for k,v in fields.items())

def render(db, changes):
    statements = []
    parents = {}
    for change in changes:
        t, key, data = change['table'], change['key'], change['after']
        old = change['before']
        guard = []
        area = {**(old or {}), **data}
        if t != 'specialty_venues':
            did = area['destination_id']
            mapping = dict(current_destination_id=did, old_code=area['former_province_code'], former_name=area.get('former_province') or db.execute(
                'SELECT former_name FROM admin_unit_mappings WHERE old_code=?',(area['former_province_code'],)).fetchone()[0])
            guard.append(f'EXISTS (SELECT 1 FROM destinations WHERE id={did} AND is_active=1)')
            guard.append('EXISTS (SELECT 1 FROM admin_unit_mappings WHERE '+match(mapping)+')')
        if old:
            assert t=='candidate_places'
            guard.append(match({**key, **old, 'is_active':1}))
            guard.append("record_origin IN ('existing','added_2026','added_verified')")
            guard.append("""locked_fields_json IN ('[]','["image_url"]')""")
            update = ', '.join(k+'='+quote(v) for k,v in data.items())
            statement = 'UPDATE candidate_places SET '+update+' WHERE '+' AND '.join(guard)
        else:
            if t == 'specialty_venues':
                for pk in key.values():
                    table, fields = parents[pk]
                    guard.append('EXISTS (SELECT 1 FROM '+table+' WHERE '+match(fields)+')')
            else:
                assert t in ('regional_specialties','dining_venues')
                columns = ['destination_id','name'] + (['address'] if 'address' in data else [])
                guard.append(f'NOT EXISTS (SELECT 1 FROM {t} WHERE '+match({k:data[k] for k in columns})+')')
                for row in db.execute(f'SELECT * FROM {t} WHERE destination_id=?',(did,)):
                    if all(norm(row[k] or '') == norm(data[k]) for k in columns[1:]):
                        raise ValueError('Review possible duplicate before export')
                parents[next(iter(key.values()))] = (t, {**key, **data, 'is_active':1})
            fields = {**key, **data}
            statement = (f"INSERT INTO {t} ({','.join(fields)}) SELECT "+','.join(map(quote, fields.values()))+
                         ' WHERE '+' AND '.join(guard)+' ON CONFLICT('+','.join(key)+') DO NOTHING')
        statements.append(statement+';')
    return ('-- Travel Trip offline staging only. Review source snapshot, locks, duplicates and evidence first.\n'
            '-- Stop on error. Check row counts after every batch. Never overwrite a live DB with the snapshot.\n'
            'PRAGMA foreign_keys=ON;\n'+''.join('BEGIN IMMEDIATE;\n'+'\n'.join(statements[i:i+12])+'\nCOMMIT;\n'
            for i in range(0,len(statements),12)))

def main():
    p = argparse.ArgumentParser()
    p.add_argument('root',type=Path)
    p.add_argument('output',type=Path)
    args = p.parse_args()
    original = read(args.root/'before.db')
    work = read(args.root/'work.db')
    for mode in ['direct','full']:
        changes = [c for c in build(original) if mode=='full' or c['confidence']=='direct']
        sql = render(original,changes)
        test = sqlite3.connect(':memory:')
        test.row_factory = sqlite3.Row
        original.backup(test)
        for count in [len(changes),0]:
            before = test.total_changes
            test.executescript(sql)
            if test.total_changes-before!=count or list(test.execute('PRAGMA foreign_key_check')):
                raise ValueError('Delta mismatch')
        for c in changes:
            q = 'SELECT * FROM '+c['table']+' WHERE '+match(c['key'])
            for db in [test,work]:
                row = db.execute(q).fetchone()
                if not row or any(row[k]!=v for k,v in c['after'].items()):
                    raise ValueError(c['key'])
        test.close()
        (args.output/(mode+'.sql')).write_text(sql,encoding='utf8')
        (args.output/(mode+'.jsonl')).write_text(''.join(encode(c)+'\n' for c in changes),encoding='utf8')
        print(mode,len(changes),'repeat 0')

if __name__=='__main__':
    main()
