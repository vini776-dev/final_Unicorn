import os

dirs_to_check = [r"c:\unicorn-vista-clean-backup\unicorn-vista-clean\frontend", r"c:\unicorn-vista-clean-backup\unicorn-vista-clean\frontend\pages"]

for d in dirs_to_check:
    for filename in os.listdir(d):
        if not filename.endswith(".html"): continue
        
        filepath = os.path.join(d, filename)
        with open(filepath, "r", encoding="utf-8") as f:
            content = f.read()
        
        content = content.replace("css/style.css?v=2", "css/style.css?v=3")
        content = content.replace("css/style.css\"", "css/style.css?v=3\"")
        
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(content)
        print(f"Updated {filepath}")

