import { useAppAlert } from "@/app/context/AlertContext";
import CustomButton from "@/components/custom/CustomButton";
import DynamicFormSection from "@/components/custom/DynamicFormSection";
import { getAllLenders } from "@/store/slices/lenderSlice";
import { createOrUpdateCampaign } from "@/store/slices/programCampaignSlice";
import { getProgramChildren } from "@/store/slices/programChildrenSlice";
import { createOrUpdateScheme } from "@/store/slices/programSchemeSlice";
import { formatDateOnly } from "@/utility/commonMethod";
import {
  prepareFile,
  programCampaignFields,
  programSchemeFields,
} from "@/utility/siteConfig";
import { Ionicons } from "@expo/vector-icons";
import { Formik } from "formik";
import React, { useEffect, useMemo } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";

interface Props {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  id?: string;
  type?: string; // campaign | scheme
  mode?: string; // create | edit
  program_id?: string;
}

const safeJSONParse = (value: any) => {
  if (!value) return {};
  if (typeof value === "object") return value;

  try {
    return JSON.parse(value);
  } catch {
    return {};
  }
};

const buildInitialValues = (fields: any[]) =>
  Object.fromEntries(
    fields.map((f) => [f.name, f.type === "multi-text" ? [] : ""]),
  );

const mapChildToFormValues = (child: any, isCampaign: boolean) => {
  if (!child || Object.keys(child).length === 0) return {};

  if (isCampaign) {
    return {
      campaign_name: child.campaign_name ?? "",
      campaign_type: child.campaign_type ?? "",
      target_audience: child.target_audience ?? "",
      start_date: child.start_date ?? "",
      end_date: child.end_date ?? "",
      discount_percentage: child.discount_percentage ?? "",
      max_discount: child.max_discount ?? "",
      min_invoice_value: child.min_invoice_value ?? "",
      total_budget: child.total_budget ?? "",
      status: child.status ?? "",
      eligibility: safeJSONParse(child.eligibility),

      docs: addBaseUrlToMedia(child.media),
    };
  }

  return {
    scheme_name: child.scheme_name ?? "",
    scheme_type: child.scheme_type ?? "",
    financing_type: child.financing_type ?? "",
    min_amount: child.min_amount ?? "",
    max_amount: child.max_amount ?? "",
    interest_rate_start: child.interest_rate_start ?? "",
    processing_fee_start: child.processing_fee_start ?? "",
    tenure_months: child.tenure_months ?? "",
    lender_id: child.lender_id ?? "",
    lender_type: child.lender_type ?? "",
    risk_category: child.risk_category ?? "",
    rules_json: safeJSONParse(child.rules_json),
    eligibility: safeJSONParse(child.eligibility),

    docs: addBaseUrlToMedia(child.media),
  };
};

