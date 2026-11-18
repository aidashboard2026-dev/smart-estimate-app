--
-- PostgreSQL database dump
--

\restrict nh2JmCt0f1G7wAUTsigCNnFgytBVCBFBTAIWjW7vnKl7rjK71xhWQ6JInuHrtir

-- Dumped from database version 16.15
-- Dumped by pg_dump version 16.15

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: alembic_version; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.alembic_version (
    version_num character varying(32) NOT NULL
);


ALTER TABLE public.alembic_version OWNER TO postgres;

--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.audit_logs (
    user_id character varying(36) NOT NULL,
    action character varying(100) NOT NULL,
    entity_type character varying(50) NOT NULL,
    entity_id character varying(36),
    changes json,
    ip_address character varying(45),
    id character varying(36) NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    deleted_at timestamp with time zone
);


ALTER TABLE public.audit_logs OWNER TO postgres;

--
-- Name: business_memberships; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.business_memberships (
    owner_user_id character varying(36) NOT NULL,
    member_user_id character varying(36),
    invited_email character varying(255) NOT NULL,
    role character varying(20) NOT NULL,
    status character varying(20) NOT NULL,
    id character varying(36) NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    deleted_at timestamp with time zone,
    expires_at timestamp with time zone
);


ALTER TABLE public.business_memberships OWNER TO postgres;

--
-- Name: business_profiles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.business_profiles (
    user_id character varying(36) NOT NULL,
    business_name character varying(255) NOT NULL,
    logo_url character varying(500),
    phone character varying(50),
    email character varying(255),
    address text,
    gst_number character varying(50),
    signature_url character varying(500),
    stamp_url character varying(500),
    description text,
    payment_info json,
    currency character varying(10) NOT NULL,
    tax_defaults character varying(50) NOT NULL,
    invoice_prefix character varying(20) NOT NULL,
    invoice_start_number integer NOT NULL,
    date_format character varying(30) NOT NULL,
    time_format character varying(20) NOT NULL,
    timezone character varying(50) NOT NULL,
    language character varying(10) NOT NULL,
    theme character varying(20) NOT NULL,
    id character varying(36) NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    deleted_at timestamp with time zone,
    terms_and_conditions text,
    default_discount_rate numeric(5,2) DEFAULT 0.00 NOT NULL,
    tax_country character varying(100) DEFAULT 'India'::character varying NOT NULL,
    tax_1_enabled boolean DEFAULT true NOT NULL,
    tax_1_name character varying(100) DEFAULT 'CGST'::character varying NOT NULL,
    tax_1_rate numeric(5,2) DEFAULT 9.00 NOT NULL,
    tax_2_enabled boolean DEFAULT true NOT NULL,
    tax_2_name character varying(100) DEFAULT 'SGST'::character varying NOT NULL,
    tax_2_rate numeric(5,2) DEFAULT 9.00 NOT NULL
);


ALTER TABLE public.business_profiles OWNER TO postgres;

--
-- Name: categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.categories (
    user_id character varying(36) NOT NULL,
    name character varying(100) NOT NULL,
    color character varying(20) NOT NULL,
    sort_order integer NOT NULL,
    id character varying(36) NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    deleted_at timestamp with time zone
);


ALTER TABLE public.categories OWNER TO postgres;

--
-- Name: clients; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.clients (
    user_id character varying(36) NOT NULL,
    name character varying(255) NOT NULL,
    address text,
    phone character varying(50),
    email character varying(255),
    gst_number character varying(50),
    notes text,
    is_active boolean NOT NULL,
    id character varying(36) NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    deleted_at timestamp with time zone
);


ALTER TABLE public.clients OWNER TO postgres;

--
-- Name: document_columns; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.document_columns (
    table_id character varying(36) NOT NULL,
    name character varying(100) NOT NULL,
    col_type character varying(30) NOT NULL,
    width integer NOT NULL,
    alignment character varying(15) NOT NULL,
    format_mask character varying(50),
    sort_order integer NOT NULL,
    id character varying(36) NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    deleted_at timestamp with time zone
);


ALTER TABLE public.document_columns OWNER TO postgres;

--
-- Name: document_rows; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.document_rows (
    table_id character varying(36) NOT NULL,
    item_id character varying(36),
    "position" integer NOT NULL,
    cell_data json NOT NULL,
    id character varying(36) NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    deleted_at timestamp with time zone
);


ALTER TABLE public.document_rows OWNER TO postgres;

--
-- Name: document_tables; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.document_tables (
    document_id character varying(36) NOT NULL,
    name character varying(100) NOT NULL,
    sort_order integer NOT NULL,
    row_count integer NOT NULL,
    col_count integer NOT NULL,
    id character varying(36) NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    deleted_at timestamp with time zone
);


ALTER TABLE public.document_tables OWNER TO postgres;

--
-- Name: documents; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.documents (
    user_id character varying(36) NOT NULL,
    client_id character varying(36),
    document_type character varying(50) NOT NULL,
    document_number character varying(100) NOT NULL,
    title character varying(255) NOT NULL,
    status character varying(30) NOT NULL,
    payment_status character varying(30) NOT NULL,
    subtotal numeric(14,2) NOT NULL,
    discount_amount numeric(14,2) NOT NULL,
    discount_type character varying(20) NOT NULL,
    tax_amount numeric(14,2) NOT NULL,
    total_amount numeric(14,2) NOT NULL,
    paid_amount numeric(14,2) NOT NULL,
    balance_amount numeric(14,2) NOT NULL,
    document_date date,
    document_time time without time zone,
    notes text,
    is_pinned boolean NOT NULL,
    is_archived boolean NOT NULL,
    metadata_json json,
    id character varying(36) NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    deleted_at timestamp with time zone
);


ALTER TABLE public.documents OWNER TO postgres;

--
-- Name: items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.items (
    user_id character varying(36) NOT NULL,
    category_id character varying(36),
    name character varying(255) NOT NULL,
    image_url character varying(500),
    rate numeric(12,2) NOT NULL,
    quantity integer NOT NULL,
    description text,
    sku character varying(100),
    tax_rate numeric(5,2) NOT NULL,
    unit character varying(50) NOT NULL,
    is_active boolean NOT NULL,
    stock integer NOT NULL,
    reserved integer NOT NULL,
    low_stock_threshold integer NOT NULL,
    id character varying(36) NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    deleted_at timestamp with time zone
);


ALTER TABLE public.items OWNER TO postgres;

--
-- Name: payments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payments (
    document_id character varying(36) NOT NULL,
    user_id character varying(36) NOT NULL,
    amount numeric(14,2) NOT NULL,
    method character varying(50) NOT NULL,
    payment_date date NOT NULL,
    reference character varying(100),
    notes text,
    id character varying(36) NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    deleted_at timestamp with time zone
);


ALTER TABLE public.payments OWNER TO postgres;

--
-- Name: section_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.section_items (
    section_id character varying(36) NOT NULL,
    item_id character varying(36) NOT NULL,
    sort_order integer NOT NULL,
    quantity integer NOT NULL,
    id character varying(36) NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    deleted_at timestamp with time zone
);


ALTER TABLE public.section_items OWNER TO postgres;

--
-- Name: sections; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.sections (
    user_id character varying(36) NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    is_active boolean NOT NULL,
    created_by character varying(36),
    id character varying(36) NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    deleted_at timestamp with time zone
);


ALTER TABLE public.sections OWNER TO postgres;

--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    firebase_uid character varying(128) NOT NULL,
    email character varying(255) NOT NULL,
    display_name character varying(255),
    avatar_url character varying(500),
    is_active boolean NOT NULL,
    id character varying(36) NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    deleted_at timestamp with time zone
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: whatsapp_connections; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.whatsapp_connections (
    user_id character varying(36) NOT NULL,
    waba_id character varying(100) NOT NULL,
    phone_number_id character varying(100) NOT NULL,
    display_phone_number character varying(50),
    business_name character varying(255),
    access_token_encrypted text NOT NULL,
    token_expires_at timestamp with time zone,
    status character varying(30) NOT NULL,
    is_active boolean NOT NULL,
    last_verified_at timestamp with time zone,
    last_error text,
    id character varying(36) NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    deleted_at timestamp with time zone
);


ALTER TABLE public.whatsapp_connections OWNER TO postgres;

--
-- Name: whatsapp_messages; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.whatsapp_messages (
    connection_id character varying(36) NOT NULL,
    meta_message_id character varying(255),
    direction character varying(20) NOT NULL,
    sender_phone character varying(30),
    recipient_phone character varying(30),
    message_type character varying(30) NOT NULL,
    message_text text,
    status character varying(30) NOT NULL,
    error_details text,
    message_timestamp timestamp with time zone,
    id character varying(36) NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    deleted_at timestamp with time zone
);


ALTER TABLE public.whatsapp_messages OWNER TO postgres;

--
-- Data for Name: alembic_version; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.alembic_version (version_num) FROM stdin;
4b3346f23926
\.


--
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.audit_logs (user_id, action, entity_type, entity_id, changes, ip_address, id, created_at, updated_at, deleted_at) FROM stdin;
\.


--
-- Data for Name: business_memberships; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.business_memberships (owner_user_id, member_user_id, invited_email, role, status, id, created_at, updated_at, deleted_at, expires_at) FROM stdin;
50a8fc69-85dc-4abf-8ee7-4f18ce831212	1559a8c1-f522-4312-9437-3a6356839400	bharathstark1114@gmail.com	staff	active	be878743-00da-4927-93ca-c1732ee7a5fc	2026-11-02 03:00:55.7157+00	2026-11-03 03:32:11.416062+00	\N	2026-11-05 03:00:55.7157+00
fb01e62f-7daa-468a-884c-2dc3963a5e6c	\N	bharathsalt1114@gmail.com	staff	pending	127510ce-4b09-483d-8334-1b0e9199c936	2026-11-05 08:44:20.457044+00	2026-11-05 08:44:20.45706+00	\N	2026-11-08 08:44:20.323401+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	bharathsalt1114@gmail.com	staff	pending	1dbb588a-6fa3-4605-9de1-88738456ad9c	2026-11-05 08:48:01.500491+00	2026-11-05 08:48:01.500542+00	\N	2026-11-08 08:48:01.498307+00
\.


--
-- Data for Name: business_profiles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.business_profiles (user_id, business_name, logo_url, phone, email, address, gst_number, signature_url, stamp_url, description, payment_info, currency, tax_defaults, invoice_prefix, invoice_start_number, date_format, time_format, timezone, language, theme, id, created_at, updated_at, deleted_at, terms_and_conditions, default_discount_rate, tax_country, tax_1_enabled, tax_1_name, tax_1_rate, tax_2_enabled, tax_2_name, tax_2_rate) FROM stdin;
da7b6b5c-834f-4457-8966-c7b5271491d5	Dev Business Owner	\N	\N	dev@example.com	\N	\N	\N	\N	\N	{}	INR	18%	INV	1	DD/MM/YYYY	12h	Asia/Kolkata	en	dark	81f97ebb-bf48-435e-87f0-edf6d2d81dbc	2026-09-26 03:08:44.858286+00	2026-09-26 03:08:44.858295+00	\N	\N	0.00	India	t	CGST	9.00	t	SGST	9.00
fb01e62f-7daa-468a-884c-2dc3963a5e6c	AI Dashboard	\N	\N	aidashboard2026@gmail.com	\N	\N	\N	\N	\N	{}	INR	18%	INV	1	DD/MM/YYYY	12h	Asia/Kolkata	en	dark	74c4a6a4-0cd1-4076-9904-56627ef6dd33	2026-10-30 01:47:55.160077+00	2026-10-30 01:47:55.160083+00	\N	\N	0.00	India	t	CGST	9.00	t	SGST	9.00
1559a8c1-f522-4312-9437-3a6356839400	BHARATH STARK	\N	\N	bharathstark1114@gmail.com	\N	\N	\N	\N	\N	{}	INR	18%	INV	1	DD/MM/YYYY	12h	Asia/Kolkata	en	dark	2aa9b92e-1ed0-4c80-9b80-03ac3b870902	2026-11-03 03:16:14.831203+00	2026-11-04 03:45:18.021663+00	\N	\N	0.00	India	t	CGST	9.00	t	SGST	9.00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	Dev Business Owner	string	string	developer@example.com	string	string	string	string	string	{"additionalProp1": {}}	INR	18%	INV	1	DD/MM/YYYY	12h	Asia/Kolkata	en	dark	c994964e-8a8c-4ccc-99ff-c689a0342b85	2026-09-02 11:25:29.42042+00	2026-11-04 03:52:06.229631+00	\N	string	0.00	India	t	CGST	9.00	t	SGST	9.00
53961113-2ceb-4fe8-8f27-75a02e3020dd	BHARATH S	\N	\N	bharathsalt1114@gmail.com	\N	\N	\N	\N	\N	{}	INR	18%	INV	1	DD/MM/YYYY	12h	Asia/Kolkata	en	dark	9410f980-c309-4176-9de2-cfb0ce12cffe	2026-11-05 08:46:16.130536+00	2026-11-05 08:46:16.130552+00	\N	\N	0.00	India	t	CGST	9.00	t	SGST	9.00
\.


--
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.categories (user_id, name, color, sort_order, id, created_at, updated_at, deleted_at) FROM stdin;
50a8fc69-85dc-4abf-8ee7-4f18ce831212	Electrical & Lighting	#16a34a	2	1226be11-42f2-4ff4-8fd9-69bf905ebb72	2026-11-04 07:46:01.888531+00	2026-11-04 09:39:38.353472+00	2026-11-04 09:39:38.347545+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	Staff Electrical	#0ea5e9	4	8e02d1e8-7448-4f4f-90f8-6e06ff686c18	2026-11-04 09:47:37.889879+00	2026-11-04 09:48:34.905504+00	\N
\.


--
-- Data for Name: clients; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.clients (user_id, name, address, phone, email, gst_number, notes, is_active, id, created_at, updated_at, deleted_at) FROM stdin;
50a8fc69-85dc-4abf-8ee7-4f18ce831212	client3	address3	9876543213	client3@gmail.com	ABCD1234RFD	\N	t	8c4ca3dd-64f3-4515-9291-d879040cb8ff	2026-09-09 01:36:01.541694+00	2026-09-24 03:55:10.084306+00	\N
50a8fc69-85dc-4abf-8ee7-4f18ce831212	arun	address2	9944263467	client2@gmail.com	ABDCD123GHI	string	t	8d84d090-fe59-4000-b469-24a016fc80f9	2026-09-09 02:06:58.243993+00	2026-10-31 03:15:12.745619+00	\N
50a8fc69-85dc-4abf-8ee7-4f18ce831212	Tenant Test Client	Test Address	9000000001	tenant.test@example.com	TESTGST123	Business context integration test	t	588bb9e1-b9ad-4feb-96fd-64a4b88556a0	2026-10-31 03:19:37.774323+00	2026-10-31 03:20:57.34553+00	2026-10-31 03:20:57.342776+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	Delete API Test	Test Address	9000000002	delete.test@example.com	DELETE123	Testing delete API	t	25e84815-12cf-41fc-9372-755058e3c324	2026-10-31 03:29:45.352295+00	2026-10-31 03:30:34.832999+00	2026-10-31 03:30:34.827812+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	ironman	ironman	98765432123	ironman@gmail.com	adsfrradc1234	\N	t	7ccd6766-7223-4d6f-9fe1-468abbcbe8ad	2026-09-11 02:15:01.134535+00	2026-11-05 01:55:06.467426+00	2026-11-05 01:55:06.403977+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	john	address6	9876543216	client6@gmail.com	ABCS333GH	\N	t	a7720acd-c647-477c-ac9d-937c83d62934	2026-09-09 02:08:51.064777+00	2026-09-10 01:25:37.21435+00	2026-09-10 01:25:37.207919+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	john	address5	9876543215	client5@gmail.com	asdfgbr1234	\N	t	9530cc2f-ca2a-4a5e-99e8-d1a9d4d43811	2026-09-09 02:17:51.483745+00	2026-09-10 02:23:19.442495+00	\N
50a8fc69-85dc-4abf-8ee7-4f18ce831212	goat	address4	99876543214	client4@gmail.com	ASBDCE4	\N	t	483c5eea-dbc0-45b4-8034-ffed7fb407ee	2026-09-09 02:19:28.726386+00	2026-09-23 02:56:30.77464+00	\N
\.


