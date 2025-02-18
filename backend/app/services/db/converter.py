import os
import uuid
import img2pdf
from PIL import Image
import jpype
if not jpype.isJVMStarted():
    jpype.startJVM(convertStrings=False)

import aspose.words as words
import asposecells
from aspose.slides import LoadOptions, Presentation
from asposecells.api import Workbook, SaveFormat as CellSaveFormat
from aspose.slides.export import SaveFormat as SlideSaveFormat

load_options = LoadOptions()
load_options.default_regular_font = "Helvetica"

def convert_to_pdf(input_path: str, extension: str, storage_folder: str = "backend/local_storage/") -> str:
    """
    Converts a file (input_path) with a given extension to PDF
    and stores the resulting PDF in 'storage_folder'.
    Returns the local path of the converted PDF.
    """
    os.makedirs(storage_folder, exist_ok=True)
    output_filename = f"{uuid.uuid4()}.pdf"
    output_path = os.path.join(storage_folder, output_filename)

    try:
        if extension in ["doc", "docx"]:
            doc = words.Document(input_path)
            doc.save(output_path)

        elif extension in ["xls", "xlsx"]:
            wb = Workbook(input_path)
            wb.save(output_path, CellSaveFormat.PDF)

        elif extension in ["ppt", "pptx"]:
            presentation = Presentation(input_path, load_options)
            presentation.save(output_path, SlideSaveFormat.PDF)
            presentation.dispose()  

        elif extension in ["jpg", "jpeg", "png", "bmp", "tiff", "gif"]:
            with open(output_path, "wb") as out_file:
                out_file.write(img2pdf.convert(input_path))

        else:
            raise ValueError(f"Unsupported file format: {extension}")

        return output_path

    except Exception as e:
        raise RuntimeError(f"Failed to convert file to PDF: {e}")
