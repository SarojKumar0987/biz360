import FilterBar from "@/app/dashboard/sales-invoices/components/FilterBar";
import CustomPagination from "@/components/custom/CustomPagination";
import CustomTable from "@/components/custom/CustomTable";
import { getAllProgram } from "@/store/slices/admin/programSlice";
import { callCommonApi } from "@/store/slices/commonAPISlice";
import { getProgramMembershipDetails } from "@/store/slices/programMembershipSlice";
import siteConfig, {
  getAdminId,
  PROGRAM_TYPE_OPTIONS,
} from "@/utility/siteConfig";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import RejectReasonModal from "./purchase-invoice/RejectReasonModal";

const ProgramMemberList = () => {
  const dispatch = useDispatch<any>();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const [filters, setFilters] = useState<Record<string, any>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [openReasonModal, setOpenReasonModal] = useState(false);
  const [actionType, setActionType] = useState<"REJECT" | "REVOKE">("REJECT");
  const [selectedMembershipId, setSelectedMembershipId] = useState<
    string | null
  >(null);

  const {
    list: joinedProgram,
    pagination,
    loading,
  } = useSelector((state: any) => state.programMembership);

  const { list: programList } = useSelector((state: any) => state.program);

  console.log(joinedProgram, "yyyyyyyyyyyyyyyyy");

  /* ---------------- PROGRAM OPTIONS ---------------- */
  const programOptions = useMemo(() => {
    if (!programList?.length) return [];
    return programList.map((p: any) => ({
      label: p.program_name,
      value: p.program_id,
    }));
  }, [programList]);

  /* ---------------- BUILD API FILTERS ---------------- */
  const buildApiFilters = (filters: Record<string, any>) => {
    const params: Record<string, any> = {};
    if (filters.program_type) params.program_type = filters.program_type;
    if (filters.status) params.status = filters.status;
    return params;
  };

  /* ---------------- FETCH PROGRAM LIST ---------------- */
  useEffect(() => {
    const apiFilters = buildApiFilters(filters);
    dispatch(getAllProgram({ ...apiFilters }));
  }, [dispatch, filters.program_type]);

  /* ---------------- FETCH JOINED MEMBERS ---------------- */
  useEffect(() => {
    if (!filters.program_id) return;

    dispatch(
      getProgramMembershipDetails({
        program_id: filters.program_id,
        page: currentPage,
        per_page: pageSize,
      }),
    );
  }, [filters.program_id, currentPage, pageSize]);

  /* ---------------- FILTER CONFIG ---------------- */
  const filtersConfig: any = [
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
      options: programOptions || [],
    },
  ];

  const refreshList = () => {
    if (!filters.program_id) return;

    dispatch(
      getProgramMembershipDetails({
        program_id: filters.program_id,
        page: currentPage,
        per_page: pageSize,
      }),
    );
  };

  const approveProgramMembership = async (
    membershipId: string,
    business_id: string,
  ) => {
    const adminId = await getAdminId();

    await dispatch(
      callCommonApi({
        method: "PUT",
        endpoint: siteConfig.APPROVE_PROGRAM_MEMBERSHIP,
        payload: {
          admin_id: adminId,
          membership_id: membershipId,
          business_id: business_id,
        },
      }),
    );

    refreshList();
  };

  const getCustomActions = useCallback(
    (row: any) => {
      return [
        {
          label: "Approve",
          icon: "checkmark-circle-outline",
          onPress: () => approveProgramMembership(row.id, row?.business_id),
        },
        {
          label: "Reject",
          icon: "close-circle-outline",
          onPress: () => {
            setSelectedMembershipId(row.id);
            setActionType("REJECT");
            setOpenReasonModal(true);
          },
        },
        {
          label: "Revoke",
          icon: "ban-outline",
          onPress: () => {
            setSelectedMembershipId(row.id);
            setActionType("REVOKE");
            setOpenReasonModal(true);
          },
        },
      ];
    },
    [filters.program_id, currentPage, pageSize],
  );

  const rejectProgramMembership = async (reason: string) => {
    if (!selectedMembershipId) return;
    const adminId = await getAdminId();

    await dispatch(
      callCommonApi({
        method: "PUT",
        endpoint: siteConfig.REJECT_PROGRAM_MEMBERSHIP,
        payload: {
          membership_id: selectedMembershipId,
          admin_id: adminId,
          rejection_reason: reason,
        },
      }),
    );

    setOpenReasonModal(false);
    refreshList();
  };

  const revokeProgramMembership = async (reason: string) => {
    if (!selectedMembershipId) return;
    const adminId = await getAdminId();

    await dispatch(
      callCommonApi({
        method: "PUT",
        endpoint: siteConfig.REVOKE_PROGRAM_MEMBERSHIP,
        payload: {
          membership_id: selectedMembershipId,
          admin_id: adminId,
          revocation_reason: reason,
        },
      }),
    );

    setOpenReasonModal(false);
    refreshList();
  };

  const handleReasonSubmit = (reason: string) => {
    if (actionType === "REJECT") {
      rejectProgramMembership(reason);
    } else {
      revokeProgramMembership(reason);
    }
  };

  const formatDate = (date?: string | null) => {
    if (!date) return "-";
    const d = new Date(date);
    return `${String(d.getDate()).padStart(2, "0")}-${String(
      d.getMonth() + 1,
    ).padStart(2, "0")}-${d.getFullYear()}`;
  };

  /* ---------------- TABLE DATA ---------------- */
  const tableData = useMemo(() => {
    if (!joinedProgram?.length) return [];

    return joinedProgram.map((item: any) => ({
      id: item.membership_id,
      business_id: item.business_id,
      business_name: item.business_name,
      program_name: item.program_name,
      role: item.role,
      status: item.status,
      joined_at: item.joined_at,
    }));
  }, [joinedProgram]);

  const columns = [
    { header: "Actions", accessor: "id" },
    { header: "Business", accessor: "business_name" },
    { header: "Program Name", accessor: "program_name" },
    { header: "Role", accessor: "role" },
    {
      header: "Status",
      accessor: "status",
      render: (value: string) => (
        <Text
          className={`font-medium ${
            value === "ACTIVE" ? "text-green-600" : "text-yellow-600"
          }`}
        >
          {value}
        </Text>
      ),
    },
    {
      header: "Joined At",
      accessor: "joined_at",
      render: (_: any, row: any) => formatDate(row.joined_at),
    },
  ];

  return (
    <ScrollView className="flex-1">
      <View className="mb-6">
        <Text className="text-2xl font-semibold text-gray-900">
          Program Member
        </Text>
      </View>

      {/* FILTER BAR */}
      <FilterBar
        isMoreFilter={false}
        filters={filtersConfig}
        values={filters}
        onChange={(key: any, value: any) => {
          setFilters((prev) => {
            if (key === "program_type") {
              return { ...prev, program_type: value, program_id: undefined };
            }
            return { ...prev, [key]: value };
          });
          setCurrentPage(1);
        }}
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
              No members found
            </Text>
          )
        ) : (
          <Text className="text-center text-gray-500 py-6">
            Please select program filters
          </Text>
        )}
      </View>

      <RejectReasonModal
        visible={openReasonModal}
        onClose={() => setOpenReasonModal(false)}
        onSubmit={handleReasonSubmit}
        action={actionType}
      />
    </ScrollView>
  );
};

export default ProgramMemberList;
