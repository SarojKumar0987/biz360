import { useAppAlert } from "@/app/context/AlertContext";
import { callCommonApi } from "@/store/slices/commonAPISlice";
import { getbusinessId } from "@/utility/siteConfig";
import { useRouter } from "expo-router";
import React from "react";
import { useColorScheme } from "react-native";
import { useDispatch } from "react-redux";

export const useBusinessRequest = () => {
  const router = useRouter();
  const theme = useColorScheme();
  const dispatch = useDispatch<any>();
  const { showAlert } = useAppAlert();
  const [isLoading, setIsLoading] = React.useState(false);
  const [isEditMode, setIsEditMode] = React.useState(false);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  // const [totalItems, setTotalItems] = React.useState(0);
  const [allBusinessRequestData, setAllBusinessRequestData] = React.useState<
    any[]
  >([]);
  const [businessId, setBusinessId] = React.useState<string>("");
  const [modalType, setModalType] = React.useState<string | null>(null);
  const [tableRowData, setTableRowData] = React.useState<any>(null);
  const [apiErrorMessage, setApiErrorMessage] = React.useState<string>("");
  const [refreshKey, setRefreshKey] = React.useState(0);
  const [showMore, setShowMore] = React.useState(false);
  const [filters, setFilters] = React.useState<Record<string, any>>({});

  React.useEffect(() => {
    const init = async () => {
      const business_Id: any = await getbusinessId();
      // await setBusinessId(business_Id);
      loadBusinessProfileData(business_Id);
    };

    init();
  }, [currentPage, pageSize, refreshKey, filters]);

  const loadBusinessProfileData = async (id: string) => {
    setIsLoading(true);
    try {
      const endpoint = `/admin/business_profile?page=${currentPage}&perPage=${pageSize}&search=${filters.search || ""}`;

      const res: any = await dispatch(
        callCommonApi({
          method: "GET",
          endpoint: endpoint,
        }),
      );
      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          let businessData = res.payload?.data?.profiles?.data || [];
          if (!businessData.length) {
            setAllBusinessRequestData([]);
            setTotalPages(1);
            return;
          }
          const updatedData = businessData.map((item: any) => ({
            ...item,
            // isSellerBusiness: item.seller_business_id === id,
          }));
          setAllBusinessRequestData(updatedData);
          setTotalPages(res.payload?.data?.profiles?.last_page || 1);
        } else {
          setAllBusinessRequestData([]);
          showAlert({
            type: "error",
            message:
              res.payload?.message || "Something went wrong. Please try again.",
          });
        }
      } else {
        setAllBusinessRequestData([]);
        showAlert({
          type: "error",
          message:
            res.payload?.message || "Something went wrong. Please try again.",
        });
      }
    } catch (err: any) {
      setAllBusinessRequestData([]);
      showAlert({
        type: "error",
        message: err?.message || "Something went wrong. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const businessTableAction = (type: string, row: any) => {
    setTableRowData(row);
    setApiErrorMessage("");
    if (type === "Update") {
      setIsEditMode(true);
      setModalType("MANUAL_PAYMENT_DETAILS");
    } else if (type === "Reject") {
      setModalType("REQUEST_REJECT");
      // showAlert({
      //   type: "error",
      //   message: "Payment request rejected pending.",
      // });
    } else if (type === "Cancel") {
      setModalType("REQUEST_CANCEL");
    } else if (type === "RecordPayment") {
      setModalType("RECORD_PAYMENT_DETAILS");
    } else if (type === "ViewDetails") {
      router.push(`/dashboard/business-management/${row.business_id}` as any);
      // setModalType("PAYMENT_REQUEST_DETAILS");
    }
  };

  const handleSubmitRequest = async (
    reqSting: string,
    values: any,
    resetForm?: any,
  ) => {
    let reqPayload: any = {};
    let reqFormData = new FormData();
    let endpoint = "";
    setIsLoading(true);
    if (reqSting === "MANUAL_PAYMENT_DETAILS") {
      reqPayload = {
        ...values,
        next_due_date: values?.next_due_date
          ? values.next_due_date.toISOString()
          : null,
        request_id: tableRowData.request_id,
        invoice_id: tableRowData.invoice_id,
        request_type: "manual",
        bank_details: JSON.parse(tableRowData?.bank_details || "{}"),
      };

      endpoint = "/user/payment/mannual/create_request";
    } else if (reqSting === "REQUEST_REJECT") {
      reqPayload = {
        ...values,
        business_id: tableRowData.seller_business_id,
      };
      endpoint = `/user/payment/payment-request/${tableRowData.request_id}/reject`;
    } else if (reqSting === "REQUEST_CANCEL") {
      reqPayload = {
        ...values,
        business_id: tableRowData.seller_business_id,
        request_id: tableRowData.request_id,
        invoice_id: tableRowData.invoice_id,
      };
      endpoint = `/user/payment/payment-request-cancel`;
    } else if (reqSting === "RECORD_PAYMENT_DETAILS") {
      // const paymentProof = await prepareFile(values.payment_proof);
      reqFormData.append("business_id", tableRowData.buyer_business_id);
      reqFormData.append("request_id", tableRowData.request_id);
      reqFormData.append("seller_business_id", tableRowData.seller_business_id);
      reqFormData.append("amount", values.received_amount);
      reqFormData.append("payment_date", values.payment_date.toISOString());
      reqFormData.append("transaction_reference", values.transaction_reference);
      reqFormData.append("remarks", values.remarks);
      reqFormData.append("proof_type", values.proof_type);
      reqFormData.append("payment_proof", values.payment_proof);
      reqFormData.append(
        "proof_uploaded_by",
        tableRowData.isSellerBusiness ? "SELLER" : "BUYER",
      );
      endpoint = `/user/payment/record_manual_payment`;
    }

    try {
      let res: any;
      if (reqSting === "RECORD_PAYMENT_DETAILS") {
        res = await dispatch(
          callCommonApi({
            method: "POST_FORMDATA",
            endpoint: endpoint,
            payload: reqFormData,
          }),
        );
      } else {
        res = await dispatch(
          callCommonApi({
            method: "POST",
            endpoint: endpoint,
            payload: reqPayload,
          }),
        );
      }
      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          resetForm && resetForm();
          setModalType(null);
          setIsEditMode(false);
          showAlert({
            type: "success",
            message: res.payload?.message || "Request processed successfully",
          });
          setRefreshKey((prev) => prev + 1);
          if (reqSting === "RECORD_PAYMENT_DETAILS") {
            router.push("/dashboard/payments-history" as any);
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
    allBusinessRequestData,
    setCurrentPage,
    setPageSize,
    businessTableAction,
    isEditMode,
    setModalType,
    modalType,
    tableRowData,
    apiErrorMessage,
    setApiErrorMessage,
    handleSubmitRequest,
    businessId,
    showMore,
    filters,
    setFilters,
  };
};
