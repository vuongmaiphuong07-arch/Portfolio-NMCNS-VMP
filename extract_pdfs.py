import PyPDF2
import os

pdf_dir = r"c:\Users\user\Desktop\ulis\baitap"
output_dir = r"c:\Users\user\Desktop\ulis\pdf_text"
os.makedirs(output_dir, exist_ok=True)

pdf_files = [
    "bai1.pdf",
    "bai2 (2).pdf", 
    "bai3.pdf",
    "bai4.pdf",
    "bai5.pdf",
    "bai6.pdf"
]

for pdf_file in pdf_files:
    pdf_path = os.path.join(pdf_dir, pdf_file)
    output_name = pdf_file.replace(" (2)", "2").replace(".pdf", ".txt")
    output_path = os.path.join(output_dir, output_name)
    
    try:
        with open(pdf_path, 'rb') as f:
            reader = PyPDF2.PdfReader(f)
            text = ""
            for page_num, page in enumerate(reader.pages):
                page_text = page.extract_text()
                if page_text:
                    text += f"\n=== TRANG {page_num + 1} ===\n"
                    text += page_text
            
        with open(output_path, 'w', encoding='utf-8') as f:
            f.write(text)
        print(f"OK: {pdf_file} -> {output_name} ({len(text)} chars)")
    except Exception as e:
        print(f"ERROR: {pdf_file}: {e}")

print("\nDone!")
