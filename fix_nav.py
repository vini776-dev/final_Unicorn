import os

pages_dir = r"c:\unicorn-vista-clean-backup\unicorn-vista-clean\frontend\pages"
dirs_to_check = [r"c:\unicorn-vista-clean-backup\unicorn-vista-clean\frontend", pages_dir]

for d in dirs_to_check:
    for filename in os.listdir(d):
        if not filename.endswith(".html"): continue
        
        filepath = os.path.join(d, filename)
        with open(filepath, "r", encoding="utf-8") as f:
            content = f.read()
        
        if ".classList.toggle('active')" in content:
            content = content.replace(".classList.toggle('active')", ".classList.toggle('open')")
            with open(filepath, "w", encoding="utf-8") as f:
                f.write(content)
            print(f"Updated {filepath}")

