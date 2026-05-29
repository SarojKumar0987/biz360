import { useAppAlert } from "@/app/context/AlertContext";
import { getPreOrders } from "@/store/slices/preOrderSlice";
import { useRouter } from "expo-router";
import React from "react";
import { useColorScheme } from "react-native";
import { useDispatch, useSelector } from "react-redux";

export const usePreOrders = () => {
  const dispatch = useDispatch<any>();
  const router = useRouter();
  const { showAlert } = useAppAlert();

  const theme = useColorScheme();

  const [isLoading, setIsLoading] = React.useState(false);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [showMore, setShowMore] = React.useState(false);
  const [filters, setFilters] = React.useState<Record<string, any>>({});

  const { preOrderList, preOrderPagination } = useSelector(
    (state: any) => state.allPreOrderList,
  );
  const [invoicePreferenceData, setInvoicePreferenceData] =
    React.useState<any>();
  const [modalType, setModalType] = React.useState<
    null | "CREATE_INVOICE" | "EDIT_INVOICE"
  >(null);

  const totalPages = preOrderPagination?.last_page || 1;

  // API Call
  React.useEffect(() => {
    dispatch(
      getPreOrders({
        page: currentPage,
        per_page: pageSize,
        ...filters,
      }),
    );
  }, [dispatch, currentPage, pageSize, filters]);

  // Format data (same like bids)
  const formattedPOList = React.useMemo(() => {
    return (
      preOrderList?.map((item: any) => ({
        purchase_order_id: item.purchase_order_id,
        purchase_order_number: item.purchase_order_number,

        status: item.current_status,

        vendor_name: item?.buyer_info?.customer_name || "-",

        total_amount: `₹ ${item.total_amount || "0"}`,

        order_date: item.order_date,

        po_locked: item.po_locked,
      })) || []
    );
  }, [preOrderList]);

  // Actions (same style as bids)
  const preOrderAction = (type: string, row: any) => {
    switch (type) {
      case "view":
        router.push(
          `/dashboard/add-item-invoice?id=${row.purchase_order_id}&type=pre-order&isEdit=false`,
        );
        break;

      case "edit":
        router.push(
          `/dashboard/add-item-invoice?id=${row.purchase_order_id}&type=pre-order&isEdit=true`,
        );
        break;

      default:
        console.log("Action not implemented:", type);
    }
  };

  return {
    isLoading,
    currentPage,
    totalPages,
    pageSize,
    setCurrentPage,
    setPageSize,
    formattedPOList,
    preOrderAction,
    invoicePreferenceData,
    setInvoicePreferenceData,
    modalType,
    setModalType,
    showMore,
    setShowMore,
    filters,
    setFilters,
  };
};
