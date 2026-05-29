import { useEffect, useMemo, useState } from "react";
import { useWindowDimensions } from "react-native";
import { useDispatch, useSelector } from "react-redux";

import { getAllProgram } from "@/store/slices/admin/programSlice";
import { getProgramMembershipDetails } from "@/store/slices/programMembershipSlice";

import { useAppAlert } from "@/app/context/AlertContext";
import { getbusinessId, getLoginSource } from "@/utility/siteConfig";
import {
    approveMembership,
    rejectMembership,
    revokeMembership,
} from "../services/membershipService";

export const useProgramMembership = () => {
  const dispatch = useDispatch<any>();
  const { showAlert } = useAppAlert();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const [filters, setFilters] = useState<any>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isLoading, setIsLoading] = useState(false);

  //   const [loginSource, setLoginSource] = useState<string | null>(null);
  //   const [businessId, setBusinessId] = useState<string | null>(null);
  const [openReasonModal, setOpenReasonModal] = useState(false);
  const [actionType, setActionType] = useState<"REJECT" | "REVOKE">("REJECT");
  const [selectedMembershipId, setSelectedMembershipId] = useState<
    string | null
  >(null);
  const [tableRowData, setTableRowData] = useState<any>({});

  const {
    list: joinedProgram,
    pagination,
    loading,
  } = useSelector((state: any) => state.programMembership);

  const { list: programList } = useSelector((state: any) => state.program);

  const programOptions = useMemo(() => {
    return (
      programList?.map((p: any) => ({
        label: p.program_name,
        value: p.program_id,
      })) || []
    );
  }, [programList]);

  const buildApiFilters = (filters: any) => {
    const params: any = {};
    if (filters.program_type) params.program_type = filters.program_type;
    if (filters.status) params.status = filters.status;
    return params;
  };

  useEffect(() => {
    dispatch(getAllProgram(buildApiFilters(filters)));
  }, [filters.program_type]);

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
    const src = await getLoginSource();
    const bizId = src === "user_login" ? await getbusinessId() : "";
    await approveMembership({
      dispatch,
      membershipId,
      businessId: bizId,
      business_id,
      refreshList,
      showAlert,
      setIsLoading,
      loginSrc: src,
    });
  };

  const handleReasonSubmit = async (reason: string) => {
    if (!selectedMembershipId) return;
    const login_source = await getLoginSource();
    const bizId = login_source === "user_login" ? await getbusinessId() : "";
    if (actionType === "REJECT") {
      await rejectMembership({
        dispatch,
        membershipId: selectedMembershipId,
        reason,
        refreshList,
        showAlert,
        setIsLoading,
        loginSrc: login_source,
        businessId: bizId,
      });
    } else {
      await revokeMembership({
        dispatch,
        membershipId: selectedMembershipId,
        reason,
        refreshList,
        showAlert,
        setIsLoading,
        loginSrc: login_source,
        anchor_id: tableRowData.anchor_id,
        businessId: bizId,
      });
    }

    setOpenReasonModal(false);
  };

  const formatDate = (date?: string | null) => {
    if (!date) return "-";
    const d = new Date(date);
    return `${String(d.getDate()).padStart(2, "0")}-${String(
      d.getMonth() + 1,
    ).padStart(2, "0")}-${d.getFullYear()}`;
  };

  const tableData = useMemo(() => {
    return (
      joinedProgram?.map((item: any) => ({
        id: item.membership_id,
        anchor_id: item.anchor_id,
        business_id: item.business_id,
        business_name: item.business_name,
        program_name: item.program_name,
        role: item.role,
        status: item.status,
        joined_at: item.joined_at,
      })) || []
    );
  }, [joinedProgram]);

  return {
    isTablet,
    filters,
    setFilters,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    openReasonModal,
    setOpenReasonModal,
    actionType,
    setActionType,
    selectedMembershipId,
    setSelectedMembershipId,
    setTableRowData,
    programOptions,
    pagination,
    loading,
    isLoading,
    tableData,
    formatDate,
    approveProgramMembership,
    handleReasonSubmit,
  };
};
