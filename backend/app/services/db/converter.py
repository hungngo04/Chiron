import os
import subprocess
import time
import uuid
import openpyxl
from fpdf import FPDF
import img2pdf

def docx_to_pdf_libreoffice(output_filename: str, input_path: str, storage_folder: str) -> str:
    """
    Converts a DOCX (.docx, .doc) file to a PDF using LibreOffice.
    Returns the local path of the generated PDF.
    """
    os.makedirs(storage_folder, exist_ok=True)

    # Extract base name without extension
    base_name = os.path.splitext(os.path.basename(input_path))[0]
    expected_pdf_path = os.path.join(storage_folder, f"{base_name}.pdf")
    output_path = os.path.join(storage_folder, output_filename)

    try:
        # Use LibreOffice CLI to convert DOCX/DOC to PDF
        result = subprocess.run(
            ["soffice", "--headless", "--convert-to", "pdf", input_path, "--outdir", storage_folder],
            stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True
        )
        if result.returncode != 0:
            raise RuntimeError(f"LibreOffice conversion failed: {result.stderr}")

        # Dynamically wait for the file to appear
        timeout = 10  # seconds
        interval = 0.5  # seconds
        total_wait = 0
        while not os.path.exists(expected_pdf_path) and total_wait < timeout:
            time.sleep(interval)
            total_wait += interval

        if not os.path.exists(expected_pdf_path):
            raise FileNotFoundError(f"LibreOffice did not create expected PDF: {expected_pdf_path}")

        # Rename the output file to the expected filename
        os.rename(expected_pdf_path, output_path)
        return output_path

    except subprocess.CalledProcessError as e:
        raise RuntimeError(f"Failed to convert DOCX to PDF: {e}")
    except FileNotFoundError as e:
        raise RuntimeError(f"Conversion error: {e}")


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
        # Use LibreOffice CLI to convert PPTX/PPT to PDF
        result = subprocess.run(
            ["soffice", "--headless", "--convert-to", "pdf", input_path, "--outdir", storage_folder],
            stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True
        )
        if result.returncode != 0:
            raise RuntimeError(f"LibreOffice conversion failed: {result.stderr}")

        # Dynamically wait for the file to appear
        timeout = 10  # seconds
        interval = 0.5  # seconds
        total_wait = 0
        while not os.path.exists(expected_pdf_path) and total_wait < timeout:
            time.sleep(interval)
            total_wait += interval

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
            output_path = docx_to_pdf_libreoffice(output_filename, input_path, storage_folder)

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

