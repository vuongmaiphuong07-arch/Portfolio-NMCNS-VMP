import os
import re

pdf_text_dir = r"c:\Users\user\Desktop\ulis\pdf_text"
output_dir = r"c:\Users\user\Desktop\ulis\pdf_clean"
os.makedirs(output_dir, exist_ok=True)

files = ["bai1.txt", "bai22.txt", "bai3.txt", "bai4.txt", "bai5.txt", "bai6.txt"]

for fname in files:
    filepath = os.path.join(pdf_text_dir, fname)
    with open(filepath, 'r', encoding='utf-8') as f:
        text = f.read()
    
    # Keep page markers, join words that are on separate lines
    lines = text.split('\n')
    cleaned_lines = []
    current_line = ""
    
    for line in lines:
        stripped = line.strip()
        if not stripped:
            continue
        if stripped.startswith("=== TRANG"):
            if current_line:
                cleaned_lines.append(current_line.strip())
                current_line = ""
            cleaned_lines.append("\n" + stripped)
            continue
        
        current_line += stripped + " "
        
        # If the line ends with a sentence-ending punctuation, flush
        if stripped.endswith(('.', ':', '!', '?', ')', ']')):
            cleaned_lines.append(current_line.strip())
            current_line = ""
    
    if current_line:
        cleaned_lines.append(current_line.strip())
    
    output_name = fname.replace("22", "2")
    output_path = os.path.join(output_dir, output_name)
    with open(output_path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(cleaned_lines))
    
    print(f"Cleaned: {fname} -> {output_name}")

print("Done!")
