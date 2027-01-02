"""يبحث عن صورة مقترحة لكل منتج بلا صورة. لا يغيّر قاعدة البيانات: الموافقة من review-images.html"""
import csv, hashlib, json, os, re, time, urllib.parse, urllib.request
from ddgs import DDGS

API = "https://firestore.googleapis.com/v1/projects/dheeb-brothers/databases/(default)/documents/"
KEY = "AIzaSyDlT3aXjE7Bg6a2gx4YSGH61ybW0sdQS2g"   # مفتاح الموقع العام نفسه
OUT, FOLDER = "image_suggestions.json", "images/auto"
LIMIT = int(os.environ.get("LIMIT") or 300)

def products_with_images():
    done, token = set(), ""
    try:
        while True:
            url = f"{API}product_overrides?pageSize=300&key={KEY}" + (f"&pageToken={urllib.parse.quote(token)}" if token else "")
            data = json.load(urllib.request.urlopen(url, timeout=30))
            for d in data.get("documents", []):
                f = d.get("fields", {})
                name = f.get("productName", {}).get("stringValue") or urllib.parse.unquote(d["name"].split("/")[-1])
                if f.get("imageUrl", {}).get("stringValue"):
                    done.add(name)
            token = data.get("nextPageToken", "")
            if not token:
                return done
    except Exception as e:
        print("تعذرت قراءة الصور الموجودة:", e)
        return done

def words(text):
    text = re.sub("[\u064b-\u0652\u0640]", "", text.lower())
    text = text.translate(str.maketrans("أإآةى", "اااهي"))
    return [w[2:] if w.startswith("ال") and len(w) > 4 else w for w in re.findall(r"[^\W\d_]{3,}", text)]

def relevant(name, title):
    # النتيجة مقبولة فقط إذا عنوانها فيه كلمتين من اسم المنتج (أو كلمة إذا الاسم كلمة وحدة)
    want, have = set(words(name)), set(words(title))
    return bool(want) and len(want & have) >= min(2, len(want))

def download(url, path):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=20) as r:
        data = r.read(3_000_000)
    if not (data[:3] == b"\xff\xd8\xff" or data[:8] == b"\x89PNG\r\n\x1a\n" or data[8:12] == b"WEBP"):
        raise ValueError("ليست صورة")
    with open(path, "wb") as f:
        f.write(data)

def main():
    os.makedirs(FOLDER, exist_ok=True)
    found = json.load(open(OUT, encoding="utf-8")) if os.path.exists(OUT) else {}
    rows = list(csv.reader(open("products.csv", encoding="utf-8-sig")))[1:]
    have = products_with_images()
    todo = [r[0].strip() for r in rows if len(r) >= 5 and r[0] != "اسم المادة" and r[3] != "التصنيف الرئيسي"]
    cat, kind = os.environ.get("CATEGORY") or "الكل", (os.environ.get("KIND") or "").strip()
    group = {r[0].strip() for r in rows if len(r) >= 5 and (cat == "الكل" or r[3].strip() == cat) and (not kind or r[4].strip() == kind)}
    todo = [n for n in todo if n in group]
    print("القسم:", cat, "| النوع:", kind or "الكل", "| منتجات المجموعة:", len(group))
    todo = [n for n in dict.fromkeys(todo) if n and n not in have and n not in found][:LIMIT]
    errors = 0
    misses = []  # منتجات ما إلها نتيجة مطابقة
    for i, name in enumerate(todo, 1):
        try:
            results = list(DDGS().images(name, region="xa-ar", safesearch="on", max_results=15))
            errors = 0
        except Exception as e:
            errors += 1
            print(i, name, "فشل البحث:", e)
            if errors >= 8:
                print("محرك البحث أوقفنا مؤقتاً. شغّل العملية لاحقاً.")
                break
            time.sleep(20)
            continue
        path = f"{FOLDER}/{hashlib.sha1(name.encode()).hexdigest()[:16]}.jpg"
        results = [r for r in results if relevant(name, r.get("title", ""))]
        if not results:
            print(i, name, "ما في نتيجة مطابقة")
            misses.append(name)
            if len(misses) >= 15:
                print("15 منتج ورا بعض بلا نتيجة، غالباً محرك البحث عم يرجّع عشوائي. شغّل لاحقاً.")
                misses = []
                break
        else:
            found.update(dict.fromkeys(misses, ""))  # لا تعيد البحث عنها كل مرة
            misses = []
        for item in results:
            try:
                download(item.get("thumbnail") or item["image"], path)
                found[name] = path
                print(i, name, "✓")
                break
            except Exception:
                pass
        with open(OUT, "w", encoding="utf-8") as f:
            json.dump(found, f, ensure_ascii=False, indent=1)
        time.sleep(3)
    found.update(dict.fromkeys(misses, ""))
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(found, f, ensure_ascii=False, indent=1)
    print("مجموع الصور المقترحة:", sum(1 for p in found.values() if p))

if __name__ == "__main__":
    main()
