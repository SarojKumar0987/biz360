import FilterBar from "@/app/dashboard/sales-invoices/components/FilterBar";
import CustomButton from "@/components/custom/CustomButton";
import CustomPagination from "@/components/custom/CustomPagination";
import CustomTable from "@/components/custom/CustomTable";
import { getAllProgram } from "@/store/slices/admin/programSlice";
import { getProgramChildren } from "@/store/slices/programChildrenSlice";
import { PROGRAM_TYPE_OPTIONS } from "@/utility/siteConfig";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import ProgramSchemeModal from "./program/ProgramSchemeModal";
import ReusableModal from "./sales-invoices/components/modal/ReusableModal";

const mapTableData = (list: any[], programType?: string) => {
  const isCampaign = programType === "PROMOTION";

  return list?.map((item: any) => {
    if (isCampaign) {
      /* ------------ CAMPAIGN MAPPING ------------ */
      return {
        id: item.campaign_id,
        name: item.campaign_name,
        type: item.campaign_type,
        audience: item.target_audience,
        budget: item.total_budget,
        discount: item.discount_percentage,
        start_date: item.start_date,
        end_date: item.end_date,
        status: item.status,
        created_at: item.created_at,
        program_name: item.program_name,
      };
    }

    /* ------------ SCHEME MAPPING ------------ */
    return {
      id: item.scheme_id,
      name: item.scheme_name,
      type: item.scheme_type,
      financing_type: item.financing_type,
      lender_type: item.lender_type,
      risk_category: item.risk_category,
      min_amount: item.min_amount,
      max_amount: item.max_amount,
      interest_rate_start: item.interest_rate_start,
      processing_fee_start: item.processing_fee_start,
      tenure_months: item.tenure_months,
      status: item.status,
      created_at: item.created_at,
      program_name: item.program_name,
    };
  });
};

