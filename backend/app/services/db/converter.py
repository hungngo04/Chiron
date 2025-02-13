import os
import uuid
import img2pdf
from PIL import Image
import aspose.words as words
import aspose.cells as cells
import aspose.slides as slides
from weasyprint import HTML

def convert_to_pdf(input_path: str, extension: str, storage_folder: str) -> str:
    """
    Converts a file (input_path) with a given extension to PDF
    and stores the resulting PDF in 'storage_folder'.
    Returns the local path of the converted PDF.
    """
    storage_folder = "backend/local_storage"
    os.makedirs(storage_folder, exist_ok=True)
    output_filename = f"{uuid.uuid4()}.pdf"
    output_path = os.path.join(storage_folder, output_filename)

    try:
        if extension in ["doc", "docx"]:
            doc = words.Document(input_path)
            doc.save(output_path)
        elif extension in ["xls", "xlsx"]:
            wb = cells.Workbook(input_path)
            wb.save(output_path, cells.SaveFormat.PDF)
        elif extension in ["ppt", "pptx"]:
            presentation = slides.Presentation(input_path)
            presentation.save(output_path, slides.export.SaveFormat.Pdf)
        elif extension in ["jpg", "jpeg", "png", "bmp", "tiff", "gif"]:
            with open(output_path, "wb") as out_file:
                out_file.write(img2pdf.convert(input_path))
        elif extension in ["html", "htm"]:
            HTML(input_path).write_pdf(output_path)
        else:
            raise ValueError(f"Unsupported file format: {extension}")

        return output_path

    except Exception as e:
        raise RuntimeError(f"Failed to convert file to PDF: {e}")
