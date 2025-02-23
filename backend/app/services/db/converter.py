import os
import uuid
import img2pdf
from docx2pdf import convert as docx_to_pdf
import openpyxl
from fpdf import FPDF
import subprocess
import time

def ppt_to_pdf_libreoffice(output_filename: str, input_path: str, storage_folder: str) -> str:
    """
    Converts a PowerPoint (.pptx, .ppt) file to a PDF using LibreOffice.
    Returns the local path of the generated PDF.
    """
    os.makedirs(storage_folder, exist_ok=True)

    # Extract base name without extension
    base_name = os.path.splitext(os.path.basename(input_path))[0]
    expected_pdf_path = os.path.join(storage_folder, f"{base_name}.pdf")
    output_path = os.path.join(storage_folder, output_filename)

    try:
        # TODO: change soffice to libretext (for MacOS and Linux)
        # Use LibreOffice CLI to convert PPTX/PPT to PDF
        subprocess.run(["soffice", "--headless", "--convert-to", "pdf", input_path, "--outdir", storage_folder], check=True)
        # subprocess.run(["libretext", "--headless", "--convert-to", "pdf", input_path, "--outdir", storage_folder], check=True)

        # Wait for conversion to complete (if necessary)
        time.sleep(2)  # Helps in cases where conversion is delayed

        # Ensure the converted file exists before renaming
        if not os.path.exists(expected_pdf_path):
            raise FileNotFoundError(f"LibreOffice did not create expected PDF: {expected_pdf_path}")

        # Rename the output file to match the expected format
        os.rename(expected_pdf_path, output_path)

        return output_path

    except subprocess.CalledProcessError as e:
        raise RuntimeError(f"Failed to convert PowerPoint to PDF: {e}")

    except FileNotFoundError as e:
        raise RuntimeError(f"Conversion error: {e}")

def convert_to_pdf(file_name: str, input_path: str, extension: str, storage_folder: str = "temp/local_storage/") -> str:
    """
    Converts a file (input_path) with a given extension to PDF
    and stores the resulting PDF in 'storage_folder'.
    Returns the local path of the converted PDF.
    """
    os.makedirs(storage_folder, exist_ok=True)
    output_filename = f"{file_name}_{uuid.uuid4()}.pdf"
    output_path = os.path.join(storage_folder, output_filename)

    try:
        if extension in ["doc", "docx"]:
            docx_to_pdf(input_path, output_path)  # Converts DOCX to PDF

        elif extension in ["xls", "xlsx"]:
            wb = openpyxl.load_workbook(input_path)
            pdf = FPDF()
            pdf.set_auto_page_break(auto=True, margin=15)
            pdf.add_page()
            pdf.set_font("Arial", size=12)

            sheet = wb.active
            for row in sheet.iter_rows(values_only=True):
                pdf.cell(200, 10, txt=" ".join(str(cell) for cell in row if cell is not None), ln=True)

            pdf.output(output_path)

        elif extension in ["ppt", "pptx"]:
            output_path = ppt_to_pdf_libreoffice(output_filename, input_path, storage_folder)

        elif extension in ["jpg", "jpeg", "png", "bmp", "tiff", "gif"]:
            with open(output_path, "wb") as out_file:
                out_file.write(img2pdf.convert(input_path))

        else:
            raise ValueError(f"Unsupported file format: {extension}")

        return output_path

    except Exception as e:
        raise RuntimeError(f"Failed to convert file to PDF: {e}")
