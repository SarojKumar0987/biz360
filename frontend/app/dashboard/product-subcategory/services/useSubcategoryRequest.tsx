import { useAppAlert } from "@/app/context/AlertContext";
import { callCommonApi } from "@/store/slices/commonAPISlice";
import { prepareFile } from "@/utility/siteConfig";
import { useRouter } from "expo-router";
import React from "react";
import { useDispatch } from "react-redux";

export const useSubcategoryRequest = () => {
  const router = useRouter();
  const dispatch = useDispatch<any>();
  const { showAlert } = useAppAlert();

  const [isLoading, setIsLoading] = React.useState(false);
  const [isEditMode, setIsEditMode] = React.useState(false);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [subcategoryData, setSubcategoryData] = React.useState<any[]>([]);
  const [industriesList, setIndustriesList] = React.useState<
    { label: string; value: any }[]
  >([]);
  const [categoriesList, setCategoriesList] = React.useState<
    { label: string; value: any }[]
  >([]);
  const [modalType, setModalType] = React.useState<string | null>(null);
  const [tableRowData, setTableRowData] = React.useState<any>(null);
  const [apiErrorMessage, setApiErrorMessage] = React.useState<string>("");
  const [refreshKey, setRefreshKey] = React.useState(0);

  React.useEffect(() => {
    const init = async () => {
      await loadIndustries();
      await loadCategories();
      await loadSubcategoryData();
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

  const loadCategories = async () => {
    try {
      const res: any = await dispatch(
        callCommonApi({
          method: "GET",
          endpoint: "/admin/categories/list",
        }),
      );
      if (res.meta.requestStatus === "fulfilled" && res.payload?.status) {
        const list = (res.payload?.data || []).map((item: any) => ({
          label: item.category_name,
          value: item.id,
        }));
        setCategoriesList(list);
      }
    } catch (err: any) {
      console.log("Error loading categories", err);
    }
  };

  const loadSubcategoryData = async () => {
    setIsLoading(true);
    try {
      const res: any = await dispatch(
        callCommonApi({
          method: "GET",
          endpoint: "/admin/subcategories/list",
        }),
      );
      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          const list = res.payload?.data || [];
          setSubcategoryData(list);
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

  const subcategoryTableAction = (type: string, row: any) => {
    setTableRowData(row);
    setApiErrorMessage("");
    if (type === "Update") {
      setIsEditMode(true);
      setModalType("UPDATE_SUBCATEGORY");
    } else if (type === "Delete") {
      showAlert({
        type: "warning",
        message: `Are you sure you want to delete ${row?.subcategory_name} this subcategory?`,
        onConfirm: () =>
          handleSubmitRequest("DELETE_SUBCATEGORY", { id: row?.id }),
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

    if (reqString === "ADD_SUBCATEGORY" || reqString === "UPDATE_SUBCATEGORY") {
      const icon_image = await prepareFile(values.icon_image);
      if (reqString === "UPDATE_SUBCATEGORY") {
        reqFormData.append("id", tableRowData?.id);
      }
      if (typeof icon_image === "object") {
        reqFormData.append("icon_image", icon_image as any);
      }
      reqFormData.append("industry_id", values.industry_id);
      reqFormData.append("category_id", values.category_id);
      reqFormData.append("subcategory_name", values.subcategory_name);
      reqFormData.append("description", values.description);
      reqFormData.append("sort_order", values.sort_order);

      reqFormData.append("is_active", values.is_active ? "1" : "0");
      endpoint = "/admin/subcategories/upsert";
    } else if (reqString === "DELETE_SUBCATEGORY") {
      endpoint = `/admin/subcategories/delete/${values.id}`;
    }

    try {
      let res: any;
      if (
        reqString === "ADD_SUBCATEGORY" ||
        reqString === "UPDATE_SUBCATEGORY"
      ) {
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
            message: res.payload?.message || "Subcategory created successfully",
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
    setModalType("ADD_SUBCATEGORY");
  };

  return {
    router,
    isLoading,
    currentPage,
    totalPages,
    pageSize,
    subcategoryData,
    industriesList,
    categoriesList,
    setCurrentPage,
    setPageSize,
    subcategoryTableAction,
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
