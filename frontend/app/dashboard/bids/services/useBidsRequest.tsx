import { useAppAlert } from "@/app/context/AlertContext";
import { clearBidList, getBids } from "@/store/slices/bidSlice";
import { useRouter } from "expo-router";
import React from "react";
import { useColorScheme } from "react-native";
import { useDispatch, useSelector } from "react-redux";

export const useBidsRequest = () => {
  const router = useRouter();
  const theme = useColorScheme();
  const dispatch = useDispatch<any>();
  const { showAlert } = useAppAlert();
  const [isLoading, setIsLoading] = React.useState(false);
  const [isEditMode, setIsEditMode] = React.useState(false);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [bidsRequestData, setBidsRequestData] = React.useState<any[]>([]);
  const [businessId, setBusinessId] = React.useState<string>("");
  const [modalType, setModalType] = React.useState<string | null>(null);
  const [tableRowData, setTableRowData] = React.useState<any>(null);
  const [apiErrorMessage, setApiErrorMessage] = React.useState<string>("");
  const [refreshKey, setRefreshKey] = React.useState(0);
  const [filters, setFilters] = React.useState<Record<string, any>>({});
  const [showMore, setShowMore] = React.useState(false);

  const { bidList, bidPagination, loading } = useSelector(
    (state: any) => state.allBidList,
  );

  const totalPages = bidPagination?.last_page || 1;

  React.useEffect(() => {
    dispatch(
      getBids({
        page: currentPage,
        per_page: pageSize,
        ...filters,
      }),
    );
    return () => dispatch(clearBidList());
  }, [dispatch, currentPage, pageSize, filters, refreshKey]);

  const formattedBidList = React.useMemo(() => {
    return (
      bidList?.map((item: any) => {
        let buyer: any = {};

        try {
          buyer = item?.buyer_info || {};
        } catch (e) {
          buyer = {};
        }

        return {
          id: item.quotation_id,

          // Required for table columns
          sales_invoice: {
            invoice_number: item?.quotation_number || "-",
            total_amount: item?.total_amount || "0",
          },

          request_status: item?.current_status || "-",

          isSellerBusiness:
            item?.business_id === item?.seller_info?.business_id,

          due_amount: item?.payment_term?.payment_amount || "0",

          request_amount: item?.payment_term?.payment_amount || "0",

          request_mode: item?.quotation_source || "-",

          next_due_date: item?.payment_term?.due_date || null,

          //upi_id: "-", // not available in API

          payment_status:
            item?.payment_term?.payment_amount > 0 ? "not_paid" : "paid",

          remarks: item?.internal_note || "-",

          // optional extra (if needed later)
          customer_name: buyer?.customer_name || "-",
          phone: buyer?.phone || "-",
        };
      }) || []
    );
  }, [bidList]);

  const showInvoiceDetails = (invoiceId: any, isEdit?: boolean) => {
    router.push(
      `/dashboard/add-item-invoice?id=${invoiceId}&type=bids&isEdit=${isEdit}` as any,
    );
  };

  const bidsTableAction = (type: string, row: any) => {
    switch (type) {
      case "negotiate":
      case "viewDetails":
        showInvoiceDetails(row?.id, false);
        break;

      default:
        break;
    }
  };

  return {
    router,
    isLoading,
    currentPage,
    totalPages,
    pageSize,
    bidsRequestData,
    setCurrentPage,
    setPageSize,
    bidsTableAction,
    isEditMode,
    setModalType,
    modalType,
    tableRowData,
    apiErrorMessage,
    setApiErrorMessage,
    businessId,
    formattedBidList,
    bidPagination,
    filters,
    setFilters,
    showMore,
    setShowMore,
  };
};
