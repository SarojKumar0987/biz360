import { View, Text, TextInput } from "react-native";
import React from "react";
import FormRadioGroup from "@/components/formsComponents/FormRadioGroup";
import FormSelect from "@/components/formsComponents/FormSelect";
import CustomDatePicker from "@/components/formsComponents/CustomDatePicker";
import { InfoRow } from "../../sales-invoices/components/InvoiceAddressComponents/CustomerInfoCard";
import FormTextInput from "@/components/formsComponents/FormTextInput";
import { formatDate, getDayDifference } from "@/utility/commonMethod";

interface paymentTermProps {
  type: any;
  values: any;
  errors: any;
  touched: any;
  setFieldValue: (field: string, value: any) => void;
  paymentTerms: any[];
  draftData?: any;
  isEditState?: boolean;
}

const PaymentTermsComponent: React.FC<paymentTermProps> = ({
  type,
  values,
  setFieldValue,
  errors,
  touched,
  paymentTerms,
  draftData,
  isEditState,
}) => {
  const selectedType = values.payment_term_type || "EXISTING";

  const paymentTermOptions = paymentTerms?.map((item) => ({
    label: `${item.payment_type} - ${item.payment_percentage
      ? item.payment_percentage + "%"
      : item.payment_amount
      }`,
    value: item.payment_term_id,
  }));

  // AUTO FILL FROM DRAFT DATA
  React.useEffect(() => {
    if (draftData?.payment_terms?.length > 0) {
      const firstTerm = draftData.payment_terms[0];

      // fallback if dropdown list not loaded yet
      const selectedTerm =
        paymentTerms?.find(
          (item) => item.payment_term_id === firstTerm.payment_term_id
        ) || firstTerm;

      setFieldValue("payment_term_type", "EXISTING");
      setFieldValue("payment_terms", selectedTerm.payment_term_id);
      setFieldValue("payment_term_details", selectedTerm);

      setFieldValue("payment_type", selectedTerm.payment_type);
      setFieldValue(
        "payment_percentage",
        selectedTerm.payment_percentage
          ? Number(selectedTerm.payment_percentage)
          : null
      );
      setFieldValue(
        "payment_amount",
        selectedTerm.payment_amount
          ? Number(selectedTerm.payment_amount)
          : null
      );
      setFieldValue("credit_days", selectedTerm.credit_days || 0);
      setFieldValue("due_date", selectedTerm.due_date || null);
      setFieldValue("remarks", selectedTerm.remarks || "");
    }
  }, [draftData, paymentTerms]);


  return (
    <View className="bg-white rounded-xl border border-gray-200 mt-6 p-3">
      <Text className="text-lg font-semibold mb-2">
        Payment Terms
      </Text>

      {/* Radio */}
      {isEditState && type !== "purchase-order" && (
        <FormRadioGroup
          direction="row"
          selectedValue={selectedType}
          options={[
            { label: "Existing Payment Terms", value: "EXISTING" },
            { label: "New Payment Terms", value: "NEW" },
          ]}
          onValueChange={(v) => {
            if (v === "EXISTING" && paymentTerms?.length === 0) {
              setFieldValue("payment_term_type", "EXISTING"); // allow but show message
              return;
            }
            setFieldValue("payment_term_type", v);
          }}
        />
      )}

      {/* ================= EXISTING ================= */}
      {selectedType === "EXISTING" && (
        <View className="mt-4">
          {isEditState && type !== "purchase-order" && (
            <>
              <FormSelect
                label="Select Payment Terms"
                options={paymentTermOptions}
                selectedValue={values?.payment_terms}
                onValueChange={(v) => {
                  setFieldValue("payment_terms", v);

                  const selectedTerm = paymentTerms.find(
                    (item) => item.payment_term_id === v
                  );
                  if (selectedTerm) {
                    setFieldValue("payment_term_details", selectedTerm);
                    setFieldValue("payment_type", selectedTerm.payment_type);
                    setFieldValue(
                      "payment_percentage",
                      selectedTerm.payment_percentage
                        ? Number(selectedTerm.payment_percentage)
                        : null
                    );
                    setFieldValue(
                      "payment_amount",
                      selectedTerm.payment_amount
                        ? Number(selectedTerm.payment_amount)
                        : null
                    );
                    setFieldValue("credit_days", selectedTerm.credit_days);
                    setFieldValue("due_date", selectedTerm.due_date);
                    setFieldValue("remarks", selectedTerm.remarks);
                  }
                }}
              />

              {/*SHOW MESSAGE */}
              {paymentTerms?.length === 0 && (
                <Text className="text-red-500 mt-1 text-sm">
                  No payment terms available. Please create a new one.
                </Text>
              )}
            </>
          )}

          {/*  Show selected term (Info Design) */}
          {values?.payment_term_details && (
            <View className="mt-4 flex-row flex-wrap">
              <InfoRow
                label="Type"
                value={values.payment_term_details.payment_type}
              />
              <InfoRow
                label="Percentage"
                value={
                  values.payment_term_details.payment_percentage
                    ? `${values.payment_term_details.payment_percentage}%`
                    : "-"
                }
              />
              <InfoRow
                label="Amount"
                value={
                  values.payment_term_details.payment_amount ?? "-"
                }
              />
              <InfoRow
                label="Due Date"
                value={formatDate(values.payment_term_details.due_date)}
              />
              <InfoRow
                label="Credit Days"
                value={values.payment_term_details.credit_days}
              />
              <InfoRow
                label="Remarks"
                value={values.payment_term_details.remarks}
              />
            </View>
          )}
        </View>
      )}
      {/* ================= NEW ================= */}
      {selectedType === "NEW" && isEditState && (
        <View className="mt-4 gap-3">

          {/* Row 1 */}
          <View className="gap-3 md:flex-row">
            <View className="flex-1">
              <FormSelect
                label="Payment Type"
                options={[
                  { label: "Advance", value: "ADVANCE" },
                  { label: "Partial", value: "PARTIAL" },
                  { label: "Full", value: "FULL" },
                ]}
                selectedValue={values.payment_type}
                onValueChange={(v) => setFieldValue("payment_type", v)}
              />
            </View>

            <View className="flex-1">
              <FormTextInput
                label="Payment Percentage"
                placeholder="Enter percentage"
                value={values.payment_percentage?.toString()}
                keyboardType="numeric"
                inputType="numeric"
                onChangeText={(v) =>
                  setFieldValue("payment_percentage", Number(v))
                }
                error={touched?.payment_percentage && errors?.payment_percentage}
              />
            </View>

            <View className="flex-1">
              <FormTextInput
                label="Payment Amount"
                placeholder="Enter amount"
                value={values.payment_amount?.toString()}
                keyboardType="numeric"
                inputType="numeric"
                onChangeText={(v) =>
                  setFieldValue("payment_amount", Number(v))
                }
                error={touched?.payment_amount && errors?.payment_amount}
              />
            </View>
          </View>

          {/* Row 2 */}
          <View className="gap-3 md:flex-row">
            <View className="flex-1">
              <CustomDatePicker
                label="Due Date"
                value={values.due_date}
                onChange={(val) => {
                  setFieldValue("due_date", val)
                  if (val) {
                    const today = new Date();
                    const dueDate = new Date(val);
                    const days = getDayDifference(today, dueDate);
                    setFieldValue("credit_days", days);
                  }
                }
                }
              />
            </View>

            <View className="flex-1">
              <FormTextInput
                disabled={true}
                label="Credit Days"
                placeholder="Enter credit days"
                value={values.credit_days?.toString()}
                keyboardType="numeric"
                inputType="numeric"
                onChangeText={(v) =>
                  setFieldValue("credit_days", Number(v))
                }
                error={touched?.credit_days && errors?.credit_days}
              />
            </View>

            <View className="flex-1">
              <FormTextInput
                label="Remarks"
                placeholder="Enter remarks"
                value={values.remarks}
                onChangeText={(v) => setFieldValue("remarks", v)}
                error={touched?.remarks && errors?.remarks}
              />
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default PaymentTermsComponent;