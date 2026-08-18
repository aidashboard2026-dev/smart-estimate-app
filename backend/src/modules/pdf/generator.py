import os
import logging
from jinja2 import Environment, FileSystemLoader

logger = logging.getLogger(__name__)

TEMPLATE_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "templates")
jinja_env = Environment(loader=FileSystemLoader(TEMPLATE_DIR))


class PDFGenerator:
    @staticmethod
    def render_html(document_dict: dict, business_dict: dict, client_dict: dict = None) -> str:
        template = jinja_env.get_template("invoice.html")
        return template.render(
            document=document_dict,
            business=business_dict,
            client=client_dict
        )

    @staticmethod
    def generate_pdf_bytes(html_content: str) -> bytes:
        try:
            from weasyprint import HTML
            return HTML(string=html_content).write_pdf()
        except Exception as e:
            logger.warning(f"WeasyPrint binary failed or not installed, returning raw HTML bytes fallback: {e}")
            return html_content.encode("utf-8")
