CREATE TABLE IF NOT EXISTS app_32eb3bcab320_statements (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_name  TEXT NOT NULL DEFAULT '',
    statement_type TEXT NOT NULL CHECK (statement_type IN ('single', 'multi')),
    year1         INTEGER NOT NULL DEFAULT 2020,
    year2         INTEGER NOT NULL DEFAULT 2019,
    year1_label   TEXT NOT NULL DEFAULT '2020',
    year2_label   TEXT NOT NULL DEFAULT '2019',
    created_by    TEXT NOT NULL DEFAULT 'anonymous',
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS app_32eb3bcab320_line_items (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    statement_id    UUID NOT NULL REFERENCES app_32eb3bcab320_statements(id) ON DELETE CASCADE,
    section         TEXT NOT NULL CHECK (section IN (
                        'Revenue', 'COGS', 'OperatingExpenses',
                        'NonOperating', 'BelowTheLine'
                    )),
    label           TEXT NOT NULL DEFAULT '',
    amount_year_one NUMERIC(14,2) NOT NULL DEFAULT 0,
    amount_year_two NUMERIC(14,2) NOT NULL DEFAULT 0,
    is_calculated   BOOLEAN NOT NULL DEFAULT FALSE,
    display_order   INTEGER NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_line_items_statement_id
    ON app_32eb3bcab320_line_items(statement_id);

CREATE INDEX IF NOT EXISTS idx_line_items_statement_section
    ON app_32eb3bcab320_line_items(statement_id, section, display_order);

CREATE INDEX IF NOT EXISTS idx_statements_created_at
    ON app_32eb3bcab320_statements(created_at DESC);

ALTER TABLE app_32eb3bcab320_statements ENABLE ROW LEVEL SECURITY;

ALTER TABLE app_32eb3bcab320_line_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS anon_select_statements ON app_32eb3bcab320_statements;

CREATE POLICY anon_select_statements ON app_32eb3bcab320_statements
    FOR SELECT USING (true);

DROP POLICY IF EXISTS anon_insert_statements ON app_32eb3bcab320_statements;

CREATE POLICY anon_insert_statements ON app_32eb3bcab320_statements
    FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS anon_update_statements ON app_32eb3bcab320_statements;

CREATE POLICY anon_update_statements ON app_32eb3bcab320_statements
    FOR UPDATE USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS anon_delete_statements ON app_32eb3bcab320_statements;

CREATE POLICY anon_delete_statements ON app_32eb3bcab320_statements
    FOR DELETE USING (true);

DROP POLICY IF EXISTS anon_select_line_items ON app_32eb3bcab320_line_items;

CREATE POLICY anon_select_line_items ON app_32eb3bcab320_line_items
    FOR SELECT USING (true);

DROP POLICY IF EXISTS anon_insert_line_items ON app_32eb3bcab320_line_items;

CREATE POLICY anon_insert_line_items ON app_32eb3bcab320_line_items
    FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS anon_update_line_items ON app_32eb3bcab320_line_items;

CREATE POLICY anon_update_line_items ON app_32eb3bcab320_line_items
    FOR UPDATE USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS anon_delete_line_items ON app_32eb3bcab320_line_items;

CREATE POLICY anon_delete_line_items ON app_32eb3bcab320_line_items
    FOR DELETE USING (true);