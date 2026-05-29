import { useAppAlert } from "@/app/context/AlertContext";
import { getPurchaseOrderById } from "@/store/slices/getInvoiceDraftSlice";
import { getInvoicePreference } from "@/store/slices/getInvoicePreferanceSlice";
import { getPurchaseOrders } from "@/store/slices/purchaseOrderSlice";
import { invoicePdfGenerate } from "@/utility/invoicePdfGenerate";
import { getbusinessId } from "@/utility/siteConfig";
import { useRouter } from "expo-router";
import React from "react";
import { useColorScheme } from "react-native";
import { useDispatch, useSelector } from "react-redux";

export const usePurchaseOrders = () => {
  const dispatch = useDispatch<any>();
  const router = useRouter();
  const { showAlert } = useAppAlert();

  const theme = useColorScheme();

  const [isLoading, setIsLoading] = React.useState(false);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [showMore, setShowMore] = React.useState(false);
  const [filters, setFilters] = React.useState<Record<string, any>>({});

  const { purchaseOrderList, purchaseOrderPagination } = useSelector(
    (state: any) => state.allPurchaseOrderList,
  );
  const [invoicePreferenceData, setInvoicePreferenceData] =
    React.useState<any>();
  const [modalType, setModalType] = React.useState<
    null | "CREATE_INVOICE" | "EDIT_INVOICE"
  >(null);

  const totalPages = purchaseOrderPagination?.last_page || 1;

  // API Call
  React.useEffect(() => {
    dispatch(
      getPurchaseOrders({
        page: currentPage,
        per_page: pageSize,
        ...filters,
      }),
    );
  }, [dispatch, currentPage, pageSize, filters]);

  // Format data (same like bids)
  const formattedPOList = React.useMemo(() => {
    return (
      purchaseOrderList?.map((item: any) => ({
        purchase_order_id: item.purchase_order_id,
        purchase_order_number: item.purchase_order_number,

        status: item.current_status,

        vendor_name: item?.buyer_info?.customer_name || "-",

        total_amount: `₹ ${item.total_amount || "0"}`,

        order_date: item.order_date,

        po_locked: item.po_locked,
      })) || []
    );
  }, [purchaseOrderList]);

  const handlePurchaseOrderDownload = async (purchaseOrderId: any) => {
    try {
      setIsLoading(true);
      const res = await dispatch(getPurchaseOrderById(purchaseOrderId));
      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          await invoicePdfGenerate(res.payload?.data.invoice, showAlert, "purchase_order");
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
    } catch (error) {
      console.error("PDF Download Error:", error);

      showAlert({
        type: "error",
        message: "Failed to download purchase order PDF",
      });
    } finally {
      setIsLoading(false);
    }
  }

  // Actions (same style as bids)
  const purchaseOrderAction = async (type: string, row: any) => {
    switch (type) {
      case "view":
        router.push(
          `/dashboard/add-item-invoice?id=${row.purchase_order_id}&type=purchase-order&isEdit=false`,
        );
        break;

      case "edit":
        router.push(
          `/dashboard/add-item-invoice?id=${row.purchase_order_id}&type=purchase-order&isEdit=true`,
        );
        break;

      case "download":
        handlePurchaseOrderDownload(row?.purchase_order_id);
        break;

      default:
        console.log("Action not implemented:", type);
    }
  };

  const handleNewInvoice = async () => {
    const businessId = await getbusinessId();
    if (!businessId) {
      showAlert({
        type: "error",
        message: "Please register your business first",
      });
      return;
    }

    setIsLoading(true);

    try {
      // const response = await dispatch(getInvoicePreferenceSingle(businessId)).unwrap();
      const response = await dispatch(
        getInvoicePreference(businessId as any),
      ).unwrap();
      if (response.status) {
        if (
          response?.data.invoice_preferences &&
          response?.data.invoice_preferences.length > 0
        ) {
          setInvoicePreferenceData(response.data);
          setModalType("CREATE_INVOICE");
        } else {
          showAlert({
            type: "info",
            message: response.message + "\nPlease Add Preferance",
            onConfirm: () => {
              router.replace("/dashboard/invoice-preference");
            },
          });
        }
      } else {
        showAlert({
          type: "error",
          message: response?.payload || "Failed to invoice preference data",
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreatePurchaseOrder = (values: any) => {
    // Here you can dispatch an action to create a new purchase order using the form values
    // For example: dispatch(createPurchaseOrder(values))
    console.log("Creating purchase order with values:", values);
    setModalType(null); // Close the modal after submission
  };

  return {
    isLoading,
    currentPage,
    totalPages,
    pageSize,
    setCurrentPage,
    setPageSize,
    formattedPOList,
    purchaseOrderAction,
    invoicePreferenceData,
    setInvoicePreferenceData,
    modalType,
    setModalType,
    handleNewInvoice,
    handleCreatePurchaseOrder,
    showMore,
    setShowMore,
    filters,
    setFilters,
    handlePurchaseOrderDownload,
  };
};
