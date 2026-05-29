import bharatConnectLogo from "@/assets/images/bharat-connect/bharat-connect-logo.png";
import { Ionicons } from "@expo/vector-icons";
import { Image, Pressable, Text, View } from "react-native";

interface CardProps {
  type: any;
  title: string;
  data: any[];
  onEdit?: () => void;
  isEditState: boolean;
  draftData: any;
  referenceText: string;
  referenceNo: string;
}

const Card = ({
  type,
  title,
  data,
  onEdit,
  isEditState,
  draftData,
  referenceText,
  referenceNo,
}: CardProps) => (
  <View className="bg-white rounded-xl p-4 flex-1">
    <View className="flex-row justify-between mb-2">
      {type !== "purchase" && (
        <Text className="text-sm">
          <Text className="text-sm font-bold text-purple-700">
            {referenceText} :
          </Text>
          <Text className="font-semibold text-black"> {referenceNo}</Text>
        </Text>
      )}
      {onEdit && isEditState && (
        <>
          {(title === "Supplier Information" ||
            (title === "Customer Information" && type === "sales")) && (
            <Pressable onPress={onEdit} hitSlop={10}>
              <Ionicons name="create-outline" size={22} color="#7e22ce" />
            </Pressable>
          )}
        </>
      )}
    </View>
    <Text className="text-sm font-bold text-purple-700 mb-2">{title}</Text>
    {data.map((item: any, i: number) => (
      <Text key={i} className="text-xs text-gray-600 mb-1 ">
        <Text className="font-bold  ">{item.label}: </Text>
        {item.value}
      </Text>
    ))}
  </View>
);

interface InfoCardProps {
  type: any;
  draftData: any;
  invoicePrefData: any;
  onEditBuyer?: () => void;
  onEditSeller?: () => void;
  isEditState: boolean;
}

export default function InfoCard({
  type,
  draftData,
  invoicePrefData,
  onEditBuyer,
  onEditSeller,
  isEditState,
}: InfoCardProps) {
  if (!draftData) return [];

  const sellerAddress = invoicePrefData?.seller_info?.address
    ? JSON.parse(draftData?.seller_info?.address)
    : {};

  const buyerAddress = draftData?.buyer_info?.address
    ? draftData?.buyer_info?.address
    : {};

  const isDraft =
    draftData?.current_status === "DRAFT" ||
    draftData?.current_status === "DRAFT_CREATED";

  const sellerInfo = draftData?.seller_info;
  const parsedAddress = (() => {
    try {
      return sellerInfo?.address ? JSON.parse(sellerInfo.address) : null;
    } catch {
      return sellerInfo?.address ?? null;
    }
  })();

  return (
    <View className="flex-col md:flex-row gap-4">
      <Card
        type={type}
        title="Supplier Information"
        onEdit={() => {
          if (type === "purchase") {
            onEditBuyer?.();
          } else {
            onEditSeller?.();
          }
        }}
        referenceNo={draftData.program_reference_no ?? ""}
        referenceText="Program Reference No"
        isEditState={isEditState}
        draftData={draftData}
        data={[
          {
            label: "Name",
            value: isDraft
              ? invoicePrefData?.business_name || sellerInfo?.name || "N/A"
              : sellerInfo?.business_name || sellerInfo?.name || "N/A",
          },
          {
            label: "GSTIN",
            value: isDraft
              ? invoicePrefData?.gstin || sellerInfo?.gstin || "N/A"
              : sellerInfo?.gstin || sellerInfo?.gstin || "N/A",
          },
          // {
          //   label: "Place of Supply",
          //   value: isDraft
          //     ? invoicePrefData?.place_of_supply ||
          //       [sellerInfo?.city, sellerInfo?.state]
          //         .filter(Boolean)
          //         .join(", ") ||
          //       "N/A"
          //     : draftData?.place_of_supply || "N/A",
          // },
          {
            label: "Contact",
            value: isDraft
              ? invoicePrefData?.business_contact ||
                sellerInfo?.phone ||
                sellerInfo?.business_contact ||
                "N/A"
              : sellerInfo?.contact?.phone ||
                sellerInfo?.phone ||
                sellerInfo?.business_contact ||
                "N/A",
          },
          {
            label: "B2B ID",
            value:
              invoicePrefData?.b2b_id || sellerInfo?.b2b_id ? (
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Image
                    source={bharatConnectLogo}
                    style={{ width: 12, height: 12, marginRight: 4 }}
                    resizeMode="contain"
                  />
                  <Text>
                    {isDraft
                      ? invoicePrefData?.b2b_id || sellerInfo?.b2b_id || "--"
                      : sellerInfo?.b2b_id || "--"}
                  </Text>
                </View>
              ) : (
                "-"
              ),
          },
          {
            label: "Address",
            value: isDraft
              ? invoicePrefData?.business_address ||
                [
                  sellerInfo?.address,
                  sellerInfo?.city,
                  sellerInfo?.state,
                  sellerInfo?.pin,
                ]
                  .filter(Boolean)
                  .join(", ") ||
                "N/A"
              : parsedAddress
                ? [
                    parsedAddress?.address_line_1,
                    parsedAddress?.address_line_2,
                    parsedAddress?.address_line_3,
                    parsedAddress?.city,
                    parsedAddress?.state,
                    parsedAddress?.pin_code,
                  ]
                    .filter(Boolean)
                    .join(", ") ||
                  [
                    sellerInfo?.address,
                    sellerInfo?.city,
                    sellerInfo?.state,
                    sellerInfo?.pin,
                  ]
                    .filter(Boolean)
                    .join(", ")
                : "N/A",
          },
        ]}
      />

      <Card
        type={type}
        title="Customer Information"
        referenceNo={draftData.invoice_number ?? ""}
        referenceText="Invoice Number"
        onEdit={onEditBuyer}
        isEditState={isEditState}
        draftData={draftData}
        data={[
          {
            label: "Name",
            value:
              draftData?.buyer_info?.customer_name ||
              draftData?.buyer_info?.business_name ||
              "N/A",
          },
          {
            label: "GSTIN",
            value:
              draftData?.buyer_info?.gstin ||
              draftData?.buyer_info?.gst_number ||
              "N/A",
          },
          // {
          //   label: "Place of Supply",
          //   value: draftData?.place_of_supply
          //     ? draftData.place_of_supply
          //     : draftData?.buyer_info?.address
          //       ? [
          //           draftData?.buyer_info?.address?.city,
          //           draftData?.buyer_info?.address?.state,
          //         ]
          //           .filter(Boolean)
          //           .join(", ")
          //       : "N/A",
          // },

          { label: "Contact", value: draftData?.buyer_info?.phone || "N/A" },
          {
            label: "B2B ID",
            value: draftData?.b2b_id ? (
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Image
                  source={bharatConnectLogo}
                  style={{ width: 12, height: 12, marginRight: 4 }}
                  resizeMode="contain"
                />
                <Text>{draftData?.b2b_id || "--"}</Text>
              </View>
            ) : (
              "-"
            ),
          },
          {
            label: "Address",
            value:
              [
                buyerAddress?.address_line_1,
                buyerAddress?.address_line_2,
                buyerAddress?.address_line_3,
                buyerAddress?.city,
                buyerAddress?.country,
                buyerAddress?.pincode,
              ]
                .filter(Boolean)
                .join(", ") || "N/A",
          },
        ]}
      />
    </View>
  );
}
