"""Build the offline USDA indexes. Run from the repo root with the original two CSV ZIPs."""
import csv, gzip, io, json, sys, zipfile

def rows(path, name):
    with zipfile.ZipFile(path) as archive:
        file = next(n for n in archive.namelist() if n.endswith('/' + name + '.csv'))
        with archive.open(file) as f:
            reader = csv.reader(io.TextIOWrapper(f,encoding='utf-8-sig',newline=''))
            next(reader)
            yield from reader

def clean(name):
    return ' '.join(name.split()).strip(', ')[:110]

def catalog(path, branded):
    names = {r[0]: clean(r[2]) for r in rows(path,'food')}
    products = {}
    if branded:
        for r in rows(path,'branded_food'):
            code = r[4].strip().lstrip('0')
            if not code.isdigit() or len(code)>14 or not names.get(r[0]): continue
            name = names[r[0]]
            if r[2] and r[2].lower() not in name.lower(): name = clean(r[2]) + ' · ' + name
            products[code] = (r[0],name.title() if name.isupper() else name, 'ml' if r[8].lower()=='ml' else 'g')
        del names
    else:
        products = {k:(k,name,'g') for k,name in names.items()}
    nutrients = {item[0]:[None,0,0,0] for item in products.values()}
    keys = {'1008':0,'1003':1,'1005':2,'1004':3}
    for r in rows(path,'food_nutrient'):
        if r[2] in keys and r[1] in nutrients and r[3]:
            v = round(float(r[3]),1)
            if 0<=v<=(1000 if r[2]=='1008' else 100):
                nutrients[r[1]][keys[r[2]]] = int(v) if int(v)==v else v
    buckets = [[] for _ in range(100)]
    for code,(key,name,unit) in sorted(products.items()):
        values = nutrients[key]
        if values[0] is None: continue
        line = '\t'.join([code,name,unit,*map(str,values)])
        buckets[int(code)%100 if branded else 0].append(line)
    print(path,sum(map(len,buckets)),flush=True)
    if branded:
        offsets=[0]
        with open('assets/products.bin','wb') as f:
            for bucket in buckets:
                f.write(gzip.compress('\n'.join(bucket).encode(),compresslevel=6,mtime=0))
                offsets.append(f.tell())
        with open('src/offsets.json','w') as f: json.dump(offsets,f)
    else:
        with open('src/foods.json','w') as f: json.dump(buckets[0],f,ensure_ascii=False)

if __name__=='__main__':
    catalog(sys.argv[1],False)
    catalog(sys.argv[2],True)
