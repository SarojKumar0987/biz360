import { useAppAlert } from "@/app/context/AlertContext";
import { getInvoiceDraft } from "@/store/slices/getInvoiceDraftSlice";
import { GetInvoicePaymentStatus } from "@/store/slices/invoiceActionSlice";
import { getbusinessId } from "@/utility/siteConfig";
import { useRouter } from "expo-router";
import React from "react";
import { useColorScheme } from "react-native";
import { useDispatch } from "react-redux";
import { generateReceiptPdf } from "../../sales-invoices/salesInvoicesServices/generateReceiptPDF";
// import { generateReceiptPdf } from "../../payments-receipt/generateReceiptPdf";

export const usePaymentsRequest = () => {
  const router = useRouter();
  const theme = useColorScheme();
  const dispatch = useDispatch<any>();
  const { showAlert } = useAppAlert();
  const [isLoading, setIsLoading] = React.useState(false);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [paymentsReceiptsData, setPaymentsReceiptsData] = React.useState<any[]>(
    [],
  );
  const [modalType, setModalType] = React.useState<string | null>(null);
  const [apiErrorMessage, setApiErrorMessage] = React.useState<string>("");
  const [businessId, setBusinessId] = React.useState<string>("");
  const [refreshKey, setRefreshKey] = React.useState(0);
  const [tableRowData, setTableRowData] = React.useState<any>(null);

  React.useEffect(() => {
    const init = async () => {
      const business_Id: any = await getbusinessId();
      await setBusinessId(business_Id);
      loadPaymentsReceiptsData(business_Id);
    };

    init();
  }, [refreshKey]);

  const paymentsTableAction = async (type: string, row: any) => {
    setTableRowData(row);
    if (type === "ViewDetails") {
      setModalType("RECEIPT_DETAILS_VIEW");
      return;
    }
    if (type === "Download") {
      const paymentsHistory = await loadPaymentsHistoryData(
        businessId,
        row?.sales_invoice_id,
        row?.payment_id,
      );

      const invoice = await getInvoiceDataById(row?.sales_invoice_id);
      if (paymentsHistory && paymentsHistory.length > 0 && invoice) {
        await generateReceiptPdf(invoice, row, paymentsHistory);
      } else {
        showAlert({
          type: "error",
          message: "Failed to generate receipt PDF. Please try again.",
        });
      }
    }
  };
  const getInvoiceDataById = async (invoiceId: string) => {
    try {
      setIsLoading(true);

      const res = await dispatch(getInvoiceDraft({ businessId, invoiceId }));

      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          return res.payload?.data.invoice;

          // await generateInvoicePdf(res.payload?.data.invoice, showAlert);
        } else {
          showAlert({
            type: "error",
            message: res.payload?.message || "Failed to fetch invoice data",
          });
          return null;
        }
      } else {
        showAlert({
          type: "error",
          message: res.payload?.message || "Failed to fetch invoice data",
        });
        return null;
      }
    } catch (err: any) {
      showAlert({
        type: "error",
        message: err?.message || "Failed to fetch invoice data",
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const loadPaymentsHistoryData = async (
    id: string,
    invoiceId: string,
    paymentId: string,
  ) => {
    setIsLoading(true);
    try {
      const endpoint = "/user/payment/payments";
      const reqPayload = {
        business_id: id,
        invoice_id: invoiceId,
      };
      const res: any = await dispatch(
        GetInvoicePaymentStatus({
          endpoint,
          payload: reqPayload,
        }),
      );
      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          if (!res.payload?.data?.data.length) {
            return [];
          }
          let payloadData = res.payload?.data || [];

          // same invoice filter
          payloadData = payloadData.data.filter(
            (item: any) => item.sales_invoice_id === invoiceId,
          );

          payloadData = payloadData.map((item: any) => ({
            ...item,
            isSellerBusiness: item.seller_business_id === id,

            totalPreviousPayments: payloadData.reduce(
              (acc: number, curr: any) => {
                if (
                  // curr.payment_id === paymentId &&
                  curr.payment_id !== item.payment_id &&
                  new Date(curr.created_at) < new Date(item.created_at)
                ) {
                  return acc + Number(curr.amount);
                }
                return acc;
              },
              0,
            ),
          }));
          return payloadData;
        } else {
          showAlert({
            type: "error",
            message:
              res.payload?.message || "Something went wrong. Please try again.",
          });
          return [];
        }
      } else {
        showAlert({
          type: "error",
          message:
            res.payload?.message || "Something went wrong. Please try again.",
        });
        return [];
      }
    } catch (err: any) {
      showAlert({
        type: "error",
        message: err?.message || "Something went wrong. Please try again.",
      });
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  const loadPaymentsReceiptsData = async (id: string) => {
    setIsLoading(true);
    try {
      const endpoint = "/user/payment/receipts";
      const reqPayload = {
        business_id: id,
      };
      const res: any = await dispatch(
        GetInvoicePaymentStatus({
          endpoint,
          payload: reqPayload,
        }),
      );
      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          if (!res.payload?.data?.data.length) {
            setPaymentsReceiptsData([]);
            setTotalPages(1);
            return;
          }
          const updatedData = res.payload?.data.data.map((item: any) => ({
            ...item,
            // isSellerBusiness: item.seller_business_id === id,
          }));
          setPaymentsReceiptsData(updatedData);
          setTotalPages(res.payload?.data.total);
        } else {
          showAlert({
            type: "error",
            message:
              res.payload?.message || "Something went wrong. Please try again.",
          });
        }
      } else {
        showAlert({
          type: "error",
          message:
            res.payload?.message || "Something went wrong. Please try again.",
        });
      }
    } catch (err: any) {
      showAlert({
        type: "error",
        message: err?.message || "Something went wrong. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitRequest = async (
    type: string,
    values: any,
    resetForm: any,
  ) => {
    // Implementation for handling request submission
  };

  return {
    router,
    isLoading,
    currentPage,
    totalPages,
    pageSize,
    paymentsReceiptsData,
    setCurrentPage,
    setPageSize,
    modalType,
    setModalType,
    apiErrorMessage,
    setApiErrorMessage,
    handleSubmitRequest,
    paymentsTableAction,
    tableRowData,
  };
};