const ProgramSchemeModal: React.FC<Props> = ({
  visible,
  onClose,
  onSuccess,
  id,
  type,
  mode,
  program_id,
}) => {
  const dispatch = useDispatch<any>();
  const { showAlert } = useAppAlert();
  const { width, height } = useWindowDimensions();
  const modalWidth = Math.min(width * 0.95, 900);
  const modalHeight = Math.min(height * 0.9, 750);

  const isCampaign = type === "campaign";
  const isEdit = mode === "edit";
  const isView = mode === "view";

  const { list: lenderList } = useSelector((s: any) => s.lenders);
  const { loading } = useSelector((s: any) => s.programScheme);
  const { child, loading: programChildLoading } = useSelector(
    (state: any) => state.programChildren,
  );

  console.log(child, "ooooooooooooooooooooo");

  useEffect(() => {
    if (visible) {
      dispatch(getAllLenders());
    }
  }, [visible]);

  useEffect(() => {
    if (!visible || !id || !program_id) return;

    dispatch(
      getProgramChildren({
        type: isCampaign ? "CAMPAIGN" : "SCHEME",
        program_id: program_id,
        ...(isCampaign ? { campaign_id: id } : { scheme_id: id }),
      }),
    );
  }, [visible, id, program_id, isCampaign]);

  const lenderOptions = useMemo(() => {
    if (!lenderList?.length) return [];

    return lenderList.map((l: any) => ({
      label: l.lender_name,
      value: l.lender_id,
      type: l.lender_type,
    }));
  }, [lenderList]);

  const fields = useMemo(() => {
    return isCampaign
      ? programCampaignFields({})
      : programSchemeFields({}, lenderOptions);
  }, [lenderOptions, isCampaign]);

  const initialValues = useMemo(() => {
    const emptyValues = buildInitialValues(fields);

    if (!isEdit) return emptyValues;

    if (!child || Object.keys(child).length === 0) return emptyValues;

    const mapped = mapChildToFormValues(child, isCampaign);

    return {
      ...emptyValues,
      ...mapped,
    };
  }, [child, isEdit, isCampaign, fields]);

  /* ---------------- FORM DATA ---------------- */

  const appendIfExists = (fd: FormData, key: string, value: any) => {
    if (value !== undefined && value !== null) {
      fd.append(key, String(value));
    }
  };
  const appendJSON = (fd: FormData, key: string, value: any) => {
    if (value) {
      fd.append(key, JSON.stringify(value));
    }
  };
  const appendFiles = async (fd: FormData, files: any[]) => {
    if (!files?.length) return;

    for (const pickedFile of files) {
      const file: any = await prepareFile(pickedFile);
      if (file) fd.append("media[]", file);
    }
  };
  const buildFormData = async (values: any, isCampaign: boolean) => {
    const fd = new FormData();

    appendIfExists(fd, "program_id", program_id);

    if (id) {
      fd.append(isCampaign ? "campaign_id" : "scheme_id", id);
    }

    if (isCampaign) {
      appendIfExists(fd, "campaign_name", values.campaign_name);
      appendIfExists(fd, "campaign_type", values.campaign_type);
      appendIfExists(fd, "target_audience", values.target_audience);
      appendIfExists(fd, "start_date", formatDateOnly(values.start_date));
      appendIfExists(fd, "end_date", formatDateOnly(values.end_date));
      appendIfExists(fd, "discount_percentage", values.discount_percentage);
      appendIfExists(fd, "max_discount", values.max_discount);
      appendIfExists(fd, "min_invoice_value", values.min_invoice_value);
      appendIfExists(fd, "total_budget", values.total_budget);
      appendIfExists(fd, "status", values.status);
    } else {
      appendIfExists(fd, "scheme_name", values.scheme_name);
      appendIfExists(fd, "scheme_type", values.scheme_type);
      appendIfExists(fd, "financing_type", values.financing_type);
      appendIfExists(fd, "min_amount", values.min_amount);
      appendIfExists(fd, "max_amount", values.max_amount);
      appendIfExists(fd, "interest_rate_start", values.interest_rate_start);
      appendIfExists(fd, "processing_fee_start", values.processing_fee_start);
      appendIfExists(fd, "tenure_months", values.tenure_months);
      appendIfExists(fd, "lender_id", values.lender_id);
      appendIfExists(fd, "lender_type", values.lender_type);
      appendIfExists(fd, "risk_category", values.risk_category);

      appendJSON(fd, "rules_json", values.rules_json);
    }
    appendJSON(fd, "eligibility", values.eligibility);
    await appendFiles(fd, values.docs);

    return fd;
  };

  const handleSubmit = async (values: any) => {
    try {
      const formData = await buildFormData(values, isCampaign);

      const action = isCampaign
        ? createOrUpdateCampaign(formData)
        : createOrUpdateScheme(formData);

      const res: any = await dispatch(action);

      if (res.meta.requestStatus === "fulfilled") {
        onClose();
        onSuccess?.(); // ⭐ refresh list

        setTimeout(() => {
          showAlert({
            type: "success",
            message: isEdit
              ? `${isCampaign ? "Campaign" : "Scheme"} Updated Successfully`
              : `${isCampaign ? "Campaign" : "Scheme"} Created Successfully`,
          });
        }, 100);
      } else {
        throw res.payload;
      }
    } catch (err: any) {
      showAlert({
        type: "error",
        message: err?.message || "Something went wrong",
      });
    }
  };

  const isDataReady = useMemo(() => {
    if (!isEdit) return true;

    if (programChildLoading) return false;

    if (!child || Object.keys(child).length === 0) return false;

    return true;
  }, [isEdit, programChildLoading, child]);

  const actionLabel = isView ? "View" : isEdit ? "Edit" : "Create";
  const entityLabel = isCampaign ? "Campaign" : "Scheme";

  const title = `${actionLabel} ${entityLabel}`;

  return (
    <View className="absolute inset-0 bg-black/50 justify-center items-center px-4 z-50">
      <View
        style={{ width: modalWidth, height: modalHeight }}
        className="bg-white rounded-[28px] overflow-hidden shadow-2xl"
      >
        {/* HEADER */}
        <View className="px-7 py-6 border-b flex-row justify-between items-center bg-gray-50">
          <View>
            <Text className="text-2xl font-bold">{title}</Text>
            <Text className="text-gray-500 mt-1">
              {isCampaign
                ? "Manage promotional campaign details"
                : "Configure financing scheme details"}
            </Text>
          </View>

          <Pressable onPress={onClose}>
            <Ionicons name="close-circle" size={28} color="#555" />
          </Pressable>
        </View>

        {!isDataReady ? (
          <View className="flex-1 justify-center items-center">
            <Ionicons name="hourglass-outline" size={40} color="#aaa" />
            <Text className="mt-4 text-gray-500">Loading details...</Text>
          </View>
        ) : (
          <Formik
            initialValues={initialValues}
            enableReinitialize
            onSubmit={handleSubmit}
          >
            {({ values, setFieldValue, handleSubmit }) => {
              const dynamicFields = isCampaign
                ? programCampaignFields(values)
                : programSchemeFields(values, lenderOptions);

              console.log(values, "cccccccccccccccccc");

              return (
                <>
                  <ScrollView className="flex-1 p-7">
                    {isView ? (
                      isCampaign ? (
                        /* ================= CAMPAIGN VIEW ================= */
                        <View>
                          <SectionCard
                            title="Basic Information"
                            icon="megaphone-outline"
                          >
                            <FancyField
                              label="Program"
                              value={child?.program_name}
                              icon="business-outline"
                            />
                            <FancyField
                              label="Campaign Name"
                              value={child?.campaign_name}
                              icon="pricetag-outline"
                            />

                            <GridRow>
                              <FancyField
                                label="Campaign Type"
                                value={child?.campaign_type}
                                icon="layers-outline"
                              />
                              <FancyField
                                label="Target Audience"
                                value={child?.target_audience}
                                icon="people-outline"
                              />
                            </GridRow>
                          </SectionCard>

                          <SectionCard
                            title="Campaign Duration"
                            icon="calendar-outline"
                          >
                            <GridRow>
                              <FancyField
                                label="Start Date"
                                value={new Date(
                                  child?.start_date,
                                ).toDateString()}
                                icon="play-outline"
                              />
                              <FancyField
                                label="End Date"
                                value={new Date(child?.end_date).toDateString()}
                                icon="stop-outline"
                              />
                            </GridRow>
                          </SectionCard>

                          <SectionCard
                            title="Financial Details"
                            icon="cash-outline"
                          >
                            <GridRow>
                              <FancyField
                                label="Discount %"
                                value={`${child?.discount_percentage}%`}
                                icon="trending-down-outline"
                              />
                              <FancyField
                                label="Max Discount"
                                value={`₹ ${child?.max_discount}`}
                                icon="wallet-outline"
                              />
                            </GridRow>

                            <GridRow>
                              <FancyField
                                label="Min Invoice"
                                value={`₹ ${child?.min_invoice_value}`}
                                icon="receipt-outline"
                              />
                              <FancyField
                                label="Total Budget"
                                value={`₹ ${child?.total_budget}`}
                                icon="pie-chart-outline"
                              />
                            </GridRow>
                          </SectionCard>

                          <SectionCard
                            title="Status"
                            icon="checkmark-circle-outline"
                          >
                            <StatusBadge status={child?.status} />
                          </SectionCard>

                          {child?.eligibility && (
                            <SectionCard
                              title="Eligibility Rules"
                              icon="shield-checkmark-outline"
                            >
                              {Object.entries(
                                safeJSONParse(child.eligibility),
                              ).map(([k, v]: any) => (
                                <Text key={k} className="text-gray-700 mb-1">
                                  • {k} : {v}
                                </Text>
                              ))}
                            </SectionCard>
                          )}

                          <MediaGallery media={child?.media} />
                        </View>
                      ) : (
                        /* ================= SCHEME VIEW ================= */
                        <View>
                          <SectionCard
                            title="Basic Information"
                            icon="document-text-outline"
                          >
                            <FancyField
                              label="Program"
                              value={child?.program_name}
                              icon="business-outline"
                            />
                            <FancyField
                              label="Scheme Name"
                              value={child?.scheme_name}
                              icon="pricetag-outline"
                            />

                            <GridRow>
                              <FancyField
                                label="Scheme Type"
                                value={child?.scheme_type}
                                icon="layers-outline"
                              />
                              <FancyField
                                label="Financing Type"
                                value={child?.financing_type}
                                icon="card-outline"
                              />
                            </GridRow>
                          </SectionCard>

                          <SectionCard title="Loan Range" icon="cash-outline">
                            <GridRow>
                              <FancyField
                                label="Min Amount"
                                value={`₹ ${child?.min_amount}`}
                                icon="arrow-down-outline"
                              />
                              <FancyField
                                label="Max Amount"
                                value={`₹ ${child?.max_amount}`}
                                icon="arrow-up-outline"
                              />
                            </GridRow>
                          </SectionCard>

                          <SectionCard
                            title="Rates & Fees"
                            icon="stats-chart-outline"
                          >
                            <GridRow>
                              <FancyField
                                label="Interest Rate"
                                value={`${child?.interest_rate_start}%`}
                                icon="trending-up-outline"
                              />
                              <FancyField
                                label="Processing Fee"
                                value={`${child?.processing_fee_start}%`}
                                icon="calculator-outline"
                              />
                            </GridRow>

                            <GridRow>
                              <FancyField
                                label="Tenure"
                                value={`${child?.tenure_months} months`}
                                icon="time-outline"
                              />
                              <FancyField
                                label="Risk Category"
                                value={child?.risk_category}
                                icon="warning-outline"
                              />
                            </GridRow>
                          </SectionCard>

                          <SectionCard
                            title="Lender Info"
                            icon="people-outline"
                          >
                            <GridRow>
                              <FancyField
                                label="Lender Type"
                                value={child?.lender_type}
                                icon="person-outline"
                              />
                              <StatusBadge status={child?.status} />
                            </GridRow>
                          </SectionCard>

                          <MediaGallery media={child?.media} />
                        </View>
                      )
                    ) : (
                      <>
                        <DynamicFormSection
                          title=""
                          fields={dynamicFields}
                          values={values}
                          setFieldValue={setFieldValue}
                          disabled={isView}
                        />
                      </>
                    )}
                  </ScrollView>

                  {/* FOOTER */}
                  <View className="p-6 border-t flex-row gap-3 bg-white">
                    <Pressable
                      onPress={onClose}
                      className="bg-gray-200 py-3 rounded-full items-center justify-center flex-1"
                    >
                      <Text className="font-semibold text-gray-700">Close</Text>
                    </Pressable>

                    {!isView && (
                      <View className="flex-1">
                        <CustomButton
                          title={loading ? "Saving..." : "Save"}
                          gradient
                          loading={loading}
                          onPress={handleSubmit}
                        />
                      </View>
                    )}
                  </View>
                </>
              );
            }}
          </Formik>
        )}
      </View>
    </View>
  );
};

