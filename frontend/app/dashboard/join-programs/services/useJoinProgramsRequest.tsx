import { useAppAlert } from "@/app/context/AlertContext";
import { callCommonApi } from "@/store/slices/commonAPISlice";
import { getbusinessId, getLoginSource } from "@/utility/siteConfig";
import { useRouter } from "expo-router";
import React from "react";
import { useColorScheme } from "react-native";
import { useDispatch } from "react-redux";

export const useJoinProgramsRequest = () => {
  const router = useRouter();
  const theme = useColorScheme();
  const dispatch = useDispatch<any>();
  const { showAlert } = useAppAlert();
  const [isLoading, setIsLoading] = React.useState(false);
  const [isEditMode, setIsEditMode] = React.useState(false);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [joinProgramData, setJoinProgramData] = React.useState<any[]>([]);
  const [businessId, setBusinessId] = React.useState<string>("");
  const [loginSource, setLoginSource] = React.useState<string | null>(null);
  const [modalType, setModalType] = React.useState<string | null>(null);
  const [tableRowData, setTableRowData] = React.useState<any>(null);
  const [apiErrorMessage, setApiErrorMessage] = React.useState<string>("");
  const [refreshKey, setRefreshKey] = React.useState(0);
  const [detailsVisible, setDetailsVisible] = React.useState(false);

  const [showMore, setShowMore] = React.useState(false);
  const [filters, setFilters] = React.useState<Record<string, any>>({});

  React.useEffect(() => {
    const init = async () => {
      const business_Id: any = await getbusinessId();
      const loginSrc = await getLoginSource();
      setLoginSource(loginSrc);
      setBusinessId(business_Id);
      loadJoinProgramsData(business_Id);
    };

    init();
  }, [currentPage, pageSize, refreshKey, filters]);

  const loadJoinProgramsData = async (id: string) => {
    setIsLoading(true);
    try {
      const endpoint = `/user/program/membership_details/${id}?page=${currentPage}&perPage=${pageSize}&search=${filters.search || ""}`;

      const res: any = await dispatch(
        callCommonApi({
          method: "GET",
          endpoint: endpoint,
        }),
      );
      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          if (!res.payload?.data?.list?.length) {
            setJoinProgramData([]);
            setTotalPages(1);
            return;
          }
          const updatedData = res.payload?.data.list.map((item: any) => ({
            ...item,
            // isSellerBusiness: item.seller_business_id === id,
          }));
          setJoinProgramData(updatedData);
          setTotalPages(1);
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

  const joinProgramsTableAction = (type: string, row: any) => {
    setTableRowData(row);
    setApiErrorMessage("");
    if (type === "Update") {
      setIsEditMode(true);
      setModalType("MANUAL_PAYMENT_DETAILS");
    } else if (type === "ViewDetails") {
      setDetailsVisible(true);
    }
  };

  const handleSubmitRequest = async (
    reqSting: string,
    values: any,
    resetForm?: any,
  ) => {
    let reqPayload: any = {};
    // let reqFormData = new FormData();
    let endpoint = "";
    setIsLoading(true);

    try {
      let res: any;

      res = await dispatch(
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

  const formatDate = (date?: string | null) => {
    if (!date) return "-";
    const d = new Date(date);
    return `${String(d.getDate()).padStart(2, "0")}-${String(
      d.getMonth() + 1,
    ).padStart(2, "0")}-${d.getFullYear()}`;
  };

  return {
    router,
    isLoading,
    currentPage,
    totalPages,
    pageSize,
    joinProgramData,
    setCurrentPage,
    setPageSize,
    joinProgramsTableAction,
    isEditMode,
    setModalType,
    modalType,
    tableRowData,
    apiErrorMessage,
    setApiErrorMessage,
    handleSubmitRequest,
    businessId,
    setFilters,
    showMore,
    loginSource,
    filters,
    formatDate,
    setDetailsVisible,
    selectedId: tableRowData?.program_id,
    detailsVisible: detailsVisible,
  };
};
