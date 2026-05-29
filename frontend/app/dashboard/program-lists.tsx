import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";

import CustomButton from "@/components/custom/CustomButton";
import CustomPagination from "@/components/custom/CustomPagination";

import GlobalSearchField from "@/components/dashboard/GlobalSearchField";
import { getAllProgram } from "@/store/slices/admin/programSlice";
import { getbusinessId, getLoginSource } from "@/utility/siteConfig";
import { useAppAlert } from "../context/AlertContext";
import ProgramCard from "./program/ProgramCard";
import ProgramDetailsModal from "./program/ProgramDetailsModal";
import { handleJoinProgram } from "./program/handleJoinProgram";

/* -------------------- Types -------------------- */
interface ProgramData {
  id: string;
  anchor_id: string;
  program_code: string;
  program_name: string;
  program_type: string;
  visibility: string;
  status: string;
  start_date: string;
  end_date: string | null;
  created_at: string;
}

const ProgramList: React.FC = () => {
  const dispatch = useDispatch<any>();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { showAlert } = useAppAlert();

  const isTablet = width >= 768;

  /* -------------------- Local State -------------------- */
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchText, setSearchText] = useState("");
  const [loginSource, setLoginSource] = useState<string | null>(null);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [selectedId, setSelectedId] = useState<any>(null);

  /* -------------------- Redux State -------------------- */
  const { list, pagination, loading, error } = useSelector(
    (state: any) => state.program,
  );

  /* -------------------- Fetch Data -------------------- */
  useEffect(() => {
    dispatch(
      getAllProgram({
        page: currentPage,
        perPage: pageSize,
        search: searchText,
      }),
    );
  }, [dispatch, currentPage, pageSize, searchText]);

  /* -------------------- Get Login Info -------------------- */
  useEffect(() => {
    (async () => {
      const [loginSrc, bizId] = await Promise.all([
        getLoginSource(),
        getbusinessId(),
      ]);
      setLoginSource(loginSrc);
      setBusinessId(bizId);
    })();
  }, []);

  /* -------------------- Pagination Data -------------------- */
  const rawList = list || [];
  const totalPages = pagination?.last_page || 1;

  /* -------------------- Helpers -------------------- */
  const formatDate = (date?: string | null) => {
    if (!date) return "-";
    const d = new Date(date);
    return `${String(d.getDate()).padStart(2, "0")}-${String(
      d.getMonth() + 1,
    ).padStart(2, "0")}-${d.getFullYear()}`;
  };

  const handleNavigate = (
    id?: string,
    mode: "create" | "edit" | "view" = "create",
  ) => {
    if (id) {
      //   router.push(`/dashboard/createProgram?id=${id}&mode=${mode}`);
      setSelectedId(id);
      setDetailsVisible(true);
    } else {
      router.push("/dashboard/createProgram?mode=create");
    }
  };

  const isAdmin = loginSource === "admin_login";

  return (
    <ScrollView className="flex-1 bg-slate-100">
      {/* ⭐ CENTERED PAGE CONTAINER */}
      <View className="max-w-[1400px] w-full self-center px-6 py-8">
        {/* HEADER ROW */}
        <View className="flex-row items-center justify-between mb-8">
          <Text className="text-4xl font-bold text-gray-900">Program List</Text>

          {isAdmin && (
            <CustomButton
              title="Add New Program"
              iconName="add"
              gradient
              onPress={() => handleNavigate()}
            />
          )}
        </View>

        {/* SEARCH BAR CENTER */}
        <View className="items-center">
          <View className="w-full md:w-[480px]">
            <GlobalSearchField
              value={searchText}
              onChange={setSearchText}
              placeHolder="Search program..."
            />
          </View>
        </View>

        {/* PAGINATION TOP RIGHT */}
        <View className="flex-row justify-end mb-6">
          <CustomPagination
            currentPage={currentPage}
            totalPages={totalPages}
            pageSize={pageSize}
            onPageChange={(page) => setCurrentPage(page)}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setCurrentPage(1);
            }}
          />
        </View>

        {/* ERROR */}
        {error && (
          <Text className="text-red-600 text-center mb-6">{error}</Text>
        )}

        {/* LOADING */}
        {loading && (
          <View className="py-24">
            <ActivityIndicator size="large" color="#6366f1" />
          </View>
        )}

        {/* EMPTY */}
        {!loading && rawList.length === 0 && (
          <Text className="text-center text-gray-500 py-24">
            No programs found
          </Text>
        )}

        {/* CARDS GRID */}
        <View className="flex flex-wrap flex-row justify-center gap-2">
          {rawList.map((item: any) => (
            <ProgramCard
              loading={loading}
              key={item.program_id}
              item={item}
              businessId={businessId}
              formatDate={formatDate}
              onView={(id) => handleNavigate(id, "view")}
              onJoin={(id) =>
                handleJoinProgram({
                  id,
                  dispatch,
                  showAlert,
                  router,
                })
              }
            />
          ))}
        </View>
      </View>

      {/* MODAL */}
      <ProgramDetailsModal
        id={selectedId}
        visible={detailsVisible}
        onClose={() => setDetailsVisible(false)}
        formatDate={formatDate}
        handleAdd={(type, id) => console.log(type, id)}
      />
    </ScrollView>
  );
};

export default ProgramList;
