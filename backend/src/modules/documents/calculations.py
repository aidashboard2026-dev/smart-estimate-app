from decimal import Decimal
from typing import List, Dict, Any


def calculate_document_totals(
    rows_data: List[Dict[str, Any]],
    discount_amount: Decimal = Decimal("0.00"),
    discount_type: str = "fixed",
    paid_amount: Decimal = Decimal("0.00"),
) -> Dict[str, Decimal]:
    """
    Calculates subtotal, discount, tax, total, and balance.
    Expects rows_data with cell values like Rate, Quantity/Count, Tax/GST.
    """
    subtotal = Decimal("0.00")
    total_tax = Decimal("0.00")

    for row in rows_data:
        cell = row.get("cell_data", {})
        # Extract rate, qty, tax
        rate = Decimal(str(cell.get("Rate", cell.get("rate", 0))))
        qty = Decimal(str(cell.get("Quantity", cell.get("quantity", cell.get("Count", cell.get("count", 1))))))
        tax_pct = Decimal(str(cell.get("Tax", cell.get("tax", cell.get("GST", cell.get("gst", 0))))).replace("%", ""))

        line_subtotal = rate * qty
        line_tax = line_subtotal * (tax_pct / Decimal("100"))

        subtotal += line_subtotal
        total_tax += line_tax

    # Calculate discount
    if discount_type == "percentage":
        discount = subtotal * (discount_amount / Decimal("100"))
    else:
        discount = discount_amount

    # Ensure non-negative
    discount = min(discount, subtotal)
    
    total = (subtotal - discount) + total_tax
    balance = max(Decimal("0.00"), total - paid_amount)

    return {
        "subtotal": round(subtotal, 2),
        "discount_amount": round(discount, 2),
        "tax_amount": round(total_tax, 2),
        "total_amount": round(total, 2),
        "paid_amount": round(paid_amount, 2),
        "balance_amount": round(balance, 2),
    }
