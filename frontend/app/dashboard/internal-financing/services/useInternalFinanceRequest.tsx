import { useAppAlert } from "@/app/context/AlertContext";
import { callCommonApi } from "@/store/slices/commonAPISlice";
import { getbusinessId, getLoginSource } from "@/utility/siteConfig";
import { useRouter } from "expo-router";
import React from "react";
import { useColorScheme } from "react-native";
import { useDispatch } from "react-redux";

export const useInternalFinance = () => {
  const router = useRouter();
  const theme = useColorScheme();
  const dispatch = useDispatch<any>();
  const { showAlert } = useAppAlert();
  const [isLoading, setIsLoading] = React.useState(false);
  const [isEditMode, setIsEditMode] = React.useState(false);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [allInternalFinanceData, setAllInternalFinanceData] = React.useState<
    any[]
  >([]);
  const [lendersListData, setlendersListData] = React.useState<any[]>([]);

  const [businessId, setBusinessId] = React.useState<string>("");
  const [loginSource, setLoginSource] = React.useState<string>("");
  const [modalType, setModalType] = React.useState<string | null>(null);
  const [tableRowData, setTableRowData] = React.useState<any>(null);
  const [apiErrorMessage, setApiErrorMessage] = React.useState<string>("");
  const [refreshKey, setRefreshKey] = React.useState(0);
  const [showMore, setShowMore] = React.useState(false);
  const [filters, setFilters] = React.useState<Record<string, any>>({});

  React.useEffect(() => {
    const init = async () => {
      const business_Id: any = await getbusinessId();
      const login_source: any = await getLoginSource();
      setLoginSource(login_source);
      // await setBusinessId(business_Id);
      await loadLendersList(login_source);
      loadInternalFinanceData(business_Id, login_source);
    };

    init();
  }, [currentPage, pageSize, refreshKey, filters]);

  const loadLendersList = async (loginSource: string) => {
    setIsLoading(true);
    try {
      let endpoint = "";

      if (loginSource === "admin_login") {
        endpoint = `/admin/lenders/list`;
      } else if (loginSource === "user_login") {
        endpoint = `/user/lenders/list`;
      }

      const res: any = await dispatch(
        callCommonApi({
          method: "GET",
          endpoint: endpoint,
        }),
      );
      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          let lenderData = res.payload?.data || [];
          if (!lenderData.length) {
            setlendersListData([]);

            return;
          }

          setlendersListData(lenderData);
          setTotalPages(res.payload?.data?.profiles?.last_page || 1);
        } else {
          setlendersListData([]);
          showAlert({
            type: "error",
            message:
              res.payload?.message || "Something went wrong. Please try again.",
          });
        }
      } else {
        setlendersListData([]);
        showAlert({
          type: "error",
          message:
            res.payload?.message || "Something went wrong. Please try again.",
        });
      }
    } catch (err: any) {
      setlendersListData([]);
      showAlert({
        type: "error",
        message: err?.message || "Something went wrong. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadInternalFinanceData = async (id: string, loginSource: string) => {
    setIsLoading(true);
    try {
      let endpoint = "";

      if (loginSource === "admin_login") {
        endpoint = `/admin/financing/request_list?page=${currentPage}&perPage=${pageSize}&search=${filters.search || ""}`;
      } else if (loginSource === "user_login") {
        endpoint = `/user/financing/request_list/${id}?page=${currentPage}&perPage=${pageSize}&search=${filters.search || ""}`;
      }

      const res: any = await dispatch(
        callCommonApi({
          method: "GET",
          endpoint: endpoint,
        }),
      );
      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          let externalFinanceData = res.payload?.data?.requests || [];
          if (!externalFinanceData.length) {
            setAllInternalFinanceData([]);
            setTotalPages(1);
            return;
          }
          // const updatedData = externalFinanceData.map((item: any) => ({
          //   ...item,
          //   isSellerBusiness: item.seller_business_id === id,
          // }));
          setAllInternalFinanceData(externalFinanceData);
          setTotalPages(res.payload?.data?.profiles?.last_page || 1);
        } else {
          setAllInternalFinanceData([]);
          showAlert({
            type: "error",
            message:
              res.payload?.message || "Something went wrong. Please try again.",
          });
        }
      } else {
        setAllInternalFinanceData([]);
        showAlert({
          type: "error",
          message:
            res.payload?.message || "Something went wrong. Please try again.",
        });
      }
    } catch (err: any) {
      setAllInternalFinanceData([]);
      showAlert({
        type: "error",
        message: err?.message || "Something went wrong. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const internalFinanceTableAction = async (type: string, row: any) => {
    setTableRowData(row);
    setApiErrorMessage("");
    if (type === "Update") {
      setIsEditMode(true);
      setModalType("REQUEST_FINANCING");
    } else if (type === "Reject") {
      setIsEditMode(false);
      setModalType("REQUEST_REJECT");
    } else if (type === "Cancel") {
      setIsEditMode(false);
      setModalType("REQUEST_CANCEL");
    } else if (type === "ViewDetails") {
      setIsEditMode(false);
      setModalType("INTERNAL_FINANCE_DETAILS_VIEW");
    } else if (type === "Approve") {
      setIsEditMode(false);
      setModalType("REQUEST_APPROVE");
    } else if (type === "Proceed") {
      setIsEditMode(false);

      showAlert({
        type: "warning",
        message: `Are you sure you want to proceed - ${row.requested_amount} for finance?`,
        onConfirm: () => {
          handleSubmitRequest(type, row);
        },
      });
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
    let reqFormData = new FormData();
    let endpoint = "";
    setIsLoading(true);

    if (reqSting === "REQUEST_REJECT") {
      reqPayload = {
        // ...values,
        request_id: tableRowData.request_id,
        reason: values.remarks,
      };
      endpoint = `/admin/financing/reject`;
    } else if (reqSting === "REQUEST_CANCEL") {
      reqPayload = {
        ...values,
        business_id: tableRowData.business_id,
        request_id: tableRowData.request_id,
      };
      endpoint = `/user/financing/cancel_request`;
    } else if (reqSting === "REQUEST_FINANCING") {
      reqPayload = {
        // ...values,
        business_id: tableRowData.business_id,
        request_id: tableRowData.request_id,
        requested_amount: values.finance_amount,
        reason: values.remarks,
        tenure_days: values.financing_tenure,
      };
      endpoint = `/user/financing/edit_internal/${tableRowData.request_id}`;
    } else if (reqSting === "Proceed") {
      reqPayload = {
        request_id: values.request_id,
      };
      endpoint = `/admin/financing/process`;
    } else if (reqSting === "REQUEST_APPROVE") {
      reqPayload = {
        // ...values,
        lender_id: values.lender_name,
        request_id: tableRowData.request_id,
        invoice_id: tableRowData.invoice_id,
        business_id: tableRowData.business_id || "",
        approved_amount: values.finance_amount,
        tenure_days: values.financing_tenure,
        remarks: values.remarks,
        interest_rate: values.interest_rate,
        lender_bank_details: {
          // custom_lender_name: values.lender_name,
          bank_name: values.collection_bank_name,
          ifsc: values.collection_ifsc,
          account_no: values.collection_bank_account,
          loan_reference_no: values.loan_reference_no,
        },
      };

      endpoint = `/admin/financing/approve`;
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
          if (reqSting === "Proceed")
            showAlert({
              type: "error",
              message:
                res.payload?.message ||
                "Something went wrong. Please try again.",
            });
          setApiErrorMessage(
            res.payload?.message || "Something went wrong. Please try again.",
          );
        }
      } else {
        if (reqSting === "Proceed")
          showAlert({
            type: "error",
            message:
              res.payload?.message || "Something went wrong. Please try again.",
          });
        setApiErrorMessage(
          res.payload?.message || "Something went wrong. Please try again.",
        );
      }
    } catch (err: any) {
      console.log("Error in handleSubmitRequest:", err);
      if (reqSting === "Proceed")
        showAlert({
          type: "error",
          message: err?.message || "Something went wrong. Please try again.",
        });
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
    allInternalFinanceData,
    setCurrentPage,
    setPageSize,
    internalFinanceTableAction,
    isEditMode,
    setIsEditMode,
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
    lendersListData,
  };
};
