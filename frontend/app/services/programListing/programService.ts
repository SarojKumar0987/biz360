import { useAppAlert } from "@/app/context/AlertContext";
import { handleJoinProgram } from "@/app/dashboard/program/handleJoinProgram";
import { callCommonApi } from "@/store/slices/commonAPISlice";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";

const useProgramListing = () => {
  const { type } = useLocalSearchParams();
  const dispatch = useDispatch<any>();
  const router = useRouter();
  const { showAlert } = useAppAlert();
  const [loading, setLoading] = useState(false);

  const [programList, setProgramList] = useState<[]>([]);
  const [programChildrenData, setProgramChildrenData] = useState<[]>([]);
  const [programData, setProgramData] = useState<any>(null);
  const [selectedId, setSelectedId] = useState<string>();
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);

  const [modalType, setModalType] = React.useState<string | null>(null);
  const [childItem, setChildItem] = React.useState<any>(null);

  const getProgramListing = async (id?: string) => {
    setLoading(true);
    try {
      let endpoint = `/public/programs/list?page=${currentPage}&perPage=${pageSize}`;

      if (type) {
        endpoint += `&program_type=${type}`;
      }

      if (id) {
        endpoint = `/public/programs/list?program_id=${id}`;
      }

      const res: any = await dispatch(
        callCommonApi({
          method: "GET",
          endpoint: endpoint,
        }),
      );
      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          if (id) {
            setProgramData(res.payload?.data.program);
            // setDetailsVisible(true);
            // setLoading(false);
            return;
          }
          let externalFinanceData = res.payload?.data?.list || [];
          if (!externalFinanceData.length) {
            setProgramList([]);
            setTotalPages(1);
            return;
          }

          setProgramList(externalFinanceData);
          setTotalPages(res.payload?.data?.pagination?.last_page || 1);
        } else {
          setProgramList([]);
          showAlert({
            type: "error",
            message:
              res.payload?.message || "Something went wrong. Please try again.",
          });
        }
      } else {
        setProgramList([]);
        showAlert({
          type: "error",
          message:
            res.payload?.message || "Something went wrong. Please try again.",
        });
      }
    } catch (err: any) {
      setProgramList([]);
      showAlert({
        type: "error",
        message: err?.message || "Something went wrong. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };
  const getProgramsChildren = async (id?: string, programType?: string) => {
    setLoading(true);
    try {
      let endpoint = "";
      if (programType === "FINANCING") {
        endpoint = `/public/programs/schemes?program_id=${id}`;
      } else if (programType === "PROMOTION") {
        endpoint = `/public/programs/campaigns?program_id=${id}`;
      } else {
        endpoint = `/public/programs/schemes?program_id=${id}`;
      }

      // const endpoint = id
      //   ? `/public/programs/list?program_id=${id}`
      //   : `/public/programs/list?page=${currentPage}&perPage=${pageSize}`;

      const res: any = await dispatch(
        callCommonApi({
          method: "GET",
          endpoint: endpoint,
        }),
      );
      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          setProgramChildrenData(res.payload?.data.list);
        } else {
          setProgramChildrenData([]);
          showAlert({
            type: "error",
            message:
              res.payload?.message || "Something went wrong. Please try again.",
          });
        }
      } else {
        setProgramChildrenData([]);
        showAlert({
          type: "error",
          message:
            res.payload?.message || "Something went wrong. Please try again.",
        });
      }
    } catch (err: any) {
      setProgramChildrenData([]);
      showAlert({
        type: "error",
        message: err?.message || "Something went wrong. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProgramListing();
  }, [currentPage, pageSize]);

  const formatDate = (date?: string | null) => {
    if (!date) return "-";
    const d = new Date(date);
    return `${String(d.getDate()).padStart(2, "0")}-${String(
      d.getMonth() + 1,
    ).padStart(2, "0")}-${d.getFullYear()}`;
  };

  const handleNavigate = (
    item?: any,
    mode: "create" | "edit" | "view" = "create",
  ) => {
    setSelectedId(item?.program_id);
    router.push(
      `/programDetailsScreen?id=${item?.program_id}&programType=${item?.program_type}`,
    );
  };

  const handleViewDocuments = (item: any) => {
    setChildItem(item);
    setModalType("documents");
    // Implementation for handling view documents action
  };

  const handleJoin = (id: string) => {
    handleJoinProgram({
      id,
      dispatch,
      showAlert,
      router,
      setLoading: setLoading,
    });
  };

  return {
    loading,
    programList,
    getProgramListing,
    getProgramsChildren,
    programChildrenData,
    handleNavigate,
    formatDate,
    handleJoin,
    currentPage,
    totalPages,
    pageSize,
    setCurrentPage,
    setPageSize,
    programData,
    handleViewDocuments,

    childItem,
    modalType,
    setModalType,
  };
};

export default useProgramListing;
