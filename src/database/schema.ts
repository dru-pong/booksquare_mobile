/**
 * WatermelonDB schema — mirrors Django models.
 *
 * Each table here corresponds to a Django model. The sync endpoint
 * (POST /api/sync/) uses these exact table names to push/pull changes.
 *
 * WatermelonDB auto-creates: id, _status, _changed fields.
 * We add every field the sync endpoint sends/receives.
 */

import { appSchema, tableSchema } from "@nozbe/watermelondb";

export default appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: "customers",
      columns: [
        { name: "server_id", type: "number", isOptional: true },
        { name: "name", type: "string" },
        { name: "phone", type: "string" },
        { name: "email", type: "string" },
        { name: "address", type: "string" },
        { name: "notes", type: "string" },
        { name: "is_active", type: "boolean" },
        { name: "created_at", type: "number" },
        { name: "updated_at", type: "number" },
      ],
    }),
    tableSchema({
      name: "pricing_sessions",
      columns: [
        { name: "server_id", type: "number", isOptional: true },
        { name: "name", type: "string" },
        { name: "start_date", type: "string" },
        { name: "end_date", type: "string" },
        { name: "is_active", type: "boolean" },
        { name: "notes", type: "string" },
        { name: "created_at", type: "number" },
        { name: "updated_at", type: "number" },
      ],
    }),
    tableSchema({
      name: "book_prices",
      columns: [
        { name: "server_id", type: "number", isOptional: true },
        { name: "session_id", type: "number" },
        { name: "title", type: "string" },
        { name: "description", type: "string" },
        { name: "price", type: "string" },
        { name: "sku", type: "string" },
        { name: "is_active", type: "boolean" },
        { name: "created_at", type: "number" },
        { name: "updated_at", type: "number" },
      ],
    }),
    tableSchema({
      name: "invoices",
      columns: [
        { name: "server_id", type: "number", isOptional: true },
        { name: "customer_id", type: "number" },
        { name: "pricing_session_id", type: "number", isOptional: true },
        { name: "invoice_number", type: "string" },
        { name: "status", type: "string" },
        { name: "total_amount", type: "string" },
        { name: "amount_paid", type: "string" },
        { name: "balance_due", type: "string" },
        { name: "issue_date", type: "string" },
        { name: "due_date", type: "string", isOptional: true },
        { name: "notes", type: "string" },
        { name: "created_at", type: "number" },
        { name: "updated_at", type: "number" },
      ],
    }),
    tableSchema({
      name: "invoice_line_items",
      columns: [
        { name: "server_id", type: "number", isOptional: true },
        { name: "invoice_id", type: "number" },
        { name: "book_title", type: "string" },
        { name: "unit_price", type: "string" },
        { name: "quantity", type: "number" },
        { name: "line_total", type: "string" },
        { name: "book_price_ref_id", type: "number", isOptional: true },
        { name: "created_at", type: "number" },
        { name: "updated_at", type: "number" },
      ],
    }),
    tableSchema({
      name: "payments",
      columns: [
        { name: "server_id", type: "number", isOptional: true },
        { name: "invoice_id", type: "number" },
        { name: "amount", type: "string" },
        { name: "payment_date", type: "string" },
        { name: "method", type: "string" },
        { name: "reference", type: "string" },
        { name: "notes", type: "string" },
        { name: "created_at", type: "number" },
        { name: "updated_at", type: "number" },
      ],
    }),
    tableSchema({
      name: "cashbook_entries",
      columns: [
        { name: "server_id", type: "number", isOptional: true },
        { name: "debtor_name", type: "string" },
        { name: "amount", type: "string" },
        { name: "description", type: "string" },
        { name: "date_recorded", type: "string" },
        { name: "is_settled", type: "boolean" },
        { name: "settled_date", type: "string", isOptional: true },
        { name: "created_at", type: "number" },
        { name: "updated_at", type: "number" },
      ],
    }),
    // Sync metadata
    tableSchema({
      name: "sync_meta",
      columns: [
        { name: "key", type: "string" },
        { name: "value", type: "string" },
      ],
    }),
  ],
});
