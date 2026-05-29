import { useAppAlert } from "@/app/context/AlertContext";
import CustomPagination from "@/components/custom/CustomPagination";
import CustomTable from "@/components/custom/CustomTable";
import EmptyState from "@/components/custom/EmptyState";
import IconTextButton from "@/components/custom/IconTextButton";
import ScreenLoader from "@/components/custom/ScreenLoader";
import StatusBadge from "@/components/statusBadge/StatusBadge";
import {
  easebuzzPaymentFailure,
  easebuzzPaymentSuccess,
  initiateEasebuzzPayment,
} from "@/store/slices/easebuzzInitiateSlice";
import { getPurchaseInvoiceDraft } from "@/store/slices/getInvoiceDraftSlice";
import { markNotificationRead } from "@/store/slices/notificationsSlice";
import { deletePurchaseInvoice } from "@/store/slices/purchaseInvoicedeleteSlice";
import {
  createManualPurchaseInvoice,
  getPurchaseInvoices,
} from "@/store/slices/purchaseInvoiceSlice";
import { useAppDispatch, useAppSelector } from "@/store/storeRoute";
import { getDayDifference } from "@/utility/commonMethod";
import { getbusinessId } from "@/utility/siteConfig";
import { useLocalSearchParams, useRouter } from "expo-router";
import moment from "moment";
import React, { useEffect, useState } from "react";
import { Image, ScrollView, Text, View } from "react-native";
import * as Yup from "yup";
import PaymentModal from "../payment/PaymentScreen";
import GenerateReceiptModal from "../payments-receipt/GenerateReceiptModal";
import PaymentLinkModal from "../payments-receipt/PaymentLinkModal ";
import ReverseReceiptModal from "../payments-receipt/ReverseReceiptModal";
import FilterBar from "../sales-invoices/components/FilterBar";
import ReusableModal from "../sales-invoices/components/modal/ReusableModal";
import { generateInvoicePdf } from "../sales-invoices/salesInvoicesServices/generateInvoicePdf";
import InvoiceStepOneForm from "./InvoiceStepOneForm";
import RejectReasonModal from "./RejectReasonModal";

