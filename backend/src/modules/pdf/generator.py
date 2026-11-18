import os
import logging

from jinja2 import Environment, FileSystemLoader

logger = logging.getLogger(__name__)

TEMPLATE_DIR = os.path.join(
    os.path.dirname(
        os.path.dirname(
            os.path.dirname(__file__)
        )
    ),
    "templates",
)

jinja_env = Environment(
    loader=FileSystemLoader(TEMPLATE_DIR)
)


class PDFGenerator:

    @staticmethod
    def render_html(
        document_dict: dict,
        business_dict: dict,
        client_dict: dict | None = None,
    ) -> str:

        # ---------------------------------------------------------
        # Detect document purpose
        # ---------------------------------------------------------

        metadata = (
            document_dict.get("metadata_json")
            or {}
        )

        offer = metadata.get("offer")

        # ---------------------------------------------------------
        # Select template
        # ---------------------------------------------------------

        if isinstance(offer, dict):
            template_name = "offer.html"
        else:
            # Keep existing Invoice / Quotation PDF behaviour.
            template_name = "invoice.html"

        logger.info(
            "Generating PDF using template: %s",
            template_name,
        )

        # ---------------------------------------------------------
        # Load template
        # ---------------------------------------------------------

        try:
            template = jinja_env.get_template(
                template_name
            )
        except Exception as exc:
            logger.exception(
                "Failed to load PDF template: %s",
                template_name,
            )

            raise RuntimeError(
                f"PDF template '{template_name}' could not be loaded."
            ) from exc

        # ---------------------------------------------------------
        # Render template
        # ---------------------------------------------------------

        return template.render(
            document=document_dict,
            business=business_dict,
            client=client_dict,
            offer=offer,
        )

    # -------------------------------------------------------------
    # Generate PDF bytes
    # -------------------------------------------------------------

    @staticmethod
    def generate_pdf_bytes(
        html_content: str,
    ) -> bytes:

        try:
            from weasyprint import HTML
            from src.config import settings

            base_url = os.path.abspath(
                settings.STORAGE_LOCAL_DIR
            )

            return HTML(
                string=html_content,
                base_url=base_url,
            ).write_pdf()

        except Exception as exc:

            logger.exception(
                "WeasyPrint failed to generate PDF."
            )

            raise RuntimeError(
                "PDF generation failed."
            ) from exc