import { Image, Text, View } from "react-native";
import InfoInlineSection from "./InfoInlineSection";

interface InfoInlineRowProps {
  invoicePreferenceData: any;
  handleEditPreference?: () => void;
  isEditState: boolean;
  draftData: any;
}

export default function InfoInlineRow({
  invoicePreferenceData,
  handleEditPreference,
  isEditState,
  draftData,
}: InfoInlineRowProps) {
  const isDraft = draftData?.current_status === "DRAFT";

  const bankDetails = isDraft
    ? typeof invoicePreferenceData?.bank_details === "string"
      ? JSON.parse(invoicePreferenceData.bank_details)
      : invoicePreferenceData?.bank_details || {}
    : typeof draftData?.bank_details === "string"
      ? JSON.parse(draftData.bank_details)
      : draftData?.bank_details || {};

  const metaData = isDraft
    ? invoicePreferenceData
    : draftData?.invoice_meta_data || {};

  const signatoryName = isDraft
    ? invoicePreferenceData?.signatory_name
    : draftData?.authorised_sign_details;

  const signatorySignUrl = isDraft
    ? invoicePreferenceData?.signatory_sign_url
    : draftData?.invoice_meta_data?.signatory_sign;

  return (
    <View className="border-gray-200 pt-3 mt-4 bg-white rounded-xl p-4">
      <View className="flex-col md:flex-row">
        {/* Bank */}
        {(isDraft
          ? invoicePreferenceData?.show_bank_details
          : !!draftData?.bank_details) && (
          <InfoInlineSection title="Bank & Payment Details">
            <Text className="text-xs text-gray-600">
              Bank Name: {bankDetails?.bank_name || "N/A"}
            </Text>
            <Text className="text-xs text-gray-600">
              Account Number: {bankDetails?.account_number || "N/A"}
            </Text>
            <Text className="text-xs text-gray-600">
              IFSC Code: {bankDetails?.ifsc || "N/A"}
            </Text>
            <Text className="text-xs text-gray-600">
              Payment Mode: NEFT / RTGS / UPI
            </Text>
          </InfoInlineSection>
        )}

        <View className="hidden md:block w-px bg-gray-200 mx-3" />

        {/* Terms */}
        <InfoInlineSection title="Terms & Conditions (Basic)">
          <Text className="text-xs text-gray-600">
            {metaData?.terms_conditions || "N/A"}
          </Text>
        </InfoInlineSection>

        <View className="hidden md:block w-px bg-gray-200 mx-3" />

        {/* GST Notes */}
        <InfoInlineSection title="GST Declaration">
          <Text className="text-xs text-gray-600">
            {metaData?.invoice_notes || "N/A"}
          </Text>
        </InfoInlineSection>

        <View className="hidden md:block w-px bg-gray-200 mx-3" />

        {/* Signatory */}
        {signatoryName && (
          <InfoInlineSection
            title="Authorized Signatory"
            editable={isDraft}
            onEditPress={handleEditPreference}
            isEditState={isEditState}
          >
            <Text className="text-xs text-gray-600 mb-1">
              For {signatoryName}
            </Text>

            {signatorySignUrl && (
              <Image
                source={{ uri: signatorySignUrl }}
                resizeMode="contain"
                style={{ width: 80, height: 30 }}
              />
            )}

            <Text className="text-xs text-gray-500 mt-1">
              (Authorized Signatory)
            </Text>
          </InfoInlineSection>
        )}
      </View>
    </View>
  );
}
