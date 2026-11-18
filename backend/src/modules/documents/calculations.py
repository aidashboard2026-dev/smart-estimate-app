from decimal import Decimal, ROUND_HALF_UP
from typing import List, Dict, Any


MONEY = Decimal("0.01")
PERCENTAGE = Decimal("100.00")


def _money(value: Any) -> Decimal:
    return _to_decimal(value).quantize(
        MONEY,
        rounding=ROUND_HALF_UP,
    )


def _to_decimal(
    value: Any,
    default: Decimal = Decimal("0.00"),
) -> Decimal:
    if value is None or value == "":
        return default

    try:
        return Decimal(
            str(value)
            .replace("%", "")
            .strip()
        )
    except Exception:
        return default


def _read_value(
    cell: Dict[str, Any],
    keys: List[str],
    default: Any = 0,
) -> Any:
    """
    Read a value using multiple possible column names.

    Example:
    Quantity / quantity / Qty / qty / Count / count
    """

    for key in keys:
        if key in cell and cell[key] not in (None, ""):
            return cell[key]

    # Normalized lookup
    normalized = {
        str(key)
        .strip()
        .lower()
        .replace("_", " ")
        .replace("-", " "): value
        for key, value in cell.items()
    }

    for key in keys:
        normalized_key = (
            key.strip()
            .lower()
            .replace("_", " ")
            .replace("-", " ")
        )

        if normalized_key in normalized:
            value = normalized[normalized_key]

            if value not in (None, ""):
                return value

    return default


def _read_rate(cell: Dict[str, Any]) -> Decimal:
    return _to_decimal(
        _read_value(
            cell,
            [
                "Rate",
                "rate",
                "Price",
                "price",
                "Unit Price",
                "unit price",
                "Unit Rate",
                "unit rate",
            ],
            0,
        )
    )


def _read_quantity(cell: Dict[str, Any]) -> Decimal:
    return _to_decimal(
        _read_value(
            cell,
            [
                "Quantity",
                "quantity",
                "Qty",
                "qty",
                "Count",
                "count",
            ],
            1,
        ),
        Decimal("1.00"),
    )


def calculate_document_totals(
    rows_data: List[Dict[str, Any]],
    discount_amount: Decimal = Decimal("0.00"),
    discount_type: str = "fixed",
    paid_amount: Decimal = Decimal("0.00"),
    calculation_settings: Dict[str, Any] | None = None,
) -> Dict[str, Decimal]:

    """
    Calculate complete document totals.

    Calculation order:

        Items
          ↓
        Subtotal
          ↓
        Discount
          ↓
        Taxable Subtotal
          ↓
        Tax 1
          ↓
        Tax 2
          ↓
        Total
          ↓
        Paid
          ↓
        Balance
    """

    settings = calculation_settings or {}

    # ==========================================================
    # SUBTOTAL
    # ==========================================================

    subtotal = Decimal("0.00")

    for row in rows_data:
        cell = row.get("cell_data") or {}

        rate = _read_rate(cell)
        quantity = _read_quantity(cell)

        # Prevent invalid negative values
        rate = max(
            Decimal("0.00"),
            rate,
        )

        quantity = max(
            Decimal("0.00"),
            quantity,
        )

        line_subtotal = rate * quantity

        subtotal += line_subtotal

    subtotal = _money(subtotal)

    # ==========================================================
    # DISCOUNT
    # ==========================================================

    discount_input = max(
        Decimal("0.00"),
        _to_decimal(discount_amount),
    )

    if discount_type == "percentage":
        discount = (
            subtotal
            * discount_input
            / PERCENTAGE
        )
    else:
        discount = discount_input

    # Discount cannot exceed subtotal
    discount = min(
        discount,
        subtotal,
    )

    discount = _money(discount)

    # ==========================================================
    # TAXABLE SUBTOTAL
    # ==========================================================

    taxable_subtotal = max(
        Decimal("0.00"),
        subtotal - discount,
    )

    taxable_subtotal = _money(
        taxable_subtotal
    )

    # ==========================================================
    # TAX SETTINGS
    # ==========================================================

    tax_1_enabled = bool(
        settings.get(
            "tax_1_enabled",
            False,
        )
    )

    tax_2_enabled = bool(
        settings.get(
            "tax_2_enabled",
            False,
        )
    )

    tax_1_rate = max(
        Decimal("0.00"),
        _to_decimal(
            settings.get(
                "tax_1_rate",
                0,
            )
        ),
    )

    tax_2_rate = max(
        Decimal("0.00"),
        _to_decimal(
            settings.get(
                "tax_2_rate",
                0,
            )
        ),
    )

    # Prevent invalid tax rates
    tax_1_rate = min(
        Decimal("100.00"),
        tax_1_rate,
    )

    tax_2_rate = min(
        Decimal("100.00"),
        tax_2_rate,
    )

    # ==========================================================
    # TAX 1
    # ==========================================================

    tax_1_amount = Decimal("0.00")

    if tax_1_enabled and tax_1_rate > 0:
        tax_1_amount = (
            taxable_subtotal
            * tax_1_rate
            / PERCENTAGE
        )

    tax_1_amount = _money(
        tax_1_amount
    )

    # ==========================================================
    # TAX 2
    # ==========================================================

    tax_2_amount = Decimal("0.00")

    if tax_2_enabled and tax_2_rate > 0:
        tax_2_amount = (
            taxable_subtotal
            * tax_2_rate
            / PERCENTAGE
        )

    tax_2_amount = _money(
        tax_2_amount
    )

    # ==========================================================
    # TOTAL TAX
    # ==========================================================

    total_tax = _money(
        tax_1_amount + tax_2_amount
    )

    # ==========================================================
    # TOTAL
    # ==========================================================

    total = _money(
        taxable_subtotal + total_tax
    )

    # ==========================================================
    # PAID
    # ==========================================================

    paid = max(
        Decimal("0.00"),
        _to_decimal(paid_amount),
    )

    paid = _money(paid)

    # Paid amount should not exceed total
    paid = min(
        paid,
        total,
    )

    # ==========================================================
    # BALANCE
    # ==========================================================

    balance = max(
        Decimal("0.00"),
        total - paid,
    )

    balance = _money(balance)

    # ==========================================================
    # RESULT
    # ==========================================================

    return {
        "subtotal": subtotal,
        "discount_amount": discount,
        "tax_amount": total_tax,
        "total_amount": total,
        "paid_amount": paid,
        "balance_amount": balance,
    }