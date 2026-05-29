import ScreenLoader from "@/components/custom/ScreenLoader";
import { router } from "expo-router";
import React from "react";
import { View } from "react-native";
import PageHeader from "../components/PageHeader";
import BidsRequestTable from "./components/BidsRequestTable";
import RemarksModal from "./components/RemarksModal";
import { useBidActions } from "./services/useBidActions";
import { useBidsRequest } from "./services/useBidsRequest";

const BidsHomeScreen = () => {
  const {
    isLoading,
    currentPage,
    totalPages,
    pageSize,
    setCurrentPage,
    setPageSize,
    bidsTableAction,
    formattedBidList,
    filters,
    setFilters,
    showMore,
    setShowMore,
  } = useBidsRequest();
  const {
    remarksModalVisible,
    setRemarksModalVisible,
    handleRemarksSubmit,
    bidsRequestSubmit,
  } = useBidActions();
  return (
    <View className={`flex-1 ${"bg-gray-50"}`}>
      <ScreenLoader visible={isLoading} text="Please wait..." />
      {/* HEADER */}
      <PageHeader
        title="Bids Management"
        subtitle="Dashboard / Marketplace / Bids"
        subtitleIcon="settings-outline"
        showBackButton={true}
        onBackPress={() => router.back()}
      />
      {/* TABLE */}

      <View className="">
        <BidsRequestTable
          currentPage={currentPage}
          totalPages={totalPages}
          pageSize={pageSize}
          data={formattedBidList}
          filters={filters}
          setFilters={setFilters}
          showMore={showMore}
          setShowMore={setShowMore}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
          handleBidsTableAction={(type, row) => {
            if (type === "negotiate" || type === "viewDetails") {
              //  navigation actions
              bidsTableAction(type, row);
            } else {
              //  modal/API actions
              bidsRequestSubmit({
                id: row?.id,
                selectedAction: type as any,
                items: row?.items || [],
              });
            }
          }}
        />
      </View>
      <RemarksModal
        visible={remarksModalVisible}
        onClose={() => setRemarksModalVisible(false)}
        onSubmit={handleRemarksSubmit}
        action="accept"
      />
    </View>
  );
};

export default BidsHomeScreen;
