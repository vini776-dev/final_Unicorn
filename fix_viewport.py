import os
import re

dirs_to_check = [r"c:\unicorn-vista-clean-backup\unicorn-vista-clean\frontend", r"c:\unicorn-vista-clean-backup\unicorn-vista-clean\frontend\pages"]
new_meta = '<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />'

for d in dirs_to_check:
    for filename in os.listdir(d):
        if not filename.endswith(".html"): continue
        
        filepath = os.path.join(d, filename)
        with open(filepath, "r", encoding="utf-8") as f:
            content = f.read()
        
        new_content = re.sub(r'<meta\s+name="viewport"\s+content="[^"]*"\s*/?>', new_meta, content, count=1)
        
        if new_content != content:
            with open(filepath, "w", encoding="utf-8") as f:
                f.write(new_content)
            print(f"Updated {filepath}")

