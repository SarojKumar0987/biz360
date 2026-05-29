import { useAppAlert } from "@/app/context/AlertContext";
import { callCommonApi } from "@/store/slices/commonAPISlice";
import { getbusinessId, prepareFile } from "@/utility/siteConfig";
import { useRouter } from "expo-router";
import React from "react";
import { useDispatch } from "react-redux";

export const useCatalogRequest = () => {
  const router = useRouter();
  const dispatch = useDispatch<any>();
  const { showAlert } = useAppAlert();

  const [isLoading, setIsLoading] = React.useState(false);
  const [isEditMode, setIsEditMode] = React.useState(false);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [catalogData, setCatalogData] = React.useState<any[]>([]);
  const [industriesList, setIndustriesList] = React.useState<
    { label: string; value: any }[]
  >([]);
  const [categoriesList, setCategoriesList] = React.useState<
    { label: string; value: any }[]
  >([]);
  const [subcategoriesList, setSubcategoriesList] = React.useState<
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
      await loadSubcategories();
      await loadCatalogData();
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

  const loadSubcategories = async () => {
    try {
      const res: any = await dispatch(
        callCommonApi({
          method: "GET",
          endpoint: "/admin/subcategories/list",
        }),
      );
      if (res.meta.requestStatus === "fulfilled" && res.payload?.status) {
        const list = (res.payload?.data || []).map((item: any) => ({
          label: item.subcategory_name,
          value: item.id,
        }));
        setSubcategoriesList(list);
      }
    } catch (err: any) {
      console.log("Error loading subcategories", err);
    }
  };

  const loadCatalogData = async () => {
    setIsLoading(true);
    try {
      const res: any = await dispatch(
        callCommonApi({
          method: "GET",
          endpoint: "/product_catalog",
        }),
      );
      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          const list = res.payload?.data || [];
          setCatalogData(list);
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

  const catalogTableAction = (type: string, row: any) => {
    setTableRowData(row);
    setApiErrorMessage("");
    if (type === "Update") {
      setIsEditMode(true);
      setModalType("MANUAL_PAYMENT_DETAILS");
    }
  };

  const handleSubmitRequest = async (
    reqString: string,
    values: any,
    resetForm?: any,
  ) => {
    let reqFormData = new FormData();
    let endpoint = "/product_catalog";
    setIsLoading(true);

    const businessId = await getbusinessId();

    if (reqString === "ADD_CATALOG") {
      const primary_image = await prepareFile(values.primary_image);

      reqFormData.append("business_id", businessId || "");
      reqFormData.append("industry_id", values.industry_id);
      reqFormData.append("category_id", values.category_id);
      reqFormData.append("subcategory_id", values.subcategory_id);
      reqFormData.append("name", values.name);
      reqFormData.append("description", values.description);
      reqFormData.append("item_type", values.item_type);
      reqFormData.append("sku", values.sku);
      reqFormData.append("barcode", values.barcode);
      reqFormData.append("unit", values.unit);
      reqFormData.append("unit_value", values.unit_value.toString());
      reqFormData.append(
        "allow_decimal_qty",
        values.allow_decimal_qty ? "1" : "0",
      );
      reqFormData.append("min_price", values.min_price.toString());
      reqFormData.append("max_price", values.max_price.toString());
      reqFormData.append("price_type", values.price_type);
      reqFormData.append("display_price", values.display_price.toString());
      reqFormData.append(
        "default_discount_percentage",
        values.default_discount_percentage.toString(),
      );
      reqFormData.append("gst_percentage", values.gst_percentage.toString());
      reqFormData.append("tax_type", values.tax_type);
      reqFormData.append("is_taxable", values.is_taxable ? "1" : "0");
      reqFormData.append("hsn_code", values.hsn_code);
      reqFormData.append("sac_code", values.sac_code);
      reqFormData.append("cess_percentage", values.cess_percentage.toString());
      reqFormData.append(
        "price_includes_tax",
        values.price_includes_tax ? "1" : "0",
      );
      reqFormData.append("currency", values.currency);
      reqFormData.append("stock_quantity", values.stock_quantity.toString());
      reqFormData.append("moq", values.moq.toString());
      reqFormData.append("max_order_qty", values.max_order_qty.toString());
      reqFormData.append("is_negotiable", values.is_negotiable ? "1" : "0");
      reqFormData.append("is_active", values.is_active ? "1" : "0");
      reqFormData.append("primary_image", primary_image as any);
      reqFormData.append("tags", values.tags);
      reqFormData.append("sort_order", values.sort_order.toString());
      reqFormData.append("status", values.status);
      reqFormData.append("approval_status", values.approval_status);

      // JSON string representation of attributes
      const attributesObj = {
        color: "Default",
        storage: "N/A",
        ram: "N/A",
      };
      reqFormData.append("attributes", JSON.stringify(attributesObj));
    }

    try {
      const res: any = await dispatch(
        callCommonApi({
          method: "POST_FORMDATA",
          endpoint: endpoint,
          payload: reqFormData,
        }),
      );
      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          resetForm && resetForm();
          setModalType(null);
          setIsEditMode(false);
          showAlert({
            type: "success",
            message:
              res.payload?.message || "Product added to catalog successfully",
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
    setModalType("ADD_CATALOG");
  };

  return {
    router,
    isLoading,
    currentPage,
    totalPages,
    pageSize,
    catalogData,
    industriesList,
    categoriesList,
    subcategoriesList,
    setCurrentPage,
    setPageSize,
    catalogTableAction,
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