--
-- Data for Name: document_columns; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.document_columns (table_id, name, col_type, width, alignment, format_mask, sort_order, id, created_at, updated_at, deleted_at) FROM stdin;
1fa38a36-2b91-45b7-8a99-c36f0f4f92e1	S.No	number	60	center	\N	0	d6000023-5102-4942-9ea0-c8536fb94fd9	2026-09-09 02:16:17.041529+00	2026-09-09 02:16:17.04154+00	\N
1fa38a36-2b91-45b7-8a99-c36f0f4f92e1	Item / Description	text	250	left	\N	1	5cb61d2f-031f-48c5-b9e0-8a494f8758eb	2026-09-09 02:16:17.041553+00	2026-09-09 02:16:17.041554+00	\N
1fa38a36-2b91-45b7-8a99-c36f0f4f92e1	Quantity	number	90	right	\N	2	a12f8f37-e277-4759-836a-062d793edc72	2026-09-09 02:16:17.041566+00	2026-09-09 02:16:17.041568+00	\N
1fa38a36-2b91-45b7-8a99-c36f0f4f92e1	Rate	currency	120	right	\N	3	57171125-5a7f-4289-bed2-13e3a876d915	2026-09-09 02:16:17.041577+00	2026-09-09 02:16:17.041577+00	\N
1fa38a36-2b91-45b7-8a99-c36f0f4f92e1	Amount	currency	140	right	\N	4	c3c64342-2938-493e-8c20-b72e2786e4eb	2026-09-09 02:16:17.041582+00	2026-09-09 02:16:17.041583+00	\N
a25457e0-c958-496d-ba01-0963495ea9ca	S.No	number	60	center	\N	0	8db0044f-9c6b-4473-a0dc-1c23dfd06cab	2026-09-23 02:56:31.7045+00	2026-09-23 02:56:31.704507+00	\N
a25457e0-c958-496d-ba01-0963495ea9ca	Item / Description	text	250	left	\N	1	8ba5af70-59dd-4d74-9b70-23977adeea4e	2026-09-23 02:56:31.704513+00	2026-09-23 02:56:31.704513+00	\N
a25457e0-c958-496d-ba01-0963495ea9ca	Quantity	number	90	right	\N	2	21afecfa-3fa0-4b17-87e4-feb90bb686cc	2026-09-23 02:56:31.704519+00	2026-09-23 02:56:31.704519+00	\N
a25457e0-c958-496d-ba01-0963495ea9ca	Rate	currency	120	right	\N	3	45ce2920-719c-47a1-89dc-686585cc1a87	2026-09-23 02:56:31.704524+00	2026-09-23 02:56:31.704525+00	\N
b4135271-977f-44ea-b53d-9832d9052245	S.No	number	60	center	\N	0	f615144a-0baa-4233-9f26-316f74a6ce63	2026-09-24 05:17:18.676798+00	2026-09-24 05:17:18.676809+00	\N
b4135271-977f-44ea-b53d-9832d9052245	Item / Description	text	250	left	\N	1	b369c075-8360-4f75-afe8-351e88c5471b	2026-09-24 05:17:18.676818+00	2026-09-24 05:17:18.676819+00	\N
b4135271-977f-44ea-b53d-9832d9052245	Quantity	number	90	right	\N	2	24ce1482-9232-4c59-b1cd-0db665da4a56	2026-09-24 05:17:18.676826+00	2026-09-24 05:17:18.676827+00	\N
b4135271-977f-44ea-b53d-9832d9052245	Rate	currency	120	right	\N	3	8edb1adf-eea8-4f27-a2a4-ebff45b648b9	2026-09-24 05:17:18.676832+00	2026-09-24 05:17:18.676833+00	\N
b4135271-977f-44ea-b53d-9832d9052245	Amount	currency	140	right	\N	4	223ca90f-94ab-4ee9-8af1-ab99820e373b	2026-09-24 05:17:18.676839+00	2026-09-24 05:17:18.67684+00	\N
38664059-0100-4ba9-b377-8c80c44f7a7e	S.No	number	60	center	\N	0	8bcd5aa9-ff53-4416-8455-9e1260c33a70	2026-09-11 01:46:09.416726+00	2026-09-11 01:46:09.416737+00	\N
38664059-0100-4ba9-b377-8c80c44f7a7e	Item / Description	text	250	left	\N	1	67e3161d-785b-4556-8e0d-564de5d07dc2	2026-09-11 01:46:09.416746+00	2026-09-11 01:46:09.416747+00	\N
38664059-0100-4ba9-b377-8c80c44f7a7e	Rate	currency	120	right	\N	2	82288905-848d-4d28-a96c-bc64d6c93aed	2026-09-11 01:46:09.416753+00	2026-09-11 01:46:09.416753+00	\N
38664059-0100-4ba9-b377-8c80c44f7a7e	Amount	currency	140	right	\N	3	466dbff2-eccd-4ced-8827-49449d29c7ad	2026-09-11 01:46:09.416759+00	2026-09-11 01:46:09.41676+00	\N
ddcb2f9e-cdb2-498e-ae47-d67f8c87731b	S.No	number	60	center	\N	0	05b58776-f584-49c5-abf7-1fcaa95375d0	2026-09-09 02:42:52.976595+00	2026-09-09 02:42:52.976606+00	\N
ddcb2f9e-cdb2-498e-ae47-d67f8c87731b	Item / Description	text	250	left	\N	1	202da753-e1bf-465c-9d08-f4a087409bae	2026-09-09 02:42:52.976613+00	2026-09-09 02:42:52.976614+00	\N
ddcb2f9e-cdb2-498e-ae47-d67f8c87731b	Quantity	number	90	right	\N	2	5aae0604-1da6-4a8b-850a-e34bbca9d3c5	2026-09-09 02:42:52.976619+00	2026-09-09 02:42:52.97662+00	\N
ddcb2f9e-cdb2-498e-ae47-d67f8c87731b	Rate	currency	120	right	\N	3	06e7f0d9-7e41-4c58-8180-1968bbd6a699	2026-09-09 02:42:52.976624+00	2026-09-09 02:42:52.976625+00	\N
ddcb2f9e-cdb2-498e-ae47-d67f8c87731b	Amount	currency	140	right	\N	4	442fd7bf-8141-40d6-b1c2-35345394c940	2026-09-09 02:42:52.97663+00	2026-09-09 02:42:52.97663+00	\N
2f0527f1-ec2b-4f03-a859-958ed03479d0	S.No	number	60	center	\N	0	49d8cfb2-7e46-419c-9763-834945b8beb7	2026-09-09 02:42:57.329273+00	2026-09-09 02:42:57.329288+00	\N
2f0527f1-ec2b-4f03-a859-958ed03479d0	Item / Description	text	250	left	\N	1	059a64f7-5f4b-46a2-898d-0e5f5bfda8a9	2026-09-09 02:42:57.3293+00	2026-09-09 02:42:57.329302+00	\N
2f0527f1-ec2b-4f03-a859-958ed03479d0	Quantity	number	90	right	\N	2	84b731da-0a25-45c9-aba4-7dec37863c49	2026-09-09 02:42:57.329311+00	2026-09-09 02:42:57.329312+00	\N
2f0527f1-ec2b-4f03-a859-958ed03479d0	Rate	currency	120	right	\N	3	bf7c655f-a1e8-45f5-b9c5-2d3dcc3dc056	2026-09-09 02:42:57.329318+00	2026-09-09 02:42:57.329318+00	\N
2f0527f1-ec2b-4f03-a859-958ed03479d0	Amount	currency	140	right	\N	4	2331f22c-5584-41d7-9a6c-7554cb871ec4	2026-09-09 02:42:57.329324+00	2026-09-09 02:42:57.329326+00	\N
2fab856a-bc09-4b7e-879b-0c16a8f52fe4	S.No	number	60	center	\N	0	57db5c83-902f-4daf-a615-4343863bf5ce	2026-09-10 02:41:10.044121+00	2026-09-10 02:41:10.044134+00	\N
2fab856a-bc09-4b7e-879b-0c16a8f52fe4	Item / Description	text	250	left	\N	1	0547c5a9-9bd1-4a32-95eb-489a88de9faf	2026-09-10 02:41:10.044151+00	2026-09-10 02:41:10.044153+00	\N
2fab856a-bc09-4b7e-879b-0c16a8f52fe4	Quantity	number	90	right	\N	2	dc85cf07-6bdc-49b2-9e16-ce858c0226c3	2026-09-10 02:41:10.044168+00	2026-09-10 02:41:10.044169+00	\N
2fab856a-bc09-4b7e-879b-0c16a8f52fe4	Rate	currency	120	right	\N	3	9379db85-7a27-4156-a868-15980dfdecb4	2026-09-10 02:41:10.044177+00	2026-09-10 02:41:10.044178+00	\N
2fab856a-bc09-4b7e-879b-0c16a8f52fe4	Amount	currency	140	right	\N	4	10881815-e20f-4d04-9735-0df2cb245863	2026-09-10 02:41:10.044184+00	2026-09-10 02:41:10.044185+00	\N
f37ca885-62c7-4ce8-be30-2df7af87add2	Item / Description	text	140	left	\N	0	ae931e60-fde7-40a3-aa97-ef0f9a8a1141	2026-09-11 01:15:39.767025+00	2026-09-11 01:15:39.767035+00	\N
f37ca885-62c7-4ce8-be30-2df7af87add2	Quantity	number	140	right	\N	1	932b9fbd-a28f-419c-b24d-d9434448d573	2026-09-11 01:15:39.767049+00	2026-09-11 01:15:39.76705+00	\N
f37ca885-62c7-4ce8-be30-2df7af87add2	Rate	number	140	right	\N	2	d934e955-c746-4b6c-90fe-1a5281a9946c	2026-09-11 01:15:39.767058+00	2026-09-11 01:15:39.767059+00	\N
00929859-8feb-4892-b0a8-2c67e39577d0	S.No	number	60	center	\N	0	2ffaa883-7b04-4d1c-8791-88029653fc20	2026-09-11 02:17:11.117142+00	2026-09-11 02:17:11.117144+00	\N
00929859-8feb-4892-b0a8-2c67e39577d0	Item / Description	text	250	left	\N	1	f1b5f1d5-73fc-401a-be01-5df507b408af	2026-09-11 02:17:11.117149+00	2026-09-11 02:17:11.11715+00	\N
00929859-8feb-4892-b0a8-2c67e39577d0	Quantity	number	90	right	\N	2	f7ec1ba1-2413-4d0e-b8f1-f11c6fd42e42	2026-09-11 02:17:11.117154+00	2026-09-11 02:17:11.117154+00	\N
00929859-8feb-4892-b0a8-2c67e39577d0	Rate	currency	120	right	\N	3	9df95099-7af1-4b1c-b14a-2ad8f746495a	2026-09-11 02:17:11.117158+00	2026-09-11 02:17:11.117159+00	\N
00929859-8feb-4892-b0a8-2c67e39577d0	Amount	currency	140	right	\N	4	de9df3d3-3c2b-446e-8a84-abb67ed703b5	2026-09-11 02:17:11.117163+00	2026-09-11 02:17:11.117164+00	\N
910bfe3e-a216-4e88-9f13-902f6a41f83e	Item / Description	text	140	left	\N	0	1678e273-9e13-4caa-88e5-143079c86bd8	2026-09-11 01:33:49.964026+00	2026-09-11 01:33:49.964072+00	\N
910bfe3e-a216-4e88-9f13-902f6a41f83e	Quantity	number	140	right	\N	1	6cbbf2b2-49f8-41f7-8fcc-4d8d0a5d4dfe	2026-09-11 01:33:49.96422+00	2026-09-11 01:33:49.964239+00	\N
910bfe3e-a216-4e88-9f13-902f6a41f83e	Rate	number	140	right	\N	2	1f90a592-334e-48eb-a8c6-f7b3c45a84ff	2026-09-11 01:33:49.964348+00	2026-09-11 01:33:49.964356+00	\N
910bfe3e-a216-4e88-9f13-902f6a41f83e	Col 4	text	140	right	\N	3	ccfe153e-44a2-4af6-86de-586ed63b3a85	2026-09-11 01:33:49.964439+00	2026-09-11 01:33:49.964457+00	\N
cf89cafb-e020-4e61-ba5d-a871ad6919ac	Item / Description	text	140	left	\N	0	b47b8e90-540d-448c-8313-8e85765e1b4d	2026-09-11 01:33:50.052176+00	2026-09-11 01:33:50.052211+00	\N
cf89cafb-e020-4e61-ba5d-a871ad6919ac	Quantity	number	140	right	\N	1	7d611624-e5fd-431b-be3a-8530740d0cf7	2026-09-11 01:33:50.052313+00	2026-09-11 01:33:50.052334+00	\N
cf89cafb-e020-4e61-ba5d-a871ad6919ac	Rate	number	140	right	\N	2	0839b550-ba25-42d4-84d2-218b0b58365a	2026-09-11 01:33:50.05267+00	2026-09-11 01:33:50.052692+00	\N
a25457e0-c958-496d-ba01-0963495ea9ca	Amount	currency	140	right	\N	4	ede62463-dc60-4d9e-8b1b-6b597f1baed8	2026-09-23 02:56:31.704529+00	2026-09-23 02:56:31.70453+00	\N
588903a9-6669-4196-bd7d-8288be5217b0	S.No	number	60	center	\N	0	fe517768-0932-4cfc-820d-e8b70993bc81	2026-09-25 03:13:02.17628+00	2026-09-25 03:13:02.176292+00	\N
588903a9-6669-4196-bd7d-8288be5217b0	Item / Description	text	250	left	\N	1	0f20aeb8-7150-4d69-a38b-ddc8d962e148	2026-09-25 03:13:02.176302+00	2026-09-25 03:13:02.176303+00	\N
588903a9-6669-4196-bd7d-8288be5217b0	Quantity	number	90	right	\N	2	812afb7a-ca2d-4a53-90f1-48003bc05782	2026-09-25 03:13:02.176309+00	2026-09-25 03:13:02.17631+00	\N
588903a9-6669-4196-bd7d-8288be5217b0	Rate	currency	120	right	\N	3	82c0052c-8736-4d5d-a797-9951a325cfa0	2026-09-25 03:13:02.176316+00	2026-09-25 03:13:02.176317+00	\N
588903a9-6669-4196-bd7d-8288be5217b0	Amount	currency	140	right	\N	4	8cd87951-b1d3-4e06-b878-0c19a572d2ae	2026-09-25 03:13:02.176322+00	2026-09-25 03:13:02.176323+00	\N
13047ceb-3fe8-4e88-aa2f-a3ee29d0c824	S.No	number	60	center	\N	0	0d0db0ce-5bf6-4fab-8b07-921c614f5297	2026-09-24 02:14:23.157373+00	2026-09-24 02:14:23.157381+00	\N
13047ceb-3fe8-4e88-aa2f-a3ee29d0c824	Item / Description	text	250	left	\N	1	adb7098a-b9c9-42fd-8a73-ce1df8369832	2026-09-24 02:14:23.157389+00	2026-09-24 02:14:23.15739+00	\N
13047ceb-3fe8-4e88-aa2f-a3ee29d0c824	Quantity	number	90	right	\N	2	1e552cba-ca2c-4d57-9132-93448129a398	2026-09-24 02:14:23.157394+00	2026-09-24 02:14:23.157395+00	\N
13047ceb-3fe8-4e88-aa2f-a3ee29d0c824	Rate	currency	120	right	\N	3	83bda68a-54b7-4d25-96b8-ab88d48e401c	2026-09-24 02:14:23.157399+00	2026-09-24 02:14:23.157399+00	\N
13047ceb-3fe8-4e88-aa2f-a3ee29d0c824	Amount	currency	140	right	\N	4	1b8ff9a8-5b22-4738-b417-4e64e0740d35	2026-09-24 02:14:23.157403+00	2026-09-24 02:14:23.157404+00	\N
a2a4eb8e-fd44-40bb-8a64-fffef38bf221	S.No	number	60	center	\N	0	0b6bd56a-b597-47f7-ac3f-7682df891fc4	2026-09-24 02:18:33.217379+00	2026-09-24 02:18:33.217391+00	\N
a2a4eb8e-fd44-40bb-8a64-fffef38bf221	Item / Description	text	250	left	\N	1	1c86365c-511f-4fd7-8074-78bb18d1731e	2026-09-24 02:18:33.217408+00	2026-09-24 02:18:33.217409+00	\N
a2a4eb8e-fd44-40bb-8a64-fffef38bf221	Quantity	number	90	right	\N	2	5d3ca484-3369-4d2d-84ae-9187df1eb6ee	2026-09-24 02:18:33.217418+00	2026-09-24 02:18:33.217418+00	\N
a2a4eb8e-fd44-40bb-8a64-fffef38bf221	Rate	currency	120	right	\N	3	44683add-4a92-420b-842b-4281554a75c2	2026-09-24 02:18:33.217428+00	2026-09-24 02:18:33.21743+00	\N
a2a4eb8e-fd44-40bb-8a64-fffef38bf221	Amount	currency	140	right	\N	4	e0942c4b-7ee1-48c6-8eae-9b30e20556b9	2026-09-24 02:18:33.217443+00	2026-09-24 02:18:33.217445+00	\N
f985e4e9-d439-48dd-ad36-e46c768708a0	S.No	number	60	center	\N	0	882edd5d-741a-43f7-8126-6bf7245da301	2026-09-24 03:27:21.156871+00	2026-09-24 03:27:21.156879+00	\N
f985e4e9-d439-48dd-ad36-e46c768708a0	Item / Description	text	250	left	\N	1	70721099-6828-4467-b264-4a25fd258f93	2026-09-24 03:27:21.156889+00	2026-09-24 03:27:21.15689+00	\N
f985e4e9-d439-48dd-ad36-e46c768708a0	Quantity	number	90	right	\N	2	b66cc29f-fc8d-496c-bc78-dfdc176f3f72	2026-09-24 03:27:21.156917+00	2026-09-24 03:27:21.156919+00	\N
f985e4e9-d439-48dd-ad36-e46c768708a0	Rate	currency	120	right	\N	3	9d5536e5-fdae-48ff-8305-9f5457c6f308	2026-09-24 03:27:21.156929+00	2026-09-24 03:27:21.156929+00	\N
f985e4e9-d439-48dd-ad36-e46c768708a0	Amount	currency	140	right	\N	4	90095af6-c0e3-408a-83a8-1470244f234c	2026-09-24 03:27:21.156934+00	2026-09-24 03:27:21.156935+00	\N
a7ae2e09-a411-474b-8d02-2df750da6071	S.No	number	60	center	\N	0	f44f5275-9ad0-47fa-a53b-1908b7af3df7	2026-09-24 03:55:11.049246+00	2026-09-24 03:55:11.049263+00	\N
a7ae2e09-a411-474b-8d02-2df750da6071	Item / Description	text	250	left	\N	1	853ef26b-b1a0-455a-a1fa-0eb596a7c6b7	2026-09-24 03:55:11.049308+00	2026-09-24 03:55:11.049308+00	\N
a7ae2e09-a411-474b-8d02-2df750da6071	Quantity	number	90	right	\N	2	cbea80ec-e64a-4c33-98bd-0ee8974ba717	2026-09-24 03:55:11.049315+00	2026-09-24 03:55:11.049316+00	\N
a7ae2e09-a411-474b-8d02-2df750da6071	Rate	currency	120	right	\N	3	7c9d2717-5f19-4350-b8e5-e91e10a6899d	2026-09-24 03:55:11.049321+00	2026-09-24 03:55:11.049322+00	\N
a7ae2e09-a411-474b-8d02-2df750da6071	Amount	currency	140	right	\N	4	7420e34e-cf98-4114-9a70-75a18be3a3b1	2026-09-24 03:55:11.049327+00	2026-09-24 03:55:11.049328+00	\N
a87da0be-f578-472c-b4a0-e814aba6a85c	S.No	number	60	center	\N	0	8411d1a9-9b85-49cc-b3db-df0dc577591c	2026-09-24 05:21:56.90048+00	2026-09-24 05:21:56.900485+00	\N
a87da0be-f578-472c-b4a0-e814aba6a85c	Item / Description	text	250	left	\N	1	99ed223c-5fb1-4cb1-aa8a-6e854c15239f	2026-09-24 05:21:56.900553+00	2026-09-24 05:21:56.900555+00	\N
a87da0be-f578-472c-b4a0-e814aba6a85c	Quantity	number	90	right	\N	2	c8af1c52-352d-4be7-92ce-dba7f85ad0c6	2026-09-24 05:21:56.900562+00	2026-09-24 05:21:56.900563+00	\N
a87da0be-f578-472c-b4a0-e814aba6a85c	Rate	currency	120	right	\N	3	36c5b3fb-5b9b-4510-851f-0cbdc2247670	2026-09-24 05:21:56.900567+00	2026-09-24 05:21:56.900568+00	\N
a87da0be-f578-472c-b4a0-e814aba6a85c	Amount	currency	140	right	\N	4	c76942df-cdf3-43fe-add9-9dbe48a23ff0	2026-09-24 05:21:56.900572+00	2026-09-24 05:21:56.900572+00	\N
b8ea2190-6b41-43c9-9e60-1a6c188976d9	S.No	number	60	center	\N	0	b66003ff-132a-46dd-bf96-cc11472076d1	2026-09-24 04:33:28.260215+00	2026-09-24 04:33:28.260223+00	\N
b8ea2190-6b41-43c9-9e60-1a6c188976d9	Item / Description	text	250	left	\N	1	d81e6996-ac79-40cb-9f19-9b59db5318b3	2026-09-24 04:33:28.260228+00	2026-09-24 04:33:28.260228+00	\N
b8ea2190-6b41-43c9-9e60-1a6c188976d9	Quantity	number	90	right	\N	2	ede55be9-286b-4ff0-b452-d923e6ca420b	2026-09-24 04:33:28.260232+00	2026-09-24 04:33:28.260233+00	\N
b8ea2190-6b41-43c9-9e60-1a6c188976d9	Rate	currency	120	right	\N	3	5dc86866-ce33-496c-93ea-86797c93e2f6	2026-09-24 04:33:28.260237+00	2026-09-24 04:33:28.260237+00	\N
b8ea2190-6b41-43c9-9e60-1a6c188976d9	Amount	currency	140	right	\N	4	8b25524f-9188-402d-b967-18edb7dea972	2026-09-24 04:33:28.260242+00	2026-09-24 04:33:28.260242+00	\N
833c9e5f-20c6-4ffa-9ea4-0e6016c16094	S.No	number	60	center	\N	0	208bded8-dc19-47ce-8275-3bd5b19fd4d1	2026-09-24 06:14:56.993579+00	2026-09-24 06:14:56.993586+00	\N
833c9e5f-20c6-4ffa-9ea4-0e6016c16094	Item / Description	text	250	left	\N	1	54b644a5-ce9f-42ca-9500-69132ed002b4	2026-09-24 06:14:56.993592+00	2026-09-24 06:14:56.993593+00	\N
833c9e5f-20c6-4ffa-9ea4-0e6016c16094	Quantity	number	90	right	\N	2	833c3141-23ef-49f1-a438-b16b323e69de	2026-09-24 06:14:56.993597+00	2026-09-24 06:14:56.993597+00	\N
833c9e5f-20c6-4ffa-9ea4-0e6016c16094	Rate	currency	120	right	\N	3	ebce41cf-c9e0-4e7e-9260-48a2b4713457	2026-09-24 06:14:56.993601+00	2026-09-24 06:14:56.993602+00	\N
833c9e5f-20c6-4ffa-9ea4-0e6016c16094	Amount	currency	140	right	\N	4	5c3b6322-dc45-40a0-987c-b06e9443a91e	2026-09-24 06:14:56.993606+00	2026-09-24 06:14:56.993606+00	\N
e5d32b90-c9a5-40d3-aa43-3c86a2ea53a4	S.No	number	60	center	\N	0	a9de033b-ba95-42a9-b0dc-53aac5eabf90	2026-09-24 14:33:16.275993+00	2026-09-24 14:33:16.276003+00	\N
e5d32b90-c9a5-40d3-aa43-3c86a2ea53a4	Item / Description	text	250	left	\N	1	ba94c4c0-ebbf-454c-949c-8a378708f154	2026-09-24 14:33:16.276009+00	2026-09-24 14:33:16.27601+00	\N
e5d32b90-c9a5-40d3-aa43-3c86a2ea53a4	Quantity	number	90	right	\N	2	55fc3cef-c2e8-4c36-afc6-ae6d57d0d2f0	2026-09-24 14:33:16.276015+00	2026-09-24 14:33:16.276015+00	\N
e5d32b90-c9a5-40d3-aa43-3c86a2ea53a4	Rate	currency	120	right	\N	3	04ff0526-142a-4b4e-a2ea-77ed71bd5723	2026-09-24 14:33:16.276021+00	2026-09-24 14:33:16.276021+00	\N
e5d32b90-c9a5-40d3-aa43-3c86a2ea53a4	Amount	currency	140	right	\N	4	5ccde0dc-81ee-4b77-9d4d-52a4921670d4	2026-09-24 14:33:16.276025+00	2026-09-24 14:33:16.276026+00	\N
1c12cff3-a684-42e6-a4ab-948362b9e88f	S.No	number	60	center	\N	0	9b90d908-bd49-4420-a7d5-6e1cc875bcfc	2026-09-24 14:33:32.333118+00	2026-09-24 14:33:32.333132+00	\N
1c12cff3-a684-42e6-a4ab-948362b9e88f	Item / Description	text	250	left	\N	1	79c32db8-e315-4ca1-bc3b-6a2207830ea8	2026-09-24 14:33:32.333149+00	2026-09-24 14:33:32.33315+00	\N
ec856242-0702-4cf3-a0c6-a8dc20103fca	S.No	number	60	center	\N	0	012a0374-743d-493e-9f72-309defe5a8ed	2026-09-11 02:18:15.661982+00	2026-09-11 02:18:15.661993+00	\N
ec856242-0702-4cf3-a0c6-a8dc20103fca	Item / Description	text	250	left	\N	1	21762476-21d5-4881-8f36-ff38b923cd02	2026-09-11 02:18:15.661998+00	2026-09-11 02:18:15.661999+00	\N
ec856242-0702-4cf3-a0c6-a8dc20103fca	Quantity	number	90	right	\N	2	21ac5c32-0987-4e87-872c-ae5644499ea8	2026-09-11 02:18:15.662003+00	2026-09-11 02:18:15.662004+00	\N
ec856242-0702-4cf3-a0c6-a8dc20103fca	Rate	currency	120	right	\N	3	ba6b47d0-19a5-4885-9871-e03ae62677c9	2026-09-11 02:18:15.662008+00	2026-09-11 02:18:15.662009+00	\N
ec856242-0702-4cf3-a0c6-a8dc20103fca	Amount	currency	140	right	\N	4	9410f012-5523-4340-a079-3f99d2100ca8	2026-09-11 02:18:15.662013+00	2026-09-11 02:18:15.662014+00	\N
d8e71369-4ef0-4d11-83cc-5b8f10d4f952	S.No	number	60	center	\N	0	0064058a-7521-4058-be9a-095a61b39de7	2026-09-11 02:18:22.4449+00	2026-09-11 02:18:22.444907+00	\N
d8e71369-4ef0-4d11-83cc-5b8f10d4f952	Item / Description	text	250	left	\N	1	d2b8b0ac-6509-4d99-9ae1-bb89aeae438d	2026-09-11 02:18:22.444913+00	2026-09-11 02:18:22.444914+00	\N
d8e71369-4ef0-4d11-83cc-5b8f10d4f952	Quantity	number	90	right	\N	2	601b364a-7e50-479a-9fd2-a39de0c377f1	2026-09-11 02:18:22.444918+00	2026-09-11 02:18:22.444919+00	\N
d8e71369-4ef0-4d11-83cc-5b8f10d4f952	Rate	currency	120	right	\N	3	a2f150b7-6733-43cd-ad38-cd080a988ca7	2026-09-11 02:18:22.444923+00	2026-09-11 02:18:22.444923+00	\N
d8e71369-4ef0-4d11-83cc-5b8f10d4f952	Amount	currency	140	right	\N	4	c384edcf-d0dc-43ed-9501-3afc80952b4e	2026-09-11 02:18:22.444927+00	2026-09-11 02:18:22.444928+00	\N
a021779c-39e0-46ae-9bc5-83300437b327	S.No	number	60	center	\N	0	50002c14-51cc-4e4f-80ed-b01427bd95fc	2026-09-23 12:26:40.688776+00	2026-09-23 12:26:40.688784+00	\N
a021779c-39e0-46ae-9bc5-83300437b327	Item / Description	text	250	left	\N	1	51c4c7d3-2c00-4e54-9c15-8c78aa8e0c62	2026-09-23 12:26:40.688791+00	2026-09-23 12:26:40.688791+00	\N
a021779c-39e0-46ae-9bc5-83300437b327	Quantity	number	90	right	\N	2	77fe5a5b-9370-434a-bde9-4029c815d7bc	2026-09-23 12:26:40.688796+00	2026-09-23 12:26:40.688796+00	\N
a021779c-39e0-46ae-9bc5-83300437b327	Rate	currency	120	right	\N	3	85ec9b61-1636-4c15-8f7c-e58414dde226	2026-09-23 12:26:40.688801+00	2026-09-23 12:26:40.688801+00	\N
a021779c-39e0-46ae-9bc5-83300437b327	Amount	currency	140	right	\N	4	6fa95c2e-c48a-4fbe-9bda-c73cdf0695e1	2026-09-23 12:26:40.688806+00	2026-09-23 12:26:40.688807+00	\N
516c9f01-e68d-4fe5-88f5-6968dd4c7645	S.No	number	60	center	\N	0	ee09c557-339f-4065-8f3c-e7ffae633279	2026-09-23 12:28:25.684602+00	2026-09-23 12:28:25.684611+00	\N
516c9f01-e68d-4fe5-88f5-6968dd4c7645	Item / Description	text	250	left	\N	1	0a023ae7-6474-430e-9e1d-792f6dd41161	2026-09-23 12:28:25.684619+00	2026-09-23 12:28:25.684619+00	\N
516c9f01-e68d-4fe5-88f5-6968dd4c7645	Quantity	number	90	right	\N	2	77cd657d-974f-4937-a4b6-ed5b417ce474	2026-09-23 12:28:25.684624+00	2026-09-23 12:28:25.684625+00	\N
516c9f01-e68d-4fe5-88f5-6968dd4c7645	Rate	currency	120	right	\N	3	65497a0c-7062-4490-800b-f1be9326f8d7	2026-09-23 12:28:25.684629+00	2026-09-23 12:28:25.684629+00	\N
516c9f01-e68d-4fe5-88f5-6968dd4c7645	Amount	currency	140	right	\N	4	eddb36f4-c503-48b8-ae28-8602ff3d5a9d	2026-09-23 12:28:25.684633+00	2026-09-23 12:28:25.684634+00	\N
997622cf-9319-4191-aa8e-792a1d607050	S.No	number	60	center	\N	0	e84cd8c4-a003-4cc2-b7b5-7d0c2c60e58a	2026-09-24 02:46:08.599725+00	2026-09-24 02:46:08.599731+00	\N
997622cf-9319-4191-aa8e-792a1d607050	Item / Description	text	250	left	\N	1	3d77de8c-78b3-42e1-ba39-c964e2308ba4	2026-09-24 02:46:08.599741+00	2026-09-24 02:46:08.599742+00	\N
997622cf-9319-4191-aa8e-792a1d607050	Quantity	number	90	right	\N	2	6a92f4af-d956-4dab-8be3-244dee1f28cb	2026-09-24 02:46:08.599748+00	2026-09-24 02:46:08.599748+00	\N
997622cf-9319-4191-aa8e-792a1d607050	Rate	currency	120	right	\N	3	237290ba-8122-40f0-be9a-834c32a98d25	2026-09-24 02:46:08.599753+00	2026-09-24 02:46:08.599754+00	\N
997622cf-9319-4191-aa8e-792a1d607050	Amount	currency	140	right	\N	4	4490bb3c-905a-4992-b878-c7632939d9c1	2026-09-24 02:46:08.599758+00	2026-09-24 02:46:08.599758+00	\N
d9edf631-6579-4e5e-a1c9-70c871ac823e	S.No	number	60	center	\N	0	6a078089-93c8-49e1-bc29-f857529800d2	2026-09-24 02:57:16.822237+00	2026-09-24 02:57:16.822243+00	\N
d9edf631-6579-4e5e-a1c9-70c871ac823e	Item / Description	text	250	left	\N	1	ae9bf692-6e55-4cac-b748-8c9d3cf10967	2026-09-24 02:57:16.822249+00	2026-09-24 02:57:16.82225+00	\N
d9edf631-6579-4e5e-a1c9-70c871ac823e	Quantity	number	90	right	\N	2	76b4c3db-c99d-4ae3-a67b-267d4ca229d0	2026-09-24 02:57:16.822254+00	2026-09-24 02:57:16.822255+00	\N
d9edf631-6579-4e5e-a1c9-70c871ac823e	Rate	currency	120	right	\N	3	ab583f14-dc98-4aa4-9f7d-78abf9eeea5f	2026-09-24 02:57:16.822259+00	2026-09-24 02:57:16.82226+00	\N
d9edf631-6579-4e5e-a1c9-70c871ac823e	Amount	currency	140	right	\N	4	159e322f-a9ea-4f9b-9e7d-64b99faeec88	2026-09-24 02:57:16.822264+00	2026-09-24 02:57:16.822264+00	\N
df19b3ab-2a0b-4519-bf5a-25e5b5eae862	S.No	number	60	center	\N	0	cb99b567-d0c3-4caa-bbac-9fb88fe4015f	2026-09-25 03:16:20.777143+00	2026-09-25 03:16:20.777153+00	\N
22fceda4-efb5-46ff-b953-16acb52609a9	S.No	number	60	center	\N	0	c14a3ce5-b808-44e3-ad48-7f184d39c657	2026-09-24 04:32:51.307841+00	2026-09-24 04:32:51.307847+00	\N
22fceda4-efb5-46ff-b953-16acb52609a9	Item / Description	text	250	left	\N	1	1a1fde43-59fe-4280-883b-6f3ba5f2e11c	2026-09-24 04:32:51.307853+00	2026-09-24 04:32:51.307853+00	\N
22fceda4-efb5-46ff-b953-16acb52609a9	Quantity	number	90	right	\N	2	933cc2b9-5f8e-4769-b42a-1401990ea388	2026-09-24 04:32:51.307857+00	2026-09-24 04:32:51.307858+00	\N
22fceda4-efb5-46ff-b953-16acb52609a9	Rate	currency	120	right	\N	3	4cb8502b-890e-4600-930d-e4121688a68c	2026-09-24 04:32:51.307862+00	2026-09-24 04:32:51.307862+00	\N
22fceda4-efb5-46ff-b953-16acb52609a9	Amount	currency	140	right	\N	4	530bdd79-9011-4789-8df1-d19f18b4ab47	2026-09-24 04:32:51.307866+00	2026-09-24 04:32:51.307866+00	\N
ebc2a079-79ec-40da-b682-88f117579cad	S.No	number	60	center	\N	0	9ae02053-fb68-4671-84d7-e6b52196d7a9	2026-09-24 06:14:34.888984+00	2026-09-24 06:14:34.888993+00	\N
ebc2a079-79ec-40da-b682-88f117579cad	Item / Description	text	250	left	\N	1	0109887b-8a90-4b42-af5c-254cb1e28646	2026-09-24 06:14:34.889001+00	2026-09-24 06:14:34.889001+00	\N
ebc2a079-79ec-40da-b682-88f117579cad	Quantity	number	90	right	\N	2	5e4dfa2c-585f-45ae-bbc1-200db30f4c4d	2026-09-24 06:14:34.889006+00	2026-09-24 06:14:34.889007+00	\N
ebc2a079-79ec-40da-b682-88f117579cad	Rate	currency	120	right	\N	3	4821a704-49d3-4e94-a96e-f976e656dd4e	2026-09-24 06:14:34.889011+00	2026-09-24 06:14:34.889012+00	\N
ebc2a079-79ec-40da-b682-88f117579cad	Amount	currency	140	right	\N	4	0034f413-fc68-4152-a28d-274a939435c6	2026-09-24 06:14:34.889017+00	2026-09-24 06:14:34.889017+00	\N
f38e8de4-9cb1-44ec-b4e7-1bd2f4749d09	S.No	number	60	center	\N	0	56c2d46d-4cff-48a5-ad33-828176ab303c	2026-09-24 14:25:07.661837+00	2026-09-24 14:25:07.661847+00	\N
f38e8de4-9cb1-44ec-b4e7-1bd2f4749d09	Item / Description	text	250	left	\N	1	d7cb20b8-fef5-46c7-a5a5-b7cda308d804	2026-09-24 14:25:07.661858+00	2026-09-24 14:25:07.661859+00	\N
f38e8de4-9cb1-44ec-b4e7-1bd2f4749d09	Quantity	number	90	right	\N	2	08c32e84-d6be-4617-89ce-dea5d4dc95c8	2026-09-24 14:25:07.661865+00	2026-09-24 14:25:07.661866+00	\N
f38e8de4-9cb1-44ec-b4e7-1bd2f4749d09	Rate	currency	120	right	\N	3	c5f4dc72-b979-4d75-beea-4d6980d75ed9	2026-09-24 14:25:07.661871+00	2026-09-24 14:25:07.661871+00	\N
f38e8de4-9cb1-44ec-b4e7-1bd2f4749d09	Amount	currency	140	right	\N	4	8df68de9-d64e-4140-b648-bb1ac2f0604e	2026-09-24 14:25:07.661876+00	2026-09-24 14:25:07.661876+00	\N
1c12cff3-a684-42e6-a4ab-948362b9e88f	Quantity	number	90	right	\N	2	e554a815-4d42-4ea3-a074-06c462c7917c	2026-09-24 14:33:32.333161+00	2026-09-24 14:33:32.333163+00	\N
1c12cff3-a684-42e6-a4ab-948362b9e88f	Rate	currency	120	right	\N	3	80637350-38d7-4194-bff2-ed4f1d228d1e	2026-09-24 14:33:32.333174+00	2026-09-24 14:33:32.333175+00	\N
1c12cff3-a684-42e6-a4ab-948362b9e88f	Amount	currency	140	right	\N	4	34b2e467-d957-45c3-b5dd-d03dbe6eac79	2026-09-24 14:33:32.333187+00	2026-09-24 14:33:32.333189+00	\N
d52a98b1-cb4f-4e9b-8dd3-195a1c7e137f	S.No	number	60	center	\N	0	655ae46f-b204-49ed-a173-d8e75cafef65	2026-09-24 14:47:16.553505+00	2026-09-24 14:47:16.553515+00	\N
d52a98b1-cb4f-4e9b-8dd3-195a1c7e137f	Item / Description	text	250	left	\N	1	f7b2e23e-73a0-4086-9696-df5b5525d4af	2026-09-24 14:47:16.553524+00	2026-09-24 14:47:16.553525+00	\N
d52a98b1-cb4f-4e9b-8dd3-195a1c7e137f	Quantity	number	90	right	\N	2	9ada718f-0aee-4dd8-a321-be2a5547e538	2026-09-24 14:47:16.553538+00	2026-09-24 14:47:16.55354+00	\N
d52a98b1-cb4f-4e9b-8dd3-195a1c7e137f	Rate	currency	120	right	\N	3	7e5af077-ac18-4fe9-8d79-d17188bdbade	2026-09-24 14:47:16.553549+00	2026-09-24 14:47:16.55355+00	\N
d52a98b1-cb4f-4e9b-8dd3-195a1c7e137f	Amount	currency	140	right	\N	4	3c405b70-44b9-42fe-adde-25ec654805f1	2026-09-24 14:47:16.553556+00	2026-09-24 14:47:16.553557+00	\N
3d7fee1b-a5ac-4fd0-9291-f55c6f431159	S.No	number	60	center	\N	0	d1ac920e-5e46-463a-9d85-990acf03c13e	2026-09-24 15:04:52.277567+00	2026-09-24 15:04:52.277578+00	\N
3d7fee1b-a5ac-4fd0-9291-f55c6f431159	Item / Description	text	250	left	\N	1	953d76a7-cfc8-44e2-8713-7b8f77d44ed8	2026-09-24 15:04:52.277587+00	2026-09-24 15:04:52.277588+00	\N
3d7fee1b-a5ac-4fd0-9291-f55c6f431159	Quantity	number	90	right	\N	2	8a48373f-3f87-49e5-a92c-bac420655948	2026-09-24 15:04:52.277592+00	2026-09-24 15:04:52.277592+00	\N
3d7fee1b-a5ac-4fd0-9291-f55c6f431159	Rate	currency	120	right	\N	3	dd59c589-bd5a-47d3-9c47-3c2116434868	2026-09-24 15:04:52.277596+00	2026-09-24 15:04:52.277597+00	\N
3d7fee1b-a5ac-4fd0-9291-f55c6f431159	Amount	currency	140	right	\N	4	85594094-f797-4302-b7ad-51bed05d9a91	2026-09-24 15:04:52.277601+00	2026-09-24 15:04:52.277602+00	\N
df19b3ab-2a0b-4519-bf5a-25e5b5eae862	Item / Description	text	250	left	\N	1	a9521317-3e11-45cd-80ec-a0b67fd3beca	2026-09-25 03:16:20.777167+00	2026-09-25 03:16:20.777168+00	\N
df19b3ab-2a0b-4519-bf5a-25e5b5eae862	Quantity	number	90	right	\N	2	c5fc77a6-457c-4c3f-8c3f-86cbc5eaaa21	2026-09-25 03:16:20.777176+00	2026-09-25 03:16:20.777177+00	\N
df19b3ab-2a0b-4519-bf5a-25e5b5eae862	Rate	currency	120	right	\N	3	2763fdc6-9466-48c2-8788-96a10ffc1788	2026-09-25 03:16:20.777184+00	2026-09-25 03:16:20.777185+00	\N
df19b3ab-2a0b-4519-bf5a-25e5b5eae862	Amount	currency	140	right	\N	4	c07e5053-068d-4b44-9a3d-9de6391a7e09	2026-09-25 03:16:20.777189+00	2026-09-25 03:16:20.77719+00	\N
a84391fc-f3df-477a-974f-968470e2bcbb	S.No	number	60	center	\N	0	58254ef4-5351-4ca7-aa91-32692959d0a4	2026-09-25 04:21:45.241242+00	2026-09-25 04:21:45.241257+00	\N
f20b644f-5526-4fd4-a437-e133c02b540c	S.No	number	60	center	\N	0	3854a891-6a53-4d6a-8179-5a1aa3342e97	2026-09-24 15:13:32.282978+00	2026-09-24 15:13:32.28298+00	\N
f20b644f-5526-4fd4-a437-e133c02b540c	Item / Description	text	250	left	\N	1	df09e450-3968-4595-abee-cd9b4a3a37b0	2026-09-24 15:13:32.282986+00	2026-09-24 15:13:32.282986+00	\N
f20b644f-5526-4fd4-a437-e133c02b540c	Quantity	number	90	right	\N	2	045eeddb-0b01-4cbf-9bcc-9f93ca71bd42	2026-09-24 15:13:32.282992+00	2026-09-24 15:13:32.282992+00	\N
f20b644f-5526-4fd4-a437-e133c02b540c	Rate	currency	120	right	\N	3	94a6b846-5cd2-4707-b2ea-f5239c618e4a	2026-09-24 15:13:32.282997+00	2026-09-24 15:13:32.282997+00	\N
f20b644f-5526-4fd4-a437-e133c02b540c	Amount	currency	140	right	\N	4	9c255a1b-cd36-4a57-8046-54ea3031aa91	2026-09-24 15:13:32.283001+00	2026-09-24 15:13:32.283002+00	\N
a6c728f7-b105-454c-b163-1725389b894e	S.No	number	60	center	\N	0	50fd255c-f2f8-4285-ad86-07cd7166bd44	2026-09-24 15:14:17.233394+00	2026-09-24 15:14:17.233404+00	\N
a6c728f7-b105-454c-b163-1725389b894e	Item / Description	text	250	left	\N	1	51e3c468-b834-40a0-be60-bb3dae08018b	2026-09-24 15:14:17.233409+00	2026-09-24 15:14:17.23341+00	\N
a6c728f7-b105-454c-b163-1725389b894e	Quantity	number	90	right	\N	2	df50a99d-cdf8-47d9-97ee-35b11a4c6c72	2026-09-24 15:14:17.233414+00	2026-09-24 15:14:17.233415+00	\N
a6c728f7-b105-454c-b163-1725389b894e	Rate	currency	120	right	\N	3	7b5b8382-ca21-4418-a92d-18178d9f345d	2026-09-24 15:14:17.233419+00	2026-09-24 15:14:17.233419+00	\N
a6c728f7-b105-454c-b163-1725389b894e	Amount	currency	140	right	\N	4	dd49541c-fae8-4330-993d-ec390aba704f	2026-09-24 15:14:17.233423+00	2026-09-24 15:14:17.233424+00	\N
cdc962f1-a22d-456f-8696-cda302fe53e1	S.No	number	60	center	\N	0	d05087f5-f672-40c9-9f89-9eca9973d143	2026-09-24 15:14:50.020971+00	2026-09-24 15:14:50.020984+00	\N
cdc962f1-a22d-456f-8696-cda302fe53e1	Item / Description	text	250	left	\N	1	155c7651-4bb5-4307-9754-af5544677013	2026-09-24 15:14:50.021002+00	2026-09-24 15:14:50.021003+00	\N
cdc962f1-a22d-456f-8696-cda302fe53e1	Quantity	number	90	right	\N	2	a731041f-8cf3-432d-93e4-3f5ef02cb616	2026-09-24 15:14:50.021011+00	2026-09-24 15:14:50.021011+00	\N
cdc962f1-a22d-456f-8696-cda302fe53e1	Rate	currency	120	right	\N	3	d8e15005-f613-4c16-bfdd-ad9353a79d26	2026-09-24 15:14:50.021018+00	2026-09-24 15:14:50.021019+00	\N
cdc962f1-a22d-456f-8696-cda302fe53e1	Amount	currency	140	right	\N	4	517243e5-3095-4850-a9bc-0461fb39924f	2026-09-24 15:14:50.021024+00	2026-09-24 15:14:50.021025+00	\N
47eb5fea-e973-4d73-aaa8-3d0cab0e1180	S.No	number	60	center	\N	0	4baf0405-2416-4aac-9c00-838aeaf63f30	2026-09-24 15:18:34.877868+00	2026-09-24 15:18:34.877878+00	\N
47eb5fea-e973-4d73-aaa8-3d0cab0e1180	Item / Description	text	250	left	\N	1	6ee82aa4-387a-40f7-a5a5-372c0057bc4d	2026-09-24 15:18:34.877884+00	2026-09-24 15:18:34.877884+00	\N
47eb5fea-e973-4d73-aaa8-3d0cab0e1180	Quantity	number	90	right	\N	2	d802df98-e086-4c73-993e-6fc1d7970a4e	2026-09-24 15:18:34.877889+00	2026-09-24 15:18:34.87789+00	\N
47eb5fea-e973-4d73-aaa8-3d0cab0e1180	Rate	currency	120	right	\N	3	71e8cdc1-5973-4932-a0ad-562ae2b40e6d	2026-09-24 15:18:34.877894+00	2026-09-24 15:18:34.877894+00	\N
47eb5fea-e973-4d73-aaa8-3d0cab0e1180	Amount	currency	140	right	\N	4	3de6bd83-7adc-4e90-9634-83bf259081a9	2026-09-24 15:18:34.877899+00	2026-09-24 15:18:34.8779+00	\N
e51f4336-96f5-4fb8-bb93-ff7fe441f7fd	S.No	number	60	center	\N	0	a7faf620-42bc-4a0a-bfd6-df1b04ce4af0	2026-09-24 16:48:14.139587+00	2026-09-24 16:48:14.139597+00	\N
e51f4336-96f5-4fb8-bb93-ff7fe441f7fd	Item / Description	text	250	left	\N	1	429b1772-5005-4b7e-a3b1-dd745ba618ed	2026-09-24 16:48:14.139606+00	2026-09-24 16:48:14.139607+00	\N
e51f4336-96f5-4fb8-bb93-ff7fe441f7fd	Quantity	number	90	right	\N	2	fab384a2-4364-4c0d-94e3-f8f7d76b1f2e	2026-09-24 16:48:14.139614+00	2026-09-24 16:48:14.139614+00	\N
e51f4336-96f5-4fb8-bb93-ff7fe441f7fd	Rate	currency	120	right	\N	3	c2456c5f-f1a4-4cbc-b535-5f163a5c0fc1	2026-09-24 16:48:14.13962+00	2026-09-24 16:48:14.139621+00	\N
e51f4336-96f5-4fb8-bb93-ff7fe441f7fd	Amount	currency	140	right	\N	4	5a47c1c6-ec83-4b22-8068-0e6d00dc586d	2026-09-24 16:48:14.139626+00	2026-09-24 16:48:14.139627+00	\N
4c6eae7f-511f-43cf-9809-55570701bf14	S.No	number	60	center	\N	0	bc77ed98-5c7d-46e3-8d8b-693d0102fbd9	2026-09-24 17:00:35.651671+00	2026-09-24 17:00:35.651682+00	\N
4c6eae7f-511f-43cf-9809-55570701bf14	Item / Description	text	250	left	\N	1	4191226b-aa8d-4acb-91bd-33f3e18c0eac	2026-09-24 17:00:35.651691+00	2026-09-24 17:00:35.651692+00	\N
4c6eae7f-511f-43cf-9809-55570701bf14	Quantity	number	90	right	\N	2	e4550a94-c0ef-47b4-a2c4-eaf28c677d4f	2026-09-24 17:00:35.651704+00	2026-09-24 17:00:35.651706+00	\N
4c6eae7f-511f-43cf-9809-55570701bf14	Rate	currency	120	right	\N	3	a48663cc-132e-4d7b-bca7-2c74ec16c518	2026-09-24 17:00:35.651716+00	2026-09-24 17:00:35.651717+00	\N
4c6eae7f-511f-43cf-9809-55570701bf14	Amount	currency	140	right	\N	4	f2b2ecb4-258c-47f2-bad1-cb9c3131b2a1	2026-09-24 17:00:35.651724+00	2026-09-24 17:00:35.651726+00	\N
48da4cfb-edf7-4f2e-b0f4-33dd9988b1bb	S.No	number	60	center	\N	0	3b535b19-9733-413e-a271-3d3b39870ca0	2026-09-25 01:51:41.414017+00	2026-09-25 01:51:41.41403+00	\N
48da4cfb-edf7-4f2e-b0f4-33dd9988b1bb	Item / Description	text	250	left	\N	1	894b20f8-e2f5-43a9-9d15-ac133bcbb6b2	2026-09-25 01:51:41.414042+00	2026-09-25 01:51:41.414042+00	\N
48da4cfb-edf7-4f2e-b0f4-33dd9988b1bb	Quantity	number	90	right	\N	2	ae819ca7-2b10-4493-942a-f51e337ad685	2026-09-25 01:51:41.414049+00	2026-09-25 01:51:41.414049+00	\N
48da4cfb-edf7-4f2e-b0f4-33dd9988b1bb	Rate	currency	120	right	\N	3	e90b1369-824d-4d4f-b6d0-12bcc2671fc3	2026-09-25 01:51:41.414055+00	2026-09-25 01:51:41.414055+00	\N
48da4cfb-edf7-4f2e-b0f4-33dd9988b1bb	Amount	currency	140	right	\N	4	4dff13b0-0f4c-4b26-b64b-d1f364d521c1	2026-09-25 01:51:41.414062+00	2026-09-25 01:51:41.414063+00	\N
0eb9bec5-dbb7-40ec-b38a-57f15e5cc1f6	S.No	number	60	center	\N	0	3ddb9bab-cba8-4a47-9c31-a10289ab0980	2026-09-25 01:51:52.520337+00	2026-09-25 01:51:52.520352+00	\N
0eb9bec5-dbb7-40ec-b38a-57f15e5cc1f6	Item / Description	text	250	left	\N	1	74291196-63ae-42f5-97ce-ba954890a687	2026-09-25 01:51:52.520359+00	2026-09-25 01:51:52.520359+00	\N
0eb9bec5-dbb7-40ec-b38a-57f15e5cc1f6	Quantity	number	90	right	\N	2	35222fc1-530d-42fb-9fac-bb220a0eb7d8	2026-09-25 01:51:52.520364+00	2026-09-25 01:51:52.520365+00	\N
0eb9bec5-dbb7-40ec-b38a-57f15e5cc1f6	Rate	currency	120	right	\N	3	66e398f0-2649-4331-bc02-6b0311495d28	2026-09-25 01:51:52.52037+00	2026-09-25 01:51:52.52037+00	\N
0eb9bec5-dbb7-40ec-b38a-57f15e5cc1f6	Amount	currency	140	right	\N	4	def00fa0-d68b-4042-a6c6-6a8c0c96dc63	2026-09-25 01:51:52.520375+00	2026-09-25 01:51:52.520376+00	\N
c8a11bec-3bbc-4324-a493-d4f4f7f1e883	S.No	number	60	center	\N	0	fb2631ac-dfe7-4aea-9e59-28e7961821d9	2026-09-25 03:16:41.159576+00	2026-09-25 03:16:41.159588+00	\N
c8a11bec-3bbc-4324-a493-d4f4f7f1e883	Item / Description	text	250	left	\N	1	a4ebdb51-f548-4d03-962f-4ed679c6dde9	2026-09-25 03:16:41.159602+00	2026-09-25 03:16:41.159604+00	\N
c8a11bec-3bbc-4324-a493-d4f4f7f1e883	Quantity	number	90	right	\N	2	eeb676fd-c736-4da0-a6f6-070ffbc4b9fb	2026-09-25 03:16:41.159617+00	2026-09-25 03:16:41.159617+00	\N
c8a11bec-3bbc-4324-a493-d4f4f7f1e883	Rate	currency	120	right	\N	3	aa195b04-8e19-40e0-84f6-ee93ba379c71	2026-09-25 03:16:41.159622+00	2026-09-25 03:16:41.159623+00	\N
c8a11bec-3bbc-4324-a493-d4f4f7f1e883	Amount	currency	140	right	\N	4	def9ea4b-64bb-4ac6-9185-f82edbdbe963	2026-09-25 03:16:41.159628+00	2026-09-25 03:16:41.159628+00	\N
53fa4514-955b-4658-8234-a55bac736adc	S.No	number	60	center	\N	0	26577aef-2624-48d9-a09c-1249bb2a76da	2026-09-25 02:09:48.914704+00	2026-09-25 02:09:48.914712+00	\N
53fa4514-955b-4658-8234-a55bac736adc	Item / Description	text	250	left	\N	1	0637b409-e5a7-4b2d-a087-832080473aa8	2026-09-25 02:09:48.914724+00	2026-09-25 02:09:48.914725+00	\N
53fa4514-955b-4658-8234-a55bac736adc	Quantity	number	90	right	\N	2	dcca66f8-9938-47f1-9f8e-0c177a4bee63	2026-09-25 02:09:48.91473+00	2026-09-25 02:09:48.914731+00	\N
53fa4514-955b-4658-8234-a55bac736adc	Rate	currency	120	right	\N	3	d7df7b84-8753-4f4e-b083-8751d630cf5c	2026-09-25 02:09:48.914736+00	2026-09-25 02:09:48.914736+00	\N
53fa4514-955b-4658-8234-a55bac736adc	Amount	currency	140	right	\N	4	6489dd4e-284b-4cbe-b878-2f4e39602bdd	2026-09-25 02:09:48.914741+00	2026-09-25 02:09:48.914741+00	\N
657b2d82-a4c9-4251-8a0b-ff03237adea2	S.No	number	60	center	\N	0	649f4cb2-11b6-4747-a68f-d54d51857d11	2026-09-25 02:14:53.789338+00	2026-09-25 02:14:53.78939+00	\N
657b2d82-a4c9-4251-8a0b-ff03237adea2	Item / Description	text	250	left	\N	1	b94d6dd4-4e92-45b4-88d0-ce92075d66c4	2026-09-25 02:14:53.789412+00	2026-09-25 02:14:53.789413+00	\N
657b2d82-a4c9-4251-8a0b-ff03237adea2	Quantity	number	90	right	\N	2	01450fd0-d127-4e86-82c4-b3ba62fd7043	2026-09-25 02:14:53.789423+00	2026-09-25 02:14:53.789424+00	\N
657b2d82-a4c9-4251-8a0b-ff03237adea2	Rate	currency	120	right	\N	3	99bc333d-6ef5-4ad1-a1d2-4e07b5b47e8f	2026-09-25 02:14:53.789429+00	2026-09-25 02:14:53.789429+00	\N
657b2d82-a4c9-4251-8a0b-ff03237adea2	Amount	currency	140	right	\N	4	e440c346-063d-49e4-a285-aedc2586cb21	2026-09-25 02:14:53.789437+00	2026-09-25 02:14:53.789437+00	\N
31b46fe8-88d0-4d5a-9161-fc65ef50314a	S.No	number	60	center	\N	0	545a6172-12d6-4e5d-82cc-66538eeb43c7	2026-09-25 03:27:53.41764+00	2026-09-25 03:27:53.417649+00	\N
31b46fe8-88d0-4d5a-9161-fc65ef50314a	Item / Description	text	250	left	\N	1	5bab568b-f20d-4184-af32-643bbcec08b3	2026-09-25 03:27:53.417663+00	2026-09-25 03:27:53.417664+00	\N
31b46fe8-88d0-4d5a-9161-fc65ef50314a	Quantity	number	90	right	\N	2	78fffbdb-5484-45e9-9293-b088b7dfcf21	2026-09-25 03:27:53.417671+00	2026-09-25 03:27:53.417671+00	\N
31b46fe8-88d0-4d5a-9161-fc65ef50314a	Rate	currency	120	right	\N	3	5c2061cf-f8c4-4878-abf6-f8d01e15b278	2026-09-25 03:27:53.417677+00	2026-09-25 03:27:53.417678+00	\N
31b46fe8-88d0-4d5a-9161-fc65ef50314a	Amount	currency	140	right	\N	4	99dd97dd-7499-45a2-833e-f940fbd3fead	2026-09-25 03:27:53.417683+00	2026-09-25 03:27:53.417684+00	\N
a84391fc-f3df-477a-974f-968470e2bcbb	Item / Description	text	250	left	\N	1	16349416-2a12-48ca-b486-3fea5eb0c86a	2026-09-25 04:21:45.241275+00	2026-09-25 04:21:45.241276+00	\N
a84391fc-f3df-477a-974f-968470e2bcbb	Quantity	number	90	right	\N	2	53b2e000-d4c8-4393-966f-a684d2de8aba	2026-09-25 04:21:45.241283+00	2026-09-25 04:21:45.241284+00	\N
a84391fc-f3df-477a-974f-968470e2bcbb	Rate	currency	120	right	\N	3	b96c97fa-1cef-4d9f-a953-5563bd002132	2026-09-25 04:21:45.24129+00	2026-09-25 04:21:45.241291+00	\N
a84391fc-f3df-477a-974f-968470e2bcbb	Amount	currency	140	right	\N	4	82a49d2b-fac8-4abd-858d-e27f61e99751	2026-09-25 04:21:45.241298+00	2026-09-25 04:21:45.241298+00	\N
1d2b9fd7-a006-4e41-bcf4-c9797e39115d	S.No	number	60	center	\N	0	98244357-3e3a-4b46-8c25-801bb39478a8	2026-09-25 02:16:11.103412+00	2026-09-25 02:16:11.103423+00	\N
1d2b9fd7-a006-4e41-bcf4-c9797e39115d	Item / Description	text	250	left	\N	1	0a722b20-ec30-4b71-aa4a-edc8baea43ea	2026-09-25 02:16:11.103434+00	2026-09-25 02:16:11.103435+00	\N
1d2b9fd7-a006-4e41-bcf4-c9797e39115d	Quantity	number	90	right	\N	2	0589468c-9727-4fe3-bb9b-e23ec25721fc	2026-09-25 02:16:11.103448+00	2026-09-25 02:16:11.10345+00	\N
1d2b9fd7-a006-4e41-bcf4-c9797e39115d	Rate	currency	120	right	\N	3	89e1e672-4ed3-4684-85d6-424eec125727	2026-09-25 02:16:11.103459+00	2026-09-25 02:16:11.10346+00	\N
1d2b9fd7-a006-4e41-bcf4-c9797e39115d	Amount	currency	140	right	\N	4	e26787cd-232a-4ab7-bfca-0282bc98fc5a	2026-09-25 02:16:11.103466+00	2026-09-25 02:16:11.103467+00	\N
3b9c0591-22a1-4417-a0f6-01887b9005cd	S.No	number	60	center	\N	0	e9070f0e-9967-45de-96fa-6df784e67e82	2026-09-25 02:16:37.944839+00	2026-09-25 02:16:37.944847+00	\N
3b9c0591-22a1-4417-a0f6-01887b9005cd	Item / Description	text	250	left	\N	1	aab74dc8-c2e5-498b-ae2b-ff156159f36a	2026-09-25 02:16:37.944852+00	2026-09-25 02:16:37.944853+00	\N
3b9c0591-22a1-4417-a0f6-01887b9005cd	Quantity	number	90	right	\N	2	89330903-d388-4c99-8658-93a60dec52da	2026-09-25 02:16:37.944857+00	2026-09-25 02:16:37.944858+00	\N
3b9c0591-22a1-4417-a0f6-01887b9005cd	Rate	currency	120	right	\N	3	17059535-4edf-4695-b5cc-1da40c9e3384	2026-09-25 02:16:37.944861+00	2026-09-25 02:16:37.944862+00	\N
3b9c0591-22a1-4417-a0f6-01887b9005cd	Amount	currency	140	right	\N	4	07b07cc4-c321-48d3-934b-dd53814bec52	2026-09-25 02:16:37.944867+00	2026-09-25 02:16:37.944867+00	\N
33df5ab3-b529-43a8-8e85-6a10cf2243b2	S.No	number	60	center	\N	0	192b7207-7909-4eb1-beac-447d0b5794b0	2026-09-25 04:29:59.931327+00	2026-09-25 04:29:59.931342+00	\N
33df5ab3-b529-43a8-8e85-6a10cf2243b2	Item / Description	text	250	left	\N	1	1441bd31-0ec9-45a2-a8e7-2a8197728b65	2026-09-25 04:29:59.931356+00	2026-09-25 04:29:59.931357+00	\N
33df5ab3-b529-43a8-8e85-6a10cf2243b2	Quantity	number	90	right	\N	2	bdf01a6b-67be-41ab-bbce-7b2de03b96d4	2026-09-25 04:29:59.931364+00	2026-09-25 04:29:59.931365+00	\N
33df5ab3-b529-43a8-8e85-6a10cf2243b2	Rate	currency	120	right	\N	3	9b4c909c-0491-4880-a877-d068c03613a4	2026-09-25 04:29:59.93137+00	2026-09-25 04:29:59.931371+00	\N
33df5ab3-b529-43a8-8e85-6a10cf2243b2	Amount	currency	140	right	\N	4	3eccf101-154a-4be4-ae98-cc4e7ca9d52a	2026-09-25 04:29:59.931378+00	2026-09-25 04:29:59.931378+00	\N
5d90d54d-a43a-443c-b5ff-2078d207c498	S.No	number	60	center	\N	0	b9024727-9e9e-4ff9-b3ca-f1110a5b0a49	2026-09-25 14:13:36.163266+00	2026-09-25 14:13:36.163275+00	\N
5d90d54d-a43a-443c-b5ff-2078d207c498	Item / Description	text	250	left	\N	1	b6f1ef96-ed2c-4b95-baf4-e81384b28848	2026-09-25 14:13:36.163281+00	2026-09-25 14:13:36.163281+00	\N
5d90d54d-a43a-443c-b5ff-2078d207c498	Quantity	number	90	right	\N	2	5a47ee72-92b8-4818-9d14-c31c2e28cfbd	2026-09-25 14:13:36.163286+00	2026-09-25 14:13:36.163286+00	\N
5d90d54d-a43a-443c-b5ff-2078d207c498	Rate	currency	120	right	\N	3	2445239d-23e4-4596-ae36-70b627715e3a	2026-09-25 14:13:36.16329+00	2026-09-25 14:13:36.16329+00	\N
5d90d54d-a43a-443c-b5ff-2078d207c498	Amount	currency	140	right	\N	4	8d29e444-b2df-472c-9165-bda2f60db98e	2026-09-25 14:13:36.163294+00	2026-09-25 14:13:36.163295+00	\N
f2200f1f-7063-46d8-9856-619a0b20f4b9	S.No	number	60	center	\N	0	e0619050-8aa0-4db8-92b7-9ae700af9275	2026-09-25 14:13:41.635934+00	2026-09-25 14:13:41.635948+00	\N
f2200f1f-7063-46d8-9856-619a0b20f4b9	Item / Description	text	250	left	\N	1	deccfec1-f7af-4d30-b8ee-e7e1d309631e	2026-09-25 14:13:41.635958+00	2026-09-25 14:13:41.635958+00	\N
f2200f1f-7063-46d8-9856-619a0b20f4b9	Quantity	number	90	right	\N	2	9617a641-7c51-473f-b8a3-76ac4a9e2131	2026-09-25 14:13:41.635963+00	2026-09-25 14:13:41.635964+00	\N
f2200f1f-7063-46d8-9856-619a0b20f4b9	Rate	currency	120	right	\N	3	32d92d00-769e-45dc-8cef-d0be8f6d920f	2026-09-25 14:13:41.635968+00	2026-09-25 14:13:41.635969+00	\N
f2200f1f-7063-46d8-9856-619a0b20f4b9	Amount	currency	140	right	\N	4	b654a9cb-5489-43a1-a76d-e9d79fdf0f93	2026-09-25 14:13:41.635973+00	2026-09-25 14:13:41.635974+00	\N
e58233bd-960e-47fb-ba65-699e729a4995	S.No	number	60	center	\N	0	e0018e10-0f54-47f2-a263-ae887ea78c77	2026-09-25 14:14:18.252754+00	2026-09-25 14:14:18.252759+00	\N
e58233bd-960e-47fb-ba65-699e729a4995	Item / Description	text	250	left	\N	1	cc14d281-cf64-4f77-86d9-f805de06cdd6	2026-09-25 14:14:18.252765+00	2026-09-25 14:14:18.252765+00	\N
e58233bd-960e-47fb-ba65-699e729a4995	Quantity	number	90	right	\N	2	6ceec8ae-fa51-4213-a37b-e8e63f20468e	2026-09-25 14:14:18.25277+00	2026-09-25 14:14:18.252771+00	\N
e58233bd-960e-47fb-ba65-699e729a4995	Rate	currency	120	right	\N	3	8a3ba0c5-8469-4c63-8c39-da511b9f5175	2026-09-25 14:14:18.252775+00	2026-09-25 14:14:18.252775+00	\N
e58233bd-960e-47fb-ba65-699e729a4995	Amount	currency	140	right	\N	4	64e6a2c5-235d-4c91-b19a-a81e731e5a58	2026-09-25 14:14:18.252779+00	2026-09-25 14:14:18.252779+00	\N
e0ed9a87-6413-4e53-9a18-e7f4b8e24a73	S.No	number	60	center	\N	0	a963f156-60d3-47e9-a66b-b302165e7d8e	2026-09-25 14:23:31.976143+00	2026-09-25 14:23:31.976152+00	\N
e0ed9a87-6413-4e53-9a18-e7f4b8e24a73	Item / Description	text	250	left	\N	1	7a472a11-ec02-4a10-afbe-c44547c709cd	2026-09-25 14:23:31.976158+00	2026-09-25 14:23:31.976159+00	\N
e0ed9a87-6413-4e53-9a18-e7f4b8e24a73	Quantity	number	90	right	\N	2	234c65be-211e-411e-85e7-e30dacef2cfb	2026-09-25 14:23:31.976164+00	2026-09-25 14:23:31.976165+00	\N
e0ed9a87-6413-4e53-9a18-e7f4b8e24a73	Rate	currency	120	right	\N	3	e6edd96b-3a5d-4687-ad43-e03df26564b2	2026-09-25 14:23:31.976169+00	2026-09-25 14:23:31.97617+00	\N
e0ed9a87-6413-4e53-9a18-e7f4b8e24a73	Amount	currency	140	right	\N	4	4648bc08-e2b9-4989-9da0-53e6114fa254	2026-09-25 14:23:31.976174+00	2026-09-25 14:23:31.976174+00	\N
53e2a87a-19b4-4190-8686-297e5d4023d8	S.No	number	60	center	\N	0	48e857d7-9291-4e83-a557-0acfb18936d8	2026-09-25 14:23:39.342732+00	2026-09-25 14:23:39.342743+00	\N
53e2a87a-19b4-4190-8686-297e5d4023d8	Item / Description	text	250	left	\N	1	9544021b-c4fb-454f-9f2f-1a0ef89c6da0	2026-09-25 14:23:39.342749+00	2026-09-25 14:23:39.342749+00	\N
53e2a87a-19b4-4190-8686-297e5d4023d8	Quantity	number	90	right	\N	2	2e87f9a5-b09e-4476-90e6-41f09a0b7a8e	2026-09-25 14:23:39.342754+00	2026-09-25 14:23:39.342754+00	\N
53e2a87a-19b4-4190-8686-297e5d4023d8	Rate	currency	120	right	\N	3	0d3f8845-8eae-42a4-8751-7bb82bb58fae	2026-09-25 14:23:39.342761+00	2026-09-25 14:23:39.342762+00	\N
53e2a87a-19b4-4190-8686-297e5d4023d8	Amount	currency	140	right	\N	4	b18203af-e70f-424c-95fd-691c499c4d49	2026-09-25 14:23:39.342766+00	2026-09-25 14:23:39.342766+00	\N
545a96eb-eaef-4473-bf93-9ca1caf07683	S.No	number	60	center	\N	0	850130d4-a77e-4ff2-98df-6529dc30b0d3	2026-09-25 14:23:51.335714+00	2026-09-25 14:23:51.335723+00	\N
545a96eb-eaef-4473-bf93-9ca1caf07683	Item / Description	text	250	left	\N	1	352ca84d-a88d-452d-9c4e-2b98cbeec866	2026-09-25 14:23:51.335728+00	2026-09-25 14:23:51.335728+00	\N
545a96eb-eaef-4473-bf93-9ca1caf07683	Quantity	number	90	right	\N	2	23a0977c-a730-4aef-86f7-e5066aa746c8	2026-09-25 14:23:51.335732+00	2026-09-25 14:23:51.335733+00	\N
545a96eb-eaef-4473-bf93-9ca1caf07683	Rate	currency	120	right	\N	3	732ad702-a43e-4f31-8cf7-f9447b9d549a	2026-09-25 14:23:51.335736+00	2026-09-25 14:23:51.335736+00	\N
545a96eb-eaef-4473-bf93-9ca1caf07683	Amount	currency	140	right	\N	4	26a28804-55a3-43bb-a2d2-768bea75f043	2026-09-25 14:23:51.33574+00	2026-09-25 14:23:51.33574+00	\N
46a68180-a978-493e-87fd-3fa40881b9e4	S.No	number	60	center	\N	0	bd33410b-40ff-4930-a214-77a36a1bec93	2026-09-25 14:35:56.38329+00	2026-09-25 14:35:56.3833+00	\N
46a68180-a978-493e-87fd-3fa40881b9e4	Item / Description	text	250	left	\N	1	731461fd-e0c8-4d93-9e20-e876186b03cf	2026-09-25 14:35:56.383312+00	2026-09-25 14:35:56.383313+00	\N
46a68180-a978-493e-87fd-3fa40881b9e4	Quantity	number	90	right	\N	2	dfce2d85-535a-4524-b997-fe3a8174c71f	2026-09-25 14:35:56.383319+00	2026-09-25 14:35:56.383319+00	\N
46a68180-a978-493e-87fd-3fa40881b9e4	Rate	currency	120	right	\N	3	5e7f1828-3e47-47c5-9c52-77fcb161c86f	2026-09-25 14:35:56.383324+00	2026-09-25 14:35:56.383324+00	\N
46a68180-a978-493e-87fd-3fa40881b9e4	Amount	currency	140	right	\N	4	55e85d35-ff47-4fcc-9fbb-341fb8e48c2c	2026-09-25 14:35:56.383329+00	2026-09-25 14:35:56.383329+00	\N
d35997ca-c542-4738-84df-58f83f1f8f5b	S.No	number	60	center	\N	0	311526cd-cb62-4ed1-99d5-9a0a9b2a8ef7	2026-09-25 14:44:54.191901+00	2026-09-25 14:44:54.19191+00	\N
d35997ca-c542-4738-84df-58f83f1f8f5b	Item / Description	text	250	left	\N	1	c2042ec4-6a44-47f2-93ff-d31087252ffc	2026-09-25 14:44:54.191918+00	2026-09-25 14:44:54.191919+00	\N
d35997ca-c542-4738-84df-58f83f1f8f5b	Quantity	number	90	right	\N	2	35bb189f-ec56-4f2f-9aa6-0de54a605bc6	2026-09-25 14:44:54.191924+00	2026-09-25 14:44:54.191924+00	\N
d35997ca-c542-4738-84df-58f83f1f8f5b	Rate	currency	120	right	\N	3	a630ce69-0a83-4103-ad4f-75b94769edaa	2026-09-25 14:44:54.191929+00	2026-09-25 14:44:54.191929+00	\N
d35997ca-c542-4738-84df-58f83f1f8f5b	Amount	currency	140	right	\N	4	5aeec00f-d550-4c3f-b173-e68c6fe59229	2026-09-25 14:44:54.191934+00	2026-09-25 14:44:54.191935+00	\N
cdd073e1-e928-4ccb-b3c7-5a8a5a7621b4	S.No	number	60	center	\N	0	35153aa6-66c4-4777-aa53-9a7a9c545197	2026-09-25 14:51:45.836459+00	2026-09-25 14:51:45.836466+00	\N
cdd073e1-e928-4ccb-b3c7-5a8a5a7621b4	Item / Description	text	250	left	\N	1	f695e0e7-8474-48a5-8f46-fc3159e7eae9	2026-09-25 14:51:45.836472+00	2026-09-25 14:51:45.836472+00	\N
cdd073e1-e928-4ccb-b3c7-5a8a5a7621b4	Quantity	number	90	right	\N	2	cd8c01e9-b01a-4693-bc47-f23ff24e38f8	2026-09-25 14:51:45.836477+00	2026-09-25 14:51:45.836477+00	\N
cdd073e1-e928-4ccb-b3c7-5a8a5a7621b4	Rate	currency	120	right	\N	3	14944954-1953-4527-9879-591882af9027	2026-09-25 14:51:45.836481+00	2026-09-25 14:51:45.836482+00	\N
cdd073e1-e928-4ccb-b3c7-5a8a5a7621b4	Amount	currency	140	right	\N	4	cb9d8231-7015-49d2-ae76-a2c2022ffeab	2026-09-25 14:51:45.836486+00	2026-09-25 14:51:45.836487+00	\N
7bf5f3fc-c50c-4444-a66b-967134760c61	S.No	number	60	center	\N	0	1d91a2ef-1032-4c38-b56a-fbb9b7cf5cec	2026-09-26 02:43:23.102351+00	2026-09-26 02:43:23.102361+00	\N
7bf5f3fc-c50c-4444-a66b-967134760c61	Item / Description	text	250	left	\N	1	cc3db876-0ed1-47f5-8504-cd2b9adb8879	2026-09-26 02:43:23.102369+00	2026-09-26 02:43:23.10237+00	\N
7bf5f3fc-c50c-4444-a66b-967134760c61	Quantity	number	90	right	\N	2	8b8cd472-afe7-40b7-abeb-28858377d538	2026-09-26 02:43:23.102375+00	2026-09-26 02:43:23.102376+00	\N
7bf5f3fc-c50c-4444-a66b-967134760c61	Rate	currency	120	right	\N	3	a31791cd-e89a-4969-b077-a2daf7119db9	2026-09-26 02:43:23.102382+00	2026-09-26 02:43:23.102383+00	\N
7bf5f3fc-c50c-4444-a66b-967134760c61	Amount	currency	140	right	\N	4	665c7727-34d0-4cf2-99a9-253c1b7a884c	2026-09-26 02:43:23.102388+00	2026-09-26 02:43:23.102389+00	\N
b329b016-977c-4273-96ec-72865774cf6e	S.No	number	60	center	\N	0	334e928f-829c-4826-b98c-9d907e3ca268	2026-09-27 08:44:40.144297+00	2026-09-27 08:44:40.144305+00	\N
b329b016-977c-4273-96ec-72865774cf6e	Item / Description	text	250	left	\N	1	043682aa-be07-4658-a81d-25d1c1782c4a	2026-09-27 08:44:40.144316+00	2026-09-27 08:44:40.144317+00	\N
b329b016-977c-4273-96ec-72865774cf6e	Quantity	number	90	right	\N	2	8ee7cd16-aa51-47ee-ba6f-592d2fc3d456	2026-09-27 08:44:40.144322+00	2026-09-27 08:44:40.144323+00	\N
b329b016-977c-4273-96ec-72865774cf6e	Rate	currency	120	right	\N	3	37f7c5ae-f18e-473c-82c6-96f77d22d73e	2026-09-27 08:44:40.144328+00	2026-09-27 08:44:40.144328+00	\N
b329b016-977c-4273-96ec-72865774cf6e	Amount	currency	140	right	\N	4	6a780dd5-a182-48ea-b6d5-77f9e8ed3220	2026-09-27 08:44:40.144333+00	2026-09-27 08:44:40.144333+00	\N
ed178a4f-f226-4e01-a66d-bc59879d1866	S.No	number	60	center	\N	0	cb5320a5-76bc-4c15-9037-10e38837a0e8	2026-09-27 09:00:56.598712+00	2026-09-27 09:00:56.598721+00	\N
ed178a4f-f226-4e01-a66d-bc59879d1866	Item / Description	text	250	left	\N	1	41124612-5091-415e-ae77-ba77e0b41a19	2026-09-27 09:00:56.598741+00	2026-09-27 09:00:56.598744+00	\N
ed178a4f-f226-4e01-a66d-bc59879d1866	Quantity	number	90	right	\N	2	025b27db-5632-4496-a595-4481a78a27a8	2026-09-27 09:00:56.598759+00	2026-09-27 09:00:56.598762+00	\N
ed178a4f-f226-4e01-a66d-bc59879d1866	Rate	currency	120	right	\N	3	3e30568b-8d0a-48ce-ad68-147e12708729	2026-09-27 09:00:56.598776+00	2026-09-27 09:00:56.598777+00	\N
ed178a4f-f226-4e01-a66d-bc59879d1866	Amount	currency	140	right	\N	4	33fcd011-9afb-4b8e-8dc8-275a6082d3f1	2026-09-27 09:00:56.598791+00	2026-09-27 09:00:56.598793+00	\N
22a00920-7d95-4a15-8bab-571ecfe07cc5	S.No	number	60	center	\N	0	85498b32-93b0-44ae-89bb-094a4eddb666	2026-09-27 09:46:36.765321+00	2026-09-27 09:46:36.765326+00	\N
22a00920-7d95-4a15-8bab-571ecfe07cc5	Item / Description	text	250	left	\N	1	3128d3c0-c9d7-4f84-a854-0203ce6b672d	2026-09-27 09:46:36.765332+00	2026-09-27 09:46:36.765333+00	\N
22a00920-7d95-4a15-8bab-571ecfe07cc5	Quantity	number	90	right	\N	2	f5374dd1-8308-4c8a-9cf3-d3f888f1e960	2026-09-27 09:46:36.765337+00	2026-09-27 09:46:36.765338+00	\N
22a00920-7d95-4a15-8bab-571ecfe07cc5	Rate	currency	120	right	\N	3	d50b51ce-86e2-433c-ae21-7268e30d59f6	2026-09-27 09:46:36.765342+00	2026-09-27 09:46:36.765342+00	\N
22a00920-7d95-4a15-8bab-571ecfe07cc5	Amount	currency	140	right	\N	4	5ff1592b-729b-4e18-b85d-7cdda81df619	2026-09-27 09:46:36.765347+00	2026-09-27 09:46:36.765348+00	\N
cc195197-fe80-4e9b-8633-1ab000324cf7	S.No	number	60	center	\N	0	62a6db7e-8f91-4513-ae43-7ec05f309b78	2026-09-27 10:01:17.861465+00	2026-09-27 10:01:17.861474+00	\N
cc195197-fe80-4e9b-8633-1ab000324cf7	Item / Description	text	250	left	\N	1	17f5b99b-5085-4031-aeeb-2d99e06179f3	2026-09-27 10:01:17.861487+00	2026-09-27 10:01:17.861488+00	\N
cc195197-fe80-4e9b-8633-1ab000324cf7	Quantity	number	90	right	\N	2	30716057-6f6d-4baf-ab6f-d09686389ac2	2026-09-27 10:01:17.861495+00	2026-09-27 10:01:17.861496+00	\N
cc195197-fe80-4e9b-8633-1ab000324cf7	Rate	currency	120	right	\N	3	2850b0ea-43b5-43e3-b065-cf9a978fddec	2026-09-27 10:01:17.861503+00	2026-09-27 10:01:17.861504+00	\N
cc195197-fe80-4e9b-8633-1ab000324cf7	Amount	currency	140	right	\N	4	365f1dc2-cbc2-4ebc-87f2-f4446d0c02af	2026-09-27 10:01:17.86151+00	2026-09-27 10:01:17.86151+00	\N
ffecb624-3a4b-4258-913c-8a870612b443	S.No	number	60	center	\N	0	b0e0ea58-04e3-4cee-ba7e-c7b368455057	2026-09-27 10:01:20.793478+00	2026-09-27 10:01:20.793485+00	\N
ffecb624-3a4b-4258-913c-8a870612b443	Item / Description	text	250	left	\N	1	ffe33417-f3b3-4ef8-ae93-d133f41cc321	2026-09-27 10:01:20.79349+00	2026-09-27 10:01:20.793491+00	\N
ffecb624-3a4b-4258-913c-8a870612b443	Quantity	number	90	right	\N	2	8c997c5b-7372-4ba4-87af-cfac504d3c08	2026-09-27 10:01:20.793495+00	2026-09-27 10:01:20.793496+00	\N
ffecb624-3a4b-4258-913c-8a870612b443	Rate	currency	120	right	\N	3	a75cea9a-47dc-4a75-bd69-f1a2ec6bce22	2026-09-27 10:01:20.7935+00	2026-09-27 10:01:20.793501+00	\N
ffecb624-3a4b-4258-913c-8a870612b443	Amount	currency	140	right	\N	4	6b3e680e-1521-42f7-af4d-d1902ac8fd96	2026-09-27 10:01:20.793505+00	2026-09-27 10:01:20.793505+00	\N
42180c73-091f-4127-9bd9-501afe60eff9	S.No	number	60	center	\N	0	0834bf73-8feb-471c-ae2d-b31a75ede3e8	2026-09-27 10:08:02.599964+00	2026-09-27 10:08:02.599972+00	\N
42180c73-091f-4127-9bd9-501afe60eff9	Item / Description	text	250	left	\N	1	ca65f6bf-4d22-4980-819e-e11ccabcb0a5	2026-09-27 10:08:02.599983+00	2026-09-27 10:08:02.599984+00	\N
42180c73-091f-4127-9bd9-501afe60eff9	Quantity	number	90	right	\N	2	3292b60c-5433-4163-a206-255af9de881a	2026-09-27 10:08:02.59999+00	2026-09-27 10:08:02.59999+00	\N
42180c73-091f-4127-9bd9-501afe60eff9	Rate	currency	120	right	\N	3	badc8820-7455-44f2-b971-eca2408ec419	2026-09-27 10:08:02.599995+00	2026-09-27 10:08:02.599996+00	\N
42180c73-091f-4127-9bd9-501afe60eff9	Amount	currency	140	right	\N	4	81c6a875-79e4-4605-931b-f3d99e19c206	2026-09-27 10:08:02.6+00	2026-09-27 10:08:02.600001+00	\N
add27ed7-8b03-4b1d-8d43-5b77cf931c78	S.No	number	60	center	\N	0	456eae42-230c-4857-bf54-4a2abbd2df8b	2026-09-28 01:38:08.929258+00	2026-09-28 01:38:08.929269+00	\N
add27ed7-8b03-4b1d-8d43-5b77cf931c78	Item / Description	text	250	left	\N	1	c3b3c4bf-3e4f-4551-8c18-afb58e5a522d	2026-09-28 01:38:08.929284+00	2026-09-28 01:38:08.929286+00	\N
add27ed7-8b03-4b1d-8d43-5b77cf931c78	Quantity	number	90	right	\N	2	74b4be82-80da-4fe5-bd29-c001ecb8f20e	2026-09-28 01:38:08.929294+00	2026-09-28 01:38:08.929295+00	\N
add27ed7-8b03-4b1d-8d43-5b77cf931c78	Rate	currency	120	right	\N	3	629a3ab9-6baf-42c2-af5f-4bf04f964efc	2026-09-28 01:38:08.929302+00	2026-09-28 01:38:08.929303+00	\N
add27ed7-8b03-4b1d-8d43-5b77cf931c78	Amount	currency	140	right	\N	4	1d7de155-c84c-46e0-9821-9cc0d672abfa	2026-09-28 01:38:08.929312+00	2026-09-28 01:38:08.929313+00	\N
e53bad74-59f7-413c-9365-5803bdfed109	S.No	number	60	center	\N	0	1638c759-b1d9-4515-97d2-0d7cea5b6a20	2026-09-28 02:02:59.672361+00	2026-09-28 02:02:59.672372+00	\N
e53bad74-59f7-413c-9365-5803bdfed109	Item / Description	text	250	left	\N	1	3002f605-14d1-40c3-8901-ac5354ae5353	2026-09-28 02:02:59.672385+00	2026-09-28 02:02:59.672386+00	\N
e53bad74-59f7-413c-9365-5803bdfed109	Quantity	number	90	right	\N	2	74fe246b-86bd-4cd1-93d9-5dbd4ddecef8	2026-09-28 02:02:59.672391+00	2026-09-28 02:02:59.672392+00	\N
e53bad74-59f7-413c-9365-5803bdfed109	Rate	currency	120	right	\N	3	307467b7-24a7-4cff-81f4-61af8d05fef9	2026-09-28 02:02:59.672397+00	2026-09-28 02:02:59.672398+00	\N
e53bad74-59f7-413c-9365-5803bdfed109	Amount	currency	140	right	\N	4	792480aa-bf48-4ac7-9687-eb6a54d7ca85	2026-09-28 02:02:59.672402+00	2026-09-28 02:02:59.672403+00	\N
ac067179-c2f6-45bb-9364-614bfa261079	S.No	number	60	center	\N	0	b700a7b2-58de-496c-bf41-94cab8c51a4a	2026-09-25 14:53:01.366537+00	2026-09-25 14:53:01.366543+00	\N
ac067179-c2f6-45bb-9364-614bfa261079	Item / Description	text	250	left	\N	1	ad93ca55-d7c0-4e2d-b23b-ac3c1701268b	2026-09-25 14:53:01.366549+00	2026-09-25 14:53:01.366549+00	\N
ac067179-c2f6-45bb-9364-614bfa261079	Quantity	number	90	right	\N	2	567fefab-1b57-4eb8-b0c9-d11773af3392	2026-09-25 14:53:01.366554+00	2026-09-25 14:53:01.366554+00	\N
ac067179-c2f6-45bb-9364-614bfa261079	Rate	currency	120	right	\N	3	965da591-e7ae-48ca-86fc-781432ce97aa	2026-09-25 14:53:01.366559+00	2026-09-25 14:53:01.366559+00	\N
ac067179-c2f6-45bb-9364-614bfa261079	Amount	currency	140	right	\N	4	75b535c4-0d97-496d-a826-5c137399b05a	2026-09-25 14:53:01.366563+00	2026-09-25 14:53:01.366564+00	\N
fb9966d5-0664-4f5e-a644-a2a70b4535ed	S.No	number	60	center	\N	0	466e2aa9-76ea-43ec-9d5b-b3943032ee70	2026-09-27 08:47:19.806905+00	2026-09-27 08:47:19.80691+00	\N
fb9966d5-0664-4f5e-a644-a2a70b4535ed	Item / Description	text	250	left	\N	1	da2b4b1d-badd-4621-9ba8-cf3130498a90	2026-09-27 08:47:19.806921+00	2026-09-27 08:47:19.806921+00	\N
fb9966d5-0664-4f5e-a644-a2a70b4535ed	Quantity	number	90	right	\N	2	5b34d0a4-49aa-4539-a9d3-322bc86e34ce	2026-09-27 08:47:19.806926+00	2026-09-27 08:47:19.806927+00	\N
fb9966d5-0664-4f5e-a644-a2a70b4535ed	Rate	currency	120	right	\N	3	10421509-8c38-4454-a5ef-e8a2cf2f4697	2026-09-27 08:47:19.806932+00	2026-09-27 08:47:19.806932+00	\N
fb9966d5-0664-4f5e-a644-a2a70b4535ed	Amount	currency	140	right	\N	4	0d73416c-908f-4a5e-879c-f92bd24a0a42	2026-09-27 08:47:19.806937+00	2026-09-27 08:47:19.806938+00	\N
0fca5ebd-aabe-4e2c-8cc3-676aaafc6a59	S.No	number	60	center	\N	0	d87dde69-c77c-431b-a75d-b52a4612009f	2026-09-27 09:31:22.321489+00	2026-09-27 09:31:22.3215+00	\N
0fca5ebd-aabe-4e2c-8cc3-676aaafc6a59	Item / Description	text	250	left	\N	1	a59b6434-d634-461e-a6a1-81eb073b8b4e	2026-09-27 09:31:22.321551+00	2026-09-27 09:31:22.321555+00	\N
0fca5ebd-aabe-4e2c-8cc3-676aaafc6a59	Quantity	number	90	right	\N	2	679b8ed4-7d93-4234-b348-bd3ec945a913	2026-09-27 09:31:22.321575+00	2026-09-27 09:31:22.321577+00	\N
0fca5ebd-aabe-4e2c-8cc3-676aaafc6a59	Rate	currency	120	right	\N	3	e421684d-6c87-4485-8499-732f404b01ba	2026-09-27 09:31:22.321585+00	2026-09-27 09:31:22.321586+00	\N
0fca5ebd-aabe-4e2c-8cc3-676aaafc6a59	Amount	currency	140	right	\N	4	2ca514cc-31c8-4a9d-baf2-4bbee726c624	2026-09-27 09:31:22.321591+00	2026-09-27 09:31:22.321592+00	\N
79f932dc-8856-4377-bbab-91b1d9ce0324	S.No	number	60	center	\N	0	935a93a2-7484-4359-99c4-c3923bafbb67	2026-09-27 09:46:53.410741+00	2026-09-27 09:46:53.410749+00	\N
79f932dc-8856-4377-bbab-91b1d9ce0324	Item / Description	text	250	left	\N	1	d2547a67-edcb-466a-9253-7283ae22de6a	2026-09-27 09:46:53.410756+00	2026-09-27 09:46:53.410756+00	\N
79f932dc-8856-4377-bbab-91b1d9ce0324	Quantity	number	90	right	\N	2	d652170b-3117-474b-b95f-fffff665abd0	2026-09-27 09:46:53.410761+00	2026-09-27 09:46:53.410762+00	\N
79f932dc-8856-4377-bbab-91b1d9ce0324	Rate	currency	120	right	\N	3	9bffc6c3-7534-42fc-b92e-dbecb4d0f161	2026-09-27 09:46:53.410766+00	2026-09-27 09:46:53.410766+00	\N
79f932dc-8856-4377-bbab-91b1d9ce0324	Amount	currency	140	right	\N	4	e5374ade-be72-4f04-a4ee-dc1e32ad41ff	2026-09-27 09:46:53.41077+00	2026-09-27 09:46:53.410771+00	\N
85c851ee-62c1-42c8-bb03-8ebb0dba9f3a	S.No	number	60	center	\N	0	5f866218-62dc-4c1f-acc6-7186b84e6c46	2026-09-26 01:51:36.749944+00	2026-09-26 01:51:36.749951+00	\N
85c851ee-62c1-42c8-bb03-8ebb0dba9f3a	Item / Description	text	250	left	\N	1	0e4468df-c6fb-4755-9796-5089ec139231	2026-09-26 01:51:36.749961+00	2026-09-26 01:51:36.749962+00	\N
85c851ee-62c1-42c8-bb03-8ebb0dba9f3a	Quantity	number	90	right	\N	2	231e774e-049f-4bb8-a102-e0fe70c4843b	2026-09-26 01:51:36.749968+00	2026-09-26 01:51:36.749968+00	\N
85c851ee-62c1-42c8-bb03-8ebb0dba9f3a	Rate	currency	120	right	\N	3	da5eb0ef-e0bf-4e94-9ed0-451c0eeeeffd	2026-09-26 01:51:36.749973+00	2026-09-26 01:51:36.749974+00	\N
85c851ee-62c1-42c8-bb03-8ebb0dba9f3a	Amount	currency	140	right	\N	4	31cecdf2-8ecd-4f57-8486-108b067906ee	2026-09-26 01:51:36.749978+00	2026-09-26 01:51:36.749979+00	\N
77f50e27-efe4-41f4-b139-c037e629f8de	S.No	number	60	center	\N	0	b160fe23-060b-4342-81e7-d5e867538dc6	2026-09-26 01:52:31.031802+00	2026-09-26 01:52:31.031913+00	\N
77f50e27-efe4-41f4-b139-c037e629f8de	Item / Description	text	250	left	\N	1	6ed288d1-4223-45cb-bcfc-dc54b9519a1b	2026-09-26 01:52:31.032049+00	2026-09-26 01:52:31.03205+00	\N
77f50e27-efe4-41f4-b139-c037e629f8de	Quantity	number	90	right	\N	2	275dbf23-a77d-4624-93b2-ff25a1e4d8bc	2026-09-26 01:52:31.032063+00	2026-09-26 01:52:31.032064+00	\N
77f50e27-efe4-41f4-b139-c037e629f8de	Rate	currency	120	right	\N	3	328f1a29-52b6-45a5-96c9-ab1d2b1ae6c1	2026-09-26 01:52:31.032078+00	2026-09-26 01:52:31.03208+00	\N
77f50e27-efe4-41f4-b139-c037e629f8de	Amount	currency	140	right	\N	4	5661470b-4f87-4f1e-ac3b-b7ad6e19578a	2026-09-26 01:52:31.032089+00	2026-09-26 01:52:31.03209+00	\N
df91b0b5-510c-4620-93ec-79b50ee3b200	S.No	number	60	center	\N	0	17f77026-d25b-47b5-9c81-6650089ddc6e	2026-09-27 10:02:52.991187+00	2026-09-27 10:02:52.991195+00	\N
df91b0b5-510c-4620-93ec-79b50ee3b200	Item / Description	text	250	left	\N	1	ffaa6fb3-f3df-4bc0-a259-daa463b6d550	2026-09-27 10:02:52.991201+00	2026-09-27 10:02:52.991202+00	\N
df91b0b5-510c-4620-93ec-79b50ee3b200	Quantity	number	90	right	\N	2	f1cbc216-af42-4f4d-95ed-fd81fb507090	2026-09-27 10:02:52.991206+00	2026-09-27 10:02:52.991207+00	\N
df91b0b5-510c-4620-93ec-79b50ee3b200	Rate	currency	120	right	\N	3	5b759659-2cd9-4312-bf1e-3e34f820876b	2026-09-27 10:02:52.991211+00	2026-09-27 10:02:52.991212+00	\N
df91b0b5-510c-4620-93ec-79b50ee3b200	Amount	currency	140	right	\N	4	005c447f-48e4-4b95-995e-89efc6a855cd	2026-09-27 10:02:52.991217+00	2026-09-27 10:02:52.991218+00	\N
c7c84405-4eef-4833-8b6c-69ff0a864677	S.No	number	60	center	\N	0	e8c236a2-556a-4bcd-adaa-f45c03b28d2e	2026-09-27 10:08:43.255432+00	2026-09-27 10:08:43.255446+00	\N
c7c84405-4eef-4833-8b6c-69ff0a864677	Item / Description	text	250	left	\N	1	359e7db4-5eee-4812-90ea-5438b9a0ac4f	2026-09-27 10:08:43.255464+00	2026-09-27 10:08:43.255465+00	\N
c7c84405-4eef-4833-8b6c-69ff0a864677	Quantity	number	90	right	\N	2	8735dabc-1197-42d6-814f-1a59085bf999	2026-09-27 10:08:43.255472+00	2026-09-27 10:08:43.255473+00	\N
c7c84405-4eef-4833-8b6c-69ff0a864677	Rate	currency	120	right	\N	3	215a2755-0af8-41ff-b0d6-805918712a6b	2026-09-27 10:08:43.255479+00	2026-09-27 10:08:43.25548+00	\N
c7c84405-4eef-4833-8b6c-69ff0a864677	Amount	currency	140	right	\N	4	e8cee600-55e6-430d-90f6-50eb7324ca08	2026-09-27 10:08:43.255487+00	2026-09-27 10:08:43.255488+00	\N
ed7b149e-6917-4c6c-9e41-ccbd840ba600	S.No	number	60	center	\N	0	2761f3ed-8102-435c-8341-13b0de2933fd	2026-09-28 01:42:49.981961+00	2026-09-28 01:42:49.981972+00	\N
ed7b149e-6917-4c6c-9e41-ccbd840ba600	Item / Description	text	250	left	\N	1	d6b33f72-a6c7-44d5-b982-e0c41bf52496	2026-09-28 01:42:49.981992+00	2026-09-28 01:42:49.981993+00	\N
ed7b149e-6917-4c6c-9e41-ccbd840ba600	Quantity	number	90	right	\N	2	6ee92318-8872-4f3f-a9ba-bf15f7a93d41	2026-09-28 01:42:49.982001+00	2026-09-28 01:42:49.982002+00	\N
ed7b149e-6917-4c6c-9e41-ccbd840ba600	Rate	currency	120	right	\N	3	1d87dc6a-c481-4f9e-80fc-d7b36c50716b	2026-09-28 01:42:49.982009+00	2026-09-28 01:42:49.982011+00	\N
ed7b149e-6917-4c6c-9e41-ccbd840ba600	Amount	currency	140	right	\N	4	e2ae2ae5-3ed4-4ab4-844f-7ea3c90a6f85	2026-09-28 01:42:49.982017+00	2026-09-28 01:42:49.982018+00	\N
88e3be5c-a84d-43f1-9159-7745866fc15e	S.No	number	60	center	\N	0	c238c4d3-160a-4d39-81c5-efaa29cc8b69	2026-09-28 02:04:23.288106+00	2026-09-28 02:04:23.28811+00	\N
88e3be5c-a84d-43f1-9159-7745866fc15e	Item / Description	text	250	left	\N	1	5ea9276e-1a64-4fec-a2eb-70aaf900c1d9	2026-09-28 02:04:23.288116+00	2026-09-28 02:04:23.288117+00	\N
88e3be5c-a84d-43f1-9159-7745866fc15e	Quantity	number	90	right	\N	2	2b39ac7c-c565-410a-bba3-7e998ed23a88	2026-09-28 02:04:23.288121+00	2026-09-28 02:04:23.288121+00	\N
88e3be5c-a84d-43f1-9159-7745866fc15e	Rate	currency	120	right	\N	3	2e748c49-eca1-440a-8d15-b2b84a1c32af	2026-09-28 02:04:23.288126+00	2026-09-28 02:04:23.288126+00	\N
88e3be5c-a84d-43f1-9159-7745866fc15e	Amount	currency	140	right	\N	4	ab943d4c-8379-43e6-b640-af4fb639eb59	2026-09-28 02:04:23.28813+00	2026-09-28 02:04:23.288131+00	\N
a9bf05d1-9539-4824-8569-a371c83465b5	S.No	number	60	center	\N	0	01e666c5-8505-4aaf-9522-57317e227481	2026-09-28 02:07:45.233959+00	2026-09-28 02:07:45.23397+00	\N
a9bf05d1-9539-4824-8569-a371c83465b5	Item / Description	text	250	left	\N	1	5858ee26-aec3-4368-9251-ef8eb8307596	2026-09-28 02:07:45.233976+00	2026-09-28 02:07:45.233977+00	\N
a9bf05d1-9539-4824-8569-a371c83465b5	Quantity	number	90	right	\N	2	10090ad6-fa09-4c0e-a8ee-c638eb147b08	2026-09-28 02:07:45.233982+00	2026-09-28 02:07:45.233982+00	\N
a9bf05d1-9539-4824-8569-a371c83465b5	Rate	currency	120	right	\N	3	2c79495f-1d9d-485d-b431-50397ce0f14a	2026-09-28 02:07:45.233986+00	2026-09-28 02:07:45.233987+00	\N
a9bf05d1-9539-4824-8569-a371c83465b5	Amount	currency	140	right	\N	4	13d80510-35fc-4ee7-a5b1-f061923f4d03	2026-09-28 02:07:45.233991+00	2026-09-28 02:07:45.233991+00	\N
64a135e3-aff0-4096-9ce6-6e0459db78c2	S.No	number	60	center	\N	0	6d7420ce-ca61-44cc-82b2-e558bd828262	2026-09-28 02:09:24.950077+00	2026-09-28 02:09:24.950091+00	\N
64a135e3-aff0-4096-9ce6-6e0459db78c2	Item / Description	text	250	left	\N	1	6025bf84-3379-4372-9810-5e643b99bf85	2026-09-28 02:09:24.950097+00	2026-09-28 02:09:24.950097+00	\N
64a135e3-aff0-4096-9ce6-6e0459db78c2	Quantity	number	90	right	\N	2	8fface38-878f-4c89-ab3b-e4e1dfa45798	2026-09-28 02:09:24.950102+00	2026-09-28 02:09:24.950102+00	\N
64a135e3-aff0-4096-9ce6-6e0459db78c2	Rate	currency	120	right	\N	3	dccf75ae-c0e9-4e62-bfe0-01c90bd3af6d	2026-09-28 02:09:24.950107+00	2026-09-28 02:09:24.950108+00	\N
64a135e3-aff0-4096-9ce6-6e0459db78c2	Amount	currency	140	right	\N	4	68841aaa-e5f2-4b05-b4b2-82f9aafb9f16	2026-09-28 02:09:24.950112+00	2026-09-28 02:09:24.950112+00	\N
cf19d1b7-fa7a-41ed-90d5-2600d330c1fb	S.No	number	60	center	\N	0	e40878e6-8672-4262-8144-0ddce3a6ce67	2026-09-28 02:10:03.599657+00	2026-09-28 02:10:03.599668+00	\N
cf19d1b7-fa7a-41ed-90d5-2600d330c1fb	Item / Description	text	250	left	\N	1	e4c6bff4-6f86-4b62-871e-f770ce2715c1	2026-09-28 02:10:03.59968+00	2026-09-28 02:10:03.599682+00	\N
cf19d1b7-fa7a-41ed-90d5-2600d330c1fb	Quantity	number	90	right	\N	2	1b9dd1eb-7925-48df-9562-88fe527f5b99	2026-09-28 02:10:03.599687+00	2026-09-28 02:10:03.599688+00	\N
cf19d1b7-fa7a-41ed-90d5-2600d330c1fb	Rate	currency	120	right	\N	3	d434111e-c382-4d78-b670-26516facb0cf	2026-09-28 02:10:03.599693+00	2026-09-28 02:10:03.599694+00	\N
cf19d1b7-fa7a-41ed-90d5-2600d330c1fb	Amount	currency	140	right	\N	4	e9a742d2-b890-4b7e-b85f-0724974ac889	2026-09-28 02:10:03.599698+00	2026-09-28 02:10:03.599699+00	\N
da76c73a-0c8b-4068-a0ee-3cad21588b12	S.No	number	60	center	\N	0	b803c872-91e8-492e-96c8-17abd8886423	2026-09-28 02:10:17.084701+00	2026-09-28 02:10:17.08471+00	\N
da76c73a-0c8b-4068-a0ee-3cad21588b12	Item / Description	text	250	left	\N	1	afe578f0-c56d-4bf9-81f1-723422155a41	2026-09-28 02:10:17.084716+00	2026-09-28 02:10:17.084716+00	\N
da76c73a-0c8b-4068-a0ee-3cad21588b12	Quantity	number	90	right	\N	2	e8723dc5-e2ec-4003-8198-57e2fece3f89	2026-09-28 02:10:17.084721+00	2026-09-28 02:10:17.084722+00	\N
da76c73a-0c8b-4068-a0ee-3cad21588b12	Rate	currency	120	right	\N	3	ad7325bc-ce81-4a13-a6fe-128d6ee3dbe6	2026-09-28 02:10:17.084727+00	2026-09-28 02:10:17.084728+00	\N
da76c73a-0c8b-4068-a0ee-3cad21588b12	Amount	currency	140	right	\N	4	c3d1c65d-efb6-4b4b-b2ca-574bc786afdb	2026-09-28 02:10:17.084732+00	2026-09-28 02:10:17.084732+00	\N
00bec601-585a-42bd-8925-f4be4063d376	S.No	number	60	center	\N	0	a251e60c-dc14-4506-aef0-8f5e3aa30eee	2026-09-28 02:28:30.308391+00	2026-09-28 02:28:30.308403+00	\N
00bec601-585a-42bd-8925-f4be4063d376	Item / Description	text	250	left	\N	1	efe8f822-1b18-4cfc-9338-fb5b3989742f	2026-09-28 02:28:30.30841+00	2026-09-28 02:28:30.30841+00	\N
00bec601-585a-42bd-8925-f4be4063d376	Quantity	number	90	right	\N	2	593e2ae8-0be1-4755-9b5d-53bf16a857ba	2026-09-28 02:28:30.308415+00	2026-09-28 02:28:30.308415+00	\N
00bec601-585a-42bd-8925-f4be4063d376	Rate	currency	120	right	\N	3	6e625b90-bb39-4370-abff-22614893da92	2026-09-28 02:28:30.308419+00	2026-09-28 02:28:30.30842+00	\N
00bec601-585a-42bd-8925-f4be4063d376	Amount	currency	140	right	\N	4	14f26180-2214-45c9-a345-ede0d9979028	2026-09-28 02:28:30.308423+00	2026-09-28 02:28:30.308424+00	\N
f53b2dc2-64a6-4dcb-b3e0-b1119265696e	S.No	number	60	center	\N	0	c229cc04-1124-42f5-9572-3f9ee0f73287	2026-09-28 03:27:09.872154+00	2026-09-28 03:27:09.872164+00	\N
f53b2dc2-64a6-4dcb-b3e0-b1119265696e	Item / Description	text	250	left	\N	1	159cfa10-3a0e-43db-b934-a06179ed2303	2026-09-28 03:27:09.872172+00	2026-09-28 03:27:09.872172+00	\N
f53b2dc2-64a6-4dcb-b3e0-b1119265696e	Quantity	number	90	right	\N	2	0829a6ae-1bd0-48bd-bc5f-5a4385c27e3f	2026-09-28 03:27:09.872179+00	2026-09-28 03:27:09.87218+00	\N
f53b2dc2-64a6-4dcb-b3e0-b1119265696e	Rate	currency	120	right	\N	3	b5eb9808-b5dc-47e6-b0a1-0787a2c513e5	2026-09-28 03:27:09.872184+00	2026-09-28 03:27:09.872184+00	\N
f53b2dc2-64a6-4dcb-b3e0-b1119265696e	Amount	currency	140	right	\N	4	7d9dd68d-b978-4b5b-ae44-dc0ae9356a7e	2026-09-28 03:27:09.872188+00	2026-09-28 03:27:09.872189+00	\N
f4fbb841-36dc-4ecf-828a-5ec5531be830	S.No	number	60	center	\N	0	4b1c4736-59f4-4e2f-b747-7a386c336720	2026-09-28 03:27:47.176512+00	2026-09-28 03:27:47.176522+00	\N
f4fbb841-36dc-4ecf-828a-5ec5531be830	Item / Description	text	250	left	\N	1	bce4d8b0-dfcd-4914-ae1c-ddeac99a4c55	2026-09-28 03:27:47.176528+00	2026-09-28 03:27:47.176528+00	\N
f4fbb841-36dc-4ecf-828a-5ec5531be830	Quantity	number	90	right	\N	2	b776fd45-e0c1-40b5-81fc-ef2b3f2d7afd	2026-09-28 03:27:47.176533+00	2026-09-28 03:27:47.176534+00	\N
f4fbb841-36dc-4ecf-828a-5ec5531be830	Rate	currency	120	right	\N	3	73211050-3403-40e6-8d33-c2168c6ef242	2026-09-28 03:27:47.176538+00	2026-09-28 03:27:47.176539+00	\N
f4fbb841-36dc-4ecf-828a-5ec5531be830	Amount	currency	140	right	\N	4	b0d9167d-5768-4c67-ab9b-adb13c2df782	2026-09-28 03:27:47.176544+00	2026-09-28 03:27:47.176545+00	\N
06022113-87a0-40f4-9e25-29d55157cbda	S.No	number	60	center	\N	0	9047914c-dbb6-4a69-8ed0-db641e313ec3	2026-09-28 03:57:40.383103+00	2026-09-28 03:57:40.38311+00	\N
06022113-87a0-40f4-9e25-29d55157cbda	Item / Description	text	250	left	\N	1	9caf8b86-83ab-4227-8f56-c8c1433065ff	2026-09-28 03:57:40.383116+00	2026-09-28 03:57:40.383116+00	\N
06022113-87a0-40f4-9e25-29d55157cbda	Quantity	number	90	right	\N	2	f406a68b-10ad-494f-bc79-6c7a9292187c	2026-09-28 03:57:40.383121+00	2026-09-28 03:57:40.383121+00	\N
06022113-87a0-40f4-9e25-29d55157cbda	Rate	currency	120	right	\N	3	e8a7cc11-ec26-4952-81d5-4d8efbe26d62	2026-09-28 03:57:40.383126+00	2026-09-28 03:57:40.383126+00	\N
06022113-87a0-40f4-9e25-29d55157cbda	Amount	currency	140	right	\N	4	00d1e8ab-189b-4786-b725-f0ba91d8c428	2026-09-28 03:57:40.383132+00	2026-09-28 03:57:40.383132+00	\N
ac4c15de-76a2-4b02-a38d-0eaf2e0c1001	S.No	number	60	center	\N	0	69615c22-fcf4-47c4-b292-a27786b0f63e	2026-09-29 01:45:33.212462+00	2026-09-29 01:45:33.212468+00	\N
ac4c15de-76a2-4b02-a38d-0eaf2e0c1001	Item / Description	text	250	left	\N	1	03e0f65b-416f-4aef-af44-230c718bc0cf	2026-09-29 01:45:33.212479+00	2026-09-29 01:45:33.212503+00	\N
ac4c15de-76a2-4b02-a38d-0eaf2e0c1001	Quantity	number	90	right	\N	2	1b3511be-94e2-41fd-a518-6266140d0a7d	2026-09-29 01:45:33.212518+00	2026-09-29 01:45:33.212519+00	\N
ac4c15de-76a2-4b02-a38d-0eaf2e0c1001	Rate	currency	120	right	\N	3	d996c00d-ed02-4024-99fd-20cd89975f1a	2026-09-29 01:45:33.212524+00	2026-09-29 01:45:33.212525+00	\N
ac4c15de-76a2-4b02-a38d-0eaf2e0c1001	Amount	currency	140	right	\N	4	bad413c3-e383-48cc-870f-79a8317900bc	2026-09-29 01:45:33.212529+00	2026-09-29 01:45:33.21253+00	\N
0b769bce-d11a-4133-ad44-653904dfe2e0	S.No	number	60	center	\N	0	649420f3-3e57-40fe-a30f-c118627e912b	2026-09-29 01:47:42.398017+00	2026-09-29 01:47:42.398027+00	\N
0b769bce-d11a-4133-ad44-653904dfe2e0	Item / Description	text	250	left	\N	1	55f054bb-ed08-46fe-9161-93266e3007e5	2026-09-29 01:47:42.398042+00	2026-09-29 01:47:42.398044+00	\N
0b769bce-d11a-4133-ad44-653904dfe2e0	Quantity	number	90	right	\N	2	766b8370-41a0-400f-ac4c-ccaaad2b6989	2026-09-29 01:47:42.398051+00	2026-09-29 01:47:42.398052+00	\N
0b769bce-d11a-4133-ad44-653904dfe2e0	Rate	currency	120	right	\N	3	8a36ced7-07b5-4761-8581-e87144869383	2026-09-29 01:47:42.398068+00	2026-09-29 01:47:42.39807+00	\N
0b769bce-d11a-4133-ad44-653904dfe2e0	Amount	currency	140	right	\N	4	458f7359-8c79-4078-923f-59b52d680dd1	2026-09-29 01:47:42.398076+00	2026-09-29 01:47:42.398077+00	\N
d5fb63c9-bcb1-4d47-9e3e-a5c8c02dd355	S.No	number	60	center	\N	0	5da0fbaa-2af9-474b-a6df-9a72b811c1b0	2026-09-29 13:46:47.525652+00	2026-09-29 13:46:47.525659+00	\N
d5fb63c9-bcb1-4d47-9e3e-a5c8c02dd355	Item / Description	text	250	left	\N	1	098d24c7-bf0d-4354-b072-5c267ea623ed	2026-09-29 13:46:47.525666+00	2026-09-29 13:46:47.525666+00	\N
d5fb63c9-bcb1-4d47-9e3e-a5c8c02dd355	Quantity	number	90	right	\N	2	102e85d3-a950-4de8-9e7e-5aad66156db4	2026-09-29 13:46:47.525675+00	2026-09-29 13:46:47.525676+00	\N
d5fb63c9-bcb1-4d47-9e3e-a5c8c02dd355	Rate	currency	120	right	\N	3	e0bd66f6-951f-4d9f-a497-fd37a4297af4	2026-09-29 13:46:47.525681+00	2026-09-29 13:46:47.525682+00	\N
d5fb63c9-bcb1-4d47-9e3e-a5c8c02dd355	Amount	currency	140	right	\N	4	59340062-a0c7-4f03-9ee9-afed4ea9e1d9	2026-09-29 13:46:47.525686+00	2026-09-29 13:46:47.525687+00	\N
d787dd6f-d6b7-4e8d-ae11-649e32b6e67c	S.No	number	60	center	\N	0	f99bad59-0a42-49b8-91cc-e9fb091dfba3	2026-10-01 01:27:01.837375+00	2026-10-01 01:27:01.837387+00	\N
d787dd6f-d6b7-4e8d-ae11-649e32b6e67c	Item / Description	text	250	left	\N	1	22d5fb28-65f9-4111-859f-ab6084aaaad5	2026-10-01 01:27:01.837531+00	2026-10-01 01:27:01.837566+00	\N
d787dd6f-d6b7-4e8d-ae11-649e32b6e67c	Quantity	number	90	right	\N	2	f49b9e5c-4795-4df8-ac02-f3a82192a024	2026-10-01 01:27:01.837601+00	2026-10-01 01:27:01.837605+00	\N
d787dd6f-d6b7-4e8d-ae11-649e32b6e67c	Rate	currency	120	right	\N	3	0eb66f09-1801-48a1-92de-94e1d09db8e2	2026-10-01 01:27:01.837622+00	2026-10-01 01:27:01.837623+00	\N
d787dd6f-d6b7-4e8d-ae11-649e32b6e67c	Amount	currency	140	right	\N	4	d6b99cfe-e7d0-4c7b-8313-835f81d9feac	2026-10-01 01:27:01.83763+00	2026-10-01 01:27:01.837631+00	\N
99d0ede5-e7d6-46ee-b8f0-b137d793b2ec	S.No	number	60	center	\N	0	11d53ee9-7e80-4d10-9464-67eb5af15898	2026-10-01 01:50:56.309368+00	2026-10-01 01:50:56.309376+00	\N
99d0ede5-e7d6-46ee-b8f0-b137d793b2ec	Item / Description	text	250	left	\N	1	3a5889ed-37b1-4440-bde0-0ba7869c8223	2026-10-01 01:50:56.309383+00	2026-10-01 01:50:56.309384+00	\N
99d0ede5-e7d6-46ee-b8f0-b137d793b2ec	Quantity	number	90	right	\N	2	fd212bb4-30ce-46ff-bebd-b491b576fd50	2026-10-01 01:50:56.309388+00	2026-10-01 01:50:56.309389+00	\N
99d0ede5-e7d6-46ee-b8f0-b137d793b2ec	Rate	currency	120	right	\N	3	d9547cda-d96d-44de-b5fe-70966e659cf7	2026-10-01 01:50:56.309393+00	2026-10-01 01:50:56.309394+00	\N
99d0ede5-e7d6-46ee-b8f0-b137d793b2ec	Amount	currency	140	right	\N	4	eb5366e9-3ee1-4b12-b67e-fdbeb23d5e7a	2026-10-01 01:50:56.309399+00	2026-10-01 01:50:56.3094+00	\N
7938b141-d529-4341-8564-202c2c0ad153	S.No	number	60	center	\N	0	fd9c1847-e94a-411b-adfb-b83a7a78a54b	2026-10-01 01:51:38.612138+00	2026-10-01 01:51:38.612147+00	\N
7938b141-d529-4341-8564-202c2c0ad153	Item / Description	text	250	left	\N	1	c74225d6-26d6-4905-902f-20d8ddeccb11	2026-10-01 01:51:38.612153+00	2026-10-01 01:51:38.612154+00	\N
7938b141-d529-4341-8564-202c2c0ad153	Quantity	number	90	right	\N	2	604efa2d-abf9-4a45-9515-9ef0d2fd2ba9	2026-10-01 01:51:38.612158+00	2026-10-01 01:51:38.612158+00	\N
7938b141-d529-4341-8564-202c2c0ad153	Rate	currency	120	right	\N	3	5a2de694-6dee-4503-9570-b257c8fd3ccb	2026-10-01 01:51:38.612162+00	2026-10-01 01:51:38.612163+00	\N
7938b141-d529-4341-8564-202c2c0ad153	Amount	currency	140	right	\N	4	295ad192-0f7a-42a6-b1c3-036fb9f4fa06	2026-10-01 01:51:38.612167+00	2026-10-01 01:51:38.612167+00	\N
2b2331dc-243d-4971-a8af-b16aa23179b1	S.No	number	60	center	\N	0	2423eb31-c0f2-4160-91ed-d9081a374d80	2026-10-01 01:51:58.59729+00	2026-10-01 01:51:58.597297+00	\N
2b2331dc-243d-4971-a8af-b16aa23179b1	Item / Description	text	250	left	\N	1	d89c07c6-22d2-4837-90b9-e7f9a99dcb63	2026-10-01 01:51:58.597303+00	2026-10-01 01:51:58.597304+00	\N
2b2331dc-243d-4971-a8af-b16aa23179b1	Quantity	number	90	right	\N	2	e8518bd9-5508-47b6-adaf-844fd3f78de0	2026-10-01 01:51:58.597308+00	2026-10-01 01:51:58.597309+00	\N
2b2331dc-243d-4971-a8af-b16aa23179b1	Rate	currency	120	right	\N	3	219ea043-47fc-4ff2-a87b-b9a134909b7f	2026-10-01 01:51:58.597314+00	2026-10-01 01:51:58.597314+00	\N
2b2331dc-243d-4971-a8af-b16aa23179b1	Amount	currency	140	right	\N	4	d0c780c2-1b1c-4669-b0d2-bed82ac65ccb	2026-10-01 01:51:58.597318+00	2026-10-01 01:51:58.597319+00	\N
022a7974-5303-4eef-ac9a-c2ab0757e538	S.No	number	60	center	\N	0	bea8fd66-3878-444c-82c8-8b6ce58f2120	2026-10-01 01:52:16.631004+00	2026-10-01 01:52:16.631014+00	\N
022a7974-5303-4eef-ac9a-c2ab0757e538	Item / Description	text	250	left	\N	1	c50cde31-a1a9-496c-97dd-bdbe80c68fb5	2026-10-01 01:52:16.63103+00	2026-10-01 01:52:16.631033+00	\N
022a7974-5303-4eef-ac9a-c2ab0757e538	Quantity	number	90	right	\N	2	90b39e21-de4f-4c36-8954-25ec98eb2d44	2026-10-01 01:52:16.631042+00	2026-10-01 01:52:16.631043+00	\N
022a7974-5303-4eef-ac9a-c2ab0757e538	Rate	currency	120	right	\N	3	4fbdcd84-1a28-425c-9996-3ec81dbbdd2c	2026-10-01 01:52:16.631051+00	2026-10-01 01:52:16.631052+00	\N
022a7974-5303-4eef-ac9a-c2ab0757e538	Amount	currency	140	right	\N	4	b7a15468-1241-48a3-a13e-e02d2e744b52	2026-10-01 01:52:16.631057+00	2026-10-01 01:52:16.631058+00	\N
57976c50-85f3-4f0e-8b88-ac316b2b9b9c	S.No	number	60	center	\N	0	ab7332d3-71cd-4aa8-8a97-ed7575e21d93	2026-10-01 01:52:43.27168+00	2026-10-01 01:52:43.271691+00	\N
57976c50-85f3-4f0e-8b88-ac316b2b9b9c	Item / Description	text	250	left	\N	1	0da23c05-6a37-41d8-92d4-2da998931ac6	2026-10-01 01:52:43.271701+00	2026-10-01 01:52:43.271702+00	\N
57976c50-85f3-4f0e-8b88-ac316b2b9b9c	Quantity	number	90	right	\N	2	73ded858-2bf9-43fc-a88a-bd51c6725def	2026-10-01 01:52:43.271708+00	2026-10-01 01:52:43.271708+00	\N
57976c50-85f3-4f0e-8b88-ac316b2b9b9c	Rate	currency	120	right	\N	3	1932aa3f-bfd8-4777-82cd-4321532bcdbf	2026-10-01 01:52:43.271714+00	2026-10-01 01:52:43.271715+00	\N
57976c50-85f3-4f0e-8b88-ac316b2b9b9c	Amount	currency	140	right	\N	4	bac6a45f-e833-47d6-b078-921020f7b0ac	2026-10-01 01:52:43.27172+00	2026-10-01 01:52:43.271721+00	\N
a3494dd5-537a-4532-aef4-ae66438fbf21	S.No	number	60	center	\N	0	5a62495a-331b-4c86-9d0c-d077f1307d6d	2026-11-04 02:00:23.381808+00	2026-11-04 02:00:23.381816+00	\N
a3494dd5-537a-4532-aef4-ae66438fbf21	Item / Description	text	250	left	\N	1	d5602707-e35f-449e-a266-d28f177db035	2026-11-04 02:00:23.381822+00	2026-11-04 02:00:23.381822+00	\N
a3494dd5-537a-4532-aef4-ae66438fbf21	Quantity	number	90	right	\N	2	e505039b-3c7e-472e-97de-db7b3ae05071	2026-11-04 02:00:23.381826+00	2026-11-04 02:00:23.381827+00	\N
a3494dd5-537a-4532-aef4-ae66438fbf21	Rate	currency	120	right	\N	3	e4e55f84-f7bc-4ec1-8650-66e9a591e083	2026-11-04 02:00:23.381832+00	2026-11-04 02:00:23.381833+00	\N
a3494dd5-537a-4532-aef4-ae66438fbf21	Amount	currency	140	right	\N	4	00ab5bdb-c2d0-4624-a388-44149e5bdfcd	2026-11-04 02:00:23.381838+00	2026-11-04 02:00:23.381839+00	\N
7ec9f019-a739-49e0-9904-4c2334a2172d	S.No	number	60	center	\N	0	e744b87a-4fef-453e-8f80-c18af5615207	2026-11-04 02:29:01.634592+00	2026-11-04 02:29:01.6346+00	\N
7ec9f019-a739-49e0-9904-4c2334a2172d	Item / Description	text	250	left	\N	1	540529d8-dc50-4fbb-b42e-aacc879c3789	2026-11-04 02:29:01.63461+00	2026-11-04 02:29:01.634649+00	\N
7ec9f019-a739-49e0-9904-4c2334a2172d	Quantity	number	90	right	\N	2	47fc2fc0-bb18-47e9-8aab-99f67f80f86b	2026-11-04 02:29:01.634666+00	2026-11-04 02:29:01.634667+00	\N
7ec9f019-a739-49e0-9904-4c2334a2172d	Rate	currency	120	right	\N	3	c26c6379-6175-4698-923c-30328153a9db	2026-11-04 02:29:01.634674+00	2026-11-04 02:29:01.634675+00	\N
7ec9f019-a739-49e0-9904-4c2334a2172d	Amount	currency	140	right	\N	4	fbde19b1-8ce0-4f03-9801-b17c59335a62	2026-11-04 02:29:01.634681+00	2026-11-04 02:29:01.634681+00	\N
f72e301e-8509-495b-9950-53a87e961ee3	S.No	number	60	center	\N	0	f9d76356-dc14-4de6-9891-f7ca78ebe298	2026-11-04 02:29:42.670546+00	2026-11-04 02:29:42.670559+00	\N
f72e301e-8509-495b-9950-53a87e961ee3	Item / Description	text	250	left	\N	1	68c668e9-69fc-4126-b8aa-5849a70aeb1d	2026-11-04 02:29:42.670567+00	2026-11-04 02:29:42.670568+00	\N
f72e301e-8509-495b-9950-53a87e961ee3	Quantity	number	90	right	\N	2	f448d44c-7c32-4bc2-8803-b3dfb07ccc94	2026-11-04 02:29:42.670576+00	2026-11-04 02:29:42.670577+00	\N
f72e301e-8509-495b-9950-53a87e961ee3	Rate	currency	120	right	\N	3	587179ab-cc66-4de2-b720-1757a241c12d	2026-11-04 02:29:42.670582+00	2026-11-04 02:29:42.670583+00	\N
f72e301e-8509-495b-9950-53a87e961ee3	Amount	currency	140	right	\N	4	83ff711c-8822-47ad-9925-bc81e744c33b	2026-11-04 02:29:42.670588+00	2026-11-04 02:29:42.670589+00	\N
5ff629a8-8358-4946-a620-19bcac4c40fb	S.No	number	60	center	\N	0	53245949-50e4-45cd-9530-167163cdfefa	2026-11-04 06:36:28.426678+00	2026-11-04 06:36:28.426687+00	\N
5ff629a8-8358-4946-a620-19bcac4c40fb	Item / Description	text	250	left	\N	1	1ec72458-fae2-43ae-8e0c-860f9337e27d	2026-11-04 06:36:28.426692+00	2026-11-04 06:36:28.426693+00	\N
5ff629a8-8358-4946-a620-19bcac4c40fb	Quantity	number	90	right	\N	2	0ec45c14-e501-4c0f-ac75-949e4897e939	2026-11-04 06:36:28.426698+00	2026-11-04 06:36:28.426699+00	\N
5ff629a8-8358-4946-a620-19bcac4c40fb	Rate	currency	120	right	\N	3	ca25d0d9-99d3-4921-a829-12243e3467a1	2026-11-04 06:36:28.426703+00	2026-11-04 06:36:28.426704+00	\N
5ff629a8-8358-4946-a620-19bcac4c40fb	Amount	currency	140	right	\N	4	9eb87d9b-365d-493d-bd2d-5b909002dc64	2026-11-04 06:36:28.426708+00	2026-11-04 06:36:28.426708+00	\N
\.


