import { useAppAlert } from "@/app/context/AlertContext";
import { callCommonApi } from "@/store/slices/commonAPISlice";
import { prepareFile } from "@/utility/siteConfig";
import { useRouter } from "expo-router";
import React from "react";
import { useDispatch } from "react-redux";

export const useCategoryRequest = () => {
  const router = useRouter();
  const dispatch = useDispatch<any>();
  const { showAlert } = useAppAlert();

  const [isLoading, setIsLoading] = React.useState(false);
  const [isEditMode, setIsEditMode] = React.useState(false);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [categoryData, setCategoryData] = React.useState<any[]>([]);
  const [industriesList, setIndustriesList] = React.useState<
    { label: string; value: any }[]
  >([]);
  const [modalType, setModalType] = React.useState<string | null>(null);
  const [tableRowData, setTableRowData] = React.useState<any>(null);
  const [apiErrorMessage, setApiErrorMessage] = React.useState<string>("");
  const [refreshKey, setRefreshKey] = React.useState(0);

  React.useEffect(() => {
    const init = async () => {
      await loadIndustries();
      await loadCategoryData();
    };
    init();
  }, [refreshKey]);

  const loadIndustries = async () => {
    try {
      const res: any = await dispatch(
        callCommonApi({
          method: "GET",
          endpoint: "/admin/industries/list",
        }),
      );
      if (res.meta.requestStatus === "fulfilled" && res.payload?.status) {
        const list = (res.payload?.data || []).map((item: any) => ({
          label: item.industry_name,
          value: item.id,
        }));
        setIndustriesList(list);
      }
    } catch (err: any) {
      console.log("Error loading industries", err);
    }
  };

  const loadCategoryData = async () => {
    setIsLoading(true);
    try {
      const res: any = await dispatch(
        callCommonApi({
          method: "GET",
          endpoint: "/admin/categories/list",
        }),
      );
      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          const list = res.payload?.data || [];
          setCategoryData(list);
          setTotalPages(1);
        } else {
          showAlert({
            type: "error",
            message: res.payload?.message || "Something went wrong.",
          });
        }
      } else {
        showAlert({
          type: "error",
          message: res.payload?.message || "Something went wrong.",
        });
      }
    } catch (err: any) {
      showAlert({
        type: "error",
        message: err?.message || "Something went wrong.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const categoryTableAction = (type: string, row: any) => {
    setTableRowData(row);
    setApiErrorMessage("");
    if (type === "Update") {
      setIsEditMode(true);
      setModalType("UPDATE_CATEGORY");
    } else if (type === "Delete") {
      showAlert({
        type: "warning",
        message: `Are you sure you want to delete ${row?.category_name} this category?`,
        onConfirm: () =>
          handleSubmitRequest("DELETE_CATEGORY", { id: row?.id }),
      });
    }
  };

  const handleSubmitRequest = async (
    reqString: string,
    values: any,
    resetForm?: any,
  ) => {
    let reqFormData = new FormData();
    let endpoint = "";
    setIsLoading(true);

    if (reqString === "ADD_CATEGORY" || reqString === "UPDATE_CATEGORY") {
      const icon_image = await prepareFile(values.icon_image);
      if (reqString === "UPDATE_CATEGORY") {
        reqFormData.append("id", tableRowData?.id);
      }
      if (typeof icon_image === "object") {
        reqFormData.append("icon_image", icon_image as any);
      }
      reqFormData.append("industry_id", values.industry_id);
      reqFormData.append("category_name", values.category_name);
      reqFormData.append("description", values.description);
      // reqFormData.append("icon_image", icon_image as any);
      reqFormData.append("sort_order", values.sort_order);
      reqFormData.append("is_active", values.is_active ? "1" : "0");
      endpoint = "/admin/categories/upsert";
    } else if (reqString === "DELETE_CATEGORY") {
      endpoint = `/admin/categories/delete/${values.id}`;
    }

    try {
      let res: any;
      if (reqString === "ADD_CATEGORY" || reqString === "UPDATE_CATEGORY") {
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
            message: res.payload?.message || "Category created successfully",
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
    setModalType("ADD_CATEGORY");
  };

  return {
    router,
    isLoading,
    currentPage,
    totalPages,
    pageSize,
    categoryData,
    industriesList,
    setCurrentPage,
    setPageSize,
    categoryTableAction,
    isEditMode,
    setModalType,
    modalType,
    tableRowData,
    apiErrorMessage,
    setApiErrorMessage,
    handleSubmitRequest,
    handleClickAdd,
  };
};