const PurchaseInvoices = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { showAlert } = useAppAlert();

  const { purchaseInvoiceList, purchaseInvoicePagination, loading } =
    useAppSelector((s: any) => s.purchaseInvoice);
  const [openGenerate, setOpenGenerate] = useState(false);
  const [openPaymentModal, setOpenPaymentModal] = useState(false);
  const [openReverse, setOpenReverse] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [invoiceData, setInvoiceData] = useState<any>(0);
  const [paymentUrl, setPaymentUrl] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [open, setOpen] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [openRejectModal, setOpenRejectModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [rejectType, setRejectType] = useState<"REJECT" | "RETURN">("REJECT");
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(
    null,
  );

  const [apiErrorMessage, setApiErrorMessage] = React.useState("");

  /* ---------------- Fetch List ---------------- */

  const fetchInvoices = () => {
    dispatch(
      getPurchaseInvoices({
        page: currentPage,
        per_page: pageSize,
        ...filters,
      }),
    );
  };

  useEffect(() => {
    fetchInvoices();
  }, [currentPage, pageSize, filters, dispatch]);

  const { type } = useLocalSearchParams<{
    type?: string;
  }>();

  useEffect(() => {
    if (!type) return;

    const handlePayment = async () => {
      if (type === "success") {
        await dispatch(easebuzzPaymentSuccess());
        showAlert({
          type: "success",
          message: "Invoice Successfully Paid",
        });
        router.replace("/dashboard/purchase-invoice");
      } else if (type === "failure") {
        await dispatch(easebuzzPaymentFailure());
        showAlert({
          type: "error",
          message: "Payment Failed",
        });
        router.replace("/dashboard/purchase-invoice");
      }
    };

    handlePayment();
  }, [type]);

  /* ---------------- Columns ---------------- */

  const columns = [
    {
      header: "Actions",
      accessor: "id",
    },
    { header: "Invoice No", accessor: "purchase_invoice_number" },
    {
      header: "Source",
      accessor: "source_logo",
      wrap: true,
      render: (_: any, row: any) => {
        return (
          <View className="flex-row items-center gap-2">
            <Image
              source={require("@/assets/images/bharat-connect/bharat-connect-logo.png")}
              style={{ width: 24, height: 24 }}
              resizeMode="contain"
            />
            {/* <Text className="text-gray-800 font-medium">Bharat Connect</Text> */}
          </View>
        );
      },
    },
    {
      header: "Invoice Status",
      accessor: "invoice_status",
      render: (_: any, row: any) => (
        <StatusBadge status={row.invoice_status} message={row.invoice_status} />
      ),
    },

    {
      header: "Payment Status",
      accessor: "payment_status",
      render: (_: any, row: any) => (
        <StatusBadge status={row.payment_status} message={row.payment_status} />
      ),
    },
    { header: "Invoice Date", accessor: "invoice_date" },
    {
      header: "Seller",
      accessor: "seller_name",
      render: (_: any, row: any) => (
        <Text>
          {row?.seller_info?.name || row?.seller_info?.business_name || "N/A"}
        </Text>
      ),
    },
    { header: "Source", accessor: "source_tag" },
    { header: "Total Amount", accessor: "total_amount" },
  ];

  const totalPages = Math.ceil(
    (purchaseInvoicePagination?.total_records || 0) /
      (purchaseInvoicePagination?.per_page || 10),
  );

  const getInvoiceDataById = async (invoiceId: string) => {
    try {
      // setIsLoading(true);

      const res = await dispatch(getPurchaseInvoiceDraft(invoiceId));

      console.log("Get invoice draft response:", res);

      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload) {
          await generateInvoicePdf(res.payload, showAlert);
        } else {
          // showAlert({
          //   type: "error",
          //   message: res.payload?.message || "Failed to fetch invoice data",
          // });
        }
      } else {
        // showAlert({
        //   type: "error",
        //   message: res.payload?.message || "Failed to fetch invoice data",
        // });
      }
    } catch (err: any) {
      showAlert({
        type: "error",
        message: err?.message || "Failed to fetch invoice data",
      });
    } finally {
      // setIsLoading(false);
    }
  };

  const handleNavigate = async (row: any, isEdit?: boolean) => {
    const id = row.purchase_invoice_id;
    const invoice_id = row.linked_sales_invoice_id;

    // if (id) {
    //   router.push(
    //     `/dashboard/add-item-invoice?id=${id}&invoice_id=${invoice_id}&type=purchase&isEdit=${isEdit}`,
    //   );
    // }
    if (id) {
      const url = `/dashboard/add-item-invoice?id=${id}${
        invoice_id ? `&invoice_id=${invoice_id}` : ""
      }&type=purchase&isEdit=${isEdit}`;

      router.push(url as any);
    }
  };

  const handleNotificationAction = async (
    invoiceId: string,
    current_status: "ACCEPTED" | "REJECTED" | "RETURNED",
    reason?: string,
  ) => {
    try {
      const res = await dispatch(
        markNotificationRead({
          purchase_invoice_id: invoiceId,
          current_status,
          ...(reason && { rejection_reason: reason }),
        }),
      ).unwrap();

      showAlert({
        type: "success",
        message:
          res?.message ||
          `Invoice ${current_status.toLocaleLowerCase()} Successfully`,
      });

      fetchInvoices();
    } catch (err: any) {
      showAlert({
        type: "error",
        message: err || `Failed to ${current_status.toLowerCase()} invoice`,
      });
    }
  };

  const handleRejectSubmit = (reason: string) => {
    if (!selectedInvoiceId) return;

    const statusMap = {
      REJECT: "REJECTED",
      RETURN: "RETURNED",
    } as const;

    handleNotificationAction(selectedInvoiceId, statusMap[rejectType], reason);

    setOpenRejectModal(false);
  };

  const handleTableAction = (type: string, row: any) => {
    const id = row.purchase_invoice_id;

    const actions: Record<string, () => void> = {
      view: () => handleNavigate(row, false),
      edit: () => handleNavigate(id, true),
      download: () => getInvoiceDataById(id),
      send: () => console.log("Send:", id),
      generateReceipt: () => console.log("Generate Receipt:", id),
      downloadReceipt: () => console.log("Download Receipt:", id),
      accept: () => handleNotificationAction(id, "ACCEPTED"),
      reject: () => {
        setSelectedInvoiceId(id);
        setRejectType("REJECT");
        setOpenRejectModal(true);
      },

      returned: () => {
        setSelectedInvoiceId(id);
        setRejectType("RETURN");
        setOpenRejectModal(true);
      },
      payment: () => {
        setInvoiceData(row);
        setShowPayment(true);
      },
      delete: () => {
        showAlert({
          type: "warning",
          message: `Are you sure you want to delete Invoice - ${row.purchase_invoice_number}?`,
          onConfirm: async () => {
            try {
              const res = await dispatch(deletePurchaseInvoice(id)).unwrap();
              showAlert({
                type: "success",
                message: res?.message || "Invoice deleted successfully",
              });
              fetchInvoices();
            } catch (error: any) {
              showAlert({
                type: "error",
                message: error || "Failed to delete invoice",
              });
            }
          },
        });
      },
    };

    actions[type]?.();
  };

  const payFinalAmount = async (amount: any, method: any) => {
    const obj: any = {
      invoice_id: invoiceData?.purchase_invoice_id,
      payer_business_id: await getbusinessId(),
      payment_method_id: method?.payment_method_id,
    };
    const res = await dispatch(initiateEasebuzzPayment(obj)).unwrap();
    if (res.status) {
      const redirect_url = res?.redirect_url;
      if (redirect_url) {
        window.location.href = redirect_url;
      }
    } else {
      showAlert({
        type: "error",
        message: res?.message,
      });
    }
  };

  const getCustomActions = (row: any) => {
    const actions = [
      {
        label: "View",
        icon: "eye-outline",
        onPress: () => handleTableAction("view", row),
      },
    ];

    if (row.linked_sales_invoice_id) {
      if (row.invoice_status === "RECEIVED") {
        actions.push(
          {
            label: "Accept",
            icon: "checkmark-circle-outline",
            onPress: () => handleTableAction("accept", row),
          },
          {
            label: "Reject",
            icon: "close-circle-outline",
            onPress: () => handleTableAction("reject", row),
          },
          {
            label: "Return",
            icon: "arrow-undo-outline",
            onPress: () => handleTableAction("returned", row),
          },
        );
      }
      //  else if (
      //   row.invoice_status === "ACCEPTED" &&
      //   row.payment_status !== "PAID"
      // ) {
      //   actions.push({
      //     label: "Payment",
      //     icon: "wallet-outline",
      //     onPress: () => handleTableAction("payment", row),
      //   });
      // }
      else if (
        row.invoice_status === "ACCEPTED" &&
        row.payment_status === "PAID"
      ) {
        actions.push({
          label: "Download Receipt",
          icon: "download-outline",
          onPress: () => handleTableAction("downloadReceipt", row),
        });
      }
    } else {
      actions.push(
        {
          label: "Edit",
          icon: "create-outline",
          onPress: () => handleTableAction("edit", row),
        },
        {
          label: "Delete",
          icon: "trash-outline",
          onPress: () => handleTableAction("delete", row),
        },
      );
    }

    return actions;
  };

  const handleSubmit = async (values: any) => {
    setIsLoading(true);
    try {
      const payload = buildPurchasePayload(values);
      const res = await dispatch(createManualPurchaseInvoice(payload)).unwrap();
      if (res?.status) {
        setOpen(false);

        showAlert({
          type: "success",
          message: res?.message || "Invoice created successfully",
        });

        fetchInvoices();
      } else {
        setApiErrorMessage(res?.message || "Failed to create invoice");
      }
    } catch (e: any) {
      setApiErrorMessage(e?.message || "Failed to create invoice");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView
      className="flex-1 px-5 py-4"
      // contentContainerStyle={{ paddingBottom: 200 }}
    >
      <ScreenLoader visible={loading} text="Please wait..." />

      <ReusableModal visible={open} onClose={() => setOpen(false)}>
        <InvoiceStepOneForm
          type="purchase"
          validationSchema={validationSchema}
          onClose={() => setOpen(false)}
          onSubmit={handleSubmit}
          loading={isLoading}
          setLoading={setIsLoading}
          setApiErrorMessage={setApiErrorMessage}
          apiErrorMessage={apiErrorMessage}
        />
      </ReusableModal>

      <View className="flex-col md:flex-row md:justify-between mb-6 gap-4">
        <View>
          <Text className="text-2xl font-semibold">Purchase Invoices</Text>
          <Text className="text-sm text-gray-500 mt-1">
            Dashboard / Invoices & Accounts / Purchase Invoices
          </Text>
        </View>

        <View className="flex-col sm:flex-row gap-3 mt-2 md:mt-4">
          <View className="w-full sm:w-auto">
            <IconTextButton
              title={showMore ? "Hide Filter" : "More Filter"}
              iconName="filter"
              onPress={() => setShowMore(!showMore)}
            />
          </View>

          <View className="w-full sm:w-auto">
            <IconTextButton
              title="New Purchase"
              iconName="add"
              onPress={() => {
                setApiErrorMessage("");
                setOpen(true);
              }}
            />
          </View>
        </View>
      </View>

      <FilterBar
        isMoreFilter={showMore}
        filters={filtersConfigPurchaseInvoices}
        values={filters}
        onChange={(k: any, v: any) => setFilters((p) => ({ ...p, [k]: v }))}
      />

      <CustomPagination
        currentPage={currentPage}
        totalPages={totalPages}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={(s) => {
          setPageSize(s);
          setCurrentPage(1);
        }}
      />

      <View className="bg-white rounded-xl border border-gray-200 mt-6">
        {purchaseInvoiceList?.length !== 0 ? (
          <CustomTable
            columns={columns}
            data={purchaseInvoiceList || []}
            getCustomActions={getCustomActions}
          />
        ) : (
          <EmptyState
            message="No Records Found. Please click on"
            actionText="+ New Purchase Invoice"
            onAction={() => setOpen(true)}
          />
        )}
      </View>
      <PaymentModal
        visible={showPayment}
        onClose={() => setShowPayment(false)}
        amount={invoiceData?.total_amount}
        payFinalAmountAndMethod={(amount, method) =>
          payFinalAmount(amount, method)
        }
      />

      <PaymentLinkModal
        visible={openPaymentModal}
        onClose={() => setOpenPaymentModal(false)}
      />

      <GenerateReceiptModal
        visible={openGenerate}
        onClose={() => setOpenGenerate(false)}
      />

      <ReverseReceiptModal
        visible={openReverse}
        onClose={() => setOpenReverse(false)}
      />

      <RejectReasonModal
        visible={openRejectModal}
        onClose={() => setOpenRejectModal(false)}
        onSubmit={handleRejectSubmit}
        action={rejectType}
      />
    </ScrollView>
  );
};

