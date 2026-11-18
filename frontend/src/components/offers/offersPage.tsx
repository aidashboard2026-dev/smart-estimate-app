import React, { useEffect, useMemo, useState } from 'react';
import {
    Tag,
    Users,
    Phone,
    X,
    Plus,
    MessageCircle,
    FileText,
    Calendar,
    Percent,
    Send,
    ArrowLeft,
    FileDown,
    Image as ImageIcon,
    ExternalLink,
} from 'lucide-react';
import { toast } from 'sonner';

import { useUIStore } from '../../stores/uiStore';
import { useDocumentStore } from '../../stores/documentStore';

import { clientService } from '../../services/clientService';
import { documentService } from '../../services/documentService';

import { Client } from '../../types/client';
import { whatsappService } from '../../services/whatsappService';
import { PdfPreviewModal } from '../pdf/PdfPreviewModal';

export const OffersPage: React.FC = () => {
    const {
        selectedClientIds,
        setSelectedClientIds,
        clearSelectedClients,
        setActiveTab,
    } = useUIStore();

    const {
        documents,
        setDocuments,
        setActiveDocument,
    } = useDocumentStore();

    // ============================================================
    // CLIENT STATE
    // ============================================================

    const [selectedClients, setSelectedClients] = useState<Client[]>(
        []
    );

    const [clientsLoading, setClientsLoading] =
        useState(false);

    // ============================================================
    // OFFER STATE
    // ============================================================

    const [offerTitle, setOfferTitle] = useState('');

    const [offerDescription, setOfferDescription] =
        useState('');

    const [discount, setDiscount] = useState('');

    const [validUntil, setValidUntil] =
        useState('');

    // ============================================================
    // WHATSAPP MESSAGE
    // ============================================================

    const [message, setMessage] = useState('');

    // ============================================================
    // BANNER IMAGE
    // ============================================================

    const [bannerFile, setBannerFile] = useState<File | null>(null);
    const [bannerPreview, setBannerPreview] = useState<string>('');

    const [bannerImage, setBannerImage] = useState<string>('');

    // ============================================================
    // DOCUMENT / PDF STATE
    // ============================================================

    const [creatingOffer, setCreatingOffer] =
        useState(false);

    const [pdfModalOpen, setPdfModalOpen] =
        useState(false);

    const [createdOfferId, setCreatedOfferId] =
        useState<string | null>(null);

    // ============================================================
    // SELECTED COUNT
    // ============================================================

    const selectedCount =
        selectedClientIds.length;

    // ============================================================
    // LOAD SELECTED CLIENTS
    // ============================================================

    useEffect(() => {
        let cancelled = false;

        const loadSelectedClients = async () => {
            if (selectedClientIds.length === 0) {
                setSelectedClients([]);
                return;
            }

            setClientsLoading(true);

            try {
                const allClients =
                    await clientService.listClients('');

                if (cancelled) {
                    return;
                }

                const selected =
                    allClients.filter((client) =>
                        selectedClientIds.includes(client.id)
                    );

                setSelectedClients(selected);

                // Remove stale client IDs.
                const validIds =
                    selected.map((client) => client.id);

                if (
                    validIds.length !==
                    selectedClientIds.length
                ) {
                    setSelectedClientIds(validIds);
                }
            } catch (error) {
                console.error(
                    'Failed to load selected clients:',
                    error
                );

                if (!cancelled) {
                    toast.error(
                        'Failed to load selected clients'
                    );
                }
            } finally {
                if (!cancelled) {
                    setClientsLoading(false);
                }
            }
        };

        void loadSelectedClients();

        return () => {
            cancelled = true;
        };
    }, [
        selectedClientIds,
        setSelectedClientIds,
    ]);

    // ============================================================
    // BUILD OFFER MESSAGE
    // ============================================================

    const buildOfferMessage = (
        client: Client
    ) => {
        const clientName =
            client.name?.trim() || 'there';

        const title =
            offerTitle.trim() ||
            'Special Offer';

        const description =
            offerDescription.trim() ||
            'We have a special offer available for you.';

        const discountText =
            discount.trim()
                ? `\nDiscount: ${discount.trim()}%`
                : '';

        const validityText =
            validUntil
                ? `\nValid until: ${validUntil}`
                : '';

        return `Hello ${clientName},

${title}

${description}${discountText}${validityText}

Please contact us if you are interested.

Thank you.`;
    };

    // ============================================================
    // GENERATED MESSAGE
    // ============================================================

    const generatedMessage =
        useMemo(() => {
            if (
                selectedClients.length === 0
            ) {
                return '';
            }

            return buildOfferMessage(
                selectedClients[0]
            );
        }, [
            selectedClients,
            offerTitle,
            offerDescription,
            discount,
            validUntil,
        ]);

    // ============================================================
    // GENERATE MESSAGE
    // ============================================================

    const handleGenerateMessage = () => {
        if (
            selectedClients.length === 0
        ) {
            toast.error(
                'Please select at least one client'
            );

            return;
        }

        setMessage(
            generatedMessage
        );

        toast.success(
            'WhatsApp message generated'
        );
    };

    // ============================================================
    // PHONE NORMALIZER
    // ============================================================

    const normalizeWhatsAppPhone = (
        phone: string
    ) => {
        const cleaned =
            phone.replace(/\D/g, '');

        if (!cleaned) {
            return null;
        }

        // India 10-digit number.
        if (cleaned.length === 10) {
            return `91${cleaned}`;
        }

        return cleaned;
    };

    // ============================================================
    // PERSONALIZE MESSAGE
    // ============================================================

    const getPersonalizedMessage = (
        client: Client
    ) => {
        const text = message.trim();

        if (!text) {
            return '';
        }

        return text.replace(
            /\{name\}/gi,
            client.name?.trim() || 'there'
        );
    };

    // ============================================================
    // SEND WHATSAPP TO ONE CLIENT
    // ============================================================


    const handleSendEditedMessage = async (client: Client) => {
        if (!client.phone?.trim()) {
            toast.error(`${client.name} does not have a phone number`);
            return;
        }

        const phone = normalizeWhatsAppPhone(client.phone);

        if (!phone) {
            toast.error(`Invalid phone number for ${client.name}`);
            return;
        }

        const text = getPersonalizedMessage(client);

        if (!text.trim()) {
            toast.error('Please type a WhatsApp message');
            return;
        }

        if (bannerFile && text.length > 1024) {
            toast.error(
                'Image caption must be 1024 characters or fewer.'
            );
            return;
        }

        try {
            const connections = await whatsappService.listConnections();

            console.log('WHATSAPP CONNECTIONS:', connections);

            const connection = connections.find(
                (item) => item.is_active && item.status === 'active'
            );

            if (!connection) {
                toast.error('No active WhatsApp connection found.');
                return;
            }

            if (bannerFile) {
                await whatsappService.sendImageMessage(
                    connection.id,
                    phone,
                    bannerFile,
                    text
                );
            } else {
                await whatsappService.sendTextMessage(
                    connection.id,
                    phone,
                    text
                );
            }

            toast.success(`WhatsApp message sent to ${client.name}`);
        } catch (error) {
            console.error('WhatsApp send failed:', error);
            toast.error(`Could not send WhatsApp message to ${client.name}`);
        }
    };


    // ============================================================
    // SEND TO ALL SELECTED CLIENTS
    // ============================================================


    const handleSendToAllClients = async () => {
        if (selectedClients.length === 0) {
            toast.error('Please select at least one client');
            return;
        }

        if (!message.trim()) {
            toast.error('Please type a WhatsApp message');
            return;
        }

        if (bannerFile && message.trim().length > 1024) {
            toast.error('Image caption must be 1024 characters or fewer.');
            return;
        }

        const validClients = selectedClients.filter(
            (client) =>
                client.phone?.trim() &&
                normalizeWhatsAppPhone(client.phone)
        );

        if (validClients.length === 0) {
            toast.error('No selected clients have valid phone numbers');
            return;
        }

        try {
            const connections = await whatsappService.listConnections();

            console.log('WHATSAPP CONNECTIONS:', connections);
            
            const connection = connections.find(
                (item) => item.is_active && item.status === 'active'
            );

            if (!connection) {
                toast.error('No active WhatsApp connection found.');
                return;
            }

            let sentCount = 0;
            let failedCount = 0;

            for (const client of validClients) {
                try {
                    const phone = normalizeWhatsAppPhone(client.phone!);
                    const personalizedMessage = getPersonalizedMessage(client);

                    if (!phone || !personalizedMessage.trim()) {
                        failedCount++;
                        continue;
                    }

                    if (bannerFile) {
                        await whatsappService.sendImageMessage(
                            connection.id,
                            phone,
                            bannerFile,
                            personalizedMessage
                        );
                    } else {
                        await whatsappService.sendTextMessage(
                            connection.id,
                            phone,
                            personalizedMessage
                        );
                    }

                    sentCount++;
                } catch (error) {
                    console.error(
                        `WhatsApp send failed for ${client.name}:`,
                        error
                    );
                    failedCount++;
                }
            }

            const skippedCount = selectedClients.length - validClients.length;

            if (sentCount > 0) {
                toast.success(
                    `Sent: ${sentCount}. Failed: ${failedCount}. Invalid phone numbers: ${skippedCount}.`
                );
            } else {
                toast.error(
                    `No messages sent. Failed: ${failedCount}. Invalid phone numbers: ${skippedCount}.`
                );
            }
        } catch (error) {
            console.error('WhatsApp bulk send failed:', error);
            toast.error('Could not send messages. Check your WhatsApp connection.');
        }
    };


    // ============================================================
    // REMOVE CLIENT
    // ============================================================

    const handleRemoveClient = (
        clientId: string
    ) => {
        const remainingIds =
            selectedClientIds.filter(
                (id) => id !== clientId
            );

        setSelectedClientIds(
            remainingIds
        );

        setSelectedClients(
            (current) =>
                current.filter(
                    (client) =>
                        client.id !== clientId
                )
        );
    };

    // ============================================================
    // CLEAR CLIENTS
    // ============================================================

    const handleClearClients = () => {
        clearSelectedClients();

        setSelectedClients([]);

        setMessage('');

        toast.success(
            'Selected clients cleared'
        );
    };

    // ============================================================
    // BACK TO CLIENTS
    // ============================================================

    const handleBackToClients = () => {
        setActiveTab('clients');
    };

    // ============================================================
    // CREATE OFFER DOCUMENT
    // ============================================================

    const handleCreateOffer = async () => {
        if (
            selectedClients.length === 0
        ) {
            toast.error(
                'Please select at least one client'
            );

            return;
        }

        /*
         * PDF/document currently belongs to the first
         * selected client.
         *
         * WhatsApp sending supports all selected clients.
         */
        const client =
            selectedClients[0];

        if (!offerTitle.trim()) {
            toast.error(
                'Please enter an offer title'
            );

            return;
        }

        setCreatingOffer(true);

        try {
            const discountValue =
                Number(discount);

            const safeDiscount =
                Number.isFinite(
                    discountValue
                )
                    ? Math.max(
                        0,
                        Math.min(
                            100,
                            discountValue
                        )
                    )
                    : 0;

            // --------------------------------------------------------
            // CREATE NORMAL DOCUMENT
            // --------------------------------------------------------

            const document =
                await documentService.createDocument(
                    'Quotation',
                    offerTitle.trim(),
                    client.id
                );

            // --------------------------------------------------------
            // SAVE OFFER-SPECIFIC DATA
            // --------------------------------------------------------

            const updatedDocument =
                await documentService.updateDocument(
                    document.id,
                    {
                        title:
                            offerTitle.trim(),

                        client_id:
                            client.id,

                        discount_amount:
                            safeDiscount,

                        discount_type:
                            'percentage',

                        notes:
                            offerDescription.trim() ||
                            undefined,

                        metadata_json: {
                            ...(document.metadata_json ?? {}),

                            document_purpose:
                                'offer',

                            offer: {
                                title:
                                    offerTitle.trim(),

                                description:
                                    offerDescription.trim(),

                                discount:
                                    safeDiscount,

                                discount_type:
                                    'percentage',

                                valid_until:
                                    validUntil ||
                                    null,

                                banner_image:
                                    bannerImage.trim() ||
                                    null,

                                whatsapp_message:
                                    message.trim() ||
                                    buildOfferMessage(
                                        client
                                    ),
                            },
                        },
                    }
                );

            // --------------------------------------------------------
            // UPDATE ZUSTAND
            // --------------------------------------------------------

            const existingIndex =
                documents.findIndex(
                    (item) =>
                        item.id ===
                        updatedDocument.id
                );

            if (
                existingIndex >= 0
            ) {
                const nextDocuments =
                    [...documents];

                nextDocuments[
                    existingIndex
                ] = updatedDocument;

                setDocuments(
                    nextDocuments
                );
            } else {
                setDocuments([
                    updatedDocument,
                    ...documents,
                ]);
            }

            setActiveDocument(
                updatedDocument
            );

            setCreatedOfferId(
                updatedDocument.id
            );

            toast.success(
                `Offer ${updatedDocument.document_number} created`
            );

            // --------------------------------------------------------
            // OPEN PDF PREVIEW
            // --------------------------------------------------------

            setPdfModalOpen(true);

        } catch (error) {
            console.error(
                'Failed to create offer:',
                error
            );

            toast.error(
                'Failed to create offer'
            );
        } finally {
            setCreatingOffer(false);
        }
    };
    const handleBannerUpload = (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        // Validate file type
        if (!file.type.startsWith('image/')) {
            toast.error('Please select an image file');
            return;
        }

        // Validate file size - 5 MB
        const maxSize = 5 * 1024 * 1024;

        if (file.size > maxSize) {
            toast.error('Image size must be less than 5 MB');
            return;
        }

        setBannerFile(file);

        const previewUrl = URL.createObjectURL(file);

        setBannerPreview(previewUrl);

        // Keep the preview URL for the current offer.
        setBannerImage(previewUrl);
    };
    // ============================================================
    // NO CLIENT SELECTED
    // ============================================================

    if (
        selectedCount === 0
    ) {
        return (
            <div className="flex-1 overflow-y-auto p-6">
                <div className="flex min-h-[calc(100vh-120px)] items-center justify-center">

                    <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center">

                        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-800">
                            <Users className="h-7 w-7 text-slate-500" />
                        </div>

                        <h2 className="text-lg font-semibold text-slate-100">
                            No clients selected
                        </h2>

                        <p className="mt-2 text-sm leading-relaxed text-slate-500">
                            Go to the Clients page and select
                            one or more clients before creating
                            an offer.
                        </p>

                        <button
                            type="button"
                            onClick={
                                handleBackToClients
                            }
                            className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white transition hover:bg-indigo-500"
                        >
                            <Users className="h-4 w-4" />
                            Select Clients
                        </button>

                    </div>
                </div>
            </div>
        );
    }

    // ============================================================
    // MAIN PAGE
    // ============================================================

    return (
        <div className="flex-1 overflow-y-auto p-6">

            <div className="mx-auto max-w-7xl space-y-6">

                {/* ======================================================
                    HEADER
                ====================================================== */}

                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">

                    <div>
                        <div className="flex items-center gap-2">

                            <Tag className="h-5 w-5 text-amber-400" />

                            <h2 className="text-xl font-bold text-slate-100">
                                Offers
                            </h2>

                        </div>

                        <p className="mt-1 text-xs text-slate-400">
                            Create professional offers and
                            send personalized messages to
                            your clients.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={
                            handleBackToClients
                        }
                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs text-slate-300 transition hover:bg-slate-800"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to Clients
                    </button>

                </div>

                {/* ======================================================
                    CONTENT
                ====================================================== */}

                <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

                    {/* ====================================================
                        CLIENTS
                    ==================================================== */}

                    <div className="space-y-4 xl:col-span-1">

                        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">

                            <div className="mb-4 flex items-center justify-between">

                                <div>
                                    <div className="flex items-center gap-2">

                                        <Users className="h-4 w-4 text-indigo-400" />

                                        <h3 className="text-sm font-semibold text-slate-100">
                                            Selected Clients
                                        </h3>

                                    </div>

                                    <p className="mt-1 text-[10px] text-slate-500">
                                        {selectedCount}{' '}
                                        {selectedCount === 1
                                            ? 'client'
                                            : 'clients'}{' '}
                                        selected
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={
                                        handleClearClients
                                    }
                                    className="text-[10px] text-slate-500 transition hover:text-rose-400"
                                >
                                    Clear all
                                </button>

                            </div>

                            {clientsLoading ? (
                                <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-5 text-center">

                                    <div className="mx-auto h-5 w-5 animate-spin rounded-full border-2 border-slate-700 border-t-indigo-500" />

                                    <p className="mt-3 text-xs text-slate-500">
                                        Loading clients...
                                    </p>

                                </div>
                            ) : (
                                <div className="space-y-3">

                                    {selectedClients.map(
                                        (client) => (
                                            <div
                                                key={client.id}
                                                className="rounded-xl border border-slate-800 bg-slate-950/70 p-3"
                                            >

                                                <div className="flex items-start gap-3">

                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-indigo-500/20 bg-indigo-600/15">
                                                        <Users className="h-4 w-4 text-indigo-400" />
                                                    </div>

                                                    <div className="min-w-0 flex-1">

                                                        <p className="truncate text-xs font-medium text-slate-200">
                                                            {client.name}
                                                        </p>

                                                        <div className="mt-1 flex items-center gap-1.5">

                                                            <Phone className="h-3 w-3 text-slate-500" />

                                                            <p className="truncate text-[10px] text-slate-500">
                                                                {client.phone ||
                                                                    'No phone number'}
                                                            </p>

                                                        </div>

                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleRemoveClient(
                                                                client.id
                                                            )
                                                        }
                                                        className="shrink-0 rounded-md p-1 text-slate-600 transition hover:bg-slate-800 hover:text-rose-400"
                                                        title="Remove client"
                                                    >
                                                        <X className="h-3.5 w-3.5" />
                                                    </button>

                                                </div>

                                                {/* Individual WhatsApp */}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleSendEditedMessage(
                                                            client
                                                        )
                                                    }
                                                    disabled={
                                                        !client.phone ||
                                                        !message.trim()
                                                    }
                                                    className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 text-xs font-medium text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    <Send className="h-4 w-4" />
                                                    Send WhatsApp
                                                </button>

                                            </div>
                                        )
                                    )}

                                </div>
                            )}

                        </div>
                    </div>

                    {/* ====================================================
                        OFFER DETAILS
                    ==================================================== */}

                    <div className="space-y-6 xl:col-span-2">

                        {/* ==================================================
                            OFFER DETAILS
                        ================================================== */}

                        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">

                            <div className="mb-5">

                                <div className="flex items-center gap-2">

                                    <FileText className="h-4 w-4 text-indigo-400" />

                                    <h3 className="text-sm font-semibold text-slate-100">
                                        Offer Details
                                    </h3>

                                </div>

                                <p className="mt-1 text-[10px] text-slate-500">
                                    Enter the information for this
                                    offer document.
                                </p>

                            </div>

                            {/* TITLE */}

                            <div>
                                <label className="mb-1.5 block text-[11px] text-slate-400">
                                    Offer Title
                                </label>

                                <input
                                    type="text"
                                    value={offerTitle}
                                    onChange={(event) =>
                                        setOfferTitle(
                                            event.target.value
                                        )
                                    }
                                    placeholder="Example: Festival Special Offer"
                                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2.5 text-xs text-white outline-none transition focus:border-indigo-500"
                                />
                            </div>

                            {/* DESCRIPTION */}

                            <div className="mt-4">

                                <label className="mb-1.5 block text-[11px] text-slate-400">
                                    Offer Description
                                </label>

                                <textarea
                                    value={offerDescription}
                                    onChange={(event) =>
                                        setOfferDescription(
                                            event.target.value
                                        )
                                    }
                                    placeholder="Describe the offer..."
                                    rows={4}
                                    className="w-full resize-none rounded-lg border border-slate-800 bg-slate-950 px-3 py-2.5 text-xs leading-relaxed text-white outline-none transition focus:border-indigo-500"
                                />

                            </div>

                            {/* DISCOUNT + VALID UNTIL */}

                            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">

                                <div>

                                    <label className="mb-1.5 block text-[11px] text-slate-400">
                                        Discount
                                    </label>

                                    <div className="relative">

                                        <input
                                            type="number"
                                            min="0"
                                            max="100"
                                            value={discount}
                                            onChange={(event) =>
                                                setDiscount(
                                                    event.target.value
                                                )
                                            }
                                            placeholder="10"
                                            className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2.5 pr-9 text-xs text-white outline-none transition focus:border-indigo-500"
                                        />

                                        <Percent className="absolute right-3 top-2.5 h-3.5 w-3.5 text-slate-600" />

                                    </div>

                                </div>

                                <div>

                                    <label className="mb-1.5 block text-[11px] text-slate-400">
                                        Valid Until
                                    </label>

                                    <div className="relative">

                                        <input
                                            type="date"
                                            value={validUntil}
                                            onChange={(event) =>
                                                setValidUntil(
                                                    event.target.value
                                                )
                                            }
                                            className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2.5 pr-9 text-xs text-white outline-none transition focus:border-indigo-500"
                                        />

                                        <Calendar className="absolute right-3 top-2.5 h-3.5 w-3.5 text-slate-600" />

                                    </div>

                                </div>

                            </div>

                        </div>

                        {/* ==================================================
                            BANNER IMAGE
                        ================================================== */}

                        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">

                            <div className="mb-4 flex items-center justify-between">

                                <div>
                                    <div className="flex items-center gap-2">

                                        <ImageIcon className="h-4 w-4 text-amber-400" />

                                        <h3 className="text-sm font-semibold text-slate-100">
                                            Offer Banner
                                        </h3>

                                    </div>

                                    <p className="mt-1 text-[10px] text-slate-500">
                                        Upload an image to use as your offer banner.
                                    </p>
                                </div>

                                {bannerPreview && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setBannerFile(null);
                                            setBannerPreview('');
                                            setBannerImage('');
                                        }}
                                        className="rounded-lg px-2 py-1 text-[10px] text-slate-500 transition hover:bg-slate-800 hover:text-rose-400"
                                    >
                                        Remove
                                    </button>
                                )}

                            </div>

                            {/* IMAGE PREVIEW */}

                            {bannerPreview ? (

                                <div className="space-y-3">

                                    <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-950">

                                        <img
                                            src={bannerPreview}
                                            alt="Offer banner preview"
                                            className="h-52 w-full object-cover"
                                        />

                                    </div>

                                    <div className="flex items-center justify-between">

                                        <div className="min-w-0">

                                            <p className="truncate text-[10px] font-medium text-slate-300">
                                                {bannerFile?.name}
                                            </p>

                                            <p className="mt-0.5 text-[9px] text-slate-600">
                                                {bannerFile
                                                    ? `${(
                                                        bannerFile.size /
                                                        1024 /
                                                        1024
                                                    ).toFixed(2)} MB`
                                                    : ''}
                                            </p>

                                        </div>

                                        <label className="cursor-pointer rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-[10px] text-slate-300 transition hover:bg-slate-800">

                                            Change Image

                                            <input
                                                type="file"
                                                accept="image/png,image/jpeg,image/webp"
                                                className="hidden"
                                                onChange={
                                                    handleBannerUpload
                                                }
                                            />

                                        </label>

                                    </div>

                                </div>

                            ) : (

                                /* UPLOAD AREA */

                                <label className="group flex h-44 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-950/60 transition hover:border-indigo-500/50 hover:bg-slate-950">

                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-800 transition group-hover:bg-indigo-600/20">

                                        <ImageIcon className="h-6 w-6 text-slate-500 group-hover:text-indigo-400" />

                                    </div>

                                    <p className="mt-3 text-xs font-medium text-slate-300">
                                        Upload offer banner
                                    </p>

                                    <p className="mt-1 text-[10px] text-slate-600">
                                        PNG, JPG or WEBP · Max 5 MB
                                    </p>

                                    <input
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        className="hidden"
                                        onChange={
                                            handleBannerUpload
                                        }
                                    />

                                </label>

                            )}

                        </div>

                        {/* ==================================================
                            WHATSAPP MESSAGE
                        ================================================== */}

                        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">

                            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

                                <div>

                                    <div className="flex items-center gap-2">

                                        <MessageCircle className="h-4 w-4 text-emerald-400" />

                                        <h3 className="text-sm font-semibold text-slate-100">
                                            WhatsApp Message
                                        </h3>

                                    </div>

                                    <p className="mt-1 text-[10px] text-slate-500">
                                        Use <span className="text-emerald-400">{'{name}'}</span>
                                        {' '}to automatically use each client's name.
                                    </p>

                                </div>

                                <button
                                    type="button"
                                    onClick={
                                        handleGenerateMessage
                                    }
                                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3 text-[10px] text-slate-300 transition hover:bg-slate-800"
                                >
                                    <Plus className="h-3 w-3" />
                                    Generate
                                </button>

                            </div>

                            <textarea
                                value={message}
                                onChange={(event) =>
                                    setMessage(
                                        event.target.value
                                    )
                                }
                                rows={10}
                                placeholder={`Hello {name},

Special Offer

We have a special offer available for you.

Please contact us if you are interested.

Thank you.`}
                                className="w-full resize-none rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs leading-relaxed text-slate-200 outline-none transition focus:border-emerald-500"
                            />

                            <div className="mt-3 flex items-center justify-between">

                                <p className="text-[10px] text-slate-600">
                                    {selectedCount} client
                                    {selectedCount !== 1
                                        ? 's'
                                        : ''}{' '}
                                    selected
                                </p>

                                <p className="text-[10px] text-slate-600">
                                    {message.length} characters
                                </p>

                            </div>

                        </div>

                        {/* ==================================================
                            ACTIONS
                        ================================================== */}

                        <div className="flex flex-wrap items-center justify-end gap-3">

                            {/* BACK */}

                            <button
                                type="button"
                                onClick={
                                    handleBackToClients
                                }
                                className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 text-xs text-slate-300 transition hover:bg-slate-800"
                            >
                                <ArrowLeft className="h-3.5 w-3.5" />
                                Back
                            </button>

                            {/* SEND TO ALL CLIENTS */}

                            <button
                                type="button"
                                onClick={
                                    handleSendToAllClients
                                }
                                disabled={
                                    clientsLoading ||
                                    selectedClients.length === 0 ||
                                    !message.trim()
                                }
                                className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-600 px-5 text-xs font-medium text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <Send className="h-3.5 w-3.5" />
                                Send to All Clients
                            </button>

                            {/* CREATE OFFER + PDF */}

                            <button
                                type="button"
                                onClick={
                                    handleCreateOffer
                                }
                                disabled={
                                    creatingOffer ||
                                    clientsLoading
                                }
                                className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-5 text-xs font-medium text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                            >

                                {creatingOffer ? (
                                    <>
                                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />

                                        Creating Offer...
                                    </>
                                ) : (
                                    <>
                                        <FileDown className="h-3.5 w-3.5" />

                                        Create Offer & PDF
                                    </>
                                )}

                            </button>

                        </div>

                    </div>
                </div>
            </div>

            {/* ========================================================
                PDF PREVIEW
            ======================================================== */}

            {createdOfferId && (
                <PdfPreviewModal
                    documentId={
                        createdOfferId
                    }

                    documentTitle={
                        offerTitle ||
                        'Offer'
                    }

                    isOpen={
                        pdfModalOpen
                    }

                    onClose={() =>
                        setPdfModalOpen(false)
                    }
                />
            )}

        </div>
    );
};