import ScreenLoader from "@/components/custom/ScreenLoader";
import Header from "@/components/Header";
import React, { useEffect } from "react";
import { ScrollView, View } from "react-native";
import ProgramBanner from "../components/programDetails/ProgramBanner";
import ProgramStatusCard from "../components/programDetails/ProgramStatusCard";
import ProgramTags from "../components/programDetails/ProgramTags";
import useProgramListing from "../services/programListing/programService";

import Footer from "@/components/Footer";
import { useLocalSearchParams } from "expo-router";
import ChildDocumentsModal from "../components/ChildDocumentsModal";
import ProgramChildren from "../components/programDetails/ProgramChildren";
import ProgramCTASection from "../components/programDetails/ProgramCTASection";
import ProgramInfoCard from "../components/programDetails/ProgramInfoCard";
import ReusableModal from "../dashboard/sales-invoices/components/modal/ReusableModal";

const ProgramDetailsScreen = () => {
  const { id, programType } = useLocalSearchParams();

  const {
    loading,
    programData,
    programChildrenData,
    getProgramListing,
    getProgramsChildren,
    handleViewDocuments,
    childItem,
    modalType,
    setModalType,
  } = useProgramListing();

  useEffect(() => {
    if (id) {
      getProgramListing(id as string);
      getProgramsChildren(id as string, programType as string);
    }
  }, [id]);

  return (
    <View style={{ flex: 1 }}>
      <Header />
      <ScrollView
        showsVerticalScrollIndicator={false}
        // contentContainerStyle={{ paddingBottom: 40 }}
        className="bg-[#F8FAF8]"
      >
        <ScreenLoader visible={loading} />
        <ReusableModal visible={!!modalType} onClose={() => setModalType(null)}>
          {modalType === "documents" && (
            <ChildDocumentsModal
              onClose={() => setModalType(null)}
              label="Cancel Finance Request"
              rowData={childItem}
            />
          )}
        </ReusableModal>

        <View className="mt-4 gap-y-4 px-4">
          {!loading && programData && (
            <>
              <ProgramBanner data={programData} />
              <ProgramInfoCard data={programData} />
              {/* <ProgramHighlights highlights={programData?.program_highlights} /> */}
              <ProgramTags data={programData} />
              <ProgramStatusCard data={programData} />
              {/* ProgramLenders */}
              <ProgramChildren
                lenders={programChildrenData}
                handleViewDocuments={handleViewDocuments}
              />

              {/* <ProgramExtraInfo /> */}
              <ProgramCTASection />
            </>
          )}
        </View>
        <Footer />
      </ScrollView>
    </View>
  );
};

export default ProgramDetailsScreen;
