import os
import shutil
import re

src_dir = r"C:\Users\Kavya\.gemini\antigravity\brain\732741f9-b8ac-4884-9087-e1f227443c03"
dest_dir = r"C:\Users\Kavya\.gemini\antigravity\scratch\furlenzo\images"

os.makedirs(dest_dir, exist_ok=True)

for file in os.listdir(src_dir):
    if file.endswith(".png"):
        new_name = re.sub(r'_\d+\.png$', '.png', file)
        shutil.copy(os.path.join(src_dir, file), os.path.join(dest_dir, new_name))
        print(f"Copied {file} to {new_name}")
