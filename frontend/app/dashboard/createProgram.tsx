import { useAppAlert } from "@/app/context/AlertContext";
import CustomButton from "@/components/custom/CustomButton";
import DynamicFormSection from "@/components/custom/DynamicFormSection";
import { fetchBusinessProfiles } from "@/store/slices/admin/businessProfileSlice";
import {
  createProgram,
  getSingleProgram,
  updateProgram,
} from "@/store/slices/admin/programSlice";
import { getAllLenders } from "@/store/slices/lenderSlice";
import { useAppSelector } from "@/store/storeRoute";
import {
  booleanToStatus,
  getAdminId,
  prepareFile,
  programMandatoryFields,
  programOptionalFields,
  statusToBoolean,
} from "@/utility/siteConfig";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { Formik } from "formik";
import React, { useEffect } from "react";
import { ScrollView, Text, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";

const buildInitialValues = (fields: any[]) => {
  const obj: any = {};

  fields.forEach((f) => {
    if (f.type === "switch" || f.type === "checkbox") obj[f.name] = "INACTIVE";
    else if (f.type === "image" || f.type === "file") obj[f.name] = null;
    else if (f.type === "multi-text" || f.type === "multi-autocomplete")
      obj[f.name] = [];
    else obj[f.name] = "";
  });

  return obj;
};

const parseDate = (value?: string | null) => {
  if (!value) return null;
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d;
};

const CreateProgram = () => {
  const dispatch = useDispatch<any>();
  const { showAlert } = useAppAlert();

  const { id, mode } = useLocalSearchParams<{
    id?: string;
    mode?: "create" | "edit" | "view";
  }>();

  const isEdit = mode === "edit";
  const isView = mode === "view";

  const { singleProgram } = useSelector((state: any) => state.program);
  const { options: businessBankOptions, loading: businessLoading } =
    useAppSelector((state) => state.businessProfile);
  const {
    list: lenderList,
    loading: lenderLoading,
    error: lenderError,
  } = useSelector((state: any) => state.lenders);

  useEffect(() => {
    dispatch(fetchBusinessProfiles(""));
    dispatch(getAllLenders());
  }, []);

  useEffect(() => {
    if ((isEdit || isView) && id) {
      dispatch(getSingleProgram(id));
    }
  }, [dispatch, id, isEdit, isView]);

  const parseProgramConfig = (configArray: any[] = []) => {
    const config: any = {};

    configArray.forEach((item) => {
      Object.assign(config, item);
    });

    return config;
  };
  const parsedConfig = parseProgramConfig(singleProgram?.program_config);

  /* -------------------- initial values -------------------- */
  const initialValues =
    isEdit || isView
      ? {
          ...buildInitialValues(programMandatoryFields({})),
          ...buildInitialValues(
            programOptionalFields({}, businessBankOptions, lenderList),
          ),
          ...singleProgram,

          /* ---------------- Dates ---------------- */
          start_date: parseDate(singleProgram?.start_date),
          end_date: parseDate(singleProgram?.end_date),

          /* ---------------- Logo ---------------- */
          program_logo: singleProgram?.program_logo_url || null,

          /* ---------------- Arrays ---------------- */
          program_highlights: singleProgram?.program_highlights || [],
          lenders: singleProgram?.lenders || [],

          /* ---------------- Anchor ---------------- */
          anchor_type: singleProgram?.anchor_type || "",
          anchor_id: singleProgram?.anchor_id || "",

          /* ---------------- Marketplace Flags ---------------- */
          supports_invoice_financing: booleanToStatus(
            singleProgram?.supports_invoice_financing,
          ),
          auto_finance_on_invoice: booleanToStatus(
            singleProgram?.auto_finance_on_invoice,
          ),
          is_default_marketplace: booleanToStatus(
            singleProgram?.is_default_marketplace,
          ),

          /* ---------------- Feature Toggles (NEW) ---------------- */
          is_financing_enabled: booleanToStatus(
            singleProgram?.is_financing_enabled,
          ),
          is_promotion_enabled: booleanToStatus(
            singleProgram?.is_promotion_enabled,
          ),
          is_incentive_enabled: booleanToStatus(
            singleProgram?.is_incentive_enabled,
          ),
          show_leaderboard: booleanToStatus(singleProgram?.show_leaderboard),
          is_exclusive_program: booleanToStatus(
            singleProgram?.is_exclusive_program,
          ),

          allow_auto_approval: booleanToStatus(
            parsedConfig?.allow_auto_approval,
          ),
          notification_enabled: booleanToStatus(
            parsedConfig?.notification_enabled,
          ),
        }
      : {
          ...buildInitialValues(programMandatoryFields({})),
          ...buildInitialValues(
            programOptionalFields({}, businessBankOptions, lenderList),
          ),

          /* default boolean selects */
          supports_invoice_financing: "INACTIVE",
          auto_finance_on_invoice: "INACTIVE",
          is_default_marketplace: "INACTIVE",

          is_financing_enabled: "INACTIVE",
          is_promotion_enabled: "INACTIVE",
          is_incentive_enabled: "INACTIVE",
          show_leaderboard: "INACTIVE",
          is_exclusive_program: "INACTIVE",

          allow_auto_approval: "INACTIVE",
          notification_enabled: "INACTIVE",
        };

  const toFormData = (payload: any) => {
    const formData = new FormData();

    Object.entries(payload).forEach(([key, value]: any) => {
      if (value === null || value === undefined) return;
      if (typeof File !== "undefined" && value instanceof File) {
        formData.append(key, value);
        return;
      }
      if (value?.uri && value?.name) {
        formData.append(key, {
          uri: value.uri,
          name: value.name,
          type: value.type || "image/jpeg",
        } as any);
        return;
      }
      if (Array.isArray(value)) {
        formData.append(key, JSON.stringify(value));
        return;
      }
      if (typeof value === "object") {
        formData.append(key, JSON.stringify(value));
        return;
      }
      formData.append(key, String(value));
    });

    return formData;
  };

  const handleSubmitProgram = async (values: any, resetForm: () => void) => {
    const ADMIN_ID = await getAdminId();
    const programLogo = await prepareFile(values.program_logo);

    const payload: any = {
      ...values,
      admin_id: ADMIN_ID,
      start_date: values.start_date?.toISOString() || null,
      end_date: values.end_date?.toISOString() || null,
      ...(programLogo && { program_logo: programLogo }),
      supports_invoice_financing: statusToBoolean(
        values.supports_invoice_financing,
      ),
      auto_finance_on_invoice: statusToBoolean(values.auto_finance_on_invoice),
      is_default_marketplace: statusToBoolean(values.is_default_marketplace),

      is_financing_enabled: statusToBoolean(values.is_financing_enabled),
      is_promotion_enabled: statusToBoolean(values.is_promotion_enabled),
      is_incentive_enabled: statusToBoolean(values.is_incentive_enabled),
      show_leaderboard: statusToBoolean(values.show_leaderboard),
      is_exclusive_program: statusToBoolean(values.is_exclusive_program),

      anchor_type: values.anchor_type,
      anchor_id: values.anchor_id,
      program_config: [
        {
          allow_auto_approval: statusToBoolean(values.allow_auto_approval),
        },
        {
          notification_enabled: statusToBoolean(values.notification_enabled),
        },
      ],

      program_highlights: values.program_highlights || [],
      lenders: values.lenders || [],
    };

    const formData = toFormData(payload);

    const res =
      isEdit && id
        ? await dispatch(updateProgram({ id, payload: formData }))
        : await dispatch(createProgram(formData));

    if (res?.meta?.requestStatus === "fulfilled") {
      showAlert({
        type: "success",
        message: isEdit
          ? "Program updated successfully"
          : "Program created successfully",
        onClose: () =>
          isEdit ? router.replace("/dashboard/program-list") : resetForm(),
      });
    } else {
      showAlert({
        type: "error",
        message:
          res?.payload?.message || res?.payload || "Something went wrong",
      });
    }
  };

  return (
    <ScrollView className="flex-1">
      <View className="max-w-7xl mx-auto">
        {/* HEADER */}
        <View className="flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
          <View>
            <Text className="text-2xl font-semibold text-gray-900">
              {isView
                ? "View Program"
                : isEdit
                  ? "Edit Program"
                  : "Create Program"}
            </Text>

            <View className="flex-row items-center gap-2 mt-1">
              <Ionicons name="home-outline" size={16} color="#2563eb" />
              <Text className="text-blue-600">
                Program Management /{" "}
                {isView ? "View" : isEdit ? "Edit" : "Create"}
              </Text>
            </View>
          </View>

          <CustomButton
            title="Back to List"
            iconName="arrow-back"
            gradient
            onPress={() => router.replace("/dashboard/program-list")}
          />
        </View>

        <Formik
          key={`${id}-${mode}`}
          enableReinitialize
          initialValues={initialValues}
          onSubmit={(values, { resetForm }: any) =>
            handleSubmitProgram(values, resetForm)
          }
        >
          {({ values, setFieldValue, handleSubmit }: any) => (
            <View className="bg-white rounded-xl p-4 sm:p-6 shadow-md">
              <DynamicFormSection
                title="Program Details"
                fields={programMandatoryFields(values)}
                values={values}
                setFieldValue={setFieldValue}
                disabled={isView}
              />

              <DynamicFormSection
                title="Additional Settings"
                fields={programOptionalFields(
                  values,
                  businessBankOptions,
                  lenderList,
                )}
                values={values}
                setFieldValue={setFieldValue}
                disabled={isView}
              />

              {!isView && (
                <View className="flex-row justify-end gap-4 mt-6">
                  <CustomButton
                    title={isEdit ? "Update Program" : "Create Program"}
                    gradient
                    onPress={handleSubmit}
                  />

                  <CustomButton
                    title="Cancel"
                    onPress={() =>
                      showAlert({
                        type: "info",
                        message: "Form reset",
                      })
                    }
                  />
                </View>
              )}
            </View>
          )}
        </Formik>
      </View>
    </ScrollView>
  );
};

export default CreateProgram;
