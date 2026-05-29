import { RootState } from "@/store";
import { formatGstRates } from "@/utility/commonMethod";
import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useMemo, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { useSelector } from "react-redux";
import AutocompleteInput from "../AutocompleteInput";

interface PreferredTaxationCodeProps {
  value?: any;
  onChange: (value: any) => void;
  errors?: any;
  touched?: any;
  enhancedSelection?: boolean;
}

const MAX_LIMIT = 5;

const PreferredTaxationCode: React.FC<PreferredTaxationCodeProps> = ({
  value = [],
  onChange,
  errors = {},
  touched = {},
  enhancedSelection = false,
}) => {
  const [query, setQuery] = useState("");
  const [selectedList, setSelectedList] = useState<any[]>([]);

  const { loading, data } = useSelector(
    (state: RootState) => state.masterHsnSac,
  );

  /* ================= PREFILL ================= */
  useEffect(() => {
    if (selectedList.length > 0) return;

    if (!Array.isArray(value) || value.length === 0) return;
    if (!Array.isArray(data) || data.length === 0) return;

    const prefilled = data.filter((item: any) => value.includes(item.hsn_sac));

    setSelectedList(prefilled);
    if (enhancedSelection && prefilled?.length > 0) {
      const first = prefilled[0];

      setQuery(
        `${first?.hsn_sac ?? ""} - ${first?.detailed_description ?? ""}`,
      );
    } else {
      setQuery("");
    }
  }, [value, data]);

  /* ================= SEND VALUE TO FORMIK ================= */
  // useEffect(() => {
  //   const payload = selectedList.map((item) => item.hsn_sac);

  //   // same value ko baar-baar Formik ko mat bhejo
  //   if (JSON.stringify(payload) === JSON.stringify(value)) return;

  //   onChange(payload);
  // }, [selectedList]);

  /* ================= SEND VALUE TO PARENT ================= */
  useEffect(() => {
    if (enhancedSelection) {
      if (JSON.stringify(selectedList) === JSON.stringify(value)) return;
      onChange(selectedList);
    } else {
      const payload = selectedList.map((item) => item.hsn_sac);
      if (JSON.stringify(payload) === JSON.stringify(value)) return;
      onChange(payload);
    }
  }, [selectedList]);

  /* ================= AUTOCOMPLETE DATA ================= */
  const filteredData = useMemo(() => {
    if (!query.trim() || !Array.isArray(data)) return [];

    const lowerQuery = query.toLowerCase();

    return data
      .filter(
        (item: any) =>
          item.hsn_sac?.toLowerCase().includes(lowerQuery) ||
          item.sector?.toLowerCase().includes(lowerQuery) ||
          item.category?.toLowerCase().includes(lowerQuery) ||
          item.detailed_description?.toLowerCase().includes(lowerQuery),
      )
      .map((item: any) => ({
        ...item,
        value: item.hsn_sac,
        label: `${item.hsn_sac} - ${item.detailed_description}`,
      }));
  }, [query, data]);

  /* ================= HANDLERS ================= */
  const handleSelect = (item: any) => {
    if (enhancedSelection) {
      setSelectedList([item]);
      setQuery(`${item.hsn_sac} - ${item.detailed_description}`);
      return;
    }

    if (selectedList.length >= MAX_LIMIT) return;
    if (selectedList.some((i) => i.hsn_sac === item.hsn_sac)) return;

    setSelectedList((prev) => [...prev, item]);
    setQuery("");
  };

  const handleRemove = (hsn_sac: string) => {
    setSelectedList((prev) => prev.filter((i) => i.hsn_sac !== hsn_sac));
  };

  return (
    <View className="mb-0">
      {!enhancedSelection && (
        <Text className="text-xl font-semibold text-blue-900 mb-3">
          Preferred Taxation Code
        </Text>
      )}

      <AutocompleteInput
        label={
          !enhancedSelection ? "Select HSN/SAC (Upto 5)" : "Select HSN/SAC"
        }
        value={query}
        onChangeText={setQuery}
        data={filteredData}
        onSelect={handleSelect}
        placeholder="Type to search HSN/SAC"
        disabled={selectedList.length >= MAX_LIMIT}
        touched={touched.hsn_sac}
        error={errors.hsn_sac}
        // loading={loading}
      />

      {selectedList.length >= MAX_LIMIT && !enhancedSelection && (
        <Text className="text-xs text-red-500 mt-2">
          You can select maximum {MAX_LIMIT} HSN/SAC codes only
        </Text>
      )}

      {selectedList.length > 0 && !enhancedSelection && (
        <View className="flex-row flex-wrap gap-2 mt-3">
          {selectedList.map((item) => (
            <View
              key={item.hsn_sac}
              className="flex-row items-center bg-indigo-50 border border-indigo-200 rounded-full px-3 py-1"
            >
              <Text className="text-indigo-700 text-xs mr-2">
                {item.hsn_sac} - {item.detailed_description} - GST: [
                {formatGstRates(item.supported_gst_rates)}]
              </Text>

              <TouchableOpacity onPress={() => handleRemove(item.hsn_sac)}>
                <Ionicons name="close-circle" size={16} color="#4338ca" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

export default PreferredTaxationCode;
