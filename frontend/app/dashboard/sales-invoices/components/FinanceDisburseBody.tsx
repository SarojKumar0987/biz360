import FormTextInput from "@/components/formsComponents/FormTextInput";
import StatusBadge from "@/components/statusBadge/StatusBadge";
import { Formik } from "formik";
import { Text, View } from "react-native";
import {
    buildFinanceDisburseValidationSchema,
    financeDisburseFields,
    financeDisburseInitialValues,
} from "./financeDisburseFields";

export const FinanceDisburseBody = ({
  formikRef,
  onSubmit,
  apiErrorMessage,
  setApiErrorMessage,
  rowData,
}: any) => {
  return (
    <Formik
      innerRef={formikRef}
      initialValues={financeDisburseInitialValues}
      validationSchema={buildFinanceDisburseValidationSchema()}
      onSubmit={(values) => {
        onSubmit(values);
      }}
      component={({ values, handleChange, touched, errors }: any) => (
        <View>
          <View className="mb-4 p-3 bg-gray-100 rounded-lg">
            <Text className="text-sm font-semibold">
              {rowData?.business_name}
            </Text>

            <Text className="text-xs text-gray-600">
              GSTIN: {rowData?.gstin}
            </Text>

            <Text className="text-xs text-gray-600">
              Invoice: {rowData?.invoice?.invoice_number}
            </Text>

            <Text className="text-xs text-gray-600">
              Requested Amount: ₹{rowData?.requested_amount}
            </Text>
          </View>

          <Text className="text-sm text-gray-600 mb-3">
            Enter Disbursement Details
          </Text>

          {financeDisburseFields.map((field: any) => (
            <View key={field.name} className="flex-1 mb-4 w-1/2">
              <FormTextInput
                key={field.name}
                label={field.label}
                value={values[field.name]}
                onChangeText={handleChange(field.name)}
                maxLength={field.maxLength}
                keyboardType={field.keyboardType}
                error={
                  touched[field.name] && errors[field.name]
                    ? String(errors[field.name])
                    : ""
                }
              />
            </View>
          ))}

          {apiErrorMessage ? (
            <StatusBadge
              message={apiErrorMessage}
              type="error"
              onClose={() => setApiErrorMessage?.("")}
            />
          ) : null}
        </View>
      )}
    />
  );
};
