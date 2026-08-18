AI_TOOLS_DEFINITIONS = [
    {
        "name": "create_document",
        "description": "Drafts a new invoice, quotation, estimate or business document for a client.",
        "parameters": {
            "type": "object",
            "properties": {
                "document_type": {"type": "string", "enum": ["Invoice", "Quotation", "Estimate", "Receipt", "Purchase Order", "Delivery Note", "Credit Note", "Debit Note"]},
                "client_name": {"type": "string"},
                "items": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "name": {"type": "string"},
                            "quantity": {"type": "integer"},
                            "rate": {"type": "number"}
                        }
                    }
                }
            },
            "required": ["document_type", "client_name"]
        }
    },
    {
        "name": "create_item",
        "description": "Adds a new reusable item to the global item inventory.",
        "parameters": {
            "type": "object",
            "properties": {
                "name": {"type": "string"},
                "rate": {"type": "number"},
                "unit": {"type": "string"},
                "sku": {"type": "string"}
            },
            "required": ["name", "rate"]
        }
    },
    {
        "name": "search_items",
        "description": "Searches for inventory items by keyword.",
        "parameters": {
            "type": "object",
            "properties": {
                "query": {"type": "string"}
            },
            "required": ["query"]
        }
    }
]
