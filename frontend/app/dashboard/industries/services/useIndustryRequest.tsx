import { useAppAlert } from "@/app/context/AlertContext";
import { callCommonApi } from "@/store/slices/commonAPISlice";
import { prepareFile } from "@/utility/siteConfig";
import { useRouter } from "expo-router";
import React from "react";
import { useDispatch } from "react-redux";

export const useRfqRequest = () => {
  const router = useRouter();

  const dispatch = useDispatch<any>();
  const { showAlert } = useAppAlert();
  const [isLoading, setIsLoading] = React.useState(false);
  const [isEditMode, setIsEditMode] = React.useState(false);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [industryRequestData, setIndustryRequestData] = React.useState<any[]>(
    [],
  );
  const [businessId, setBusinessId] = React.useState<string>("");
  const [modalType, setModalType] = React.useState<string | null>(null);
  const [tableRowData, setTableRowData] = React.useState<any>(null);
  const [apiErrorMessage, setApiErrorMessage] = React.useState<string>("");
  const [refreshKey, setRefreshKey] = React.useState(0);

  React.useEffect(() => {
    const init = async () => {
      loadIndustryRequestData();
    };

    init();
  }, [refreshKey, pageSize, currentPage]);

  const loadIndustryRequestData = async () => {
    setIsLoading(true);
    try {
      const endpoint = "/admin/industries/list";
      // ?page=" + currentPage + "&page_size=" + pageSize

      const res: any = await dispatch(
        callCommonApi({
          method: "GET",
          endpoint: endpoint,
        }),
      );
      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          if (!res.payload?.data?.length) {
            setIndustryRequestData([]);
            setTotalPages(1);
            return;
          }
          const updatedData = res.payload?.data;
          // .map((item: any) => ({
          //   ...item,
          //   isSellerBusiness: item.seller_business_id === id,
          // }));
          setIndustryRequestData(updatedData);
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

  const industryTableAction = (type: string, row: any) => {
    setTableRowData(row);
    setApiErrorMessage("");
    if (type === "Update") {
      setIsEditMode(true);
      setModalType("UPDATE_INDUSTRY");
    } else if (type === "Delete") {
      showAlert({
        type: "warning",
        message: `Are you sure you want to delete ${row?.industry_name} this industry?`,
        onConfirm: () =>
          handleSubmitRequest("DELETE_INDUSTRY", { id: row?.id }),
      });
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
    if (reqSting === "ADD_INDUSTRY" || reqSting === "UPDATE_INDUSTRY") {
      const banner_image = await prepareFile(values.banner_image);
      const icon = await prepareFile(values.icon);

      if (reqSting === "UPDATE_INDUSTRY") {
        reqFormData.append("id", tableRowData?.id);
      }
      if (typeof banner_image !== "string") {
        reqFormData.append("banner_image", banner_image as any);
      }
      if (typeof icon !== "string") {
        reqFormData.append("icon", icon as any);
      }
      reqFormData.append("industry_name", values.industry_name);
      reqFormData.append("description", values.description);

      reqFormData.append("sort_order", values.sort_order);
      reqFormData.append("is_active", values.is_active ? "1" : "0");

      endpoint = "/admin/industries/upsert";
    } else if (reqSting === "DELETE_INDUSTRY") {
      endpoint = `/admin/industries/delete/${values.id}`;
    }

    try {
      let res: any;
      if (reqSting === "ADD_INDUSTRY" || reqSting === "UPDATE_INDUSTRY") {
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
            method: "DELETE",
            endpoint: endpoint,
            // payload: reqPayload,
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
      setApiErrorMessage(
        err?.message || "Something went wrong. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleClickAdd = () => {
    setApiErrorMessage("");
    setTableRowData(null);
    setIsEditMode(false);
    setModalType("ADD_INDUSTRY");
  };

  return {
    router,
    isLoading,
    currentPage,
    totalPages,
    pageSize,
    industryRequestData,
    setCurrentPage,
    setPageSize,
    industryTableAction,
    isEditMode,
    setModalType,
    modalType,
    tableRowData,
    apiErrorMessage,
    setApiErrorMessage,
    handleSubmitRequest,
    businessId,
    handleClickAdd,
  };
};
