import { useAppAlert } from "@/app/context/AlertContext";
import { callCommonApi } from "@/store/slices/commonAPISlice";
import { GetInvoicePaymentStatus } from "@/store/slices/invoiceActionSlice";
import { getbusinessId } from "@/utility/siteConfig";
import { useRouter } from "expo-router";
import React from "react";
import { useColorScheme } from "react-native";
import { useDispatch } from "react-redux";

export const usePaymentsRequest = () => {
  const router = useRouter();
  const theme = useColorScheme();
  const dispatch = useDispatch<any>();
  const { showAlert } = useAppAlert();
  const [isLoading, setIsLoading] = React.useState(false);
  const [businessId, setBusinessId] = React.useState<string>("");
  const [refreshKey, setRefreshKey] = React.useState(0);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [paymentsRequestData, setPaymentsRequestData] = React.useState<any[]>(
    [],
  );
  const [modalType, setModalType] = React.useState<string | null>(null);
  const [apiErrorMessage, setApiErrorMessage] = React.useState<string>("");
  const [tableRowData, setTableRowData] = React.useState<any>(null);

  React.useEffect(() => {
    const init = async () => {
      const business_Id: any = await getbusinessId();
      await setBusinessId(business_Id);
      loadPaymentsRequestData(business_Id);
    };

    init();
  }, [refreshKey]);

  const loadPaymentsRequestData = async (id: string) => {
    setIsLoading(true);
    try {
      const endpoint = "/user/payment/payments";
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
            setPaymentsRequestData([]);
            setTotalPages(1);
            return;
          }
          const updatedData = res.payload?.data.data.map((item: any) => ({
            ...item,
            isSellerBusiness: item.seller_business_id === id,
          }));
          setPaymentsRequestData(updatedData);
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
  const paymentsTableAction = (type: string, row: any) => {
    setTableRowData(row);
    setApiErrorMessage("");
    if (type === "Confirm") {
      setModalType("REQUEST_CONFIRM");
    } else if (type === "Reject") {
      setModalType("REQUEST_REJECT");
    } else if (type === "ViewDetails") {
      setModalType("PAYMENT_DETAILS_VIEW");
    }
  };

  const handleSubmitRequest = async (
    reqSting: string,
    values: any,
    resetForm?: any,
  ) => {
    let reqPayload: any = {};
    let endpoint = "";
    setIsLoading(true);
    if (reqSting === "REQUEST_REJECT") {
      reqPayload = {
        ...values,
        payment_id: tableRowData.payment_id,
        seller_business_id: tableRowData.seller_business_id,
        request_id: tableRowData.request_id,
        action: "REJECTED",
      };
      endpoint = `/user/payment/payment-request-accepted`;
    } else if (reqSting === "REQUEST_CONFIRM") {
      reqPayload = {
        ...values,
        payment_id: tableRowData.payment_id,
        seller_business_id: tableRowData.seller_business_id,
        request_id: tableRowData.request_id,
        action: "SUCCESS",
      };
      endpoint = `/user/payment/payment-request-accepted`;
    }

    try {
      let res: any = await dispatch(
        callCommonApi({
          method: "POST",
          endpoint: endpoint,
          payload: reqPayload,
        }),
      );

      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          resetForm && resetForm();
          setModalType(null);
          showAlert({
            type: "success",
            message: res.payload?.message || "Request processed successfully",
          });
          setRefreshKey((prev) => prev + 1);
          if (reqSting === "REQUEST_CONFIRM") {
            router.push("/dashboard/receipts" as any);
          }
        } else {
          setApiErrorMessage(
            res.payload?.message || "Something went wrong. Please try again.",
          );
        }
      } else {
        setApiErrorMessage(
          res.payload?.message || "Something went wrong. Please try again.",
        );
      }
    } catch (err: any) {
      console.log("Error in handleSubmitRequest:", err);
      setApiErrorMessage(
        err?.message || "Something went wrong. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return {
    router,
    isLoading,
    currentPage,
    totalPages,
    pageSize,
    paymentsRequestData,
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
