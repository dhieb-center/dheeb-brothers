import pandas as pd
import requests
from duckduckgo_search import DDGS
import time
import os
import base64
import json

# ⚠️ مفتاح ImgBB الخاص بك
IMGBB_API_KEY = "6d23416befb7bae71648bf72fcbfea8b"
PROGRESS_FILE = "progress.json"

def load_progress():
    if os.path.exists(PROGRESS_FILE):
        with open(PROGRESS_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    return {}

def save_progress(progress):
    with open(PROGRESS_FILE, 'w', encoding='utf-8') as f:
        json.dump(progress, f, ensure_ascii=False, indent=2)

def upload_to_imgbb(image_bytes):
    url = "https://api.imgbb.com/1/upload"
    payload = {"key": IMGBB_API_KEY, "image": base64.b64encode(image_bytes).decode('utf-8')}
    for attempt in range(3):
        try:
            res = requests.post(url, data=payload, timeout=30)
            data = res.json()
            if data.get('success'): return data['data']['url']
        except Exception: time.sleep(3)
    return None

def process_products():
    try:
        df = pd.read_csv('products.csv', header=None, names=['product_name'])
    except:
        print("❌ ما لقيت ملف products.csv، تأكد إنه بالصفحة الرئيسية للمشروع.")
        return

    progress = load_progress()
    
    for index, row in df.iterrows():
        product_name = str(row['product_name']).strip()
        if not product_name or product_name in ['المادة', 'الاسم']: continue
        
        # إذا المنتج انعمل له صورة سابقاً، تخطاه
        if product_name in progress and progress[product_name] != 'failed': continue
        
        print(f"[{index+1}] جاري البحث عن: {product_name}")
        image_url = None
        
        # 🟢 المحاولة الأولى: البحث عن صورة بخلفية بيضاء
        try:
            with DDGS() as ddgs:
                query_white = f"{product_name} خلفية بيضاء png"
                results = list(ddgs.images(keywords=query_white, region="wt-wt", max_results=1))
                if results:
                    img_url = results[0]['image']
                    img_res = requests.get(img_url, timeout=15)
                    if img_res.status_code == 200:
                        image_url = upload_to_imgbb(img_res.content)
                        print(f"   ✅ تم جلب صورة بخلفية بيضاء.")
        except Exception as e: 
            print(f"   ⚠️ فشل البحث عن خلفية بيضاء: {e}")

        # 🔵 المحاولة الثانية: إذا ما لقى، نبحث عن أي صورة للمنتج نفسه
        if not image_url:
            try:
                with DDGS() as ddgs:
                    query_any = f"{product_name}"
                    results = list(ddgs.images(keywords=query_any, region="wt-wt", max_results=1))
                    if results:
                        img_url = results[0]['image']
                        img_res = requests.get(img_url, timeout=15)
                        if img_res.status_code == 200:
                            image_url = upload_to_imgbb(img_res.content)
                            print(f"   ✅ تم جلب صورة عادية للمنتج.")
            except Exception as e: 
                print(f"   ⚠️ فشل البحث عن صورة عادية: {e}")

        # الحفظ النهائي
        if image_url: 
            progress[product_name] = image_url
        else: 
            print(f"   ⏭️ لم يتم العثور على أي صورة، سيتم تخطيه.")
            progress[product_name] = 'failed'
            
        save_progress(progress)
        time.sleep(2) # تأخير بسيط عشان ما ينحظر الآي بي

    # حفظ النتائج النهائية في ملف
    result_df = pd.DataFrame(list(progress.items()), columns=['product_name', 'image_url'])
    # نستبعد المنتجات اللي فشلنا بجلب صورة إلها
    result_df = result_df[result_df['image_url'] != 'failed']
    result_df.to_csv('products_with_images.csv', index=False, encoding='utf-8-sig')
    print("🎉 انتهى السكريبت بالكامل!")

if __name__ == "__main__":
    process_products()