--
-- Data for Name: document_rows; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.document_rows (table_id, item_id, "position", cell_data, id, created_at, updated_at, deleted_at) FROM stdin;
a25457e0-c958-496d-ba01-0963495ea9ca	9c62d9d6-2deb-4813-bc93-53f70288839f	0	{"S.No": 1, "Item / Description": "yellow", "Quantity": "2", "Rate": "100", "Amount": "200.00"}	e2f170f2-9334-42ca-ba88-72e1bbacfa7b	2026-09-23 02:56:31.707272+00	2026-09-23 02:56:31.707279+00	\N
a25457e0-c958-496d-ba01-0963495ea9ca	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	1	{"S.No": 2, "Item / Description": "bule", "Quantity": 1, "Rate": 200, "Amount": "200.00"}	a586c3fc-72dc-4c7e-8890-9469471290a7	2026-09-23 02:56:31.707285+00	2026-09-23 02:56:31.707286+00	\N
a25457e0-c958-496d-ba01-0963495ea9ca	b8bd3047-c147-418a-b476-da1eeece047f	2	{"S.No": 3, "Item / Description": "pick", "Quantity": 1, "Rate": 300, "Amount": "300.00"}	da1ae91d-640e-40c3-a493-813a37254e3d	2026-09-23 02:56:31.70729+00	2026-09-23 02:56:31.707291+00	\N
1c12cff3-a684-42e6-a4ab-948362b9e88f	b6e19eca-82e0-4386-b768-98c54232d77e	0	{"S.No": 1, "Item / Description": "box", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 100.0, "Tax": 0.0, "Amount": 0.0}	0aff9142-21b4-4274-a45c-b58ff2534d1f	2026-09-24 14:33:32.415408+00	2026-09-24 14:33:32.415417+00	\N
1c12cff3-a684-42e6-a4ab-948362b9e88f	bdbe0936-c28b-4852-a2bd-295a35527366	1	{"S.No": 2, "Item / Description": "red", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 10.0, "Tax": 0.0, "Amount": 0.0}	2a5a6741-a1cd-4bac-9c51-10a53b212502	2026-09-24 14:33:32.415423+00	2026-09-24 14:33:32.415423+00	\N
1c12cff3-a684-42e6-a4ab-948362b9e88f	b8bd3047-c147-418a-b476-da1eeece047f	2	{"S.No": 3, "Item / Description": "pick", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 300.0, "Tax": 0.0, "Amount": 0.0}	45dbdcd3-2a30-4d8f-9b10-d32ac826e18f	2026-09-24 14:33:32.415428+00	2026-09-24 14:33:32.415428+00	\N
d52a98b1-cb4f-4e9b-8dd3-195a1c7e137f	8ba0b259-d4b5-4899-ad39-ceed828c95d1	0	{"S.No": 1, "Item / Description": "peple", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 100.0, "Tax": 0.0, "Amount": 0.0}	7badb70f-23c9-4771-99b9-fbf7c2da22db	2026-09-24 14:47:16.66399+00	2026-09-24 14:47:16.663999+00	\N
910bfe3e-a216-4e88-9f13-902f6a41f83e	\N	0	{"Item / Description": "Item 1", "Quantity": 1, "Rate": 100, "Amount": 100, "Col 4": "", "S.No": 1}	89f3afb2-b783-46fe-af49-0f0983e34e87	2026-09-11 01:33:49.985267+00	2026-09-11 01:33:49.985301+00	\N
910bfe3e-a216-4e88-9f13-902f6a41f83e	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	1	{"S.No": 2, "Item / Description": "bule", "Quantity": 1, "Rate": 200, "Amount": "200.00"}	e204c02b-7bcd-48c2-ad5a-12374a14c8ea	2026-09-11 01:33:49.98537+00	2026-09-11 01:33:49.985378+00	\N
910bfe3e-a216-4e88-9f13-902f6a41f83e	b8bd3047-c147-418a-b476-da1eeece047f	2	{"S.No": 3, "Item / Description": "pick", "Quantity": 1, "Rate": 300, "Amount": "300.00"}	3dbde260-9d45-43a4-af24-00f774e9d993	2026-09-11 01:33:49.985437+00	2026-09-11 01:33:49.985443+00	\N
cf89cafb-e020-4e61-ba5d-a871ad6919ac	\N	0	{"Item / Description": "Item 1", "Quantity": 1, "Rate": 100, "Amount": 100, "S.No": 1}	7edf04ed-1f4c-4017-b660-28d83eee22a0	2026-09-11 01:33:50.077548+00	2026-09-11 01:33:50.077582+00	\N
cf89cafb-e020-4e61-ba5d-a871ad6919ac	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	1	{"S.No": 2, "Item / Description": "bule", "Quantity": 1, "Rate": 200, "Amount": "200.00"}	b9a1fe9e-4844-4f6e-bfe2-3505a1210a0d	2026-09-11 01:33:50.077696+00	2026-09-11 01:33:50.077705+00	\N
cf89cafb-e020-4e61-ba5d-a871ad6919ac	b8bd3047-c147-418a-b476-da1eeece047f	2	{"S.No": 3, "Item / Description": "pick", "Quantity": 1, "Rate": 300, "Amount": "300.00"}	f235d65f-41a1-49ac-97f9-a7be630fe000	2026-09-11 01:33:50.077835+00	2026-09-11 01:33:50.077854+00	\N
1fa38a36-2b91-45b7-8a99-c36f0f4f92e1	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	0	{"S.No": 1, "Item / Description": "bule", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 200, "Tax": 0, "Amount": 200}	b8667eee-4caa-4261-b2f1-0c8bda7c1d93	2026-09-09 02:16:17.044864+00	2026-09-09 02:16:17.044875+00	\N
1fa38a36-2b91-45b7-8a99-c36f0f4f92e1	9c62d9d6-2deb-4813-bc93-53f70288839f	1	{"S.No": 2, "Item / Description": "yellow", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 100, "Tax": 0, "Amount": 100}	70b3cb82-4a5f-40fb-95f5-cba0dd75ada4	2026-09-09 02:16:17.044885+00	2026-09-09 02:16:17.044886+00	\N
ddcb2f9e-cdb2-498e-ae47-d67f8c87731b	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	fbd79705-3072-4fcc-b51c-f58b3d1e1ec3	2026-09-09 02:42:52.986854+00	2026-09-09 02:42:52.986863+00	\N
2f0527f1-ec2b-4f03-a859-958ed03479d0	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	a1529ccf-7894-496d-b113-377588b761b9	2026-09-09 02:42:57.334757+00	2026-09-09 02:42:57.334771+00	\N
38664059-0100-4ba9-b377-8c80c44f7a7e	bdbe0936-c28b-4852-a2bd-295a35527366	0	{"S.No": 1, "Item / Description": "red", "Description": "", "SKU": "", "Unit": "Pcs", "Rate": 10, "Tax": 0, "Amount": 10}	606a204c-bc63-4fcd-860d-0598d7038754	2026-09-11 01:46:09.421396+00	2026-09-11 01:46:09.421408+00	\N
38664059-0100-4ba9-b377-8c80c44f7a7e	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	1	{"S.No": 2, "Item / Description": "bule", "Description": "", "SKU": "", "Unit": "Pcs", "Rate": 200, "Tax": 0, "Amount": 200}	cd761496-8eb2-41a5-ac1e-252bc92dca5e	2026-09-11 01:46:09.421416+00	2026-09-11 01:46:09.421417+00	\N
38664059-0100-4ba9-b377-8c80c44f7a7e	9c62d9d6-2deb-4813-bc93-53f70288839f	2	{"S.No": 3, "Item / Description": "yellow", "Description": "", "SKU": "", "Unit": "Pcs", "Rate": 100, "Tax": 0, "Amount": 100}	40cd376b-972e-4104-9953-5fe991758479	2026-09-11 01:46:09.421423+00	2026-09-11 01:46:09.421424+00	\N
00929859-8feb-4892-b0a8-2c67e39577d0	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	0	{"S.No": 1, "Item / Description": "bule", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 200, "Tax": 0, "Amount": 200}	3d9abdaf-7bbd-42bd-a1d1-149a75d39561	2026-09-11 02:17:11.11952+00	2026-09-11 02:17:11.119526+00	\N
00929859-8feb-4892-b0a8-2c67e39577d0	b8bd3047-c147-418a-b476-da1eeece047f	1	{"S.No": 2, "Item / Description": "pick", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 300, "Tax": 0, "Amount": 300}	75947c06-ca4f-40ec-bc58-11e939813865	2026-09-11 02:17:11.119531+00	2026-09-11 02:17:11.119532+00	\N
2fab856a-bc09-4b7e-879b-0c16a8f52fe4	bdbe0936-c28b-4852-a2bd-295a35527366	0	{"S.No": 1, "Item / Description": "red", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 10, "Tax": 0, "Amount": 10}	6982e76f-c668-42dd-9072-a5d5d1138a95	2026-09-10 02:41:10.047601+00	2026-09-10 02:41:10.047608+00	\N
2fab856a-bc09-4b7e-879b-0c16a8f52fe4	b8bd3047-c147-418a-b476-da1eeece047f	1	{"S.No": 2, "Item / Description": "pick", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 300, "Tax": 0, "Amount": 300}	dfaef00c-443b-425e-ba79-8baca0a4cba0	2026-09-10 02:41:10.047613+00	2026-09-10 02:41:10.047614+00	\N
2fab856a-bc09-4b7e-879b-0c16a8f52fe4	9c62d9d6-2deb-4813-bc93-53f70288839f	2	{"S.No": 3, "Item / Description": "yellow", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 100, "Tax": 0, "Amount": 100}	5adca19f-1da6-41ea-9bfa-c4c05b19bfab	2026-09-10 02:41:10.047619+00	2026-09-10 02:41:10.04762+00	\N
2fab856a-bc09-4b7e-879b-0c16a8f52fe4	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	3	{"S.No": 4, "Item / Description": "bule", "Quantity": 1, "Rate": 200, "Tax": "0%", "Amount": "200.00"}	004cbcfd-5204-4f4c-88b4-32f3b22f270e	2026-09-10 02:41:10.047625+00	2026-09-10 02:41:10.047626+00	\N
f37ca885-62c7-4ce8-be30-2df7af87add2	\N	0	{"Item / Description": "Item 1", "Quantity": 1, "Rate": 100, "Amount": 100, "S.No": 1}	93fa80c1-57b2-4588-aaec-6f779636f7da	2026-09-11 01:15:39.777957+00	2026-09-11 01:15:39.777964+00	\N
f37ca885-62c7-4ce8-be30-2df7af87add2	\N	1	{"Item / Description": "Item 2", "Quantity": 1, "Rate": 100, "Amount": 100, "S.No": 2}	4bc6f5cb-ee9a-4e83-91cb-1e618bc74f40	2026-09-11 01:15:39.777971+00	2026-09-11 01:15:39.777971+00	\N
ec856242-0702-4cf3-a0c6-a8dc20103fca	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	6b833368-c70a-4290-acf9-dc5fdf05abea	2026-09-11 02:18:15.666481+00	2026-09-11 02:18:15.666489+00	\N
d8e71369-4ef0-4d11-83cc-5b8f10d4f952	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	24b1143f-ea0a-4b1f-866e-2a07d3c7f9f8	2026-09-11 02:18:22.447276+00	2026-09-11 02:18:22.447283+00	\N
a021779c-39e0-46ae-9bc5-83300437b327	9c62d9d6-2deb-4813-bc93-53f70288839f	0	{"S.No": 1, "Item / Description": "yellow", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 100, "Tax": 0, "Amount": 100}	633f3065-3dcc-405d-9404-f555c356b17f	2026-09-23 12:26:40.694493+00	2026-09-23 12:26:40.694502+00	\N
a021779c-39e0-46ae-9bc5-83300437b327	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	1	{"S.No": 2, "Item / Description": "bule", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 200, "Tax": 0, "Amount": 200}	c0f88802-e2c9-490d-80d7-b826d68f4583	2026-09-23 12:26:40.694508+00	2026-09-23 12:26:40.694508+00	\N
a021779c-39e0-46ae-9bc5-83300437b327	b8bd3047-c147-418a-b476-da1eeece047f	2	{"S.No": 3, "Item / Description": "pick", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 300, "Tax": 0, "Amount": 300}	741bfcd8-0f64-49e8-a115-9f9cd6f796db	2026-09-23 12:26:40.694513+00	2026-09-23 12:26:40.694514+00	\N
a021779c-39e0-46ae-9bc5-83300437b327	bdbe0936-c28b-4852-a2bd-295a35527366	3	{"S.No": 4, "Item / Description": "red", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 10, "Tax": 0, "Amount": 10}	8589f940-385e-45a8-8da8-e771a4e2e890	2026-09-23 12:26:40.694518+00	2026-09-23 12:26:40.694519+00	\N
516c9f01-e68d-4fe5-88f5-6968dd4c7645	9c62d9d6-2deb-4813-bc93-53f70288839f	0	{"S.No": 1, "Item / Description": "yellow", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 100.0, "Tax": 0.0, "Amount": 100.0}	f33353c9-8d7a-43c3-9dc8-aec7613c2f9b	2026-09-23 12:28:25.755185+00	2026-09-23 12:28:25.755194+00	\N
516c9f01-e68d-4fe5-88f5-6968dd4c7645	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	1	{"S.No": 2, "Item / Description": "bule", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 200.0, "Tax": 0.0, "Amount": 200.0}	9c39c4e9-bdf9-4145-9d30-075586a50ab8	2026-09-23 12:28:25.755201+00	2026-09-23 12:28:25.755202+00	\N
516c9f01-e68d-4fe5-88f5-6968dd4c7645	b8bd3047-c147-418a-b476-da1eeece047f	2	{"S.No": 3, "Item / Description": "pick", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 300.0, "Tax": 0.0, "Amount": 300.0}	da11eb1a-0908-4be7-922a-90bc2e473ad9	2026-09-23 12:28:25.755207+00	2026-09-23 12:28:25.755208+00	\N
13047ceb-3fe8-4e88-aa2f-a3ee29d0c824	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	0	{"S.No": 1, "Item / Description": "bule", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 200.0, "Tax": 0.0, "Amount": 200.0}	bc4cb05c-ee37-448f-8678-7c1adfb14a38	2026-09-24 02:14:23.246434+00	2026-09-24 02:14:23.246442+00	\N
13047ceb-3fe8-4e88-aa2f-a3ee29d0c824	bdbe0936-c28b-4852-a2bd-295a35527366	1	{"S.No": 2, "Item / Description": "red", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 10.0, "Tax": 0.0, "Amount": 10.0}	3cfe2117-1726-4cc6-8c9a-7b34a7199c07	2026-09-24 02:14:23.246456+00	2026-09-24 02:14:23.246457+00	\N
13047ceb-3fe8-4e88-aa2f-a3ee29d0c824	9c62d9d6-2deb-4813-bc93-53f70288839f	2	{"S.No": 3, "Item / Description": "yellow", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 100.0, "Tax": 0.0, "Amount": 100.0}	1a2df806-2fe8-4df3-8f71-b962ce2a2cc2	2026-09-24 02:14:23.246472+00	2026-09-24 02:14:23.246474+00	\N
a2a4eb8e-fd44-40bb-8a64-fffef38bf221	9c62d9d6-2deb-4813-bc93-53f70288839f	0	{"S.No": 1, "Item / Description": "yellow", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 100.0, "Tax": 0.0, "Amount": 100.0}	d134672b-e9e9-4f31-82e0-bb3d04653760	2026-09-24 02:18:33.324217+00	2026-09-24 02:18:33.324227+00	\N
a2a4eb8e-fd44-40bb-8a64-fffef38bf221	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	1	{"S.No": 2, "Item / Description": "bule", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 200.0, "Tax": 0.0, "Amount": 200.0}	b7a98008-d0ce-4994-9145-2c327498880c	2026-09-24 02:18:33.324236+00	2026-09-24 02:18:33.324241+00	\N
a2a4eb8e-fd44-40bb-8a64-fffef38bf221	b8bd3047-c147-418a-b476-da1eeece047f	2	{"S.No": 3, "Item / Description": "pick", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 300.0, "Tax": 0.0, "Amount": 300.0}	8e302191-0d50-4f59-a3b0-c0c074d4e97d	2026-09-24 02:18:33.324255+00	2026-09-24 02:18:33.324256+00	\N
997622cf-9319-4191-aa8e-792a1d607050	9c62d9d6-2deb-4813-bc93-53f70288839f	0	{"S.No": 1, "Item / Description": "yellow", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 100.0, "Tax": 0.0, "Amount": 100.0}	f1cc79bd-1f87-46e3-baae-0d7197576082	2026-09-24 02:46:08.680864+00	2026-09-24 02:46:08.680869+00	\N
997622cf-9319-4191-aa8e-792a1d607050	b8bd3047-c147-418a-b476-da1eeece047f	1	{"S.No": 2, "Item / Description": "pick", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 300.0, "Tax": 0.0, "Amount": 300.0}	69e865d2-c65e-44cb-a8f8-e647b1dbf1c8	2026-09-24 02:46:08.680874+00	2026-09-24 02:46:08.680875+00	\N
997622cf-9319-4191-aa8e-792a1d607050	bdbe0936-c28b-4852-a2bd-295a35527366	2	{"S.No": 3, "Item / Description": "red", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 10.0, "Tax": 0.0, "Amount": 10.0}	1707f4ea-5745-423e-b9ea-b767b9282ae9	2026-09-24 02:46:08.680879+00	2026-09-24 02:46:08.68088+00	\N
d52a98b1-cb4f-4e9b-8dd3-195a1c7e137f	b6e19eca-82e0-4386-b768-98c54232d77e	1	{"S.No": 2, "Item / Description": "box", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 100.0, "Tax": 0.0, "Amount": 0.0}	5e7f330d-f161-46be-89c1-03c2ad4eed8b	2026-09-24 14:47:16.664005+00	2026-09-24 14:47:16.664005+00	\N
d9edf631-6579-4e5e-a1c9-70c871ac823e	9c62d9d6-2deb-4813-bc93-53f70288839f	0	{"S.No": 1, "Item / Description": "yellow", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 100.0, "Tax": 0.0, "Amount": 100.0}	80bc2c54-6dc0-43a1-9ffe-80228a39af32	2026-09-24 02:57:16.90222+00	2026-09-24 02:57:16.902228+00	\N
d9edf631-6579-4e5e-a1c9-70c871ac823e	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	1	{"S.No": 2, "Item / Description": "bule", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 200.0, "Tax": 0.0, "Amount": 200.0}	fd0238d9-9e71-43f3-9bd2-304ef0c4daaf	2026-09-24 02:57:16.902234+00	2026-09-24 02:57:16.902234+00	\N
d9edf631-6579-4e5e-a1c9-70c871ac823e	b8bd3047-c147-418a-b476-da1eeece047f	2	{"S.No": 3, "Item / Description": "pick", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 300.0, "Tax": 0.0, "Amount": 300.0}	284475f8-466d-44d5-b22b-7d46484a6073	2026-09-24 02:57:16.902239+00	2026-09-24 02:57:16.902239+00	\N
d9edf631-6579-4e5e-a1c9-70c871ac823e	bdbe0936-c28b-4852-a2bd-295a35527366	3	{"S.No": 4, "Item / Description": "red", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 10.0, "Tax": 0.0, "Amount": 10.0}	99e286c4-2b03-40af-828b-dfdc52be3a78	2026-09-24 02:57:16.902244+00	2026-09-24 02:57:16.902244+00	\N
3d7fee1b-a5ac-4fd0-9291-f55c6f431159	6020d157-e817-400a-96c9-9723f3399245	0	{"S.No": 1, "Item / Description": "out box", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 200.0, "Tax": 0.0, "Amount": 0.0}	12a28922-ceaf-43f8-ba3b-8df60d339c82	2026-09-24 15:04:52.433398+00	2026-09-24 15:04:52.43341+00	\N
f985e4e9-d439-48dd-ad36-e46c768708a0	9c62d9d6-2deb-4813-bc93-53f70288839f	0	{"S.No": 1, "Item / Description": "yellow", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 100.0, "Tax": 0.0, "Amount": 100.0}	97e41432-c0fb-49d4-a754-e1767c50bbf2	2026-09-24 03:27:21.302391+00	2026-09-24 03:27:21.3024+00	\N
f985e4e9-d439-48dd-ad36-e46c768708a0	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	1	{"S.No": 2, "Item / Description": "bule", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 200.0, "Tax": 0.0, "Amount": 200.0}	a91ffacd-074f-4f9a-8398-0af47677f082	2026-09-24 03:27:21.302405+00	2026-09-24 03:27:21.302406+00	\N
f985e4e9-d439-48dd-ad36-e46c768708a0	b8bd3047-c147-418a-b476-da1eeece047f	2	{"S.No": 3, "Item / Description": "pick", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 300.0, "Tax": 0.0, "Amount": 300.0}	870fa5fa-0c4d-4f4e-b852-a3beb20150b0	2026-09-24 03:27:21.30241+00	2026-09-24 03:27:21.30241+00	\N
3d7fee1b-a5ac-4fd0-9291-f55c6f431159	8ba0b259-d4b5-4899-ad39-ceed828c95d1	1	{"S.No": 2, "Item / Description": "peple", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 100.0, "Tax": 0.0, "Amount": 0.0}	3da643c3-56c8-417c-a335-ac6b4262ee7c	2026-09-24 15:04:52.433428+00	2026-09-24 15:04:52.43343+00	\N
ebc2a079-79ec-40da-b682-88f117579cad	bdbe0936-c28b-4852-a2bd-295a35527366	0	{"S.No": 1, "Item / Description": "red", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 10, "Tax": 0, "Amount": 0}	fe10e2cd-977e-44a1-8acc-27fa1762197a	2026-09-24 06:14:34.898034+00	2026-09-24 06:14:34.898043+00	\N
ebc2a079-79ec-40da-b682-88f117579cad	b8bd3047-c147-418a-b476-da1eeece047f	1	{"S.No": 2, "Item / Description": "pick", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 300, "Tax": 0, "Amount": 0}	edd60958-7d85-4c2a-a34a-6ba68515d7d5	2026-09-24 06:14:34.898051+00	2026-09-24 06:14:34.898052+00	\N
833c9e5f-20c6-4ffa-9ea4-0e6016c16094	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	0	{"S.No": 1, "Item / Description": "bule", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 200.0, "Tax": 0.0, "Amount": 0.0}	981fc669-5876-42ea-aeea-f0e4f10f6d0e	2026-09-24 06:14:57.085051+00	2026-09-24 06:14:57.08506+00	\N
833c9e5f-20c6-4ffa-9ea4-0e6016c16094	bdbe0936-c28b-4852-a2bd-295a35527366	1	{"S.No": 2, "Item / Description": "red", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 10.0, "Tax": 0.0, "Amount": 0.0}	5e525e3f-69a0-4ecc-8d61-ee19e1b5c6ec	2026-09-24 06:14:57.085068+00	2026-09-24 06:14:57.085069+00	\N
33df5ab3-b529-43a8-8e85-6a10cf2243b2	bdbe0936-c28b-4852-a2bd-295a35527366	0	{"S.No": 1, "Item / Description": "red", "Quantity": 3, "Rate": 10, "Amount": 30, "Tax": 0}	6b1be646-436e-456d-b918-27bc6b49623e	2026-09-25 04:29:59.934693+00	2026-09-25 04:29:59.934707+00	\N
33df5ab3-b529-43a8-8e85-6a10cf2243b2	9c62d9d6-2deb-4813-bc93-53f70288839f	1	{"S.No": 2, "Item / Description": "yellow", "Quantity": 1, "Rate": 100, "Amount": 100, "Tax": 0}	5b80cba0-9d67-4d33-b11b-ec234b3a5ea0	2026-09-25 04:29:59.93472+00	2026-09-25 04:29:59.934721+00	\N
33df5ab3-b529-43a8-8e85-6a10cf2243b2	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	2	{"S.No": 3, "Item / Description": "bule", "Quantity": 1, "Rate": 199.99, "Amount": 199.99, "Tax": 0}	2f6dcd31-9dc8-4f2c-a9e9-84f1270e902e	2026-09-25 04:29:59.934727+00	2026-09-25 04:29:59.934727+00	\N
33df5ab3-b529-43a8-8e85-6a10cf2243b2	b8bd3047-c147-418a-b476-da1eeece047f	3	{"S.No": 4, "Item / Description": "pick", "Quantity": 1, "Rate": 300, "Amount": 300, "Tax": 0}	bb09a315-ad83-475a-bc8f-af3ed5e13c36	2026-09-25 04:29:59.93477+00	2026-09-25 04:29:59.934771+00	\N
46a68180-a978-493e-87fd-3fa40881b9e4	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	074ff2d9-64d5-440d-8a32-8bbee080e293	2026-09-25 14:35:56.392599+00	2026-09-25 14:35:56.392607+00	\N
ac067179-c2f6-45bb-9364-614bfa261079	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	708e68d0-f35e-4cbb-9b8a-c0c574ee48bf	2026-09-25 14:53:01.376342+00	2026-09-25 14:53:01.376349+00	\N
a9bf05d1-9539-4824-8569-a371c83465b5	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	b8bbade5-8883-4d4f-883f-b820b2754c3f	2026-09-28 02:07:45.240873+00	2026-09-28 02:07:45.240884+00	\N
e51f4336-96f5-4fb8-bb93-ff7fe441f7fd	6020d157-e817-400a-96c9-9723f3399245	0	{"S.No": 1, "Item / Description": "out box", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 200, "Tax": 0, "Amount": 200}	f2e565d3-2918-48f7-b89f-da03d04f62f6	2026-09-24 16:48:14.145756+00	2026-09-24 16:48:14.145767+00	\N
e51f4336-96f5-4fb8-bb93-ff7fe441f7fd	8ba0b259-d4b5-4899-ad39-ceed828c95d1	1	{"S.No": 2, "Item / Description": "peple", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 100, "Tax": 0, "Amount": 0}	25971ec9-24cc-4949-964a-526f17548b43	2026-09-24 16:48:14.14578+00	2026-09-24 16:48:14.145781+00	\N
64a135e3-aff0-4096-9ce6-6e0459db78c2	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	129c708a-1318-4784-b5f5-4dc31131dfdd	2026-09-28 02:09:24.954859+00	2026-09-28 02:09:24.954869+00	\N
53fa4514-955b-4658-8234-a55bac736adc	b6e19eca-82e0-4386-b768-98c54232d77e	0	{"S.No": 1, "Item / Description": "box", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 100.0, "Tax": 0.0, "Amount": 0.0}	e2ea2f77-20aa-44a6-ae30-6defb6099810	2026-09-25 02:09:49.007797+00	2026-09-25 02:09:49.00781+00	\N
53fa4514-955b-4658-8234-a55bac736adc	8ba0b259-d4b5-4899-ad39-ceed828c95d1	1	{"S.No": 2, "Item / Description": "peple", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 100.0, "Tax": 0.0, "Amount": 0.0}	9d1af9e8-a86b-43d0-8d8d-074aa0405d5b	2026-09-25 02:09:49.007823+00	2026-09-25 02:09:49.007825+00	\N
53fa4514-955b-4658-8234-a55bac736adc	6020d157-e817-400a-96c9-9723f3399245	2	{"S.No": 3, "Item / Description": "out box", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 200.0, "Tax": 0.0, "Amount": 0.0}	db11db66-089c-49f2-a3d3-d801ed62050e	2026-09-25 02:09:49.007838+00	2026-09-25 02:09:49.00784+00	\N
da76c73a-0c8b-4068-a0ee-3cad21588b12	8af2eecf-acf2-4db3-9c3d-b95ee6be12e5	0	{"S.No": 1, "Item / Description": "whats app", "Quantity": 1.0, "Rate": 300.0, "Amount": 300.0, "Tax": 0.0}	c7fc5e10-c7ed-4638-b203-86a9aaa522b0	2026-09-28 02:10:17.169492+00	2026-09-28 02:10:17.1695+00	\N
f53b2dc2-64a6-4dcb-b3e0-b1119265696e	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	0	{"S.No": 1, "Item / Description": "bule", "Quantity": 1, "Rate": 199.99, "Amount": 199.99, "Tax": 0}	dbfac866-a38c-4787-9b2b-20b0cddf9d19	2026-09-28 03:27:09.877299+00	2026-09-28 03:27:09.87731+00	\N
ac4c15de-76a2-4b02-a38d-0eaf2e0c1001	b8bd3047-c147-418a-b476-da1eeece047f	0	{"S.No": 1, "Item / Description": "pick", "Quantity": 1.0, "Rate": 300.0, "Amount": 300.0, "Tax": 0.0}	09c71d59-cb48-4e67-a027-81df7284cf8c	2026-09-29 01:45:33.331648+00	2026-09-29 01:45:33.331661+00	\N
a84391fc-f3df-477a-974f-968470e2bcbb	8af2eecf-acf2-4db3-9c3d-b95ee6be12e5	0	{"S.No": 1, "Item / Description": "whats app", "Quantity": 1, "Rate": 300.0, "Amount": 300.0, "Tax": 0.0}	3e65ef32-47ab-43f8-bd36-5ca2082a96f8	2026-09-25 04:21:45.357986+00	2026-09-25 04:21:45.357999+00	\N
7bf5f3fc-c50c-4444-a66b-967134760c61	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	0	{"S.No": 1, "Item / Description": "bule", "Quantity": 1, "Rate": 199.99, "Amount": 199.99, "Tax": 0}	95ace3ce-3a88-4f77-9deb-b50e0bb6b027	2026-09-26 02:43:23.104884+00	2026-09-26 02:43:23.104893+00	\N
7bf5f3fc-c50c-4444-a66b-967134760c61	\N	1	{"S.No": 2, "Item / Description": "New Line Item", "Quantity": 2, "Rate": 100.99, "Amount": 201.98}	1b4d02f8-b1a1-4648-9f12-b0de4a5db1bb	2026-09-26 02:43:23.104905+00	2026-09-26 02:43:23.104908+00	\N
ed178a4f-f226-4e01-a66d-bc59879d1866	b8bd3047-c147-418a-b476-da1eeece047f	0	{"S.No": 1, "Item / Description": "pick", "Quantity": 1, "Rate": 300.0, "Amount": 300.0, "Tax": 0.0}	43875b92-b68a-4143-bdf2-f6209e99a12f	2026-09-27 09:00:56.683263+00	2026-09-27 09:00:56.683269+00	\N
cc195197-fe80-4e9b-8633-1ab000324cf7	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	63ce0627-14c2-4b03-835c-a046c0c7f145	2026-09-27 10:01:17.867833+00	2026-09-27 10:01:17.867838+00	\N
ffecb624-3a4b-4258-913c-8a870612b443	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	b5c6092a-b43f-4b94-ab2f-24ef88897007	2026-09-27 10:01:20.796103+00	2026-09-27 10:01:20.796109+00	\N
c7c84405-4eef-4833-8b6c-69ff0a864677	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	39d0f4aa-4b9a-4259-9dda-993e8115102d	2026-09-27 10:08:43.261983+00	2026-09-27 10:08:43.261993+00	\N
e53bad74-59f7-413c-9365-5803bdfed109	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	d9dcb42d-4e4e-4dda-8e83-f7d66f3d45f6	2026-09-28 02:02:59.680644+00	2026-09-28 02:02:59.680653+00	\N
88e3be5c-a84d-43f1-9159-7745866fc15e	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	0cc43fc5-7b50-445d-9f9a-56da9431529d	2026-09-28 02:04:23.291613+00	2026-09-28 02:04:23.291623+00	\N
88e3be5c-a84d-43f1-9159-7745866fc15e	b8bd3047-c147-418a-b476-da1eeece047f	1	{"S.No": 2, "Item / Description": "pick", "Quantity": 1, "Rate": 300, "Amount": 300, "Tax": 0}	4242f805-03d7-4606-bd2c-4b08d5ed5675	2026-09-28 02:04:23.291629+00	2026-09-28 02:04:23.29163+00	\N
48da4cfb-edf7-4f2e-b0f4-33dd9988b1bb	6020d157-e817-400a-96c9-9723f3399245	0	{"S.No": 1, "Item / Description": "out box", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 200, "Tax": 0, "Amount": 0}	9ae90a0f-4690-45fd-993f-07f5137a13c9	2026-09-25 01:51:41.422162+00	2026-09-25 01:51:41.422176+00	\N
48da4cfb-edf7-4f2e-b0f4-33dd9988b1bb	9c62d9d6-2deb-4813-bc93-53f70288839f	1	{"S.No": 2, "Item / Description": "yellow", "Quantity": 1, "Rate": 100, "Tax": 0, "Amount": 100}	6b3358d5-3909-4846-afcc-0bf65651e611	2026-09-25 01:51:41.422188+00	2026-09-25 01:51:41.422189+00	\N
0eb9bec5-dbb7-40ec-b38a-57f15e5cc1f6	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	0	{"S.No": 1, "Item / Description": "bule", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 200.0, "Tax": 0.0, "Amount": 0.0}	702b5190-243b-4ba8-840f-39dd410fe17f	2026-09-25 01:51:52.62064+00	2026-09-25 01:51:52.620647+00	\N
a7ae2e09-a411-474b-8d02-2df750da6071	9c62d9d6-2deb-4813-bc93-53f70288839f	0	{"S.No": 1, "Item / Description": "yellow", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 100, "Tax": 0, "Amount": 0}	80716839-73c2-4d18-947b-e736545b7d3f	2026-09-24 03:55:11.053539+00	2026-09-24 03:55:11.05355+00	\N
a7ae2e09-a411-474b-8d02-2df750da6071	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	1	{"S.No": 2, "Item / Description": "bule", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 200, "Tax": 0, "Amount": 0}	b2ea4160-5b1d-47b8-aa7e-79a6950a3298	2026-09-24 03:55:11.053566+00	2026-09-24 03:55:11.053567+00	\N
a7ae2e09-a411-474b-8d02-2df750da6071	b8bd3047-c147-418a-b476-da1eeece047f	2	{"S.No": 3, "Item / Description": "pick", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 300, "Tax": 0, "Amount": 0}	949a2039-09a7-486f-878d-70cb1d342f37	2026-09-24 03:55:11.053574+00	2026-09-24 03:55:11.053575+00	\N
a7ae2e09-a411-474b-8d02-2df750da6071	bdbe0936-c28b-4852-a2bd-295a35527366	3	{"S.No": 4, "Item / Description": "red", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 10, "Tax": 0, "Amount": 0}	0aa415e9-2329-4a5f-b23f-9e2d866d78a5	2026-09-24 03:55:11.053582+00	2026-09-24 03:55:11.053583+00	\N
0eb9bec5-dbb7-40ec-b38a-57f15e5cc1f6	9c62d9d6-2deb-4813-bc93-53f70288839f	1	{"S.No": 2, "Item / Description": "yellow", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 100.0, "Tax": 0.0, "Amount": 0.0}	e7739053-1c4b-45b9-82aa-4c0adf15571a	2026-09-25 01:51:52.620652+00	2026-09-25 01:51:52.620653+00	\N
22fceda4-efb5-46ff-b953-16acb52609a9	9c62d9d6-2deb-4813-bc93-53f70288839f	0	{"S.No": 1, "Item / Description": "yellow", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 100, "Tax": 0, "Amount": 0}	af55ccf0-c47f-4c59-ac57-15bf7967fe1a	2026-09-24 04:32:51.312461+00	2026-09-24 04:32:51.312469+00	\N
22fceda4-efb5-46ff-b953-16acb52609a9	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	1	{"S.No": 2, "Item / Description": "bule", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 200, "Tax": 0, "Amount": 0}	f8b1e1fe-515a-483a-b84e-84d523707f89	2026-09-24 04:32:51.312474+00	2026-09-24 04:32:51.312475+00	\N
d35997ca-c542-4738-84df-58f83f1f8f5b	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	2998270e-b544-41e2-806a-ff4d201b5160	2026-09-25 14:44:54.200211+00	2026-09-25 14:44:54.20022+00	\N
cdd073e1-e928-4ccb-b3c7-5a8a5a7621b4	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	03f71117-a4bc-483c-bf84-897b80cb599a	2026-09-25 14:51:45.844916+00	2026-09-25 14:51:45.844923+00	\N
b8ea2190-6b41-43c9-9e60-1a6c188976d9	9c62d9d6-2deb-4813-bc93-53f70288839f	0	{"S.No": 1, "Item / Description": "yellow", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 100, "Tax": 0, "Amount": 0}	c9a775f3-b3f4-49ba-b4c1-c0d4dc023f2c	2026-09-24 04:33:28.262464+00	2026-09-24 04:33:28.262471+00	\N
b8ea2190-6b41-43c9-9e60-1a6c188976d9	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	1	{"S.No": 2, "Item / Description": "bule", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 200, "Tax": 0, "Amount": 0}	28ee5a85-1e31-4939-ae09-1dbd2451b794	2026-09-24 04:33:28.262476+00	2026-09-24 04:33:28.262476+00	\N
b8ea2190-6b41-43c9-9e60-1a6c188976d9	bdbe0936-c28b-4852-a2bd-295a35527366	2	{"S.No": 3, "Item / Description": "red", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 10, "Tax": 0, "Amount": 0}	81498e2f-30c6-4249-aadf-ada8d6009dd5	2026-09-24 04:33:28.26248+00	2026-09-24 04:33:28.262481+00	\N
fb9966d5-0664-4f5e-a644-a2a70b4535ed	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	0	{"S.No": 1, "Item / Description": "bule", "Quantity": 1, "Rate": 199.99, "Amount": 199.99, "Tax": 0.0}	85123556-41ad-4279-a171-eb37db3b0aeb	2026-09-27 08:47:19.901684+00	2026-09-27 08:47:19.901691+00	\N
fb9966d5-0664-4f5e-a644-a2a70b4535ed	b8bd3047-c147-418a-b476-da1eeece047f	1	{"S.No": 2, "Item / Description": "pick", "Quantity": 1, "Rate": 300.0, "Amount": 300.0, "Tax": 0.0}	6da80cc3-ef9e-4a1e-a17b-d9c1ec83628a	2026-09-27 08:47:19.901697+00	2026-09-27 08:47:19.901697+00	\N
fb9966d5-0664-4f5e-a644-a2a70b4535ed	bdbe0936-c28b-4852-a2bd-295a35527366	2	{"S.No": 3, "Item / Description": "red", "Quantity": 1, "Rate": 10.0, "Amount": 10.0, "Tax": 0.0}	6488e741-3709-4877-b06e-d96218fc74a7	2026-09-27 08:47:19.901701+00	2026-09-27 08:47:19.901702+00	\N
22a00920-7d95-4a15-8bab-571ecfe07cc5	b8bd3047-c147-418a-b476-da1eeece047f	0	{"S.No": 1, "Item / Description": "pick", "Quantity": 1, "Rate": 300.0, "Amount": 300.0, "Tax": 0.0}	fbcd130d-876e-4f4e-8958-617d984cc2d5	2026-09-27 09:46:42.493095+00	2026-09-27 09:46:42.493105+00	\N
79f932dc-8856-4377-bbab-91b1d9ce0324	b8bd3047-c147-418a-b476-da1eeece047f	0	{"S.No": 1, "Item / Description": "pick", "Quantity": 1, "Rate": 300.0, "Amount": 300.0, "Tax": 0.0}	fdbc109f-21e3-4d83-87f3-afaba178c1fc	2026-09-27 09:46:53.492775+00	2026-09-27 09:46:53.492783+00	\N
df91b0b5-510c-4620-93ec-79b50ee3b200	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	c66f62dd-6cc5-48c5-bfe2-74727dfb80bc	2026-09-27 10:02:52.997094+00	2026-09-27 10:02:52.997102+00	\N
add27ed7-8b03-4b1d-8d43-5b77cf931c78	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	ecd9927d-846a-412d-ab3b-4efdde798ddd	2026-09-28 01:38:08.940483+00	2026-09-28 01:38:08.940494+00	\N
b4135271-977f-44ea-b53d-9832d9052245	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	0	{"S.No": 1, "Item / Description": "bule", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 200, "Tax": 0, "Amount": 200}	de670381-8484-4861-9378-54871be0ea7c	2026-09-24 05:17:18.681126+00	2026-09-24 05:17:18.681136+00	\N
b4135271-977f-44ea-b53d-9832d9052245	b8bd3047-c147-418a-b476-da1eeece047f	1	{"S.No": 2, "Item / Description": "pick", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 300, "Tax": 0, "Amount": 300}	eeb4765f-9ea2-44df-8908-eddefb760554	2026-09-24 05:17:18.681144+00	2026-09-24 05:17:18.681145+00	\N
b4135271-977f-44ea-b53d-9832d9052245	bdbe0936-c28b-4852-a2bd-295a35527366	2	{"S.No": 3, "Item / Description": "red", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 10, "Tax": 0, "Amount": 10}	def5d051-82af-4b58-9cb7-0bc4db5ece0e	2026-09-24 05:17:18.68115+00	2026-09-24 05:17:18.68115+00	\N
e53bad74-59f7-413c-9365-5803bdfed109	b8bd3047-c147-418a-b476-da1eeece047f	1	{"S.No": 2, "Item / Description": "pick", "Quantity": 1.0, "Rate": 300.0, "Amount": 300.0, "Tax": 0.0}	63ad0d83-b542-4355-8f44-ef90eae3cd3b	2026-09-28 02:02:59.783538+00	2026-09-28 02:02:59.783547+00	\N
a87da0be-f578-472c-b4a0-e814aba6a85c	9c62d9d6-2deb-4813-bc93-53f70288839f	0	{"S.No": 1, "Item / Description": "yellow", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": "1", "Rate": 100, "Tax": 0, "Amount": "100.00"}	06093d3c-f22c-4598-bf64-8efd6f56cf98	2026-09-24 05:21:56.902437+00	2026-09-24 05:21:56.902444+00	\N
a87da0be-f578-472c-b4a0-e814aba6a85c	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	1	{"S.No": 2, "Item / Description": "bule", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": "1", "Rate": 200, "Tax": 0, "Amount": "200.00"}	ef38d192-de29-478d-b1ba-b0d073a0e33a	2026-09-24 05:21:56.902449+00	2026-09-24 05:21:56.90245+00	\N
5d90d54d-a43a-443c-b5ff-2078d207c498	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	e82c1925-e164-484c-a84d-9c6df2da75a0	2026-09-25 14:13:36.165999+00	2026-09-25 14:13:36.166007+00	\N
f38e8de4-9cb1-44ec-b4e7-1bd2f4749d09	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	0	{"S.No": 1, "Item / Description": "bule", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 200.0, "Tax": 0.0, "Amount": 0.0}	dc016ed8-c2cf-4d48-a6c0-a302f5d2f429	2026-09-24 14:25:07.818091+00	2026-09-24 14:25:07.818104+00	\N
f38e8de4-9cb1-44ec-b4e7-1bd2f4749d09	b8bd3047-c147-418a-b476-da1eeece047f	1	{"S.No": 2, "Item / Description": "pick", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 300.0, "Tax": 0.0, "Amount": 0.0}	2afb9a1c-ec06-464d-8708-f31dff8258d3	2026-09-24 14:25:07.818112+00	2026-09-24 14:25:07.818112+00	\N
47eb5fea-e973-4d73-aaa8-3d0cab0e1180	6020d157-e817-400a-96c9-9723f3399245	0	{"S.No": 1, "Item / Description": "out box", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 200.0, "Tax": 0.0, "Amount": 0.0}	19ebce78-92fe-4ecc-95f3-623383f5c67d	2026-09-24 15:18:35.018528+00	2026-09-24 15:18:35.018536+00	\N
47eb5fea-e973-4d73-aaa8-3d0cab0e1180	8ba0b259-d4b5-4899-ad39-ceed828c95d1	1	{"S.No": 2, "Item / Description": "peple", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 100.0, "Tax": 0.0, "Amount": 0.0}	2105b815-4e55-40d9-a0d6-e6abc5b37970	2026-09-24 15:18:35.018542+00	2026-09-24 15:18:35.018543+00	\N
47eb5fea-e973-4d73-aaa8-3d0cab0e1180	b6e19eca-82e0-4386-b768-98c54232d77e	2	{"S.No": 3, "Item / Description": "box", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 100.0, "Tax": 0.0, "Amount": 0.0}	c4a10505-2681-4966-ad50-402443552eca	2026-09-24 15:18:35.018547+00	2026-09-24 15:18:35.018548+00	\N
f2200f1f-7063-46d8-9856-619a0b20f4b9	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	1a31871a-5e1b-4d05-bce6-3e55281c23de	2026-09-25 14:13:41.639673+00	2026-09-25 14:13:41.639684+00	\N
e58233bd-960e-47fb-ba65-699e729a4995	bdbe0936-c28b-4852-a2bd-295a35527366	0	{"S.No": 1, "Item / Description": "red", "Quantity": 1, "Rate": 10, "Amount": 10, "Tax": 0}	e1309022-f2ee-4737-b71d-1f9d0e78864e	2026-09-25 14:14:18.255398+00	2026-09-25 14:14:18.255407+00	\N
e58233bd-960e-47fb-ba65-699e729a4995	8af2eecf-acf2-4db3-9c3d-b95ee6be12e5	1	{"S.No": 2, "Item / Description": "whats app", "Quantity": 2, "Rate": 300, "Amount": 600, "Tax": 0}	fbee09cc-0475-4a97-a4df-c27d9f68ffd1	2026-09-25 14:14:18.255419+00	2026-09-25 14:14:18.25542+00	\N
a9bf05d1-9539-4824-8569-a371c83465b5	b8bd3047-c147-418a-b476-da1eeece047f	1	{"S.No": 2, "Item / Description": "pick", "Quantity": 1.0, "Rate": 300.0, "Amount": 300.0, "Tax": 0.0}	757ccd7c-943b-416b-9007-87ff20690eec	2026-09-28 02:07:45.34481+00	2026-09-28 02:07:45.34482+00	\N
588903a9-6669-4196-bd7d-8288be5217b0	8af2eecf-acf2-4db3-9c3d-b95ee6be12e5	0	{"S.No": 1, "Item / Description": "whats app", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 300.0, "Tax": 0.0, "Amount": 0.0}	aaccf390-e4d2-4127-b0ef-3cefca4124a4	2026-09-25 03:13:02.265378+00	2026-09-25 03:13:02.265386+00	\N
c8a11bec-3bbc-4324-a493-d4f4f7f1e883	8af2eecf-acf2-4db3-9c3d-b95ee6be12e5	0	{"S.No": 1, "Item / Description": "whats app", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 300.0, "Tax": 0.0, "Amount": 0.0}	c9bb876b-5da6-47e4-9b0b-80943614c53f	2026-09-25 03:16:41.226125+00	2026-09-25 03:16:41.226133+00	\N
31b46fe8-88d0-4d5a-9161-fc65ef50314a	8af2eecf-acf2-4db3-9c3d-b95ee6be12e5	0	{"S.No": 1, "Item / Description": "whats app", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 300.0, "Tax": 0.0, "Amount": 0.0}	5024043e-b2c3-4143-83c1-66bc08f56058	2026-09-25 03:27:53.492566+00	2026-09-25 03:27:53.492572+00	\N
85c851ee-62c1-42c8-bb03-8ebb0dba9f3a	b6e19eca-82e0-4386-b768-98c54232d77e	0	{"S.No": 1, "Item / Description": "box", "Quantity": 1, "Rate": 100.0, "Amount": 100.0, "Tax": 0.0}	ef5b9168-5023-4691-9068-792663d3e3f9	2026-09-26 01:51:36.807629+00	2026-09-26 01:51:36.807635+00	\N
77f50e27-efe4-41f4-b139-c037e629f8de	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	95f7c72b-b4ed-4409-b550-8bc9e1eccb9b	2026-09-26 01:52:31.03709+00	2026-09-26 01:52:31.037104+00	\N
85c851ee-62c1-42c8-bb03-8ebb0dba9f3a	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	1	{"S.No": 2, "Item / Description": "bule", "Quantity": 1, "Rate": 199.99, "Amount": 199.99, "Tax": 0.0}	5180d50a-d812-4bc5-85a3-fe86824f930f	2026-09-26 01:53:16.100978+00	2026-09-26 01:53:16.10099+00	\N
64a135e3-aff0-4096-9ce6-6e0459db78c2	b8bd3047-c147-418a-b476-da1eeece047f	1	{"S.No": 2, "Item / Description": "pick", "Quantity": 1.0, "Rate": 300.0, "Amount": 300.0, "Tax": 0.0}	bce44118-5ee2-4c11-bf72-0278a0fddfe5	2026-09-28 02:09:25.024466+00	2026-09-28 02:09:25.024473+00	\N
da76c73a-0c8b-4068-a0ee-3cad21588b12	b8bd3047-c147-418a-b476-da1eeece047f	1	{"S.No": 2, "Item / Description": "pick", "Quantity": 1.0, "Rate": 300.0, "Amount": 300.0, "Tax": 0.0}	143a628f-81a7-40f7-a174-1115f9fed304	2026-09-28 02:22:58.612642+00	2026-09-28 02:22:58.612656+00	\N
00bec601-585a-42bd-8925-f4be4063d376	8af2eecf-acf2-4db3-9c3d-b95ee6be12e5	0	{"S.No": 1, "Item / Description": "whats app", "Quantity": 1, "Rate": 300, "Amount": 300, "Tax": 0}	f78cb220-992c-40ea-9abf-72a4e4143cc6	2026-09-28 02:28:30.321021+00	2026-09-28 02:28:30.321035+00	\N
00bec601-585a-42bd-8925-f4be4063d376	b8bd3047-c147-418a-b476-da1eeece047f	1	{"S.No": 2, "Item / Description": "pick", "Quantity": 1, "Rate": 300, "Amount": 300, "Tax": 0}	7c904cbc-857d-4c65-8743-34ec7eba9415	2026-09-28 02:28:30.321052+00	2026-09-28 02:28:30.321053+00	\N
00bec601-585a-42bd-8925-f4be4063d376	9c62d9d6-2deb-4813-bc93-53f70288839f	2	{"S.No": 3, "Item / Description": "yellow", "Quantity": 1, "Rate": 100, "Amount": 100, "Tax": 0}	5bef1c4a-ace9-4f9a-b371-a0f29c4a8a6f	2026-09-28 02:28:30.321059+00	2026-09-28 02:28:30.32106+00	\N
f4fbb841-36dc-4ecf-828a-5ec5531be830	b8bd3047-c147-418a-b476-da1eeece047f	0	{"S.No": 1, "Item / Description": "pick", "Quantity": 1.0, "Rate": 300.0, "Amount": 300.0, "Tax": 0.0}	2f7e330a-6bfb-41c7-a7b8-1186d1ad99c3	2026-09-28 03:27:47.269723+00	2026-09-28 03:27:47.269737+00	\N
f4fbb841-36dc-4ecf-828a-5ec5531be830	8af2eecf-acf2-4db3-9c3d-b95ee6be12e5	1	{"S.No": 2, "Item / Description": "whats app", "Quantity": 1.0, "Rate": 300.0, "Amount": 300.0, "Tax": 0.0}	b0b459fb-dfab-4b76-9f68-7651dba80e4a	2026-09-28 03:27:47.269748+00	2026-09-28 03:27:47.269748+00	\N
06022113-87a0-40f4-9e25-29d55157cbda	9c62d9d6-2deb-4813-bc93-53f70288839f	0	{"S.No": 1, "Item / Description": "yellow", "Quantity": 1.0, "Rate": 100.0, "Amount": 100.0, "Tax": 0.0}	c3572b32-a6fe-45c1-aada-fcc42adb34a7	2026-09-28 03:57:40.451352+00	2026-09-28 03:57:40.451358+00	\N
06022113-87a0-40f4-9e25-29d55157cbda	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	1	{"S.No": 2, "Item / Description": "bule", "Quantity": 1.0, "Rate": 199.99, "Amount": 199.99, "Tax": 0.0}	885abebc-cf55-47bb-b858-67e779aef1da	2026-09-28 03:57:40.451364+00	2026-09-28 03:57:40.451364+00	\N
b329b016-977c-4273-96ec-72865774cf6e	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	0	{"S.No": 1, "Item / Description": "bule", "Quantity": 1, "Rate": 199.99, "Amount": 199.99, "Tax": 0.0}	5e43bf27-c124-4c20-8c20-fd0e1dce907f	2026-09-27 08:44:40.274154+00	2026-09-27 08:44:40.274162+00	\N
b329b016-977c-4273-96ec-72865774cf6e	b8bd3047-c147-418a-b476-da1eeece047f	1	{"S.No": 2, "Item / Description": "pick", "Quantity": 1, "Rate": 300.0, "Amount": 300.0, "Tax": 0.0}	36bd35d0-6d10-48af-a796-bda0f10a7a2c	2026-09-27 08:44:40.274167+00	2026-09-27 08:44:40.274168+00	\N
0fca5ebd-aabe-4e2c-8cc3-676aaafc6a59	b8bd3047-c147-418a-b476-da1eeece047f	0	{"S.No": 1, "Item / Description": "pick", "Quantity": 1, "Rate": 300.0, "Amount": 300.0, "Tax": 0.0}	f04811f4-8c59-4083-8a5f-27f6f58140ec	2026-09-27 09:31:22.414855+00	2026-09-27 09:31:22.414893+00	\N
42180c73-091f-4127-9bd9-501afe60eff9	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	056e6125-2d94-4a5f-9146-f7d74b50ed50	2026-09-27 10:08:02.608326+00	2026-09-27 10:08:02.608336+00	\N
ed7b149e-6917-4c6c-9e41-ccbd840ba600	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	2f817738-b6bf-4e0e-9a95-6f41b59b1cee	2026-09-28 01:42:49.991961+00	2026-09-28 01:42:49.991966+00	\N
a87da0be-f578-472c-b4a0-e814aba6a85c	b8bd3047-c147-418a-b476-da1eeece047f	2	{"S.No": 3, "Item / Description": "pick", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": "1", "Rate": 300, "Tax": 0, "Amount": "300.00"}	732923b4-088c-4c21-a993-2ecbea281ed4	2026-09-24 05:21:56.902454+00	2026-09-24 05:21:56.902454+00	\N
a87da0be-f578-472c-b4a0-e814aba6a85c	bdbe0936-c28b-4852-a2bd-295a35527366	3	{"S.No": 4, "Item / Description": "red", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": "1", "Rate": 10, "Tax": 0, "Amount": "10.00"}	78aa886f-0f8f-455e-b378-9cfd71a130ea	2026-09-24 05:21:56.902458+00	2026-09-24 05:21:56.902459+00	\N
e0ed9a87-6413-4e53-9a18-e7f4b8e24a73	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	1604449b-6795-47da-aa01-eeeb0c667a40	2026-09-25 14:23:31.989441+00	2026-09-25 14:23:31.98945+00	\N
e5d32b90-c9a5-40d3-aa43-3c86a2ea53a4	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	0	{"S.No": 1, "Item / Description": "bule", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 200, "Tax": 0, "Amount": 0}	98fa8dee-a8cb-4305-9c84-de28dbf36d29	2026-09-24 14:33:16.282648+00	2026-09-24 14:33:16.282658+00	\N
e5d32b90-c9a5-40d3-aa43-3c86a2ea53a4	b8bd3047-c147-418a-b476-da1eeece047f	1	{"S.No": 2, "Item / Description": "pick", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 300, "Tax": 0, "Amount": 0}	a7406659-6010-4d0f-9be0-26279cb2b807	2026-09-24 14:33:16.282664+00	2026-09-24 14:33:16.282664+00	\N
e5d32b90-c9a5-40d3-aa43-3c86a2ea53a4	b6e19eca-82e0-4386-b768-98c54232d77e	2	{"S.No": 3, "Item / Description": "box", "Quantity": 1, "Rate": 100, "Amount": "100.00"}	177087da-12ce-494d-ac5f-7840fa534e24	2026-09-24 14:33:16.282668+00	2026-09-24 14:33:16.282669+00	\N
53e2a87a-19b4-4190-8686-297e5d4023d8	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	4a1e3c15-5cdf-4d96-af48-e67f853e8395	2026-09-25 14:23:39.346445+00	2026-09-25 14:23:39.346455+00	\N
545a96eb-eaef-4473-bf93-9ca1caf07683	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	6af18828-d6cf-4100-90bf-edf941759271	2026-09-25 14:23:51.339155+00	2026-09-25 14:23:51.339163+00	\N
cf19d1b7-fa7a-41ed-90d5-2600d330c1fb	b8bd3047-c147-418a-b476-da1eeece047f	0	{"S.No": 1, "Item / Description": "pick", "Quantity": 1.0, "Rate": 300.0, "Amount": 300.0, "Tax": 0.0}	fb1bd38d-ebd7-4a50-9be8-bec45847b322	2026-09-28 02:10:03.748327+00	2026-09-28 02:10:03.748333+00	\N
f20b644f-5526-4fd4-a437-e133c02b540c	6020d157-e817-400a-96c9-9723f3399245	0	{"S.No": 1, "Item / Description": "out box", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 1, "Rate": 200, "Tax": 0, "Amount": 200}	3b675108-fe87-42cc-bd9f-3a1a8ab6c385	2026-09-24 15:13:32.285256+00	2026-09-24 15:13:32.285264+00	\N
f20b644f-5526-4fd4-a437-e133c02b540c	8ba0b259-d4b5-4899-ad39-ceed828c95d1	1	{"S.No": 2, "Item / Description": "peple", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 100, "Tax": 0, "Amount": 0}	11b60448-68f5-422b-85b1-78fb8e6ff354	2026-09-24 15:13:32.285268+00	2026-09-24 15:13:32.285269+00	\N
f20b644f-5526-4fd4-a437-e133c02b540c	b6e19eca-82e0-4386-b768-98c54232d77e	2	{"S.No": 3, "Item / Description": "box", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 100, "Tax": 0, "Amount": 0}	47c582d1-89dd-4d09-8136-13d0d6e67314	2026-09-24 15:13:32.285273+00	2026-09-24 15:13:32.285274+00	\N
f20b644f-5526-4fd4-a437-e133c02b540c	b8bd3047-c147-418a-b476-da1eeece047f	3	{"S.No": 4, "Item / Description": "pick", "Quantity": 1, "Rate": 300, "Amount": 300}	7c61e53c-2e22-404b-8dd3-75a0e0994e26	2026-09-24 15:13:32.285278+00	2026-09-24 15:13:32.285278+00	\N
a6c728f7-b105-454c-b163-1725389b894e	6020d157-e817-400a-96c9-9723f3399245	0	{"S.No": 1, "Item / Description": "out box", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 200.0, "Tax": 0.0, "Amount": 0.0}	bc6099b1-379a-4be9-b688-d402636d7e2f	2026-09-24 15:14:17.358314+00	2026-09-24 15:14:17.358325+00	\N
a6c728f7-b105-454c-b163-1725389b894e	8ba0b259-d4b5-4899-ad39-ceed828c95d1	1	{"S.No": 2, "Item / Description": "peple", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 100.0, "Tax": 0.0, "Amount": 0.0}	2b3d435a-caed-452c-96ac-baf4beed5991	2026-09-24 15:14:17.358332+00	2026-09-24 15:14:17.358332+00	\N
a6c728f7-b105-454c-b163-1725389b894e	b6e19eca-82e0-4386-b768-98c54232d77e	2	{"S.No": 3, "Item / Description": "box", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 100.0, "Tax": 0.0, "Amount": 0.0}	eb8f8238-9f3c-4c66-a236-4caaf81585cc	2026-09-24 15:14:17.358336+00	2026-09-24 15:14:17.358337+00	\N
cdc962f1-a22d-456f-8696-cda302fe53e1	6020d157-e817-400a-96c9-9723f3399245	0	{"S.No": 1, "Item / Description": "out box", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 200.0, "Tax": 0.0, "Amount": 0.0}	0195e284-734b-40d7-9c32-32fef1434c70	2026-09-24 15:14:50.086959+00	2026-09-24 15:14:50.086965+00	\N
cdc962f1-a22d-456f-8696-cda302fe53e1	8ba0b259-d4b5-4899-ad39-ceed828c95d1	1	{"S.No": 2, "Item / Description": "peple", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 100.0, "Tax": 0.0, "Amount": 0.0}	45010f7a-5096-43fc-973c-8399f4e37445	2026-09-24 15:14:50.08697+00	2026-09-24 15:14:50.086971+00	\N
cdc962f1-a22d-456f-8696-cda302fe53e1	b6e19eca-82e0-4386-b768-98c54232d77e	2	{"S.No": 3, "Item / Description": "box", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 100.0, "Tax": 0.0, "Amount": 0.0}	da648998-1ac4-4891-a8d4-ed1a9af4f83b	2026-09-24 15:14:50.086975+00	2026-09-24 15:14:50.086975+00	\N
4c6eae7f-511f-43cf-9809-55570701bf14	6020d157-e817-400a-96c9-9723f3399245	0	{"S.No": 1, "Item / Description": "out box", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 200, "Tax": 0, "Amount": 0}	59b74bbb-8595-4a22-a26e-2d1763a292f7	2026-09-24 17:00:35.655283+00	2026-09-24 17:00:35.65529+00	\N
657b2d82-a4c9-4251-8a0b-ff03237adea2	6020d157-e817-400a-96c9-9723f3399245	0	{"S.No": 1, "Item / Description": "out box", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 200.0, "Tax": 0.0, "Amount": 0.0}	09dfd6ae-1d0c-4b04-8e7b-3b7c04da9c0f	2026-09-25 02:14:53.871367+00	2026-09-25 02:14:53.871373+00	\N
657b2d82-a4c9-4251-8a0b-ff03237adea2	8ba0b259-d4b5-4899-ad39-ceed828c95d1	1	{"S.No": 2, "Item / Description": "peple", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 100.0, "Tax": 0.0, "Amount": 0.0}	6f2bfe17-9ecb-4b72-947c-8b4cea414371	2026-09-25 02:14:53.871379+00	2026-09-25 02:14:53.871379+00	\N
657b2d82-a4c9-4251-8a0b-ff03237adea2	b6e19eca-82e0-4386-b768-98c54232d77e	2	{"S.No": 3, "Item / Description": "box", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 100.0, "Tax": 0.0, "Amount": 0.0}	4456e975-8338-4f59-9bd5-f2c8640bd56c	2026-09-25 02:14:53.871384+00	2026-09-25 02:14:53.871384+00	\N
1d2b9fd7-a006-4e41-bcf4-c9797e39115d	bdbe0936-c28b-4852-a2bd-295a35527366	0	{"S.No": 1, "Item / Description": "red", "Quantity": 1, "Rate": 10, "Tax": 0, "Amount": 10}	bd7fd7ef-0e26-4873-9a58-6279644c8e91	2026-09-25 02:16:11.10701+00	2026-09-25 02:16:11.107021+00	\N
1d2b9fd7-a006-4e41-bcf4-c9797e39115d	6020d157-e817-400a-96c9-9723f3399245	1	{"S.No": 2, "Item / Description": "out box", "Quantity": 1, "Rate": 200, "Tax": 0, "Amount": 200}	b9ec89c6-a614-488c-998c-ec0524266b8f	2026-09-25 02:16:11.107026+00	2026-09-25 02:16:11.107027+00	\N
3b9c0591-22a1-4417-a0f6-01887b9005cd	6020d157-e817-400a-96c9-9723f3399245	0	{"S.No": 1, "Item / Description": "out box", "Description": "", "SKU": "", "Unit": "Pcs", "Quantity": 0, "Rate": 200.0, "Tax": 0.0, "Amount": 0.0}	7aec85a7-0a95-4e77-a76a-6a91ee1cc083	2026-09-25 02:16:38.017354+00	2026-09-25 02:16:38.017367+00	\N
df19b3ab-2a0b-4519-bf5a-25e5b5eae862	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	2397c13d-4a17-4a8c-b860-8c5703115fbb	2026-09-25 03:16:20.78286+00	2026-09-25 03:16:20.782869+00	\N
0b769bce-d11a-4133-ad44-653904dfe2e0	9c62d9d6-2deb-4813-bc93-53f70288839f	0	{"S.No": 1, "Item / Description": "yellow", "Quantity": 1.0, "Rate": 100.0, "Amount": 100.0, "Tax": 0.0}	4946c349-8098-4fc1-a420-ca6557366c94	2026-09-29 01:47:42.465062+00	2026-09-29 01:47:42.465068+00	\N
d5fb63c9-bcb1-4d47-9e3e-a5c8c02dd355	9c62d9d6-2deb-4813-bc93-53f70288839f	0	{"S.No": 1, "Item / Description": "yellow", "Quantity": 1, "Rate": 100, "Amount": 100, "Tax": 0}	81cfe868-35c4-4eb8-a671-d4ad4104e4c1	2026-09-29 13:46:47.535157+00	2026-09-29 13:46:47.535164+00	\N
d787dd6f-d6b7-4e8d-ae11-649e32b6e67c	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	31a01c95-1ddb-47a9-9c05-474516bd3706	2026-10-01 01:27:01.88592+00	2026-10-01 01:27:01.885929+00	\N
99d0ede5-e7d6-46ee-b8f0-b137d793b2ec	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	84988827-d67e-424a-8e68-139cac4ef347	2026-10-01 01:50:56.324629+00	2026-10-01 01:50:56.324647+00	\N
7938b141-d529-4341-8564-202c2c0ad153	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	ecc561bf-5ad3-40dd-b05c-dfd4fbf47838	2026-10-01 01:51:38.62095+00	2026-10-01 01:51:38.620958+00	\N
2b2331dc-243d-4971-a8af-b16aa23179b1	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	80e3c4d6-434a-4720-a379-ade060a41940	2026-10-01 01:51:58.604993+00	2026-10-01 01:51:58.605002+00	\N
022a7974-5303-4eef-ac9a-c2ab0757e538	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	62805f03-a33c-48bf-ab94-1ac67f7622c1	2026-10-01 01:52:16.640605+00	2026-10-01 01:52:16.640615+00	\N
57976c50-85f3-4f0e-8b88-ac316b2b9b9c	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	5896ca1e-f0dd-47f7-afdb-5d2840fa9d07	2026-10-01 01:52:43.285894+00	2026-10-01 01:52:43.285905+00	\N
a3494dd5-537a-4532-aef4-ae66438fbf21	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	0	{"S.No": 1, "Item / Description": "bule", "Quantity": 1, "Rate": 199.99, "Amount": 199.99, "Tax": 0}	9eff3027-877d-41f0-b650-e9533613b149	2026-11-04 02:00:23.384948+00	2026-11-04 02:00:23.384957+00	\N
a3494dd5-537a-4532-aef4-ae66438fbf21	bdbe0936-c28b-4852-a2bd-295a35527366	1	{"S.No": 2, "Item / Description": "red", "Quantity": 1, "Rate": 10, "Amount": 10, "Tax": 0}	f99e31a0-8f80-45a4-808a-7646788f985e	2026-11-04 02:00:23.384962+00	2026-11-04 02:00:23.384963+00	\N
7ec9f019-a739-49e0-9904-4c2334a2172d	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	5183dbfb-59b1-4c74-976c-47201ba97f05	2026-11-04 02:29:01.647779+00	2026-11-04 02:29:01.647785+00	\N
f72e301e-8509-495b-9950-53a87e961ee3	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	8567283c-c57b-4b0d-bb14-0b306e4def44	2026-11-04 02:29:42.683411+00	2026-11-04 02:29:42.683431+00	\N
5ff629a8-8358-4946-a620-19bcac4c40fb	\N	0	{"S.No": 1, "Item / Description": "", "Quantity": 1, "Rate": 0, "Amount": 0}	a9cd4251-fa22-46e8-ae09-775589f3f5d4	2026-11-04 06:36:28.437732+00	2026-11-04 06:36:28.43774+00	\N
\.


--
-- Data for Name: document_tables; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.document_tables (document_id, name, sort_order, row_count, col_count, id, created_at, updated_at, deleted_at) FROM stdin;
28454d1f-e9c1-48eb-a905-b96a496414ed	Item Details	0	3	5	997622cf-9319-4191-aa8e-792a1d607050	2026-09-24 02:46:08.592553+00	2026-09-24 02:46:08.677961+00	\N
7884fc4b-e17d-4393-aa08-5a6a283fa8ac	Item Details	0	2	5	22fceda4-efb5-46ff-b953-16acb52609a9	2026-09-24 04:32:51.300506+00	2026-09-24 04:32:51.300529+00	\N
3a476c37-cfb5-44b9-828f-12b50f85ff9e	Item Details	0	2	5	b329b016-977c-4273-96ec-72865774cf6e	2026-09-27 08:44:40.132389+00	2026-09-27 08:44:40.264061+00	\N
52005021-6a4e-41ac-830a-3592d2fbfe5d	Item Details	0	2	5	833c9e5f-20c6-4ffa-9ea4-0e6016c16094	2026-09-24 06:14:56.98876+00	2026-09-24 06:14:57.081567+00	\N
842436cc-0499-4944-a99c-8a1dd5ca5e4f	Item Details	0	3	5	b8ea2190-6b41-43c9-9e60-1a6c188976d9	2026-09-24 04:33:28.256828+00	2026-09-24 04:33:28.256835+00	\N
53bc7754-5e3e-4c67-832b-4906eb3b236a	Item Details	0	1	5	ed178a4f-f226-4e01-a66d-bc59879d1866	2026-09-27 09:00:56.590213+00	2026-09-27 09:00:56.590224+00	\N
b097e596-4989-4377-b002-f58f4edd2bdd	Item Details	0	2	5	1fa38a36-2b91-45b7-8a99-c36f0f4f92e1	2026-09-09 02:16:17.037544+00	2026-09-09 02:16:17.037558+00	\N
dfb429fc-cb8f-4e0d-a388-5b9c73746b67	Item Details	0	3	5	b4135271-977f-44ea-b53d-9832d9052245	2026-09-24 05:17:18.672433+00	2026-09-24 05:17:18.672446+00	\N
2f80b3e3-f409-44de-9ad7-df6330bf2627	Item Details	0	1	5	ddcb2f9e-cdb2-498e-ae47-d67f8c87731b	2026-09-09 02:42:52.955896+00	2026-09-09 02:42:52.955912+00	\N
a716cdbc-c0ea-4a69-b4ad-6749ad082235	Item Details	0	1	5	2f0527f1-ec2b-4f03-a859-958ed03479d0	2026-09-09 02:42:57.323218+00	2026-09-09 02:42:57.323231+00	\N
411f2464-ed86-44f2-94b4-ac7d0cfd82b6	Item Details	0	4	5	a87da0be-f578-472c-b4a0-e814aba6a85c	2026-09-24 05:21:56.898175+00	2026-09-24 05:21:56.898181+00	\N
d94ffe5c-4d10-4ac3-8127-9361301069f3	Item Details	0	2	5	f38e8de4-9cb1-44ec-b4e7-1bd2f4749d09	2026-09-24 14:25:07.652413+00	2026-09-24 14:25:07.81248+00	\N
3b8a7867-b2ae-4d87-ba5e-4ce0ad762a94	Item Details	0	2	5	ebc2a079-79ec-40da-b682-88f117579cad	2026-09-24 06:14:34.874875+00	2026-09-24 06:14:34.874885+00	\N
db83c5db-688d-44e4-a3ea-98e67eb321d9	Item Details	0	3	5	cdc962f1-a22d-456f-8696-cda302fe53e1	2026-09-24 15:14:50.016752+00	2026-09-24 15:14:50.085603+00	\N
c1a93c65-7cee-4850-bcab-68917b1d6f72	Item Details	0	3	5	e5d32b90-c9a5-40d3-aa43-3c86a2ea53a4	2026-09-24 14:33:16.268819+00	2026-09-24 14:33:16.268833+00	\N
a9fe893d-4820-479c-a00f-af5a7523cc18	Item Details	0	3	5	1c12cff3-a684-42e6-a4ab-948362b9e88f	2026-09-24 14:33:32.325357+00	2026-09-24 14:33:32.412696+00	\N
3feb8e23-2603-4f8f-9aef-2b3d8887e5ce	Item Details	0	4	5	2fab856a-bc09-4b7e-879b-0c16a8f52fe4	2026-09-10 02:41:10.039236+00	2026-09-10 02:41:10.039246+00	\N
ce470746-0c80-43f3-baff-ad42093ebdcb	Table (3x3)	0	2	3	f37ca885-62c7-4ce8-be30-2df7af87add2	2026-09-11 01:15:39.750659+00	2026-09-11 01:15:39.750667+00	\N
c84e3c6d-511f-4432-b9fd-e19765818ffa	Item Details	0	2	5	d52a98b1-cb4f-4e9b-8dd3-195a1c7e137f	2026-09-24 14:47:16.541406+00	2026-09-24 14:47:16.660232+00	\N
b1a57ab8-2578-48e1-916e-1c0305dbee9c	Item Details	0	2	5	3d7fee1b-a5ac-4fd0-9291-f55c6f431159	2026-09-24 15:04:52.269599+00	2026-09-24 15:04:52.428856+00	\N
3469f9a8-1efb-40cd-a499-3d0c0f578bc1	Item Details	0	4	5	f20b644f-5526-4fd4-a437-e133c02b540c	2026-09-24 15:13:32.278975+00	2026-09-24 15:13:32.278986+00	\N
f9568348-a90f-48ca-93f2-bca02cb34995	Table (2x4)	0	3	4	910bfe3e-a216-4e88-9f13-902f6a41f83e	2026-09-11 01:33:49.89129+00	2026-09-11 01:33:49.891327+00	\N
f9568348-a90f-48ca-93f2-bca02cb34995	Table (2x3)	1	3	3	cf89cafb-e020-4e61-ba5d-a871ad6919ac	2026-09-11 01:33:49.930929+00	2026-09-11 01:33:49.930967+00	\N
fda69cd9-9c35-4dfa-91d2-6978b02dc33b	Item Details	0	3	5	a6c728f7-b105-454c-b163-1725389b894e	2026-09-24 15:14:17.223412+00	2026-09-24 15:14:17.353429+00	\N
6dc8d6b9-fa28-4ede-9fac-f0a18a45f5ec	Item Details	0	3	4	38664059-0100-4ba9-b377-8c80c44f7a7e	2026-09-11 01:46:09.411531+00	2026-09-11 01:46:09.411538+00	\N
d8a447c6-1232-4472-ac12-71569073daf0	Item Details	0	3	5	47eb5fea-e973-4d73-aaa8-3d0cab0e1180	2026-09-24 15:18:34.872649+00	2026-09-24 15:18:35.015701+00	\N
06896337-5029-407a-b8b3-4e0cffeadd2c	Item Details	0	2	5	00929859-8feb-4892-b0a8-2c67e39577d0	2026-09-11 02:17:11.114422+00	2026-09-11 02:17:11.11443+00	\N
6def510f-17cb-4afe-bcb6-491b4cd51ede	Item Details	0	2	5	0eb9bec5-dbb7-40ec-b38a-57f15e5cc1f6	2026-09-25 01:51:52.51451+00	2026-09-25 01:51:52.618351+00	\N
af849feb-ce4e-4059-bcbc-ad42ee07b998	Item Details	0	4	5	d9edf631-6579-4e5e-a1c9-70c871ac823e	2026-09-24 02:57:16.812702+00	2026-09-24 02:57:16.89837+00	\N
bb7e5776-15d4-4342-b41d-36d0db12431a	Item Details	0	2	5	e51f4336-96f5-4fb8-bb93-ff7fe441f7fd	2026-09-24 16:48:14.132433+00	2026-09-24 16:48:14.132442+00	\N
8c65f6ee-340c-476c-b1b3-14808d56436a	Item Details	0	1	5	ec856242-0702-4cf3-a0c6-a8dc20103fca	2026-09-11 02:18:15.659326+00	2026-09-11 02:18:15.659334+00	\N
a38da8d4-ab36-44cb-98b5-70febd240a87	Item Details	0	1	5	d8e71369-4ef0-4d11-83cc-5b8f10d4f952	2026-09-11 02:18:22.442526+00	2026-09-11 02:18:22.442535+00	\N
a148b86c-d12c-47b1-8693-f7b07b5c3e0c	Item Details	0	1	5	4c6eae7f-511f-43cf-9809-55570701bf14	2026-09-24 17:00:35.64372+00	2026-09-24 17:00:35.643731+00	\N
e2c22876-4983-4fbd-9d22-65bf385d1adf	Item Details	0	2	5	48da4cfb-edf7-4f2e-b0f4-33dd9988b1bb	2026-09-25 01:51:41.407091+00	2026-09-25 01:51:41.407108+00	\N
b5fd7b9d-17b0-4a51-a96b-afe69a9acf7c	Item Details	0	3	5	53fa4514-955b-4658-8234-a55bac736adc	2026-09-25 02:09:48.907706+00	2026-09-25 02:09:49.003337+00	\N
d19b3e57-3359-4005-893a-471d6e3c01b8	Item Details	0	3	5	657b2d82-a4c9-4251-8a0b-ff03237adea2	2026-09-25 02:14:53.781414+00	2026-09-25 02:14:53.868992+00	\N
4696e1fc-7b87-46fd-8bcb-62ad21fe7de9	Item Details	0	3	5	a25457e0-c958-496d-ba01-0963495ea9ca	2026-09-23 02:56:31.70178+00	2026-09-23 02:56:31.701786+00	\N
1b3d156b-b309-4301-8c6b-185b283f9160	Item Details	0	4	5	a021779c-39e0-46ae-9bc5-83300437b327	2026-09-23 12:26:40.676706+00	2026-09-23 12:26:40.676721+00	\N
6cdd43c7-93c6-46c0-89c6-f5504170a399	Item Details	0	3	5	516c9f01-e68d-4fe5-88f5-6968dd4c7645	2026-09-23 12:28:25.679937+00	2026-09-23 12:28:25.751884+00	\N
6910936d-ccdf-42c4-8676-39233d252df5	Item Details	0	3	5	13047ceb-3fe8-4e88-aa2f-a3ee29d0c824	2026-09-24 02:14:23.147462+00	2026-09-24 02:14:23.244038+00	\N
432bf255-9488-4c9c-bde7-f2b65209f816	Item Details	0	3	5	a2a4eb8e-fd44-40bb-8a64-fffef38bf221	2026-09-24 02:18:33.206244+00	2026-09-24 02:18:33.321436+00	\N
f0dc3d4d-f831-4826-928d-d3fc03aa54c9	Item Details	0	3	5	f985e4e9-d439-48dd-ad36-e46c768708a0	2026-09-24 03:27:21.150085+00	2026-09-24 03:27:21.297391+00	\N
6a9aca98-191f-4e3d-b134-db8c4282c2c5	Item Details	0	2	5	1d2b9fd7-a006-4e41-bcf4-c9797e39115d	2026-09-25 02:16:11.094519+00	2026-09-25 02:16:11.094534+00	\N
b6329fa7-f8b9-4258-8da8-e8813937ae4d	Item Details	0	1	5	3b9c0591-22a1-4417-a0f6-01887b9005cd	2026-09-25 02:16:37.941476+00	2026-09-25 02:16:37.941483+00	\N
a6e17ec6-92c6-43c4-b646-d45910006b92	Item Details	0	1	5	588903a9-6669-4196-bd7d-8288be5217b0	2026-09-25 03:13:02.166105+00	2026-09-25 03:13:02.166112+00	\N
d9dd28d8-5771-43ff-8da1-9a0cfae4fe0c	Item Details	0	1	5	df19b3ab-2a0b-4519-bf5a-25e5b5eae862	2026-09-25 03:16:20.771041+00	2026-09-25 03:16:20.771052+00	\N
bc498c6a-2861-45b8-8956-a6b8671140af	Item Details	0	4	5	a7ae2e09-a411-474b-8d02-2df750da6071	2026-09-24 03:55:11.043313+00	2026-09-24 03:55:11.043336+00	\N
bbff860a-a0c7-4465-a4ad-bb71dd417535	Item Details	0	1	5	c8a11bec-3bbc-4324-a493-d4f4f7f1e883	2026-09-25 03:16:41.156044+00	2026-09-25 03:16:41.156058+00	\N
74f222dd-611e-4c20-87c6-c82017225a79	Item Details	0	1	5	31b46fe8-88d0-4d5a-9161-fc65ef50314a	2026-09-25 03:27:53.409833+00	2026-09-25 03:27:53.409843+00	\N
56152e9d-7267-46dd-b82a-7ebd7a3afabe	Item Details	0	1	5	a84391fc-f3df-477a-974f-968470e2bcbb	2026-09-25 04:21:45.229908+00	2026-09-25 04:21:45.229918+00	\N
fe1dde28-d76e-4c71-b441-1add31925a5f	Item Details	0	4	5	33df5ab3-b529-43a8-8e85-6a10cf2243b2	2026-09-25 04:29:59.925531+00	2026-09-25 04:29:59.925553+00	\N
c6f16214-d80d-47b2-bcf3-07304a49f94f	Item Details	0	1	5	5d90d54d-a43a-443c-b5ff-2078d207c498	2026-09-25 14:13:36.158696+00	2026-09-25 14:13:36.158705+00	\N
d8f1483d-9f72-4443-922f-09de0f3c580f	Item Details	0	1	5	f2200f1f-7063-46d8-9856-619a0b20f4b9	2026-09-25 14:13:41.628163+00	2026-09-25 14:13:41.628186+00	\N
75cee5a5-e3cc-4deb-b7f3-1c1458e929d8	Item Details	0	2	5	e58233bd-960e-47fb-ba65-699e729a4995	2026-09-25 14:14:18.249533+00	2026-09-25 14:14:18.249543+00	\N
d75e5640-ac88-4147-b3c4-306a68030f8d	Item Details	0	1	5	e0ed9a87-6413-4e53-9a18-e7f4b8e24a73	2026-09-25 14:23:31.963183+00	2026-09-25 14:23:31.963193+00	\N
4d3ec20f-865c-45ed-85ed-717a65e77b1e	Item Details	0	1	5	53e2a87a-19b4-4190-8686-297e5d4023d8	2026-09-25 14:23:39.337441+00	2026-09-25 14:23:39.337451+00	\N
1fc618e5-7784-40cc-8073-ca142efd4bbe	Item Details	0	1	5	545a96eb-eaef-4473-bf93-9ca1caf07683	2026-09-25 14:23:51.332996+00	2026-09-25 14:23:51.333004+00	\N
bedbac8e-cc36-4e4d-8c52-6b89ed796a28	Item Details	0	1	5	46a68180-a978-493e-87fd-3fa40881b9e4	2026-09-25 14:35:56.369253+00	2026-09-25 14:35:56.369263+00	\N
38556ca6-e338-4ab8-939d-78f3b067464b	Item Details	0	1	5	d35997ca-c542-4738-84df-58f83f1f8f5b	2026-09-25 14:44:54.184241+00	2026-09-25 14:44:54.184252+00	\N
a86b9814-ed4e-4ccf-94dc-ceb8b45f142b	Item Details	0	1	5	cdd073e1-e928-4ccb-b3c7-5a8a5a7621b4	2026-09-25 14:51:45.830753+00	2026-09-25 14:51:45.830759+00	\N
b5ead60e-1e1e-4826-a6ed-6a16a8053bc6	Item Details	0	1	5	ac067179-c2f6-45bb-9364-614bfa261079	2026-09-25 14:53:01.361436+00	2026-09-25 14:53:01.361443+00	\N
61e9cbc7-6621-484d-b85d-e3ec5db4fb27	Item Details	0	3	5	fb9966d5-0664-4f5e-a644-a2a70b4535ed	2026-09-27 08:47:19.801444+00	2026-09-27 08:47:19.893744+00	\N
c685e218-223a-48b1-911f-03d0f16c80ce	Item Details	0	1	5	0fca5ebd-aabe-4e2c-8cc3-676aaafc6a59	2026-09-27 09:31:22.311149+00	2026-09-27 09:31:22.31124+00	\N
7279c9e8-8586-44dc-aca1-213ef152ece8	Item Details	0	1	5	22a00920-7d95-4a15-8bab-571ecfe07cc5	2026-09-27 09:46:36.762461+00	2026-09-27 09:46:42.487812+00	\N
324a5159-16cd-4656-8c8d-f4310a84ab07	Item Details	0	1	5	77f50e27-efe4-41f4-b139-c037e629f8de	2026-09-26 01:52:31.024529+00	2026-09-26 01:52:31.024554+00	\N
e9fd55f4-4a4b-498c-a285-95d03103ea95	Item Details	0	2	5	85c851ee-62c1-42c8-bb03-8ebb0dba9f3a	2026-09-26 01:51:36.743766+00	2026-09-26 01:53:16.09586+00	\N
6024360f-b5c1-4ece-94df-990c037d281f	Item Details	0	1	5	79f932dc-8856-4377-bbab-91b1d9ce0324	2026-09-27 09:46:53.407015+00	2026-09-27 09:46:53.407024+00	\N
c12d1a08-d3e1-4588-a20d-95f71a7af9a8	Item Details	0	1	5	cc195197-fe80-4e9b-8633-1ab000324cf7	2026-09-27 10:01:17.853629+00	2026-09-27 10:01:17.853639+00	\N
a929242c-875b-470e-8f60-4c32ede8ada0	Item Details	0	1	5	ffecb624-3a4b-4258-913c-8a870612b443	2026-09-27 10:01:20.791284+00	2026-09-27 10:01:20.79129+00	\N
9c955f6f-0cf4-4899-9fdc-a6d19119db7a	Item Details	0	1	5	df91b0b5-510c-4620-93ec-79b50ee3b200	2026-09-27 10:02:52.986327+00	2026-09-27 10:02:52.986339+00	\N
14680171-922a-4dd1-ba6e-da43fe03f0cf	Item Details	0	1	5	42180c73-091f-4127-9bd9-501afe60eff9	2026-09-27 10:08:02.591124+00	2026-09-27 10:08:02.591135+00	\N
7f73b4dc-b6ef-460f-8471-d6e65e5e5e9b	Item Details	0	1	5	c7c84405-4eef-4833-8b6c-69ff0a864677	2026-09-27 10:08:43.247068+00	2026-09-27 10:08:43.24708+00	\N
d6db4e93-066f-4ce9-9ce3-ae847587d371	Item Details	0	1	5	add27ed7-8b03-4b1d-8d43-5b77cf931c78	2026-09-28 01:38:08.919027+00	2026-09-28 01:38:08.919037+00	\N
adb468e7-852a-4fb3-9279-eb923ce55a40	Item Details	0	1	5	ed7b149e-6917-4c6c-9e41-ccbd840ba600	2026-09-28 01:42:49.964596+00	2026-09-28 01:42:49.964606+00	\N
fb05686a-3d26-4da1-a668-cce9fb4575a0	Item Details	0	2	5	e53bad74-59f7-413c-9365-5803bdfed109	2026-09-28 02:02:59.661737+00	2026-09-28 02:02:59.811197+00	\N
22087209-5334-4f54-8c72-c8781c81afb2	Item Details	0	1	5	f53b2dc2-64a6-4dcb-b3e0-b1119265696e	2026-09-28 03:27:09.861945+00	2026-09-28 03:27:09.861956+00	\N
eff3050b-cf7f-4e8e-8795-e07c5302e50d	Item Details	0	2	5	88e3be5c-a84d-43f1-9159-7745866fc15e	2026-09-28 02:04:23.285153+00	2026-09-28 02:04:23.285164+00	\N
b21197f8-308d-4f4a-8a89-a8bd6a24afdb	Item Details	0	2	5	a9bf05d1-9539-4824-8569-a371c83465b5	2026-09-28 02:07:45.225463+00	2026-09-28 02:07:45.366793+00	\N
decfcd89-ee55-4165-8ab8-b9e7b586a004	Item Details	0	2	5	64a135e3-aff0-4096-9ce6-6e0459db78c2	2026-09-28 02:09:24.945893+00	2026-09-28 02:09:25.029647+00	\N
110e1544-6056-4ed1-8dd4-d0b434b21cb9	Item Details	0	2	5	7bf5f3fc-c50c-4444-a66b-967134760c61	2026-09-26 02:43:23.095486+00	2026-09-26 02:43:23.095494+00	\N
9899fcae-43f0-4802-a729-93d078b9c2d5	Item Details	0	1	5	cf19d1b7-fa7a-41ed-90d5-2600d330c1fb	2026-09-28 02:10:03.586475+00	2026-09-28 02:10:03.586487+00	\N
2d2e33cb-3393-49c4-aa72-fb89a4ffb8b7	Item Details	0	2	5	da76c73a-0c8b-4068-a0ee-3cad21588b12	2026-09-28 02:10:17.081027+00	2026-09-28 02:22:58.655055+00	\N
73d3023c-dfe5-4035-bf89-7e10dca9eb36	Item Details	0	2	5	f4fbb841-36dc-4ecf-828a-5ec5531be830	2026-09-28 03:27:47.167753+00	2026-09-28 03:27:47.291417+00	\N
cf68c138-9a5d-4a05-a5b0-d23e0d6b0177	Item Details	0	3	5	00bec601-585a-42bd-8925-f4be4063d376	2026-09-28 02:28:30.300638+00	2026-09-28 02:28:30.300648+00	\N
c506f45a-38c0-4e3a-96c7-93b32ff4b0f0	Item Details	0	1	5	57976c50-85f3-4f0e-8b88-ac316b2b9b9c	2026-10-01 01:52:43.264543+00	2026-10-01 01:52:43.264556+00	\N
28dff7bf-bab9-4f7f-b63d-7fdee0e4f8cd	Item Details	0	2	5	06022113-87a0-40f4-9e25-29d55157cbda	2026-09-28 03:57:40.373766+00	2026-09-28 03:57:40.46493+00	\N
adbac622-d0b4-47b8-878e-3a2213817329	Item Details	0	1	5	ac4c15de-76a2-4b02-a38d-0eaf2e0c1001	2026-09-29 01:45:33.200624+00	2026-09-29 01:45:33.200631+00	\N
99d6a78e-5708-4be3-b0d8-c03b33939f8c	Item Details	0	1	5	0b769bce-d11a-4133-ad44-653904dfe2e0	2026-09-29 01:47:42.39195+00	2026-09-29 01:47:42.391958+00	\N
5bc56c82-9bd9-419f-879c-5a178aae4ba9	Item Details	0	1	5	d5fb63c9-bcb1-4d47-9e3e-a5c8c02dd355	2026-09-29 13:46:47.511702+00	2026-09-29 13:46:47.511709+00	\N
8018b215-60b2-427e-86bb-aab7a7e8f8d5	Item Details	0	1	5	d787dd6f-d6b7-4e8d-ae11-649e32b6e67c	2026-10-01 01:27:01.814579+00	2026-10-01 01:27:01.814586+00	\N
58a74e1d-527d-4e52-969d-d366dc43da2f	Item Details	0	1	5	99d0ede5-e7d6-46ee-b8f0-b137d793b2ec	2026-10-01 01:50:56.284087+00	2026-10-01 01:50:56.284096+00	\N
8be9c8ad-272c-4477-878f-f6ccccd051ff	Item Details	0	1	5	7938b141-d529-4341-8564-202c2c0ad153	2026-10-01 01:51:38.605755+00	2026-10-01 01:51:38.605763+00	\N
943d3abe-bdde-40a0-9373-aa69d0e491c4	Item Details	0	1	5	2b2331dc-243d-4971-a8af-b16aa23179b1	2026-10-01 01:51:58.589777+00	2026-10-01 01:51:58.589789+00	\N
128505de-aed6-4c0b-a1bc-a6f5a5c0aff2	Item Details	0	1	5	022a7974-5303-4eef-ac9a-c2ab0757e538	2026-10-01 01:52:16.625171+00	2026-10-01 01:52:16.625181+00	\N
aaa9435a-01b5-4b8d-8744-f8665d503c66	Item Details	0	1	5	7ec9f019-a739-49e0-9904-4c2334a2172d	2026-11-04 02:29:01.612537+00	2026-11-04 02:29:01.612546+00	\N
c2d05229-4902-48ca-a7ec-020ce6323102	Item Details	0	2	5	a3494dd5-537a-4532-aef4-ae66438fbf21	2026-11-04 02:00:23.37646+00	2026-11-04 02:00:23.376471+00	\N
ed575fd5-4293-4789-9188-0f221bf03e99	Item Details	0	1	5	f72e301e-8509-495b-9950-53a87e961ee3	2026-11-04 02:29:42.66398+00	2026-11-04 02:29:42.663992+00	\N
176281fb-062a-4f9e-9b3a-cd7a19741c89	Item Details	0	1	5	5ff629a8-8358-4946-a620-19bcac4c40fb	2026-11-04 06:36:28.41709+00	2026-11-04 06:36:28.417099+00	\N
\.


--
-- Data for Name: documents; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.documents (user_id, client_id, document_type, document_number, title, status, payment_status, subtotal, discount_amount, discount_type, tax_amount, total_amount, paid_amount, balance_amount, document_date, document_time, notes, is_pinned, is_archived, metadata_json, id, created_at, updated_at, deleted_at) FROM stdin;
50a8fc69-85dc-4abf-8ee7-4f18ce831212	8d84d090-fe59-4000-b469-24a016fc80f9	Invoice	INV-2026-0008	Invoice INV-2026-0008	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-09	\N	\N	f	f	{}	9cc95eac-409a-4a06-a8eb-dd3e77287714	2026-09-09 02:55:49.274751+00	2026-09-11 01:34:51.727519+00	2026-09-11 01:34:51.725388+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	483c5eea-dbc0-45b4-8034-ffed7fb407ee	Invoice	INV-2026-0005	Invoice INV-2026-0005	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-09	\N	\N	f	f	{}	2f80b3e3-f409-44de-9ad7-df6330bf2627	2026-09-09 02:18:50.529609+00	2026-09-11 01:34:55.032196+00	2026-09-11 01:34:55.031721+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	8d84d090-fe59-4000-b469-24a016fc80f9	Invoice	INV-2026-0002	Invoice INV-2026-0002	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-03	\N	\N	f	f	{}	d9fe8784-6f1b-4bb1-a7c3-db34ad28c899	2026-09-03 03:52:16.896301+00	2026-09-11 01:34:58.54381+00	2026-09-11 01:34:58.543155+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Purchase Order	PUR-2026-0001	Purchase Order PUR-2026-0001	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-11	\N	\N	f	f	{}	8c65f6ee-340c-476c-b1b3-14808d56436a	2026-09-11 02:18:15.654112+00	2026-09-11 02:18:20.867752+00	2026-09-11 02:18:20.866606+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0013	Invoice INV-2026-0013	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-11	\N	\N	f	f	{}	a38da8d4-ab36-44cb-98b5-70febd240a87	2026-09-11 02:18:22.439852+00	2026-09-11 02:18:26.49813+00	2026-09-11 02:18:26.496671+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0019	Invoice INV-2026-0019	Draft	Unpaid	610.00	0.00	fixed	0.00	610.00	0.00	610.00	2026-09-24	\N	\N	f	f	{}	af849feb-ce4e-4059-bcbc-ad42ee07b998	2026-09-24 02:57:16.796446+00	2026-09-24 03:27:13.135649+00	2026-09-24 03:27:13.133896+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0006	Invoice INV-2026-0006	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-09	\N	\N	f	f	{}	a716cdbc-c0ea-4a69-b4ad-6749ad082235	2026-09-09 02:42:57.303921+00	2026-09-09 02:43:14.061201+00	2026-09-09 02:43:14.058942+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	8d84d090-fe59-4000-b469-24a016fc80f9	Invoice	INV-2026-0001	Invoice INV-2026-0001	Draft	Paid	0.00	0.00	fixed	0.00	0.00	60000.00	0.00	2026-09-02	\N	\N	f	f	{}	5946a59a-1eda-4b8e-ada6-4f1668b3af93	2026-09-02 11:44:46.481192+00	2026-09-09 02:07:38.051381+00	2026-09-09 02:07:38.049861+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0011	Invoice INV-2026-0011	Draft	Unpaid	310.00	0.00	fixed	0.00	310.00	0.00	310.00	2026-09-11	\N	\N	f	f	{}	6dc8d6b9-fa28-4ede-9fac-f0a18a45f5ec	2026-09-11 01:35:11.499278+00	2026-09-11 02:12:46.096168+00	2026-09-11 02:12:46.057375+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	7ccd6766-7223-4d6f-9fe1-468abbcbe8ad	Invoice	INV-2026-0012	Invoice INV-2026-0012	Draft	Unpaid	500.00	0.00	fixed	0.00	500.00	0.00	500.00	2026-09-11	\N	tweqwsddb dfgrtth afs grth asddghty asfafwe	f	f	{}	06896337-5029-407a-b8b3-4e0cffeadd2c	2026-09-11 02:12:56.626213+00	2026-09-25 03:15:59.021204+00	2026-09-25 03:15:59.020693+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0016	Invoice INV-2026-0016	Draft	Unpaid	310.00	0.00	fixed	0.00	310.00	0.00	310.00	2026-09-24	\N	\N	f	f	{}	6910936d-ccdf-42c4-8676-39233d252df5	2026-09-24 02:14:23.131029+00	2026-09-24 02:18:22.299818+00	2026-09-24 02:18:22.297466+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	483c5eea-dbc0-45b4-8034-ffed7fb407ee	Custom Document	CUS-2026-0001	Custom Document CUS-2026-0001	Draft	Unpaid	700.00	70.00	percentage	0.00	630.00	0.00	630.00	2026-09-11	\N	paymate for upi\n	f	f	{}	4696e1fc-7b87-46fd-8bcb-62ad21fe7de9	2026-09-11 02:18:03.566409+00	2026-09-25 03:15:56.040922+00	2026-09-25 03:15:56.040455+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	9530cc2f-ca2a-4a5e-99e8-d1a9d4d43811	Invoice	INV-2026-0004	Invoice INV-2026-0004	Draft	Unpaid	1200.00	0.00	fixed	0.00	1200.00	0.00	1200.00	2026-09-09	\N	\N	f	f	{}	f9568348-a90f-48ca-93f2-bca02cb34995	2026-09-09 02:16:31.172625+00	2026-09-25 03:16:00.642382+00	2026-09-25 03:16:00.641892+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	8c4ca3dd-64f3-4515-9291-d879040cb8ff	Invoice	INV-2026-0007	Invoice INV-2026-0007	Draft	Unpaid	200.00	0.00	fixed	0.00	200.00	0.00	200.00	2026-09-09	\N	\N	f	f	{}	ce470746-0c80-43f3-baff-ad42093ebdcb	2026-09-09 02:43:15.739795+00	2026-09-25 03:16:03.149186+00	2026-09-25 03:16:03.147866+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	8c4ca3dd-64f3-4515-9291-d879040cb8ff	Invoice	INV-2026-0009	test-1	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-09	\N	\N	f	f	{}	edc29524-f8fa-4c96-8df6-224e9597c50b	2026-09-09 03:18:39.915319+00	2026-09-25 03:16:08.781073+00	2026-09-25 03:16:08.78036+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	a7720acd-c647-477c-ac9d-937c83d62934	Invoice	INV-2026-0003	Invoice INV-2026-0003	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-09	\N	\N	f	f	{}	fe795d86-bfa6-467a-a5c5-bd068353d6c6	2026-09-09 02:08:01.253312+00	2026-09-11 01:34:45.103911+00	2026-09-11 01:34:45.096054+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	a7720acd-c647-477c-ac9d-937c83d62934	Receipt	REC-2026-0001	Receipt REC-2026-0001	Draft	Unpaid	300.00	0.00	fixed	0.00	300.00	0.00	300.00	2026-09-02	\N	\N	f	f	{}	b097e596-4989-4377-b002-f58f4edd2bdd	2026-09-02 11:28:12.987901+00	2026-09-11 01:34:48.310266+00	2026-09-11 01:34:48.30891+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0010	Invoice INV-2026-0010	Draft	Unpaid	610.00	0.00	fixed	0.00	610.00	0.00	610.00	2026-09-10	\N	\N	f	f	{}	3feb8e23-2603-4f8f-9aef-2b3d8887e5ce	2026-09-10 02:32:51.6673+00	2026-09-25 03:16:06.459305+00	2026-09-25 03:16:06.458869+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0018	Invoice INV-2026-0018	Draft	Unpaid	410.00	0.00	fixed	0.00	410.00	0.00	410.00	2026-09-24	\N	\N	f	f	{}	28454d1f-e9c1-48eb-a905-b96a496414ed	2026-09-24 02:46:08.579178+00	2026-09-24 02:56:11.198875+00	2026-09-24 02:56:11.188031+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0014	Invoice INV-2026-0014	Draft	Unpaid	600.00	0.00	fixed	0.00	600.00	0.00	600.00	2026-09-23	\N	\N	f	f	{}	6cdd43c7-93c6-46c0-89c6-f5504170a399	2026-09-23 12:28:25.669416+00	2026-09-24 01:50:49.976483+00	2026-09-24 01:50:49.93928+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	8d84d090-fe59-4000-b469-24a016fc80f9	Invoice	INV-2026-0021	Invoice INV-2026-0021	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-24	\N	\N	f	f	{}	7884fc4b-e17d-4393-aa08-5a6a283fa8ac	2026-09-24 03:53:41.738887+00	2026-09-25 03:15:49.885012+00	2026-09-25 03:15:49.884435+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0017	Invoice INV-2026-0017	Draft	Unpaid	600.00	0.00	fixed	0.00	600.00	0.00	600.00	2026-09-24	\N	\N	f	f	{}	432bf255-9488-4c9c-bde7-f2b65209f816	2026-09-24 02:18:33.198449+00	2026-09-24 02:57:04.116129+00	2026-09-24 02:57:04.1136+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	8d84d090-fe59-4000-b469-24a016fc80f9	Quotation	QUO-2026-0001	Quotation QUO-2026-0001	Draft	Unpaid	610.00	0.00	fixed	0.00	610.00	0.00	610.00	2026-09-11	\N	\N	f	f	{}	1b3d156b-b309-4301-8c6b-185b283f9160	2026-09-11 02:17:36.034599+00	2026-09-25 03:15:53.597002+00	2026-09-25 03:15:53.59647+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0020	Invoice INV-2026-0020	Draft	Unpaid	600.00	0.00	fixed	0.00	600.00	0.00	600.00	2026-09-24	\N	\N	f	f	{}	f0dc3d4d-f831-4826-928d-d3fc03aa54c9	2026-09-24 03:27:21.127456+00	2026-09-24 03:47:13.117295+00	2026-09-24 03:47:13.109796+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	9530cc2f-ca2a-4a5e-99e8-d1a9d4d43811	Invoice	INV-2026-0015	Invoice INV-2026-0015	Draft	Unpaid	510.00	0.00	fixed	0.00	510.00	0.00	510.00	2026-09-24	\N	\N	f	f	{"client_snapshot": {"id": "9530cc2f-ca2a-4a5e-99e8-d1a9d4d43811", "name": "john", "phone": "9876543215", "email": "client5@gmail.com", "gst_number": "asdfgbr1234", "address": "address5"}}	dfb429fc-cb8f-4e0d-a388-5b9c73746b67	2026-09-24 01:51:02.088713+00	2026-09-25 02:02:00.534162+00	2026-09-25 02:02:00.532501+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	8c4ca3dd-64f3-4515-9291-d879040cb8ff	Quotation	QUO-2026-0002	Quotation QUO-2026-0002	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-24	\N	\N	f	f	{}	bc498c6a-2861-45b8-8956-a6b8671140af	2026-09-24 03:54:00.164046+00	2026-09-25 03:15:52.012866+00	2026-09-25 03:15:52.012254+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0024	Invoice INV-2026-0024	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-24	\N	\N	f	f	{}	3b8a7867-b2ae-4d87-ba5e-4ce0ad762a94	2026-09-24 05:47:21.408135+00	2026-09-24 06:14:37.739171+00	2026-09-24 06:14:37.728242+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0023	Invoice INV-2026-0023	Draft	Unpaid	610.00	0.00	fixed	0.00	610.00	0.00	610.00	2026-09-24	\N	\N	f	f	{}	411f2464-ed86-44f2-94b4-ac7d0cfd82b6	2026-09-24 05:21:12.469136+00	2026-09-24 06:14:41.281201+00	2026-09-24 06:14:41.280347+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0057	Invoice INV-2026-0057	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-25	\N	\N	f	f	{}	a86b9814-ed4e-4ccf-94dc-ceb8b45f142b	2026-09-25 14:51:45.813135+00	2026-09-28 02:24:21.111898+00	2026-09-28 02:24:21.111141+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	7ccd6766-7223-4d6f-9fe1-468abbcbe8ad	Invoice	INV-2026-0022	Invoice INV-2026-0022	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-24	\N	\N	f	f	{"client_snapshot": {"id": "7ccd6766-7223-4d6f-9fe1-468abbcbe8ad", "name": "ironman", "phone": "98765432123", "email": "ironman@gmail.com", "gst_number": "adsfrradc1234", "address": "ironman"}}	842436cc-0499-4944-a99c-8a1dd5ca5e4f	2026-09-24 04:33:12.422656+00	2026-09-24 06:14:44.361129+00	2026-09-24 06:14:44.360294+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0031	Invoice INV-2026-0031	Draft	Unpaid	500.00	0.00	fixed	0.00	500.00	0.00	500.00	2026-09-24	\N	\N	f	f	{}	3469f9a8-1efb-40cd-a499-3d0c0f578bc1	2026-09-24 15:08:04.141356+00	2026-09-25 02:01:58.385545+00	2026-09-25 02:01:58.384064+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0026	Invoice INV-2026-0026	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-24	\N	\N	f	f	{}	d94ffe5c-4d10-4ac3-8127-9361301069f3	2026-09-24 14:25:07.608444+00	2026-09-24 14:32:14.600613+00	2026-09-24 14:32:14.591488+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0025	Invoice INV-2026-0025	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-24	\N	\N	f	f	{}	52005021-6a4e-41ac-830a-3592d2fbfe5d	2026-09-24 06:14:56.977195+00	2026-09-24 14:32:16.132366+00	2026-09-24 14:32:16.131271+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0030	Invoice INV-2026-0030	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-24	\N	\N	f	f	{}	b1a57ab8-2578-48e1-916e-1c0305dbee9c	2026-09-24 15:04:52.262078+00	2026-09-24 15:07:43.939783+00	2026-09-24 15:07:43.930273+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0029	Invoice INV-2026-0029	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-24	\N	\N	f	f	{}	c84e3c6d-511f-4432-b9fd-e19765818ffa	2026-09-24 14:47:16.530817+00	2026-09-24 15:07:47.649377+00	2026-09-24 15:07:47.646121+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0028	Invoice INV-2026-0028	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-24	\N	\N	f	f	{}	a9fe893d-4820-479c-a00f-af5a7523cc18	2026-09-24 14:33:32.321016+00	2026-09-24 15:07:51.106818+00	2026-09-24 15:07:51.105672+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0027	Invoice INV-2026-0027	Draft	Unpaid	100.00	0.00	fixed	0.00	100.00	0.00	100.00	2026-09-24	\N	\N	f	f	{}	c1a93c65-7cee-4850-bcab-68917b1d6f72	2026-09-24 14:32:26.245575+00	2026-09-24 15:07:53.722167+00	2026-09-24 15:07:53.72061+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0041	Invoice INV-2026-0041	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-25	\N	\N	f	f	{}	d19b3e57-3359-4005-893a-471d6e3c01b8	2026-09-25 02:14:53.769389+00	2026-09-25 02:15:09.705711+00	2026-09-25 02:15:09.703963+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0040	Invoice INV-2026-0040	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-25	\N	\N	f	f	{}	b5fd7b9d-17b0-4a51-a96b-afe69a9acf7c	2026-09-25 02:09:48.901005+00	2026-09-25 02:15:13.04503+00	2026-09-25 02:15:13.043864+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0046	Invoice INV-2026-0046	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-25	\N	\N	f	f	{}	74f222dd-611e-4c20-87c6-c82017225a79	2026-09-25 03:27:53.394846+00	2026-09-28 02:24:41.302771+00	2026-09-28 02:24:41.30189+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0043	Invoice INV-2026-0043	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-25	\N	\N	f	f	{}	a6e17ec6-92c6-43c4-b646-d45910006b92	2026-09-25 03:13:02.158593+00	2026-09-25 03:15:41.582912+00	2026-09-25 03:15:41.580078+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0032	Invoice INV-2026-0032	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-24	\N	\N	f	f	{}	fda69cd9-9c35-4dfa-91d2-6978b02dc33b	2026-09-24 15:14:17.210607+00	2026-09-24 15:14:38.368708+00	2026-09-24 15:14:38.358253+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0042	Invoice INV-2026-0042	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-25	\N	\N	f	f	{}	b6329fa7-f8b9-4258-8da8-e8813937ae4d	2026-09-25 02:16:37.938428+00	2026-09-25 03:15:44.373472+00	2026-09-25 03:15:44.372868+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0038	Invoice INV-2026-0038	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-25	\N	\N	f	f	{}	6def510f-17cb-4afe-bcb6-491b4cd51ede	2026-09-25 01:51:52.509207+00	2026-09-25 02:01:35.488016+00	2026-09-25 02:01:35.483291+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0037	Invoice INV-2026-0037	Draft	Unpaid	100.00	0.00	fixed	0.00	100.00	0.00	100.00	2026-09-25	\N	\N	f	f	{}	e2c22876-4983-4fbd-9d22-65bf385d1adf	2026-09-25 01:47:42.099375+00	2026-09-25 02:01:38.442989+00	2026-09-25 02:01:38.440904+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0036	Invoice INV-2026-0036	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-24	\N	\N	f	f	{}	a148b86c-d12c-47b1-8693-f7b07b5c3e0c	2026-09-24 17:00:15.895407+00	2026-09-25 02:01:41.635991+00	2026-09-25 02:01:41.635049+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0034	Invoice INV-2026-0034	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-24	\N	\N	f	f	{}	d8a447c6-1232-4472-ac12-71569073daf0	2026-09-24 15:18:34.864039+00	2026-09-25 02:01:51.523534+00	2026-09-25 02:01:51.521207+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0035	Invoice INV-2026-0035	Draft	Unpaid	200.00	0.00	fixed	0.00	200.00	0.00	200.00	2026-09-24	\N	\N	f	f	{}	bb7e5776-15d4-4342-b41d-36d0db12431a	2026-09-24 16:42:39.515769+00	2026-09-25 02:01:54.579756+00	2026-09-25 02:01:54.579138+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0033	Invoice INV-2026-0033	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-24	\N	\N	f	f	{}	db83c5db-688d-44e4-a3ea-98e67eb321d9	2026-09-24 15:14:50.012242+00	2026-09-25 02:01:56.08714+00	2026-09-25 02:01:56.086341+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0039	Invoice INV-2026-0039	Draft	Unpaid	210.00	0.00	fixed	0.00	210.00	0.00	210.00	2026-09-25	\N	\N	f	f	{}	6a9aca98-191f-4e3d-b134-db8c4282c2c5	2026-09-25 02:02:55.00932+00	2026-09-25 03:15:47.138429+00	2026-09-25 03:15:47.135698+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0044	Invoice INV-2026-0044	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-25	\N	\N	f	f	{}	d9dd28d8-5771-43ff-8da1-9a0cfae4fe0c	2026-09-25 03:16:20.763511+00	2026-09-28 02:24:46.753987+00	2026-09-28 02:24:46.75347+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0045	Invoice INV-2026-0045	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-25	\N	\N	f	f	{}	bbff860a-a0c7-4465-a4ad-bb71dd417535	2026-09-25 03:16:41.151505+00	2026-09-28 02:24:45.254417+00	2026-09-28 02:24:45.253829+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0047	Invoice INV-2026-0047	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-25	\N	\N	f	f	{}	56152e9d-7267-46dd-b82a-7ebd7a3afabe	2026-09-25 04:21:45.191666+00	2026-09-28 02:24:39.452347+00	2026-09-28 02:24:39.450708+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0051	Invoice INV-2026-0051	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-25	\N	\N	f	f	{}	d8f1483d-9f72-4443-922f-09de0f3c580f	2026-09-25 14:13:41.623407+00	2026-09-28 02:24:31.999348+00	2026-09-28 02:24:31.998291+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0053	Invoice INV-2026-0053	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-25	\N	\N	f	f	{}	4d3ec20f-865c-45ed-85ed-717a65e77b1e	2026-09-25 14:23:39.331519+00	2026-09-25 14:35:22.332079+00	2026-09-25 14:35:22.321745+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0052	Invoice INV-2026-0052	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-25	\N	\N	f	f	{}	d75e5640-ac88-4147-b3c4-306a68030f8d	2026-09-25 14:23:31.914191+00	2026-09-25 14:35:30.435126+00	2026-09-25 14:35:30.429402+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0054	Invoice INV-2026-0054	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-25	\N	\N	f	f	{}	1fc618e5-7784-40cc-8073-ca142efd4bbe	2026-09-25 14:23:51.328623+00	2026-09-25 14:35:27.093728+00	2026-09-25 14:35:27.091416+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0050	Invoice INV-2026-0050	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-25	\N	\N	f	f	{}	c6f16214-d80d-47b2-bcf3-07304a49f94f	2026-09-25 14:13:36.14956+00	2026-09-28 02:24:34.461579+00	2026-09-28 02:24:34.46081+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	8d84d090-fe59-4000-b469-24a016fc80f9	Invoice	INV-2026-0049	Invoice INV-2026-0049	Draft	Unpaid	629.99	0.00	fixed	0.00	629.99	0.00	629.99	2026-09-25	\N	\N	f	f	{"client_snapshot": {"id": "8d84d090-fe59-4000-b469-24a016fc80f9", "name": "arun", "phone": "9876543211", "email": "client2@gmail.com", "gst_number": "ABDCD123GHI", "address": "address2"}}	fe1dde28-d76e-4c71-b441-1add31925a5f	2026-09-25 04:22:35.305595+00	2026-09-28 02:24:36.972194+00	2026-09-28 02:24:36.971653+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0058	Invoice INV-2026-0058	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-25	\N	\N	f	f	{}	b5ead60e-1e1e-4826-a6ed-6a16a8053bc6	2026-09-25 14:53:01.351231+00	2026-09-27 08:47:07.27552+00	2026-09-27 08:47:07.27102+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0061	Invoice INV-2026-0061	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-26	\N	\N	f	f	{}	324a5159-16cd-4656-8c8d-f4310a84ab07	2026-09-26 01:52:31.018801+00	2026-09-27 08:47:10.710009+00	2026-09-27 08:47:10.708967+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0062	Invoice INV-2026-0062	Draft	Unpaid	300.00	0.00	fixed	0.00	300.00	0.00	300.00	2026-09-27	\N	\N	f	f	{}	3a476c37-cfb5-44b9-828f-12b50f85ff9e	2026-09-27 08:44:40.090268+00	2026-09-28 02:24:14.918966+00	2026-09-28 02:24:14.917823+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0063	Invoice INV-2026-0063	Draft	Unpaid	310.00	0.00	percentage	0.00	310.00	0.00	310.00	2026-09-27	\N	\N	f	f	{"calculation_settings": {"discount_rate": 5.0, "tax_country": "India", "tax_1_enabled": true, "tax_1_name": "CGST", "tax_1_rate": 9.0, "tax_2_enabled": true, "tax_2_name": "SGST", "tax_2_rate": 9.0}}	61e9cbc7-6621-484d-b85d-e3ec5db4fb27	2026-09-27 08:47:19.792751+00	2026-09-28 02:24:12.483044+00	2026-09-28 02:24:12.482517+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0064	Invoice INV-2026-0064	Draft	Unpaid	0.00	0.00	percentage	0.00	0.00	0.00	0.00	2026-09-27	\N	\N	f	f	{"calculation_settings": {"discount_rate": 5.0, "tax_country": "India", "tax_1_enabled": true, "tax_1_name": "CGST", "tax_1_rate": 9.0, "tax_2_enabled": true, "tax_2_name": "SGST", "tax_2_rate": 9.0}}	53bc7754-5e3e-4c67-832b-4906eb3b236a	2026-09-27 09:00:56.574765+00	2026-09-28 02:24:10.287253+00	2026-09-28 02:24:10.286476+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0069	Invoice INV-2026-0069	Draft	Unpaid	0.00	5.00	percentage	0.00	0.00	0.00	0.00	2026-09-27	\N	\N	f	f	{"calculation_settings": {"discount_rate": 5.0, "tax_country": "India", "tax_1_enabled": true, "tax_1_name": "CGST", "tax_1_rate": 9.0, "tax_2_enabled": true, "tax_2_name": "SGST", "tax_2_rate": 9.0}}	a929242c-875b-470e-8f60-4c32ede8ada0	2026-09-27 10:01:20.78791+00	2026-09-27 10:02:43.921508+00	2026-09-27 10:02:43.920111+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0060	Invoice INV-2026-0060	Draft	Unpaid	299.99	0.00	fixed	0.00	299.99	0.00	299.99	2026-09-26	\N	\N	f	f	{}	e9fd55f4-4a4b-498c-a285-95d03103ea95	2026-09-26 01:51:36.721067+00	2026-09-28 02:24:19.417375+00	2026-09-28 02:24:19.416858+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0065	Invoice INV-2026-0065	Draft	Unpaid	0.00	0.00	percentage	0.00	0.00	0.00	0.00	2026-09-27	\N	\N	f	f	{"calculation_settings": {"discount_rate": 5.0, "tax_country": "India", "tax_1_enabled": true, "tax_1_name": "CGST", "tax_1_rate": 9.0, "tax_2_enabled": true, "tax_2_name": "SGST", "tax_2_rate": 9.0}}	c685e218-223a-48b1-911f-03d0f16c80ce	2026-09-27 09:31:22.288119+00	2026-09-28 02:24:07.896022+00	2026-09-28 02:24:07.894635+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	8d84d090-fe59-4000-b469-24a016fc80f9	Invoice	INV-2026-0059	Invoice INV-2026-0059	Draft	Unpaid	401.97	401.97	percentage	0.00	0.00	0.00	0.00	2026-09-25	\N	\N	f	f	{"client_snapshot": {"id": "8d84d090-fe59-4000-b469-24a016fc80f9", "name": "arun", "phone": "9876543211", "email": "client2@gmail.com", "gst_number": "ABDCD123GHI", "address": "address2"}}	110e1544-6056-4ed1-8dd4-d0b434b21cb9	2026-09-25 14:53:14.786707+00	2026-09-28 02:24:17.215274+00	2026-09-28 02:24:17.214505+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0066	Invoice INV-2026-0066	Draft	Unpaid	300.00	15.00	percentage	51.30	336.30	0.00	336.30	2026-09-27	\N	\N	f	f	{"calculation_settings": {"discount_rate": 5.0, "tax_country": "India", "tax_1_enabled": true, "tax_1_name": "CGST", "tax_1_rate": 9.0, "tax_2_enabled": true, "tax_2_name": "SGST", "tax_2_rate": 9.0}}	7279c9e8-8586-44dc-aca1-213ef152ece8	2026-09-27 09:44:58.841839+00	2026-09-28 02:24:05.087989+00	2026-09-28 02:24:05.087479+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0070	Invoice INV-2026-0070	Draft	Unpaid	0.00	5.00	percentage	0.00	0.00	0.00	0.00	2026-09-27	\N	\N	f	f	{"calculation_settings": {"discount_rate": 5.0, "tax_country": "India", "tax_1_enabled": true, "tax_1_name": "CGST", "tax_1_rate": 9.0, "tax_2_enabled": true, "tax_2_name": "SGST", "tax_2_rate": 9.0}}	9c955f6f-0cf4-4899-9fdc-a6d19119db7a	2026-09-27 10:02:52.979088+00	2026-09-27 10:07:55.192414+00	2026-09-27 10:07:55.190015+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0074	Invoice INV-2026-0074	Draft	Unpaid	0.00	5.00	percentage	0.00	0.00	0.00	0.00	2026-09-28	\N	\N	f	f	{"calculation_settings": {"discount_rate": 5.0, "tax_country": "India", "tax_1_enabled": true, "tax_1_name": "CGST", "tax_1_rate": 9.0, "tax_2_enabled": true, "tax_2_name": "SGST", "tax_2_rate": 9.0}}	adb468e7-852a-4fb3-9279-eb923ce55a40	2026-09-28 01:42:49.938792+00	2026-09-28 02:23:41.809214+00	2026-09-28 02:23:41.805669+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0075	Invoice INV-2026-0075	Draft	Unpaid	300.00	15.00	percentage	51.30	336.30	0.00	336.30	2026-09-28	\N	\N	f	f	{"calculation_settings": {"discount_rate": 5.0, "tax_country": "India", "tax_1_enabled": true, "tax_1_name": "CGST", "tax_1_rate": 9.0, "tax_2_enabled": true, "tax_2_name": "SGST", "tax_2_rate": 9.0}}	fb05686a-3d26-4da1-a668-cce9fb4575a0	2026-09-28 02:02:59.639236+00	2026-09-28 02:23:38.916429+00	2026-09-28 02:23:38.915801+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0073	Invoice INV-2026-0073	Draft	Unpaid	0.00	5.00	percentage	0.00	0.00	0.00	0.00	2026-09-28	\N	\N	f	f	{"calculation_settings": {"discount_rate": 5.0, "tax_country": "India", "tax_1_enabled": true, "tax_1_name": "CGST", "tax_1_rate": 9.0, "tax_2_enabled": true, "tax_2_name": "SGST", "tax_2_rate": 9.0}}	d6db4e93-066f-4ce9-9ce3-ae847587d371	2026-09-28 01:38:08.881781+00	2026-09-28 02:23:44.416291+00	2026-09-28 02:23:44.415634+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0072	Invoice INV-2026-0072	Draft	Unpaid	0.00	5.00	percentage	0.00	0.00	0.00	0.00	2026-09-27	\N	\N	f	f	{"calculation_settings": {"discount_rate": 5.0, "tax_country": "India", "tax_1_enabled": true, "tax_1_name": "CGST", "tax_1_rate": 9.0, "tax_2_enabled": true, "tax_2_name": "SGST", "tax_2_rate": 9.0}}	7f73b4dc-b6ef-460f-8471-d6e65e5e5e9b	2026-09-27 10:08:43.237031+00	2026-09-28 02:23:47.135138+00	2026-09-28 02:23:47.134329+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0071	Invoice INV-2026-0071	Draft	Unpaid	0.00	5.00	percentage	0.00	0.00	0.00	0.00	2026-09-27	\N	\N	f	f	{"calculation_settings": {"discount_rate": 5.0, "tax_country": "India", "tax_1_enabled": true, "tax_1_name": "CGST", "tax_1_rate": 9.0, "tax_2_enabled": true, "tax_2_name": "SGST", "tax_2_rate": 9.0}}	14680171-922a-4dd1-ba6e-da43fe03f0cf	2026-09-27 10:08:02.574582+00	2026-09-28 02:23:49.638129+00	2026-09-28 02:23:49.637734+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0068	Invoice INV-2026-0068	Draft	Unpaid	0.00	5.00	percentage	0.00	0.00	0.00	0.00	2026-09-27	\N	\N	f	f	{"calculation_settings": {"discount_rate": 5.0, "tax_country": "India", "tax_1_enabled": true, "tax_1_name": "CGST", "tax_1_rate": 9.0, "tax_2_enabled": true, "tax_2_name": "SGST", "tax_2_rate": 9.0}}	c12d1a08-d3e1-4588-a20d-95f71a7af9a8	2026-09-27 10:01:17.833847+00	2026-09-28 02:23:53.356347+00	2026-09-28 02:23:53.352147+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0067	Invoice INV-2026-0067	Draft	Unpaid	0.00	0.00	percentage	0.00	0.00	0.00	0.00	2026-09-27	\N	\N	f	f	{"calculation_settings": {"discount_rate": 5.0, "tax_country": "India", "tax_1_enabled": true, "tax_1_name": "CGST", "tax_1_rate": 9.0, "tax_2_enabled": true, "tax_2_name": "SGST", "tax_2_rate": 9.0}}	6024360f-b5c1-4ece-94df-990c037d281f	2026-09-27 09:46:53.399679+00	2026-09-28 02:24:01.980717+00	2026-09-28 02:24:01.98016+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	9530cc2f-ca2a-4a5e-99e8-d1a9d4d43811	Invoice	INV-2026-0085	Invoice INV-2026-0085	Draft	Unpaid	300.00	30.00	percentage	48.60	318.60	0.00	318.60	2026-09-29	\N	\N	f	f	{"calculation_settings": {"discount_rate": 10.0, "tax_country": "India", "tax_1_enabled": true, "tax_1_name": "CGST", "tax_1_rate": 9.0, "tax_2_enabled": true, "tax_2_name": "SGST", "tax_2_rate": 9.0}, "client_snapshot": {"id": "9530cc2f-ca2a-4a5e-99e8-d1a9d4d43811", "name": "john", "phone": "9876543215", "email": "client5@gmail.com", "gst_number": "asdfgbr1234", "address": "address5"}}	adbac622-d0b4-47b8-878e-3a2213817329	2026-09-29 01:45:33.1603+00	2026-09-29 01:45:41.38958+00	\N
50a8fc69-85dc-4abf-8ee7-4f18ce831212	8d84d090-fe59-4000-b469-24a016fc80f9	Invoice	INV-2026-0082	Invoice INV-2026-0082	Draft	Unpaid	199.99	20.00	percentage	32.40	212.39	0.00	212.39	2026-09-28	\N	\N	f	f	{"calculation_settings": {"discount_rate": 10.0, "tax_country": "India", "tax_1_enabled": true, "tax_1_name": "CGST", "tax_1_rate": 9.0, "tax_2_enabled": true, "tax_2_name": "SGST", "tax_2_rate": 9.0}, "client_snapshot": {"id": "8d84d090-fe59-4000-b469-24a016fc80f9", "name": "arun", "phone": "9876543211", "email": "client2@gmail.com", "gst_number": "ABDCD123GHI", "address": "address2"}}	22087209-5334-4f54-8c72-c8781c81afb2	2026-09-28 02:29:01.958172+00	2026-09-28 03:27:09.869117+00	\N
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0080	Invoice INV-2026-0080	Draft	Unpaid	600.00	30.00	percentage	102.60	672.60	0.00	672.60	2026-09-28	\N	\N	f	f	{"calculation_settings": {"discount_rate": 5.0, "tax_country": "India", "tax_1_enabled": true, "tax_1_name": "CGST", "tax_1_rate": 9.0, "tax_2_enabled": true, "tax_2_name": "SGST", "tax_2_rate": 9.0}}	2d2e33cb-3393-49c4-aa72-fb89a4ffb8b7	2026-09-28 02:10:17.077109+00	2026-09-28 02:23:22.225042+00	2026-09-28 02:23:22.223622+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0079	Invoice INV-2026-0079	Draft	Unpaid	300.00	15.00	percentage	51.30	336.30	0.00	336.30	2026-09-28	\N	\N	f	f	{"calculation_settings": {"discount_rate": 5.0, "tax_country": "India", "tax_1_enabled": true, "tax_1_name": "CGST", "tax_1_rate": 9.0, "tax_2_enabled": true, "tax_2_name": "SGST", "tax_2_rate": 9.0}}	9899fcae-43f0-4802-a729-93d078b9c2d5	2026-09-28 02:10:03.554903+00	2026-09-28 02:23:24.743807+00	2026-09-28 02:23:24.743263+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0078	Invoice INV-2026-0078	Draft	Unpaid	300.00	15.00	percentage	51.30	336.30	0.00	336.30	2026-09-28	\N	\N	f	f	{"calculation_settings": {"discount_rate": 5.0, "tax_country": "India", "tax_1_enabled": true, "tax_1_name": "CGST", "tax_1_rate": 9.0, "tax_2_enabled": true, "tax_2_name": "SGST", "tax_2_rate": 9.0}}	decfcd89-ee55-4165-8ab8-b9e7b586a004	2026-09-28 02:09:24.941743+00	2026-09-28 02:23:28.732223+00	2026-09-28 02:23:28.731039+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0077	Invoice INV-2026-0077	Draft	Unpaid	300.00	15.00	percentage	51.30	336.30	0.00	336.30	2026-09-28	\N	\N	f	f	{"calculation_settings": {"discount_rate": 5.0, "tax_country": "India", "tax_1_enabled": true, "tax_1_name": "CGST", "tax_1_rate": 9.0, "tax_2_enabled": true, "tax_2_name": "SGST", "tax_2_rate": 9.0}}	b21197f8-308d-4f4a-8a89-a8bd6a24afdb	2026-09-28 02:07:45.205679+00	2026-09-28 02:23:30.677216+00	2026-09-28 02:23:30.676607+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0076	Invoice INV-2026-0076	Draft	Unpaid	300.00	15.00	percentage	51.30	336.30	0.00	336.30	2026-09-28	\N	\N	f	f	{"calculation_settings": {"discount_rate": 5.0, "tax_country": "India", "tax_1_enabled": true, "tax_1_name": "CGST", "tax_1_rate": 9.0, "tax_2_enabled": true, "tax_2_name": "SGST", "tax_2_rate": 9.0}}	eff3050b-cf7f-4e8e-8795-e07c5302e50d	2026-09-28 02:03:23.340072+00	2026-09-28 02:23:33.395226+00	2026-09-28 02:23:33.394154+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	9530cc2f-ca2a-4a5e-99e8-d1a9d4d43811	Invoice	INV-2026-0083	Invoice INV-2026-0083	Draft	Unpaid	600.00	60.00	percentage	97.20	637.20	0.00	637.20	2026-09-28	\N	\N	f	f	{"calculation_settings": {"discount_rate": 10.0, "tax_country": "India", "tax_1_enabled": true, "tax_1_name": "CGST", "tax_1_rate": 9.0, "tax_2_enabled": true, "tax_2_name": "SGST", "tax_2_rate": 9.0}, "client_snapshot": {"id": "9530cc2f-ca2a-4a5e-99e8-d1a9d4d43811", "name": "john", "phone": "9876543215", "email": "client5@gmail.com", "gst_number": "asdfgbr1234", "address": "address5"}}	73d3023c-dfe5-4035-bf89-7e10dca9eb36	2026-09-28 03:27:47.156915+00	2026-09-28 03:57:13.075352+00	\N
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0056	Invoice INV-2026-0056	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-25	\N	\N	f	f	{}	38556ca6-e338-4ab8-939d-78f3b067464b	2026-09-25 14:44:54.163008+00	2026-09-28 02:24:23.629906+00	2026-09-28 02:24:23.628182+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Invoice	INV-2026-0055	Invoice INV-2026-0055	Draft	Unpaid	0.00	0.00	fixed	0.00	0.00	0.00	0.00	2026-09-25	\N	\N	f	f	{}	bedbac8e-cc36-4e4d-8c52-6b89ed796a28	2026-09-25 14:35:56.345752+00	2026-09-28 02:24:26.564432+00	2026-09-28 02:24:26.563858+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	9530cc2f-ca2a-4a5e-99e8-d1a9d4d43811	Invoice	INV-2026-0048	Invoice INV-2026-0048	Draft	Unpaid	610.00	0.00	fixed	0.00	610.00	0.00	610.00	2026-09-25	\N	\N	f	f	{"client_snapshot": {"id": "9530cc2f-ca2a-4a5e-99e8-d1a9d4d43811", "name": "john", "phone": "9876543215", "email": "client5@gmail.com", "gst_number": "asdfgbr1234", "address": "address5"}}	75cee5a5-e3cc-4deb-b7f3-1c1458e929d8	2026-09-25 04:21:58.62111+00	2026-09-28 02:24:29.603213+00	2026-09-28 02:24:29.601986+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	9530cc2f-ca2a-4a5e-99e8-d1a9d4d43811	Invoice	INV-2026-0084	Invoice INV-2026-0084	Draft	Unpaid	299.99	30.00	percentage	48.60	318.59	0.00	318.59	2026-09-28	\N	\N	f	f	{"calculation_settings": {"discount_rate": 10.0, "tax_country": "India", "tax_1_enabled": true, "tax_1_name": "CGST", "tax_1_rate": 9.0, "tax_2_enabled": true, "tax_2_name": "SGST", "tax_2_rate": 9.0}, "client_snapshot": {"id": "9530cc2f-ca2a-4a5e-99e8-d1a9d4d43811", "name": "john", "phone": "9876543215", "email": "client5@gmail.com", "gst_number": "asdfgbr1234", "address": "address5"}}	28dff7bf-bab9-4f7f-b63d-7fdee0e4f8cd	2026-09-28 03:57:40.352987+00	2026-09-28 04:04:05.069142+00	\N
50a8fc69-85dc-4abf-8ee7-4f18ce831212	8d84d090-fe59-4000-b469-24a016fc80f9	Invoice	INV-2026-0081	Invoice INV-2026-0081	Draft	Unpaid	700.00	35.00	percentage	119.70	784.70	0.00	784.70	2026-09-28	\N	\N	f	f	{"calculation_settings": {"discount_rate": 5.0, "tax_country": "India", "tax_1_enabled": true, "tax_1_name": "CGST", "tax_1_rate": 9.0, "tax_2_enabled": true, "tax_2_name": "SGST", "tax_2_rate": 9.0}, "client_snapshot": {"id": "8d84d090-fe59-4000-b469-24a016fc80f9", "name": "arun", "phone": "9876543211", "email": "client2@gmail.com", "gst_number": "ABDCD123GHI", "address": "address2"}}	cf68c138-9a5d-4a05-a5b0-d23e0d6b0177	2026-09-28 02:25:01.851709+00	2026-09-28 03:57:24.18676+00	\N
50a8fc69-85dc-4abf-8ee7-4f18ce831212	8d84d090-fe59-4000-b469-24a016fc80f9	Invoice	INV-2026-0086	Invoice INV-2026-0086	Draft	Unpaid	100.00	10.00	percentage	8.10	98.10	0.00	98.10	2026-09-29	\N	\N	f	f	{"calculation_settings": {"discount_rate": 10.0, "tax_country": "USA", "tax_1_enabled": true, "tax_1_name": "Sales Tax", "tax_1_rate": 9.0, "tax_2_enabled": false, "tax_2_name": "Tax 2", "tax_2_rate": 0.0}, "client_snapshot": {"id": "8d84d090-fe59-4000-b469-24a016fc80f9", "name": "arun", "phone": "9876543211", "email": "client2@gmail.com", "gst_number": "ABDCD123GHI", "address": "address2"}}	99d6a78e-5708-4be3-b0d8-c03b33939f8c	2026-09-29 01:47:42.380547+00	2026-09-29 01:47:55.081473+00	\N
50a8fc69-85dc-4abf-8ee7-4f18ce831212	8d84d090-fe59-4000-b469-24a016fc80f9	Invoice	INV-2026-0089	STAFF DELETE PERMISSION TEST	Draft	Unpaid	0.00	10.00	percentage	0.00	0.00	0.00	0.00	2026-11-04	\N	\N	f	f	{"calculation_settings": {"discount_rate": 10.0, "tax_country": "USA", "tax_1_enabled": true, "tax_1_name": "Sales Tax", "tax_1_rate": 9.0, "tax_2_enabled": false, "tax_2_name": "Tax 2", "tax_2_rate": 0.0}}	aaa9435a-01b5-4b8d-8744-f8665d503c66	2026-11-04 02:29:01.558441+00	2026-11-04 02:29:01.55845+00	\N
50a8fc69-85dc-4abf-8ee7-4f18ce831212	7ccd6766-7223-4d6f-9fe1-468abbcbe8ad	Invoice	INV-2026-0087	Invoice INV-2026-0087	Draft	Unpaid	100.00	10.00	percentage	8.10	98.10	0.00	98.10	2026-09-29	\N	ahiiiiiiiiiiscdj aksonccl	f	f	{"calculation_settings": {"discount_rate": 10.0, "tax_country": "USA", "tax_1_enabled": true, "tax_1_name": "Sales Tax", "tax_1_rate": 9.0, "tax_2_enabled": false, "tax_2_name": "Tax 2", "tax_2_rate": 0.0}, "client_snapshot": {"id": "7ccd6766-7223-4d6f-9fe1-468abbcbe8ad", "name": "ironman", "phone": "98765432123", "email": "ironman@gmail.com", "gst_number": "adsfrradc1234", "address": "ironman"}}	5bc56c82-9bd9-419f-879c-5a178aae4ba9	2026-09-29 03:26:24.851484+00	2026-09-29 13:46:47.523528+00	\N
50a8fc69-85dc-4abf-8ee7-4f18ce831212	8d84d090-fe59-4000-b469-24a016fc80f9	Quotation	QUO-2026-0003	new offer	Draft	Unpaid	0.00	20.00	percentage	0.00	0.00	0.00	0.00	2026-10-01	\N	this offer for the diwali	f	f	{"calculation_settings": {"discount_rate": 10, "tax_country": "USA", "tax_1_enabled": true, "tax_1_name": "Sales Tax", "tax_1_rate": 9, "tax_2_enabled": false, "tax_2_name": "Tax 2", "tax_2_rate": 0}, "document_purpose": "offer", "offer": {"title": "new offer", "description": "this offer for the diwali", "discount": 20, "discount_type": "percentage", "valid_until": "2026-09-23", "whatsapp_message": "Hello arun,\\n\\nnew offer\\n\\nthis offer for the diwali\\nDiscount: 20%\\nValid until: 2026-09-23\\n\\nPlease contact us if you are interested.\\n\\nThank you."}}	8018b215-60b2-427e-86bb-aab7a7e8f8d5	2026-10-01 01:27:01.717769+00	2026-10-01 01:27:02.021685+00	\N
50a8fc69-85dc-4abf-8ee7-4f18ce831212	8d84d090-fe59-4000-b469-24a016fc80f9	Quotation	QUO-2026-0004	specli	Draft	Unpaid	0.00	10.00	percentage	0.00	0.00	0.00	0.00	2026-10-01	\N	\N	f	f	{"calculation_settings": {"discount_rate": 10.0, "tax_country": "USA", "tax_1_enabled": true, "tax_1_name": "Sales Tax", "tax_1_rate": 9.0, "tax_2_enabled": false, "tax_2_name": "Tax 2", "tax_2_rate": 0.0}}	58a74e1d-527d-4e52-969d-d366dc43da2f	2026-10-01 01:50:56.210531+00	2026-10-01 01:50:56.210543+00	\N
50a8fc69-85dc-4abf-8ee7-4f18ce831212	8d84d090-fe59-4000-b469-24a016fc80f9	Quotation	QUO-2026-0005	Specali Offer	Draft	Unpaid	0.00	10.00	percentage	0.00	0.00	0.00	0.00	2026-10-01	\N	\N	f	f	{"calculation_settings": {"discount_rate": 10.0, "tax_country": "USA", "tax_1_enabled": true, "tax_1_name": "Sales Tax", "tax_1_rate": 9.0, "tax_2_enabled": false, "tax_2_name": "Tax 2", "tax_2_rate": 0.0}}	8be9c8ad-272c-4477-878f-f6ccccd051ff	2026-10-01 01:51:38.599437+00	2026-10-01 01:51:38.599444+00	\N
50a8fc69-85dc-4abf-8ee7-4f18ce831212	8d84d090-fe59-4000-b469-24a016fc80f9	Quotation	QUO-2026-0006	Specali Offer	Draft	Unpaid	0.00	10.00	percentage	0.00	0.00	0.00	0.00	2026-10-01	\N	\N	f	f	{"calculation_settings": {"discount_rate": 10.0, "tax_country": "USA", "tax_1_enabled": true, "tax_1_name": "Sales Tax", "tax_1_rate": 9.0, "tax_2_enabled": false, "tax_2_name": "Tax 2", "tax_2_rate": 0.0}}	943d3abe-bdde-40a0-9373-aa69d0e491c4	2026-10-01 01:51:58.586078+00	2026-10-01 01:51:58.586097+00	\N
50a8fc69-85dc-4abf-8ee7-4f18ce831212	8d84d090-fe59-4000-b469-24a016fc80f9	Quotation	QUO-2026-0007	Specali Offer	Draft	Unpaid	0.00	10.00	percentage	0.00	0.00	0.00	0.00	2026-10-01	\N	\N	f	f	{"calculation_settings": {"discount_rate": 10.0, "tax_country": "USA", "tax_1_enabled": true, "tax_1_name": "Sales Tax", "tax_1_rate": 9.0, "tax_2_enabled": false, "tax_2_name": "Tax 2", "tax_2_rate": 0.0}}	128505de-aed6-4c0b-a1bc-a6f5a5c0aff2	2026-10-01 01:52:16.621071+00	2026-10-01 01:52:16.621081+00	\N
50a8fc69-85dc-4abf-8ee7-4f18ce831212	8d84d090-fe59-4000-b469-24a016fc80f9	Quotation	QUO-2026-0008	Specali Offer	Draft	Unpaid	0.00	10.00	percentage	0.00	0.00	0.00	0.00	2026-10-01	\N	\N	f	f	{"calculation_settings": {"discount_rate": 10.0, "tax_country": "USA", "tax_1_enabled": true, "tax_1_name": "Sales Tax", "tax_1_rate": 9.0, "tax_2_enabled": false, "tax_2_name": "Tax 2", "tax_2_rate": 0.0}}	c506f45a-38c0-4e3a-96c7-93b32ff4b0f0	2026-10-01 01:52:43.258517+00	2026-10-28 01:50:03.003607+00	2026-10-28 01:50:02.998131+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	8d84d090-fe59-4000-b469-24a016fc80f9	Invoice	INV-2026-0090	STAFF DELETE PERMISSION TEST	Draft	Unpaid	0.00	10.00	percentage	0.00	0.00	0.00	0.00	2026-11-04	\N	\N	f	f	{"calculation_settings": {"discount_rate": 10.0, "tax_country": "USA", "tax_1_enabled": true, "tax_1_name": "Sales Tax", "tax_1_rate": 9.0, "tax_2_enabled": false, "tax_2_name": "Tax 2", "tax_2_rate": 0.0}}	ed575fd5-4293-4789-9188-0f221bf03e99	2026-11-04 02:29:42.654588+00	2026-11-04 02:30:36.640799+00	2026-11-04 02:30:36.633181+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	7ccd6766-7223-4d6f-9fe1-468abbcbe8ad	Invoice	INV-2026-0088	Invoice INV-2026-0088	Draft	Unpaid	209.99	21.00	percentage	17.01	206.00	0.00	206.00	2026-10-28	\N	\N	f	f	{"calculation_settings": {"discount_rate": 10.0, "tax_country": "USA", "tax_1_enabled": true, "tax_1_name": "Sales Tax", "tax_1_rate": 9.0, "tax_2_enabled": false, "tax_2_name": "Tax 2", "tax_2_rate": 0.0}, "client_snapshot": {"id": "7ccd6766-7223-4d6f-9fe1-468abbcbe8ad", "name": "ironman", "phone": "98765432123", "email": "ironman@gmail.com", "gst_number": "adsfrradc1234", "address": "ironman"}}	c2d05229-4902-48ca-a7ec-020ce6323102	2026-10-28 01:50:35.124462+00	2026-11-04 02:18:40.797389+00	\N
50a8fc69-85dc-4abf-8ee7-4f18ce831212	8d84d090-fe59-4000-b469-24a016fc80f9	Invoice	INV-2026-0091	STAFF DELETE PERMISSION TEST	Draft	Unpaid	0.00	0.00	percentage	0.00	0.00	0.00	0.00	2026-11-04	\N	\N	f	f	{"calculation_settings": {"discount_rate": 0.0, "tax_country": "India", "tax_1_enabled": true, "tax_1_name": "CGST", "tax_1_rate": 9.0, "tax_2_enabled": true, "tax_2_name": "SGST", "tax_2_rate": 9.0}}	176281fb-062a-4f9e-9b3a-cd7a19741c89	2026-11-04 06:36:28.390059+00	2026-11-04 06:41:04.250534+00	2026-11-04 06:41:04.245337+00
\.


--
-- Data for Name: items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.items (user_id, category_id, name, image_url, rate, quantity, description, sku, tax_rate, unit, is_active, stock, reserved, low_stock_threshold, id, created_at, updated_at, deleted_at) FROM stdin;
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	box	/uploads/b0230364-1bb6-415c-a2fa-11f28b4f081c.png	103.00	0	\N	\N	0.00	Pcs	t	0	0	5	b6e19eca-82e0-4386-b768-98c54232d77e	2026-09-24 14:33:02.284526+00	2026-11-04 07:17:27.584971+00	\N
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Staff Security Test Item Updated	\N	150.00	1	Temporary staff permission test	\N	0.00	Pcs	t	0	0	5	071f5509-ee9e-43ae-ae0c-c9bcd2d3cc6c	2026-11-04 11:46:34.42045+00	2026-11-05 01:39:51.492914+00	2026-11-05 01:39:51.420641+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	whats app	/uploads/e38ef7aa-0722-463a-af91-04092d7434d0.png	300.00	0	\N	\N	0.00	Pcs	t	17	2	5	8af2eecf-acf2-4db3-9c3d-b95ee6be12e5	2026-09-25 03:12:56.2999+00	2026-09-28 03:27:47.263745+00	\N
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	out box	/uploads/68fc574f-3c54-438e-918d-727bc8b593d0.png	200.00	0	\N	\N	0.00	Pcs	t	10	0	5	6020d157-e817-400a-96c9-9723f3399245	2026-09-24 15:04:44.556158+00	2026-09-25 03:11:47.071716+00	2026-09-25 03:11:47.03804+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	peple	/uploads/cde87fa2-5666-46f5-a8e1-ebd3e0529883.png	100.00	0	\N	\N	0.00	Pcs	t	5	0	5	8ba0b259-d4b5-4899-ad39-ceed828c95d1	2026-09-24 14:47:09.752368+00	2026-09-25 03:11:53.577514+00	2026-09-25 03:11:53.576141+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	pick	/uploads/050ce81e-d77c-4448-b32a-50b0d1683b48.jpg	300.00	0	\N	\N	0.00	Pcs	t	23	4	5	b8bd3047-c147-418a-b476-da1eeece047f	2026-09-02 11:28:01.624675+00	2026-09-29 01:45:33.326911+00	\N
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	yellow	/uploads/f34b09d2-efc6-415f-b382-dcf268a1f18c.jpg	100.00	0	\N	\N	0.00	Pcs	t	100	5	5	9c62d9d6-2deb-4813-bc93-53f70288839f	2026-09-02 11:26:43.124102+00	2026-09-29 03:26:25.059429+00	\N
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	red	/uploads/73cffbd5-50c0-4798-94da-331e9d0aaa7d.png	10.00	0	\N	\N	0.00	Pcs	t	15	1	5	bdbe0936-c28b-4852-a2bd-295a35527366	2026-09-10 02:32:33.330225+00	2026-10-28 01:50:35.239647+00	\N
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	bule	/uploads/685d56ff-51dc-4beb-94a4-ad918eba3ad0.jpg	199.99	0	\N	\N	0.00	Pcs	t	15	3	5	ebe835c0-72e8-45c0-9ce7-4fb549f7655d	2026-09-02 11:27:05.38644+00	2026-10-28 01:50:35.239653+00	\N
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Tenant Test Item Updated	\N	175.00	1	Business context integration test	TENANT-TEST-001	0.00	Pcs	t	10	0	5	83018ae5-a14d-41c3-b664-00b9d1b85a51	2026-10-31 03:49:25.661802+00	2026-10-31 03:51:35.143164+00	2026-10-31 03:51:35.141448+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	Bulk Delete Test Item	\N	50.00	1	Bulk delete integration test	BULK-TEST-001	0.00	Pcs	t	5	0	2	ee5e86e1-e1f5-4e57-864c-b0d1d8e2ac36	2026-10-31 03:52:50.059181+00	2026-10-31 03:54:44.979947+00	2026-10-31 03:54:44.978667+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	STAFF DELETE PERMISSION TEST	\N	10.00	1	Temporary security test item	TEST-DELETE-001	0.00	Pcs	t	0	0	5	4a232917-5dc8-42c1-9dd4-852e04e2243d	2026-11-04 06:47:44.982069+00	2026-11-04 06:48:34.692657+00	2026-11-04 06:48:34.687612+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	\N	OWNER DELETE PERMISSION TEST	\N	10.00	1	\N	\N	0.00	Pcs	t	1	0	1	2900972f-d642-4add-be2b-673803b41792	2026-11-04 07:04:07.822116+00	2026-11-04 07:05:06.518196+00	2026-11-04 07:05:06.512096+00
\.


--
-- Data for Name: payments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payments (document_id, user_id, amount, method, payment_date, reference, notes, id, created_at, updated_at, deleted_at) FROM stdin;
5946a59a-1eda-4b8e-ada6-4f1668b3af93	50a8fc69-85dc-4abf-8ee7-4f18ce831212	60000.00	Cash	2026-09-02	\N	\N	5fde8157-5e4c-45ca-b13c-8353d940ba4a	2026-09-02 11:45:26.833895+00	2026-09-02 11:45:26.833907+00	\N
\.


--
-- Data for Name: section_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.section_items (section_id, item_id, sort_order, quantity, id, created_at, updated_at, deleted_at) FROM stdin;
\.


--
-- Data for Name: sections; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.sections (user_id, name, description, is_active, created_by, id, created_at, updated_at, deleted_at) FROM stdin;
50a8fc69-85dc-4abf-8ee7-4f18ce831212	Tenant Test Section Updated	Section update API testing	t	50a8fc69-85dc-4abf-8ee7-4f18ce831212	1ca37c47-c863-46a1-a723-6b944c01782c	2026-11-02 02:08:20.330465+00	2026-11-02 02:10:47.967733+00	2026-11-02 02:10:47.96416+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	Tenant Test Section Updated	Google authentication update test	t	50a8fc69-85dc-4abf-8ee7-4f18ce831212	a5b33ed2-4dee-4625-a9ff-ee96087acb91	2026-11-02 02:35:18.303771+00	2026-11-02 02:37:32.451052+00	2026-11-02 02:37:32.446935+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	Tenant Test Section 2	Testing Google authentication and tenant isolation	t	50a8fc69-85dc-4abf-8ee7-4f18ce831212	f1b1d0bd-64c3-4ae2-aa3a-265d6199385e	2026-11-02 02:46:20.476838+00	2026-11-02 02:46:46.068576+00	2026-11-02 02:46:46.066685+00
50a8fc69-85dc-4abf-8ee7-4f18ce831212	Tenant Test Section	Testing owner and staff section access	t	50a8fc69-85dc-4abf-8ee7-4f18ce831212	8fb61dc7-72af-42cc-a779-254a0b501295	2026-11-03 03:39:46.02135+00	2026-11-03 03:39:46.021429+00	\N
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (firebase_uid, email, display_name, avatar_url, is_active, id, created_at, updated_at, deleted_at) FROM stdin;
dev-user-001	developer@example.com	Dev Business Owner	\N	t	50a8fc69-85dc-4abf-8ee7-4f18ce831212	2026-09-02 11:25:29.412909+00	2026-09-02 11:25:29.412914+00	\N
50a8fc69-85dc-4abf-8ee7-4f18ce831212	dev@example.com	Dev Business Owner	\N	t	da7b6b5c-834f-4457-8966-c7b5271491d5	2026-09-26 03:08:44.841377+00	2026-09-26 03:08:44.841436+00	\N
WX9Sl3BFdES23LjH9iGkEmDxtbx2	aidashboard2026@gmail.com	AI Dashboard	https://lh3.googleusercontent.com/a/ACg8ocIhtYriPRAG02QUyZM3-d6UjHbUx6sWRxTfcjcaL6SnnybpTQ=s96-c	t	fb01e62f-7daa-468a-884c-2dc3963a5e6c	2026-10-30 01:47:55.133324+00	2026-10-30 01:47:55.133337+00	\N
1XxKVYL6OpXXUFi1aKW0OJ0MVpW2	bharathstark1114@gmail.com	BHARATH STARK	https://lh3.googleusercontent.com/a/ACg8ocJZ-gi1emfdLzJsgGRsYuxuI_s8r3Y_gAss3VlgFdF_RHUtkQ=s96-c	t	1559a8c1-f522-4312-9437-3a6356839400	2026-11-03 03:16:14.780951+00	2026-11-03 03:16:14.78097+00	\N
qb9Dm050feRmK7SshP4FOWOnvj03	bharathsalt1114@gmail.com	BHARATH S	https://lh3.googleusercontent.com/a/ACg8ocKpadC6rNrx9a9o4ecdk7HVqJM9863bLr1QpJ8u9HgP1op7_xIo=s96-c	t	53961113-2ceb-4fe8-8f27-75a02e3020dd	2026-11-05 08:46:16.072739+00	2026-11-05 08:46:16.07275+00	\N
\.


--
-- Data for Name: whatsapp_connections; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.whatsapp_connections (user_id, waba_id, phone_number_id, display_phone_number, business_name, access_token_encrypted, token_expires_at, status, is_active, last_verified_at, last_error, id, created_at, updated_at, deleted_at) FROM stdin;
50a8fc69-85dc-4abf-8ee7-4f18ce831212	1110547461435740	1361111893753171	+1 555-641-0201	Test Number	gAAAAABq4BWtcx5cb1sy-kc9f2ONqmujN2HdJkzeafmItcKwdLyEvTIyrxVOIdTPnQTd2cywn2gepoSi1vezpP9VR4zK3IdfpY4T7bIYUJsFFbaJPM8iin7LfvhxR1ZKej1ClToCI8z_6oQoLF52pFGclBSSFwJAvaXQI5lkqaZ6e1wJZndvti2xvxQ6zfvOuv4GpOCqu6GNFBIkzm206GYpv9EayOh6GwjjAOXTzUZk5Zf2oLl4qqp5WJtsfgc8YK1DXzpCEQT2JLaRqqpGV-cG1u6w1cHaD91T37jQcrcFaOxPU6YYEDfF-4EfvXKJB8ka1mDHtzQq_VRlRA4PmfHGW63c_kOIRnP0S7Nzh6Pg1bSddTyOsjReipNEiVSPEakA4yTe6HIlT_EDZi4B5EVbRjooJ98ApT4sphc8lSCfTQU0mXceSOVnlf2Ip-aAREXoGT24XJ1vnV9CtA4CsgbG8QKPF72EBw==	\N	active	t	\N	\N	3da60044-c64b-4ff0-a415-a3e85b79ad57	2026-10-12 02:28:26.813887+00	2026-10-27 03:08:29.174683+00	\N
\.


--
-- Data for Name: whatsapp_messages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.whatsapp_messages (connection_id, meta_message_id, direction, sender_phone, recipient_phone, message_type, message_text, status, error_details, message_timestamp, id, created_at, updated_at, deleted_at) FROM stdin;
3da60044-c64b-4ff0-a415-a3e85b79ad57	wamid.HBgMOTE5OTQ0MjYzNDY3FQIAEhgWM0VCMDU3OEEyMDhDMzRFMDk1MjkzMQA=	inbound	919944263467	15556410201	text	Webhook DB test	received	\N	2026-10-21 12:44:54+00	29f9fc5c-9826-45ef-9429-d79e688af806	2026-10-21 12:45:15.998005+00	2026-10-21 12:45:15.998057+00	\N
3da60044-c64b-4ff0-a415-a3e85b79ad57	wamid.HBgMOTE5OTQ0MjYzNDY3FQIAERgSMjQ5NzNGMkUzMzgwRkU4NDc3AA==	outbound	+1 555-641-0201	919944263467	text	Smart Estimate outgoing database test	delivered	\N	2026-10-21 12:56:18.089789+00	f77ffaae-4010-4967-be99-f20c0087e15c	2026-10-21 12:56:18.09479+00	2026-10-21 12:56:20.734941+00	\N
3da60044-c64b-4ff0-a415-a3e85b79ad57	wamid.HBgMOTE5OTQ0MjYzNDY3FQIAERgSNUNDOTE5MjU3OUFGODZCM0JGAA==	outbound	+1 555-641-0201	919944263467	text	Test message from Smart Estimate	submitted	\N	2026-10-24 02:32:44.024362+00	eda46aa9-893a-4847-ac53-e93c35dec7c4	2026-10-24 02:32:44.02863+00	2026-10-24 02:32:44.028639+00	\N
3da60044-c64b-4ff0-a415-a3e85b79ad57	wamid.HBgMOTE5OTQ0MjYzNDY3FQIAERgSRkQ0NTQ4OUFGOTcyQzUyOTEzAA==	outbound	+1 555-641-0201	919944263467	text	Test message from Smart Estimate	submitted	\N	2026-10-24 02:38:01.190943+00	1d0bb984-3b57-4624-9d5e-c217c422d55a	2026-10-24 02:38:01.207433+00	2026-10-24 02:38:01.207515+00	\N
3da60044-c64b-4ff0-a415-a3e85b79ad57	wamid.HBgMOTE5OTQ0MjYzNDY3FQIAERgSRUJBRTUxQzExQzY5OTU0M0I3AA==	outbound	+1 555-641-0201	919944263467	text	Test message from Smart Estimate	submitted	\N	2026-10-24 02:40:11.590017+00	b617d399-cb16-4e70-81d3-fdfc54429d38	2026-10-24 02:40:11.600875+00	2026-10-24 02:40:11.600976+00	\N
3da60044-c64b-4ff0-a415-a3e85b79ad57	wamid.HBgMOTE5OTQ0MjYzNDY3FQIAERgSRDE4OEYzNEY4Qjc3Qzg5OTJEAA==	outbound	+1 555-641-0201	919944263467	text	Hello arun,\n\nSpecial Offer\n\nWe have a special offer available for you.\n\nPlease contact us if you are interested.\n\nThank you.	submitted	\N	2026-10-27 03:08:48.486646+00	235a8cdd-f5cb-47e3-93cf-e8ac215a8098	2026-10-27 03:08:48.491454+00	2026-10-27 03:08:48.491462+00	\N
3da60044-c64b-4ff0-a415-a3e85b79ad57	wamid.HBgMOTE5OTQ0MjYzNDY3FQIAERgSN0FFNzRDRDM5RTkyMEMzQkIyAA==	outbound	+1 555-641-0201	919944263467	text	Hello arun,\n\nSpecial Offer\n\nWe have a special offer available for you.\n\nPlease contact us if you are interested.\n\nThank you.	submitted	\N	2026-10-27 03:09:02.615606+00	aba65744-1a02-476c-a807-0b4c49273a25	2026-10-27 03:09:02.621269+00	2026-10-27 03:09:02.621285+00	\N
3da60044-c64b-4ff0-a415-a3e85b79ad57	wamid.HBgMOTE5OTQ0MjYzNDY3FQIAERgSQ0VENEM3RTVCOTk2RTQwN0VBAA==	outbound	+1 555-641-0201	919944263467	image	Hello arun,\r\n\r\nSpecial Offer\r\n\r\nWe have a special offer available for you.\r\n\r\nPlease contact us if you are interested.\r\n\r\nThank you.	submitted	\N	2026-10-27 03:19:30.982762+00	d5ac8ed3-92ca-4e37-91e2-e00f5bbf40d7	2026-10-27 03:19:31.005751+00	2026-10-27 03:19:31.005765+00	\N
3da60044-c64b-4ff0-a415-a3e85b79ad57	wamid.HBgMOTE5OTQ0MjYzNDY3FQIAERgSMTIxN0ZCNTY0REUyNkQ1RkJCAA==	outbound	+1 555-641-0201	919944263467	image	Hello arun,\r\n\r\nSpecial Offer\r\n\r\nWe have a special offer available for you.\r\n\r\nPlease contact us if you are interested.\r\n\r\nThank you.	submitted	\N	2026-10-27 03:22:41.988225+00	6cf8d040-f06f-4b93-8f62-c4ba9ba5d7c8	2026-10-27 03:22:41.995237+00	2026-10-27 03:22:41.99525+00	\N
3da60044-c64b-4ff0-a415-a3e85b79ad57	wamid.HBgMOTE5OTQ0MjYzNDY3FQIAERgSRDc5NDgxMjc2MzU4NkJEQjI1AA==	outbound	+1 555-641-0201	919944263467	image	Hello arun,\r\n\r\nSpecial Offer\r\n\r\nWe have a special offer available for you.\r\n\r\nPlease contact us if you are interested.\r\n\r\nThank you.	submitted	\N	2026-10-27 03:24:26.832364+00	8d3233dc-a35e-4dc8-a26f-e2b3f5224db1	2026-10-27 03:24:26.834164+00	2026-10-27 03:24:26.834174+00	\N
3da60044-c64b-4ff0-a415-a3e85b79ad57	wamid.HBgMOTE5OTQ0MjYzNDY3FQIAERgSMjM2NjUwMkEzNDkwNDc4RTc4AA==	outbound	+1 555-641-0201	919944263467	image	Hello arun,\r\n\r\nSpecial Offer\r\n\r\nWe have a special offer available for you.\r\n\r\nPlease contact us if you are interested.\r\n\r\nThank you.	submitted	\N	2026-10-27 03:29:03.134078+00	a85e4516-8ccf-47d1-beeb-fe05892eba99	2026-10-27 03:29:03.142845+00	2026-10-27 03:29:03.142857+00	\N
3da60044-c64b-4ff0-a415-a3e85b79ad57	wamid.HBgMOTE5OTQ0MjYzNDY3FQIAERgSQUU5RkREQjhBQkUxQ0JCN0M5AA==	outbound	+1 555-641-0201	919944263467	image	Hello arun,\r\n\r\nSpecial Offer\r\n\r\nWe have a special offer available for you.\r\n\r\nPlease contact us if you are interested.\r\n\r\nThank you.	submitted	\N	2026-10-27 03:29:50.446941+00	638bf130-ffee-461d-bc94-97585a94e765	2026-10-27 03:29:50.449203+00	2026-10-27 03:29:50.449218+00	\N
\.


--
-- Name: alembic_version alembic_version_pkc; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.alembic_version
    ADD CONSTRAINT alembic_version_pkc PRIMARY KEY (version_num);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: business_memberships business_memberships_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.business_memberships
    ADD CONSTRAINT business_memberships_pkey PRIMARY KEY (id);


--
-- Name: business_profiles business_profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.business_profiles
    ADD CONSTRAINT business_profiles_pkey PRIMARY KEY (id);


--
-- Name: business_profiles business_profiles_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.business_profiles
    ADD CONSTRAINT business_profiles_user_id_key UNIQUE (user_id);


--
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- Name: clients clients_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.clients
    ADD CONSTRAINT clients_pkey PRIMARY KEY (id);


--
-- Name: document_columns document_columns_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.document_columns
    ADD CONSTRAINT document_columns_pkey PRIMARY KEY (id);


--
-- Name: document_rows document_rows_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.document_rows
    ADD CONSTRAINT document_rows_pkey PRIMARY KEY (id);


--
-- Name: document_tables document_tables_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.document_tables
    ADD CONSTRAINT document_tables_pkey PRIMARY KEY (id);


--
-- Name: documents documents_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.documents
    ADD CONSTRAINT documents_pkey PRIMARY KEY (id);


--
-- Name: items items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.items
    ADD CONSTRAINT items_pkey PRIMARY KEY (id);


--
-- Name: payments payments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (id);


--
-- Name: section_items section_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.section_items
    ADD CONSTRAINT section_items_pkey PRIMARY KEY (id);


--
-- Name: sections sections_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sections
    ADD CONSTRAINT sections_pkey PRIMARY KEY (id);


--
-- Name: section_items uq_section_item; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.section_items
    ADD CONSTRAINT uq_section_item UNIQUE (section_id, item_id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: whatsapp_connections whatsapp_connections_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.whatsapp_connections
    ADD CONSTRAINT whatsapp_connections_pkey PRIMARY KEY (id);


--
-- Name: whatsapp_messages whatsapp_messages_meta_message_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.whatsapp_messages
    ADD CONSTRAINT whatsapp_messages_meta_message_id_key UNIQUE (meta_message_id);


--
-- Name: whatsapp_messages whatsapp_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.whatsapp_messages
    ADD CONSTRAINT whatsapp_messages_pkey PRIMARY KEY (id);


--
-- Name: ix_audit_logs_action; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_audit_logs_action ON public.audit_logs USING btree (action);


--
-- Name: ix_audit_logs_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_audit_logs_user_id ON public.audit_logs USING btree (user_id);


--
-- Name: ix_business_memberships_member_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_business_memberships_member_user_id ON public.business_memberships USING btree (member_user_id);


--
-- Name: ix_business_memberships_owner_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_business_memberships_owner_user_id ON public.business_memberships USING btree (owner_user_id);


--
-- Name: ix_categories_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_categories_user_id ON public.categories USING btree (user_id);


--
-- Name: ix_clients_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_clients_email ON public.clients USING btree (email);


--
-- Name: ix_clients_gst_number; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_clients_gst_number ON public.clients USING btree (gst_number);


--
-- Name: ix_clients_name; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_clients_name ON public.clients USING btree (name);


--
-- Name: ix_clients_phone; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_clients_phone ON public.clients USING btree (phone);


--
-- Name: ix_clients_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_clients_user_id ON public.clients USING btree (user_id);


--
-- Name: ix_document_columns_table_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_document_columns_table_id ON public.document_columns USING btree (table_id);


--
-- Name: ix_document_rows_table_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_document_rows_table_id ON public.document_rows USING btree (table_id);


--
-- Name: ix_document_tables_document_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_document_tables_document_id ON public.document_tables USING btree (document_id);


--
-- Name: ix_documents_document_number; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_documents_document_number ON public.documents USING btree (document_number);


--
-- Name: ix_documents_document_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_documents_document_type ON public.documents USING btree (document_type);


--
-- Name: ix_documents_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_documents_user_id ON public.documents USING btree (user_id);


--
-- Name: ix_items_name; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_items_name ON public.items USING btree (name);


--
-- Name: ix_items_sku; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_items_sku ON public.items USING btree (sku);


--
-- Name: ix_items_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_items_user_id ON public.items USING btree (user_id);


--
-- Name: ix_payments_document_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_payments_document_id ON public.payments USING btree (document_id);


--
-- Name: ix_payments_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_payments_user_id ON public.payments USING btree (user_id);


--
-- Name: ix_section_items_item_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_section_items_item_id ON public.section_items USING btree (item_id);


--
-- Name: ix_section_items_section_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_section_items_section_id ON public.section_items USING btree (section_id);


--
-- Name: ix_sections_name; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_sections_name ON public.sections USING btree (name);


--
-- Name: ix_sections_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_sections_user_id ON public.sections USING btree (user_id);


--
-- Name: ix_users_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_users_email ON public.users USING btree (email);


--
-- Name: ix_users_firebase_uid; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_users_firebase_uid ON public.users USING btree (firebase_uid);


--
-- Name: ix_whatsapp_connections_phone_number_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_whatsapp_connections_phone_number_id ON public.whatsapp_connections USING btree (phone_number_id);


--
-- Name: ix_whatsapp_connections_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_whatsapp_connections_user_id ON public.whatsapp_connections USING btree (user_id);


--
-- Name: ix_whatsapp_messages_connection_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_whatsapp_messages_connection_id ON public.whatsapp_messages USING btree (connection_id);


--
-- Name: ix_whatsapp_messages_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_whatsapp_messages_status ON public.whatsapp_messages USING btree (status);


--
-- Name: uq_business_membership_pending_owner_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_business_membership_pending_owner_email ON public.business_memberships USING btree (owner_user_id, invited_email) WHERE (((status)::text = 'pending'::text) AND (deleted_at IS NULL));


--
-- Name: uq_business_memberships_one_active_member; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_business_memberships_one_active_member ON public.business_memberships USING btree (member_user_id) WHERE (((status)::text = 'active'::text) AND (member_user_id IS NOT NULL) AND (deleted_at IS NULL));


--
-- Name: audit_logs audit_logs_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: business_memberships business_memberships_member_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.business_memberships
    ADD CONSTRAINT business_memberships_member_user_id_fkey FOREIGN KEY (member_user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: business_memberships business_memberships_owner_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.business_memberships
    ADD CONSTRAINT business_memberships_owner_user_id_fkey FOREIGN KEY (owner_user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: business_profiles business_profiles_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.business_profiles
    ADD CONSTRAINT business_profiles_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: categories categories_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: clients clients_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.clients
    ADD CONSTRAINT clients_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: document_columns document_columns_table_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.document_columns
    ADD CONSTRAINT document_columns_table_id_fkey FOREIGN KEY (table_id) REFERENCES public.document_tables(id) ON DELETE CASCADE;


--
-- Name: document_rows document_rows_item_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.document_rows
    ADD CONSTRAINT document_rows_item_id_fkey FOREIGN KEY (item_id) REFERENCES public.items(id) ON DELETE SET NULL;


--
-- Name: document_rows document_rows_table_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.document_rows
    ADD CONSTRAINT document_rows_table_id_fkey FOREIGN KEY (table_id) REFERENCES public.document_tables(id) ON DELETE CASCADE;


--
-- Name: document_tables document_tables_document_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.document_tables
    ADD CONSTRAINT document_tables_document_id_fkey FOREIGN KEY (document_id) REFERENCES public.documents(id) ON DELETE CASCADE;


--
-- Name: documents documents_client_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.documents
    ADD CONSTRAINT documents_client_id_fkey FOREIGN KEY (client_id) REFERENCES public.clients(id) ON DELETE SET NULL;


--
-- Name: documents documents_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.documents
    ADD CONSTRAINT documents_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: items items_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.items
    ADD CONSTRAINT items_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL;


--
-- Name: items items_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.items
    ADD CONSTRAINT items_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: payments payments_document_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_document_id_fkey FOREIGN KEY (document_id) REFERENCES public.documents(id) ON DELETE CASCADE;


--
-- Name: payments payments_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: section_items section_items_item_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.section_items
    ADD CONSTRAINT section_items_item_id_fkey FOREIGN KEY (item_id) REFERENCES public.items(id) ON DELETE CASCADE;


--
-- Name: section_items section_items_section_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.section_items
    ADD CONSTRAINT section_items_section_id_fkey FOREIGN KEY (section_id) REFERENCES public.sections(id) ON DELETE CASCADE;


--
-- Name: sections sections_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sections
    ADD CONSTRAINT sections_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: sections sections_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sections
    ADD CONSTRAINT sections_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: whatsapp_connections whatsapp_connections_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.whatsapp_connections
    ADD CONSTRAINT whatsapp_connections_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: whatsapp_messages whatsapp_messages_connection_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.whatsapp_messages
    ADD CONSTRAINT whatsapp_messages_connection_id_fkey FOREIGN KEY (connection_id) REFERENCES public.whatsapp_connections(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict nh2JmCt0f1G7wAUTsigCNnFgytBVCBFBTAIWjW7vnKl7rjK71xhWQ6JInuHrtir

