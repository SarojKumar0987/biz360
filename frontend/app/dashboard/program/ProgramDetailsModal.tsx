import { useAppAlert } from "@/app/context/AlertContext";
import CustomButton from "@/components/custom/CustomButton";
import { getSingleProgram } from "@/store/slices/admin/programSlice";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TouchableWithoutFeedback,
  View,
  useWindowDimensions,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { handleJoinProgram } from "./handleJoinProgram";

interface Props {
  businessId?: any;
  membershipData?: any;
  id: any;
  visible: boolean;
  onClose: () => void;
  formatDate: (date?: string | null) => string;
  handleAdd: (type?: any, id?: any) => void;
  loginSource?: string | null;
}

const ProgramDetailsModal: React.FC<Props> = ({
  id,
  businessId,
  membershipData,
  visible,
  onClose,
  formatDate,
  handleAdd,
  loginSource,
}) => {
  const dispatch = useDispatch<any>();
  const router = useRouter();
  const { showAlert } = useAppAlert();
  const { width, height } = useWindowDimensions();
  const modalWidth = Math.min(width * 0.95, 900);
  const modalHeight = Math.min(height * 0.85, 700);
  const [loading, setLoading] = useState(false);
  const { singleProgram } = useSelector((state: any) => state.program);

  useEffect(() => {
    if (id && visible) {
      dispatch(getSingleProgram(id));
    }
  }, [dispatch, id, visible]);

  if (!visible) return null;

  const lenders = singleProgram?.lenders
    ?.map((l: any) => l.lender_name)
    .join(", ");

  const handleJoinClick = (getClickType: string) => {
    if (!id) return;
    const isShowAlert = false;
    handleJoinProgram({
      id,
      dispatch,
      showAlert,
      router,
      getClickType,
      isShowAlert,
      setLoading,
      onClose,
      membershipData,
    });
  };

  const isValidId = (val: any) =>
    val !== null && val !== undefined && val !== "";

  const anchorId =
    singleProgram && singleProgram.anchor_id ? singleProgram.anchor_id : null;
  const isAnchor =
    isValidId(anchorId) && isValidId(businessId)
      ? anchorId === businessId
      : false;

  const clickType =
    singleProgram && singleProgram?.is_joined
      ? "Joined Program"
      : "Join Program";

  const buttonsCount =
    (singleProgram?.program_type === "PROMOTION" ||
    singleProgram?.program_type === "CUSTOM"
      ? 1
      : 0) +
    (singleProgram?.program_type === "FINANCING" ||
    singleProgram?.program_type === "CUSTOM"
      ? 1
      : 0) +
    (!isAnchor ? 1 : 0);

  return (
    <Modal visible={visible} transparent animationType="fade">
      <TouchableWithoutFeedback onPress={onClose}>
        <View className="flex-1 bg-black/40 rounded-2xl justify-center items-center px-4">
          <TouchableWithoutFeedback>
            <View
              style={{ width: modalWidth, height: modalHeight }}
              className="bg-white rounded-3xl overflow-hidden"
            >
              {/* HEADER */}
              <View className="px-6 py-5 border-b border-gray-200 flex-row justify-between items-center">
                <Text className="text-xl font-bold">Program Details</Text>
                <Pressable onPress={onClose}>
                  <Ionicons name="close" size={24} />
                </Pressable>
              </View>

              {/* BODY */}
              <ScrollView
                showsVerticalScrollIndicator={false}
                className="px-6 py-4"
              >
                {/* TOP CARD */}
                <View className="bg-gray-100 rounded-2xl p-5 mb-5">
                  <View className="flex-row items-center gap-4">
                    {singleProgram?.program_logo_url && (
                      <Image
                        source={{ uri: singleProgram.program_logo_url }}
                        className="h-14 w-14 rounded-full"
                      />
                    )}

                    <View className="flex-1">
                      <Text className="text-lg font-bold">
                        {singleProgram?.program_name}
                      </Text>
                      <Text className="text-gray-500 text-xs">
                        Code: {singleProgram?.program_code}
                      </Text>
                    </View>

                    <View className="bg-green-100 px-3 py-1 rounded-full">
                      <Text className="text-green-700 text-xs font-bold">
                        {singleProgram?.program_status}
                      </Text>
                    </View>
                  </View>

                  <View className="flex-row justify-between mt-4 bg-white rounded-xl p-3">
                    <View>
                      <Text className="text-gray-400 text-xs">Timeline</Text>
                      <Text className="font-semibold">
                        {formatDate(singleProgram?.start_date)} →{" "}
                        {formatDate(singleProgram?.end_date)}
                      </Text>
                    </View>

                    <View className="items-end">
                      <Text className="text-gray-400 text-xs">Members</Text>
                      <Text className="font-semibold">
                        {singleProgram?.current_member_count} /{" "}
                        {singleProgram?.max_members}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* GRID LAYOUT */}
                <View className="flex-row gap-4">
                  {/* LEFT SIDE */}
                  <View className="flex-1 gap-4">
                    <Section title="Overview">
                      {singleProgram?.program_description}
                    </Section>

                    <Card title="Details">
                      <Row
                        label="Program Type"
                        value={singleProgram?.program_type}
                      />
                      <Row
                        label="Custom Type"
                        value={singleProgram?.custom_program_type}
                      />
                      <Row
                        label="Visibility"
                        value={singleProgram?.visibility}
                      />
                      <Row label="Lenders" value={lenders} />
                    </Card>
                  </View>

                  {/* RIGHT SIDE */}
                  <View className="flex-1 gap-4">
                    {/* Highlights */}
                    {singleProgram?.program_highlights?.length > 0 && (
                      <Card title="Highlights">
                        {singleProgram.program_highlights.map((h: string) => (
                          <Text key={h} className="text-gray-700 mb-1">
                            • {h}
                          </Text>
                        ))}
                      </Card>
                    )}

                    {/* Features */}
                    <Card title="Features">
                      <Row
                        label="Invoice Financing"
                        value={yesNo(singleProgram?.supports_invoice_financing)}
                      />
                      <Row
                        label="Auto Finance"
                        value={yesNo(singleProgram?.auto_finance_on_invoice)}
                      />
                      <Row
                        label="Financing Enabled"
                        value={yesNo(singleProgram?.is_financing_enabled)}
                      />
                      <Row
                        label="Promotion Enabled"
                        value={yesNo(singleProgram?.is_promotion_enabled)}
                      />
                      <Row
                        label="Incentive Enabled"
                        value={yesNo(singleProgram?.is_incentive_enabled)}
                      />
                      <Row
                        label="Leaderboard"
                        value={yesNo(singleProgram?.show_leaderboard)}
                      />
                      <Row
                        label="Exclusive"
                        value={yesNo(singleProgram?.is_exclusive_program)}
                      />
                    </Card>
                  </View>
                </View>

                {/* TERMS */}
                <Section title="Terms & Conditions">
                  {singleProgram?.terms_conditions}
                </Section>
              </ScrollView>

              <View
                className={`px-6 py-4 border-t border-gray-200 ${
                  buttonsCount > 1 ? "flex-row gap-3" : ""
                }`}
              >
                {/* ===== PROMOTION BUTTON ===== */}
                {(singleProgram?.program_type === "PROMOTION" ||
                  singleProgram?.program_type === "CUSTOM") && (
                  <Pressable
                    onPress={() => {
                      onClose();
                      handleAdd("PROMOTION", id);
                    }}
                    className={`bg-gray-200 py-3 rounded-full items-center ${
                      buttonsCount > 1 ? "flex-1" : "w-full"
                    }`}
                  >
                    <Text className="font-semibold">Add Campaign</Text>
                  </Pressable>
                )}
                {/* ===== FINANCING BUTTON ===== */}
                {(singleProgram?.program_type === "FINANCING" ||
                  singleProgram?.program_type === "CUSTOM") && (
                  <Pressable
                    onPress={() => {
                      onClose();
                      handleAdd("FINANCING", id);
                    }}
                    className={`bg-gray-200 py-3 rounded-full items-center ${
                      buttonsCount > 1 ? "flex-1" : "w-full"
                    }`}
                  >
                    <Text className="font-semibold">Add Schemes</Text>
                  </Pressable>
                )}
                {/* ===== JOIN BUTTON (ALWAYS) ===== */}
                {!isAnchor && (
                  <View className={buttonsCount > 1 ? "flex-1" : "w-full"}>
                    {singleProgram?.is_joined ? (
                      loginSource === "user_login" ? (
                        <CustomButton
                          title="Leave Program"
                          color="#dc2626"
                          loading={loading}
                          gradient={false}
                          onPress={() => handleJoinClick("Leave Program")}
                        />
                      ) : (
                        <Text className="text-green-600 font-bold text-center py-3">
                          Joined Program
                        </Text>
                      )
                    ) : (
                      loginSource === "user_login" && (
                        <CustomButton
                          title={clickType}
                          loading={loading}
                          gradient={false}
                          onPress={() => handleJoinClick(clickType)}
                        />
                      )
                    )}
                  </View>
                )}
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default ProgramDetailsModal;

/* ---------------- UI Components ---------------- */

const Row = ({ label, value }: any) => (
  <View className="flex-row justify-between py-2 border-b border-gray-100">
    <Text className="text-gray-500 text-sm">{label}</Text>
    <Text className="text-gray-900 font-semibold text-sm">{value || "-"}</Text>
  </View>
);

const Section = ({ title, children }: any) => (
  <View className="bg-blue-50 p-4 rounded-xl mt-4">
    <Text className="font-bold text-blue-700 mb-1">{title}</Text>
    <Text className="text-gray-700">{children || "-"}</Text>
  </View>
);

const Card = ({ title, children }: any) => (
  <View className="bg-white rounded-xl p-4 shadow-sm">
    <Text className="font-bold mb-2">{title}</Text>
    {children}
  </View>
);

const yesNo = (val: boolean) => (val ? "Yes" : "No");
