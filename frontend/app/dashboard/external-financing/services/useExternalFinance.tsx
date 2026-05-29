import { useAppAlert } from "@/app/context/AlertContext";
import { callCommonApi } from "@/store/slices/commonAPISlice";
import { getbusinessId, getLoginSource } from "@/utility/siteConfig";
import { useRouter } from "expo-router";
import React from "react";
import { useColorScheme } from "react-native";
import { useDispatch } from "react-redux";

export const useExternalFinance = () => {
  const router = useRouter();
  const theme = useColorScheme();
  const dispatch = useDispatch<any>();
  const { showAlert } = useAppAlert();
  const [isLoading, setIsLoading] = React.useState(false);
  const [isEditMode, setIsEditMode] = React.useState(false);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [allExternalFinanceData, setAllExternalFinanceData] = React.useState<
    any[]
  >([]);
  const [businessId, setBusinessId] = React.useState<string>("");
  const [modalType, setModalType] = React.useState<string | null>(null);
  const [tableRowData, setTableRowData] = React.useState<any>(null);
  const [apiErrorMessage, setApiErrorMessage] = React.useState<string>("");
  const [refreshKey, setRefreshKey] = React.useState(0);
  const [showMore, setShowMore] = React.useState(false);
  const [filters, setFilters] = React.useState<Record<string, any>>({});

  const [loginSource, setLoginSource] = React.useState<string>("");

  React.useEffect(() => {
    const init = async () => {
      const business_Id: any = await getbusinessId();
      const login_source: any = await getLoginSource();
      setLoginSource(login_source);
      // await setBusinessId(business_Id);
      loadExternalFinanceData(business_Id, login_source);
    };

    init();
  }, [currentPage, pageSize, refreshKey, filters]);

  const loadExternalFinanceData = async (id: string, loginSource: string) => {
    setIsLoading(true);
    try {
      let endpoint = "";
      if (loginSource === "admin_login") {
        endpoint = `/admin/financing/external_financed_list?page=${currentPage}&perPage=${pageSize}&search=${filters.search || ""}`;
      } else if (loginSource === "user_login") {
        endpoint = `/user/financing/mark_external_list/${id}?page=${currentPage}&perPage=${pageSize}&search=${filters.search || ""}`;
      }
      const res: any = await dispatch(
        callCommonApi({
          method: "GET",
          endpoint: endpoint,
        }),
      );
      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          let externalFinanceData = res.payload?.data?.external_requests || [];
          if (!externalFinanceData.length) {
            setAllExternalFinanceData([]);
            setTotalPages(1);
            return;
          }
          const updatedData = externalFinanceData.map((item: any) => ({
            ...item,
            // isSellerBusiness: item.seller_business_id === id,
          }));
          setAllExternalFinanceData(updatedData);
          setTotalPages(res.payload?.data?.profiles?.last_page || 1);
        } else {
          setAllExternalFinanceData([]);
          showAlert({
            type: "error",
            message:
              res.payload?.message || "Something went wrong. Please try again.",
          });
        }
      } else {
        setAllExternalFinanceData([]);
        showAlert({
          type: "error",
          message:
            res.payload?.message || "Something went wrong. Please try again.",
        });
      }
    } catch (err: any) {
      setAllExternalFinanceData([]);
      showAlert({
        type: "error",
        message: err?.message || "Something went wrong. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const externalFinanceTableAction = (type: string, row: any) => {
    setTableRowData(row);
    setApiErrorMessage("");
    if (type === "Update") {
      setIsEditMode(true);
      setModalType("MARK_INVOICE_FINANCE");
    } else if (type === "Reject") {
      setModalType("REQUEST_REJECT");
      // showAlert({
      //   type: "error",
      //   message: "Payment request rejected pending.",
      // });
    } else if (type === "Cancel") {
      setIsEditMode(false);
      setModalType("REQUEST_CANCEL");
    } else if (type === "ViewDetails") {
      setIsEditMode(false);
      setModalType("EXTERNAL_FINANCE_DETAILS_VIEW");
    } else if (type === "Disbursed") {
      setIsEditMode(false);
      setModalType("FINANCE_DISBURSE");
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
    if (reqSting === "MARK_INVOICE_FINANCE") {
      reqPayload = {
        ...values,
        invoice_id: tableRowData.invoice_id,
        business_id: tableRowData.invoice.business_id || "",
        financed_amount: values.finance_amount,
        tenure_days: values.financing_tenure,
        lender_bank_details: {
          custom_lender_name: values.lender_name,
          bank_name: values.collection_bank_name,
          ifsc: values.collection_ifsc,
          account_no: values.collection_bank_account,
          loan_reference_no: values.loan_reference_no,
        },
        // request_id: tableRowData.id,
      };

      endpoint = `/user/financing/edit_external/${tableRowData.id}`;
    } else if (reqSting === "REQUEST_REJECT") {
      reqPayload = {
        ...values,
        business_id: tableRowData.seller_business_id,
      };
      endpoint = `/user/payment/payment-request/${tableRowData.request_id}/reject`;
    } else if (reqSting === "REQUEST_CANCEL") {
      reqPayload = {
        ...values,
        external_id: tableRowData.id,
        business_id: tableRowData.invoice.business_id || "",
      };
      endpoint = `/user/financing/cancel_external`;
    } else if (reqSting === "FINANCE_DISBURSE") {
      reqPayload = {
        ...values,
        request_id: tableRowData.request_id,
      };
      endpoint = `/admin/financing/disburse`;
    }

    try {
      let res: any;

      res = await dispatch(
        callCommonApi({
          method: isEditMode ? "PUT" : "POST",
          endpoint: endpoint,
          payload: reqPayload,
        }),
      );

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
    allExternalFinanceData,
    setCurrentPage,
    setPageSize,
    externalFinanceTableAction,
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
    loginSource,
  };
};