const ProgramChildList = () => {
  const dispatch = useDispatch<any>();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;
  const [filters, setFilters] = useState<Record<string, any>>({});
  const [modal, setModal] = useState({
    open: false,
    mode: "create" as "create" | "edit" | "view",
    type: "" as "schemes" | "campaign" | "",
    id: null as string | null | any,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const openModal = useCallback(
    (
      type: "SCHEME" | "CAMPAIGN",
      id?: string,
      mode: "create" | "edit" | "view" = "create",
    ) => {
      setModal({
        open: true,
        mode,
        id: id || null,
        type: type === "SCHEME" ? "schemes" : "campaign",
      });
    },
    [],
  );

  const {
    list: programChild,
    pagination,
    loading,
  } = useSelector((state: any) => state.programChildren);

  const { list: programList } = useSelector((state: any) => state.program);

  console.log(programChild, "yyyyyyyyyyyyyyyyy");

  const programOptions = useMemo(() => {
    if (!programList?.length) return [];

    return programList?.map((p: any) => ({
      label: p.program_name,
      value: p.program_id,
    }));
  }, [programList]);

  const getChildType = (programType?: string) =>
    programType === "PROMOTION" ? "CAMPAIGN" : "SCHEME";

  useEffect(() => {
    dispatch(getAllProgram({ program_type: filters.program_type }));

    if (!filters.program_id) return;

    const childType = getChildType(filters.program_type);

    dispatch(
      getProgramChildren({
        type: childType,
        program_id: filters.program_id,
        page: currentPage,
        per_page: pageSize,
      }),
    );
  }, [
    dispatch,
    filters.program_type,
    filters.program_id,
    currentPage,
    pageSize,
  ]);

  /* ---------------- FILTER CONFIG ---------------- */
  const filtersConfig: any = useMemo(
    () => [
      {
        key: "program_type",
        label: "Program Type",
        type: "select",
        options: PROGRAM_TYPE_OPTIONS,
      },
      {
        key: "program_id",
        label: "Program Name",
        type: "single_select",
        options: programOptions,
      },
    ],
    [programOptions],
  );

  const formatDate = (date?: string | null) => {
    if (!date) return "-";
    const d = new Date(date);
    return `${String(d.getDate()).padStart(2, "0")}-${String(
      d.getMonth() + 1,
    ).padStart(2, "0")}-${d.getFullYear()}`;
  };

  /* ---------------- TABLE DATA ---------------- */
  const tableData = useMemo(
    () => mapTableData(programChild, filters.program_type),
    [programChild, filters.program_type],
  );

  const getCustomActions = useCallback(
    (row: any) => {
      const type = filters.program_type === "PROMOTION" ? "CAMPAIGN" : "SCHEME";

      return [
        {
          label: "View",
          icon: "eye-outline",
          onPress: () => openModal(type, row.id, "view"),
        },
        {
          label: "Edit",
          icon: "create-outline",
          onPress: () => openModal(type, row.id, "edit"),
        },
      ];
    },
    [filters.program_type],
  );

  const columns = useMemo(() => {
    const isCampaign = filters.program_type === "PROMOTION";

    if (isCampaign) {
      return [
        { header: "Actions", accessor: "id" },
        { header: "Campaign Name", accessor: "name" },
        { header: "Program Name", accessor: "program_name" },
        { header: "Campaign Type", accessor: "type" },
        { header: "Audience", accessor: "audience" },
        {
          header: "Discount %",
          accessor: "discount",
          render: (v: any) => `${v}%`,
        },
        {
          header: "Budget",
          accessor: "budget",
          render: (v: any) => `₹${v}`,
        },
        {
          header: "Duration",
          accessor: "start_date",
          render: (_: any, row: any) =>
            `${formatDate(row.start_date)} → ${formatDate(row.end_date)}`,
        },
        { header: "Status", accessor: "status" },
        {
          header: "Created At",
          accessor: "created_at",
          render: (_: any, row: any) => formatDate(row.created_at),
        },
      ];
    }

    /* ------------ SCHEME COLUMNS ------------ */
    return [
      { header: "Actions", accessor: "id" },
      { header: "Scheme Name", accessor: "name" },
      { header: "Program Name", accessor: "program_name" },
      { header: "Scheme Type", accessor: "type" },
      { header: "Financing Type", accessor: "financing_type" },
      { header: "Lender Type", accessor: "lender_type" },
      { header: "Risk Category", accessor: "risk_category" },
      {
        header: "Amount Range",
        accessor: "min_amount",
        render: (_: any, row: any) => `₹${row.min_amount} - ₹${row.max_amount}`,
      },
      {
        header: "Interest %",
        accessor: "interest_rate_start",
        render: (v: any) => `${v}%`,
      },
      {
        header: "Processing Fee %",
        accessor: "processing_fee_start",
        render: (v: any) => `${v}%`,
      },
      {
        header: "Tenure",
        accessor: "tenure_months",
        render: (v: any) => `${v} months`,
      },
      { header: "Status", accessor: "status" },
      {
        header: "Created At",
        accessor: "created_at",
        render: (_: any, row: any) => formatDate(row.created_at),
      },
    ];
  }, [filters.program_type]);

  const programType = filters?.program_type;
  const hasProgram = !!filters?.program_id;

  const canAddScheme =
    hasProgram && (programType === "FINANCING" || programType === "CUSTOM");

  const canAddCampaign =
    hasProgram && (programType === "PROMOTION" || programType === "CUSTOM");

  const handleFilterChange = (key: string, value: any) => {
    setCurrentPage(1);

    setFilters((prev) => {
      if (key === "program_type")
        return { program_type: value, program_id: undefined };

      return { ...prev, [key]: value };
    });
  };

  return (
    <ScrollView className="flex-1">
      <View className="flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
        <View className="flex-row items-center gap-2 mt-1">
          <Text className="text-2xl font-semibold text-gray-900">
            Program Child
          </Text>
        </View>

        {filters?.program_id && (
          <View className="flex-row gap-3">
            {canAddScheme && (
              <CustomButton
                title="Add Scheme"
                iconName="add"
                gradient
                onPress={() => openModal("SCHEME")}
              />
            )}

            {canAddCampaign && (
              <CustomButton
                title="Add Campaign"
                iconName="add"
                gradient
                onPress={() => openModal("CAMPAIGN")}
              />
            )}
          </View>
        )}
      </View>

      {/* FILTER BAR */}
      <FilterBar
        isMoreFilter={false}
        filters={filtersConfig}
        values={filters}
        onChange={handleFilterChange}
      />

      {/* PAGINATION */}
      {filters.program_id && (
        <CustomPagination
          currentPage={pagination?.current_page || 1}
          totalPages={pagination?.last_page || 1}
          pageSize={pagination?.per_page || 10}
          onPageChange={(page) => setCurrentPage(page)}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
        />
      )}

      {/* TABLE */}
      <View
        className={`bg-white rounded-xl shadow-sm border border-gray-200 ${
          isTablet ? "p-6 mt-6" : "p-4 mt-4"
        }`}
      >
        {loading ? (
          <ActivityIndicator size="large" color="#3b82f6" />
        ) : filters.program_id ? (
          tableData.length > 0 ? (
            <CustomTable
              columns={columns}
              data={tableData}
              getCustomActions={getCustomActions}
            />
          ) : (
            <Text className="text-center text-gray-500 py-6">
              No child programs found
            </Text>
          )
        ) : (
          <Text className="text-center text-gray-500 py-6">
            Please select program filters
          </Text>
        )}
      </View>
      <ReusableModal
        visible={modal.open}
        onClose={() => setModal((prev) => ({ ...prev, open: false }))}
      >
        <ProgramSchemeModal
          visible={modal.open}
          onClose={() => setModal((prev) => ({ ...prev, open: false }))}
          onSuccess={() => {
            const childType =
              filters.program_type === "PROMOTION" ? "CAMPAIGN" : "SCHEME";

            dispatch(
              getProgramChildren({
                type: childType,
                program_id: filters.program_id,
                page: currentPage,
                per_page: pageSize,
              }),
            );
          }}
          mode={modal.mode}
          id={modal.id}
          type={modal.type}
          program_id={filters?.program_id}
        />
      </ReusableModal>
    </ScrollView>
  );
};

export default ProgramChildList;