export default PurchaseInvoices;

export const filtersConfigPurchaseInvoices: any = [
  { key: "search", label: "Search Invoice", type: "search" },
  {
    key: "invoice_status",
    label: "Invoice Status",
    type: "select",
    options: [
      { label: "Draft", value: "DRAFT" },
      { label: "Received", value: "RECEIVED" },
      { label: "Rejected", value: "REJECT" },
    ],
  },

  {
    key: "payment_status",
    label: "Payment Status",
    type: "select",
    options: [
      { label: "Paid", value: "PAID" },
      { label: "Unpaid", value: "UNPAID" },
    ],
  },

  {
    key: "source",
    label: "Invoice Source",
    type: "select",
    options: [{ label: "Manual", value: "Manual" }],
  },

  { key: "invoice_from", label: "Invoice From", type: "dateRange" },
  { key: "invoice_to", label: "Invoice To", type: "dateRange" },

  { key: "due_from", label: "Due From", type: "dateRange" },
  { key: "due_to", label: "Due To", type: "dateRange" },
];

export const validationSchema = Yup.object().shape({
  invoiceDate: Yup.date().required(),
  dueDate: Yup.date().required(),
  invoiceNumber: Yup.string().required(),
  customerName: Yup.string().required(),
  customerGSTIN: Yup.string().required(),
  email: Yup.string().email().required(),
  phoneNumber: Yup.string()
    .matches(/^[0-9]{10}$/)
    .required(),
  address: Yup.string().required(),
  city: Yup.string().required(),
  state: Yup.string().required(),
  pinCode: Yup.string()
    .matches(/^[0-9]{6}$/)
    .required(),
});

// export const getDayDifference = (from: Date, to: Date) => {
//   const start = moment(from).startOf("day");
//   const end = moment(to).startOf("day");
//   const diffDays = end.diff(start, "days");
//   return Math.max(diffDays, 0);
// };

export const buildPurchasePayload = (values: any, id?: any) => {
  const creditPeriod = getDayDifference(values.invoiceDate, values.dueDate);

  return {
    ...(id && { purchase_invoice_id: id }),
    purchase_invoice_number: values.invoiceNumber,
    invoice_date: moment(values?.invoiceDate).format("YYYY-MM-DD"),
    due_date: moment(values.dueDate).format("YYYY-MM-DD"),
    credit_period_days: creditPeriod,

    seller_info: {
      gstin: values.customerGSTIN,
      name: values.customerName,
      email: values.email,
      phone: values.phoneNumber,
      b2b_id: values.b2bID || null,
      address: values.address,
      city: values.city,
      state: values.state,
      pin: values.pinCode,
    },
  };
};
