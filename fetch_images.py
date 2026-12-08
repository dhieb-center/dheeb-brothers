import pandas as pd
import requests
from duckduckgo_search import DDGS
from rembg import remove
from PIL import Image
from io import BytesIO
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
    df = pd.read_csv('products.csv', header=None, names=['product_name'])
    progress = load_progress()
    
    for index, row in df.iterrows():
        product_name = str(row['product_name']).strip()
        if not product_name or product_name in ['المادة', 'الاسم']: continue
        if product_name in progress and progress[product_name] != 'failed': continue
        
        print(f"[{index+1}] جاري البحث عن: {product_name}")
        image_url = None
        try:
            with DDGS() as ddgs:
                # البحث عن الصورة بخلفية بيضاء
                results = list(ddgs.images(keywords=f"{product_name} white background", region="wt-wt", max_results=1))
                if results:
                    img_res = requests.get(results[0]['image'], timeout=15)
                    if img_res.status_code == 200:
                        img = Image.open(BytesIO(img_res.content)).convert("RGBA")
                        # إزالة الخلفية وتخليها بيضاء
                        removed = remove(img, bgcolor=(255, 255, 255, 255))
                        buf = BytesIO()
                        removed.convert("RGB").save(buf, format="JPEG", quality=85)
                        image_url = upload_to_imgbb(buf.getvalue())
        except Exception as e: print(f"خطأ: {e}")

        if image_url:
            progress[product_name] = image_url
        else:
            progress[product_name] = 'failed'
            
        save_progress(progress)
        time.sleep(2)

    # حفظ النتائج في ملف جديد للاستخدام
    result_df = pd.DataFrame(list(progress.items()), columns=['product_name', 'image_url'])
    result_df = result_df[result_df['image_url'] != 'failed']
    result_df.to_csv('products_with_images.csv', index=False, encoding='utf-8-sig')

if __name__ == "__main__":
    process_products()