import { useAppAlert } from "@/app/context/AlertContext";
import CustomPagination from "@/components/custom/CustomPagination";
import CustomTable from "@/components/custom/CustomTable";
import IconTextButton from "@/components/custom/IconTextButton";
import StatusBadge from "@/components/statusBadge/StatusBadge";
import { useRouter } from "expo-router";
import React from "react";
import { ScrollView, Text, View } from "react-native";
import { useDispatch } from "react-redux";
import InvoiceStepOneForm from "../sales-invoices/components/forms/InvoiceStepOneForm";
import ReusableModal from "../sales-invoices/components/modal/ReusableModal";
import { useSalesInvoices } from "../sales-invoices/salesInvoicesServices/useSalesInvoices";
import { useAppSelector } from "@/store/storeRoute";
import { createQuotationDraft, deleteQuotation, getQuotationDrafts } from "@/store/slices/quotationSlice";
import { formatDateOnly, formatInDateOnly, getDayDifference } from "@/utility/commonMethod";
import { useQuotationInvoice } from "./component/useQuotationInvoice";
import { getQuotationActions } from "./services/quotationActionsServices";
import EmptyState from "@/components/custom/EmptyState";
import FilterBar from "../sales-invoices/components/FilterBar";
import { filtersConfig } from "./services/filterQuotationConfig";

const QuotationList = () => {
  const {
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    totalPages,
    isLoading,
    modalType,
    setModalType,
    apiErrorMessage,
    setApiErrorMessage,
    quotationDraftList,
    handleQuotationTableAction,
    handleCreateQuotation,
    handleNewQuotation,
    validationSchema,
    invoicePreferenceData,
    formattedQuotationList,
    showMore,
    setShowMore,
    filters,
    setFilters,
  } = useQuotationInvoice();


  const columns = [
    {
      header: "Actions",
      accessor: "id",
    },
    { header: "Quotation No", accessor: "quotation_number" },
    {
      header: "Status",
      accessor: "quotation_status",
      render: (_: any, row: any) => (
        <StatusBadge
          status={row.quotation_status}
          message={row.quotation_status}
        />
      ),
    },
    {
      header: "Quotation Date",
      accessor: "quotation_date",
    },
    {
      header: "Customer",
      accessor: "customer_name",
    },
    {
      header: "Phone",
      accessor: "phone",
    },
    {
      header: "Quotation Validity",
      accessor: "quotation_validity",
    },
    {
      header: "Quotation Source",
      accessor: "quotation_source",
    },
    {
      header: "Quotation Locked",
      accessor: "quotation_locked",
    },
    {
      header: "Total Amount",
      accessor: "total_amount",
    },
  ];

  const getCustomActions = (row: any) => {
    return getQuotationActions(row, handleQuotationTableAction);
  };

  return (
    <ScrollView className="flex-1 px-5 py-4">
      {/* HEADER */}
      <View className="flex-col md:flex-row md:justify-between mb-6 gap-4">
        <View>
          <Text className="text-2xl font-semibold">Quotations</Text>
          <Text className="text-sm text-gray-500 mt-1">
            Dashboard / Marketplace / Quotations
          </Text>
        </View>

        <View className="flex-col sm:flex-row gap-3 mt-2 md:mt-4">
          <IconTextButton
            title="New Quotation"
            iconName="add"
            // onPress={() => setOpenModel(true)}
            onPress={() => handleNewQuotation()}
          />
        </View>
      </View>

      {/* ===== SEARCH & FILTER ===== */}
      <FilterBar
        isMoreFilter={showMore}
        filters={filtersConfig}
        values={filters}
        onChange={(key, value) =>
          setFilters((prev) => ({ ...prev, [key]: value }))
        }
      />

      {/* PAGINATION */}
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

      {/* TABLE */}
      <View className="bg-white rounded-xl border border-gray-200 mt-6">
        {formattedQuotationList?.length !== 0 ? (
          <CustomTable
            columns={columns}
            data={formattedQuotationList}
            getCustomActions={getCustomActions}
            enableTooltip={false}
          />
        ) : (
          <EmptyState
            message="No Records Found. Please click on"
            actionText="+ New Quotation"
            onAction={handleNewQuotation}
          />
        )}

      </View>

      {/* <ReusableModal visible={openModel} onClose={() => setOpenModel(false)}> */}
      <ReusableModal visible={modalType === "CREATE_INVOICE"} onClose={() => setModalType(null)}>
        <InvoiceStepOneForm
          type="quotation"
          onSubmit={(values) => handleCreateQuotation(values)}
          onClose={() => setModalType(null)}
          // onClose={() => setOpenModel(false)}
          validationSchema={validationSchema}
          invPrefData={invoicePreferenceData?.invoice_preferences[0]}
        // latestInvoiceNo={invoicePreferenceData?.latest_invoice_number}
        />
      </ReusableModal>
    </ScrollView>
  );
};

export default QuotationList;