export default ProgramSchemeModal;

const FILE_BASE_URL = "https://giuat.antworksmoney.in/storage/";

const MediaGallery = ({ media }: any) => {
  if (!media?.length) return null;

  return (
    <View className="mt-6">
      <Text className="text-lg font-semibold mb-3">Scheme Images</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {media.map((img: string, i: number) => (
          <View key={i} className="items-center mr-4">
            <Image
              source={{ uri: FILE_BASE_URL + img }}
              className="h-16 w-16 rounded-full border-2 border-gray-200"
            />
            <Text className="text-xs text-gray-500 mt-1">Image {i + 1}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

/* ================= NEW VIEW HELPERS ================= */

const SectionCard = ({ title, icon, children }: any) => (
  <View className="bg-white rounded-3xl p-5 mb-5 shadow-sm border border-gray-100">
    <View className="flex-row items-center mb-4">
      <View className="bg-indigo-50 p-2 rounded-xl mr-3">
        <Ionicons name={icon} size={18} color="#6366F1" />
      </View>
      <Text className="text-lg font-bold text-gray-900">{title}</Text>
    </View>
    {children}
  </View>
);

const GridRow = ({ children }: any) => (
  <View className="flex-row gap-4 mb-4">{children}</View>
);

const FancyField = ({ label, value, icon }: any) => (
  <View className="flex-1 bg-gray-50 p-4 rounded-2xl border border-gray-100">
    <View className="flex-row items-center mb-1">
      <Ionicons name={icon} size={14} color="#9CA3AF" />
      <Text className="text-gray-500 text-xs ml-2">{label}</Text>
    </View>
    <Text className="text-gray-900 font-bold text-[15px]">{value || "-"}</Text>
  </View>
);

const StatusBadge = ({ status }: any) => {
  const color =
    status === "ACTIVE"
      ? "bg-green-100 text-green-700"
      : status === "INACTIVE"
        ? "bg-red-100 text-red-700"
        : "bg-yellow-100 text-yellow-700";

  return (
    <View className={`px-3 py-1 rounded-full self-start ${color}`}>
      <Text className="font-semibold text-xs">{status}</Text>
    </View>
  );
};

const addBaseUrlToMedia = (media: any[]) => {
  if (!media?.length) return [];

  return media.map((m: any) => {
    if (typeof m === "string" && m.startsWith("http")) return m;

    return FILE_BASE_URL + m;
  });
};
