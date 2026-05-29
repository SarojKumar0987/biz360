import { useAppAlert } from "@/app/context/AlertContext";
import {
    clearQuotationDraft,
    createQuotationDraft,
    deleteQuotation,
    getQuotationDrafts,
    quotationSend,
} from "@/store/slices/quotationSlice";
import { useRouter } from "expo-router";
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import * as Yup from "yup";
import { formatDateOnly, formatInDateOnly } from "@/utility/commonMethod";
import { getbusinessId } from "@/utility/siteConfig";
import { getInvoicePreference } from "@/store/slices/getInvoicePreferanceSlice";
import { set } from "date-fns";
import { getQuotationInvoiceDraftById } from "@/store/slices/getInvoiceDraftSlice";
import { invoicePdfGenerate } from "@/utility/invoicePdfGenerate";

export const useQuotationInvoice = () => {
    const router = useRouter();
    const dispatch = useDispatch<any>();
    const { showAlert } = useAppAlert();

    const [currentPage, setCurrentPage] = React.useState(1);
    const [pageSize, setPageSize] = React.useState(10);
    const [refreshKey, setRefreshKey] = React.useState(0);
    const [showMore, setShowMore] = React.useState(false);
    const [filters, setFilters] = React.useState<Record<string, any>>({});

    const [isLoading, setIsLoading] = React.useState(false);
    const [modalType, setModalType] = React.useState<null | "CREATE_INVOICE">(null);
    const [apiErrorMessage, setApiErrorMessage] = React.useState("");
    const [invoicePreferenceData, setInvoicePreferenceData] =
        React.useState<any>();

    const { quotationDraftList, quotationPagination, loading } = useSelector(
        (state: any) => state.quotationList
    );

    const totalPages = quotationPagination ? quotationPagination.last_page : 0;

    /* ================= FETCH ================= */
    React.useEffect(() => {
        dispatch(getQuotationDrafts({
            page: currentPage,
            per_page: pageSize,
            ...filters,
        }));
        return () => dispatch(clearQuotationDraft());
    }, [dispatch, currentPage, pageSize, filters, refreshKey]);

    const formattedQuotationList = React.useMemo(() => {
        return (
            quotationDraftList?.map((item: any) => {
                let buyer: any = {};
                try {
                    buyer = item.buyer_info || "{}";
                } catch (e) {
                    buyer = {};
                }

                return {
                    id: item.quotation_id,
                    quotation_number: item.quotation_number,
                    quotation_status: item.current_status,
                    customer_name: buyer?.customer_name || "-",
                    customer_id: item?.customer_id || "-",
                    buyer_info: buyer || {},
                    phone: buyer?.phone || "-",
                    quotation_date: formatInDateOnly(item.quotation_date),
                    quotation_validity: formatInDateOnly(item.valid_until) || "-",
                    quotation_source: item.quotation_source || "-",
                    quotation_locked: item.quotation_locked ? "Yes" : "No",
                    total_amount: `₹${item.total_amount}`,
                };
            }) || []
        );
    }, [quotationDraftList]);

    /* ================= NAVIGATION ================= */
    const handleNavigate = (id: string, isEdit: boolean) => {
        router.push(
            `/dashboard/add-item-invoice?id=${id}&type=quotation&isEdit=${isEdit}` as any
        );
    };

    /* ================= DELETE ================= */
    const handleDeleteQuotation = async (
        id: string,
        name?: string,
        onSuccess?: () => void
    ) => {
        try {
            showAlert({
                type: "warning",
                message: `Are you sure you want to delete ${name || "this quotation"
                    }?`,
                onConfirm: async () => {
                    setIsLoading(true);

                    const res = await dispatch(deleteQuotation(id));

                    if (res.meta.requestStatus === "fulfilled") {
                        showAlert({
                            type: "success",
                            message:
                                res.payload?.message || "Quotation deleted successfully",
                        });

                        if (onSuccess) {
                            onSuccess();
                        } else {
                            setRefreshKey((prev) => prev + 1);
                        }
                    } else {
                        showAlert({
                            type: "error",
                            message:
                                res.payload?.message || "Failed to delete quotation",
                        });
                    }

                    setIsLoading(false);
                },
            });
        } catch (err: any) {
            showAlert({
                type: "error",
                message: err?.message || "Delete failed",
            });
            setIsLoading(false);
        }
    };

    const handelSendQuotationInvoice = async (
        row: any,
        onSuccess?: () => void,
    ) => {
        try {
            setIsLoading(true);
            const payload = {
                quotation_id: row.quotation_id || row.id,
                business_id: await getbusinessId(),
                customer_id: row?.customer_id,
                billing_address_id: row?.buyer_info?.address?.address_id,
                shipping_address_id: row?.buyer_info?.address?.address_id,
            }
            const res = await dispatch(
                quotationSend(payload as any)
            );

            if (res.meta.requestStatus === "fulfilled") {
                if (res.payload?.status) {
                    showAlert({
                        type: "success",
                        message: res.payload?.message || "Invoice Send successfully",
                    });
                    if (onSuccess) {
                        onSuccess();
                    } else {
                        setRefreshKey((prev) => prev + 1);
                    }
                } else {
                    showAlert({
                        type: "error",
                        message: res.payload?.message || "Failed to Send invoice",
                    });
                }
            } else {
                showAlert({
                    type: "error",
                    message: res.payload?.message || "Failed to Send invoice",
                });
            }
        } catch (err: any) {
            showAlert({
                type: "error",
                message: err?.message || "Failed to Send invoice",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleDownloadQuotation = async (
        row: any,
        type: any,
    ) => {
        const invoiceId = row.quotation_id || row.id;
        const businessId = await getbusinessId();

        if (!businessId) {
            showAlert({
                type: "error",
                message: "Please register your business first",
            });
            return;
        }
        try {
            setIsLoading(true);
            const res = await dispatch(getQuotationInvoiceDraftById(invoiceId as any));
            // console.log("kkkkkkkk: ", res);
            // return;
            if (res.meta.requestStatus === "fulfilled") {
                if (res.payload?.status) {
                    await invoicePdfGenerate(res.payload?.data.invoice, showAlert, type);
                } else {
                    showAlert({
                        type: "error",
                        message: res.payload?.message || "Failed to fetch invoice data",
                    });
                }
            } else {
                showAlert({
                    type: "error",
                    message: res.payload?.message || "Failed to fetch invoice data",
                });
            }
        } catch (err: any) {
            showAlert({
                type: "error",
                message: err?.message || "Failed to fetch invoice data",
            });
        } finally {
            setIsLoading(false);
        }
    }

    /* ================= TABLE ACTION ================= */
    const handleQuotationTableAction = (
        type: string,
        row: any,
        onSuccess?: () => void
    ) => {

        console.log("row: ", row);
        console.log("type: ", type);
        switch (type) {
            case "view":
                handleNavigate(row.id, false);
                break;

            case "edit":
                handleNavigate(row.id, true);
                break;

            case "delete":
                handleDeleteQuotation(
                    row.id || row.quotation_id,
                    row.quotation_number,
                    onSuccess
                );
                break;
            case "send":
                handelSendQuotationInvoice(row, onSuccess);
                break;

            case "download":
                handleDownloadQuotation(row, "quotation");
                break;
            case "proforma":
                handleDownloadQuotation(row, "proforma");
                break;

            default:
                showAlert({
                    type: "error",
                    message: `${type} not implemented`,
                });
        }
    };

    /* ================= CREATE ================= */
    const handleCreateQuotation = async (val: any) => {
        const customer_id =
            invoicePreferenceData?.invoice_preferences?.[0]?.customer?.customer_id;

        const payload = {
            quotation_date: formatDateOnly(val.invoiceDate),
            quotation_number: val.invoiceNumber,
            quotation_validity: formatDateOnly(val.dueDate),
            customer_data: {
                customer_id: customer_id || null,
                gstin: val.customerGSTIN,
                customer_name: val.customerName,
                email: val.email,
                phone: val.phoneNumber,
                b2b_id: val.b2bID,
            },
            address: {
                address_id: val?.customerAddress || null,
                address_line_1: val.address,
                address_line_2: val.landmark,
                city: val.city,
                state: val.state,
                pincode: val.pinCode,
                country: "India",
            },
        };

        try {
            setIsLoading(true);

            const res = await dispatch(createQuotationDraft(payload));

            if (res.meta.requestStatus === "fulfilled") {
                showAlert({
                    type: "success",
                    message:
                        res.payload?.message || "Quotation created successfully",
                });

                const quotationId = res.payload?.data?.quotation_id;
                setModalType(null);
                handleNavigate(quotationId, true);
            } else {
                setApiErrorMessage(
                    res.payload?.message || "Failed to create quotation"
                );
            }
        } catch (err: any) {
            showAlert({
                type: "error",
                message: err?.message || "Create failed",
            });
            setApiErrorMessage("Failed to create quotation");
        } finally {
            setIsLoading(false);
        }
    };

    /* ================= NEW QUOTATION ================= */
    const handleNewQuotation = async () => {
        const businessId = await getbusinessId();

        if (!businessId) {
            showAlert({
                type: "error",
                message: "Please register your business first",
            });
            return;
        }

        try {
            setIsLoading(true);

            const response = await dispatch(
                getInvoicePreference(businessId as any)
            ).unwrap();

            if (response.status) {
                if (response?.data?.invoice_preferences?.length > 0) {
                    setInvoicePreferenceData(response.data);
                    setModalType("CREATE_INVOICE");
                } else {
                    showAlert({
                        type: "info",
                        message: response.message + "\nPlease Add Preference",
                        onConfirm: () => {
                            router.replace("/dashboard/invoice-preference");
                        },
                    });
                }
            }
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    /* ================= VALIDATION ================= */
    const validationSchema = Yup.object().shape({
        invoiceDate: Yup.date().required("Quotation date is required"),
        dueDate: Yup.date().required("Validity date is required"),
        invoiceNumber: Yup.string().required("Quotation number is required"),
        customerName: Yup.string().required("Customer name is required"),
        phoneNumber: Yup.string()
            .matches(/^[0-9]{10}$/, "Enter valid 10 digit mobile number")
            .required("Contact number is required"),
        email: Yup.string()
            .email("Invalid email address")
            .required("Email is required"),
    });

    return {
        currentPage,
        setCurrentPage,
        pageSize,
        setPageSize,
        totalPages,
        isLoading: isLoading || loading,
        modalType,
        setModalType,
        apiErrorMessage,
        setApiErrorMessage,
        quotationDraftList,
        handleQuotationTableAction,
        handleCreateQuotation,
        handleNewQuotation,
        validationSchema,
        invoicePreferenceData,
        formattedQuotationList,
        showMore,
        setShowMore,
        filters,
        setFilters,
    };
};