import { Formik } from "formik";
import React, { useEffect } from "react";
import { ScrollView, Text, useWindowDimensions, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";

import CustomButton from "@/components/custom/CustomButton";
import FormSelect from "@/components/formsComponents/FormSelect";
import FormTextInput from "@/components/formsComponents/FormTextInput";
import {
  createAdmin,
  getSingleAdmin,
  updateAdmin,
} from "@/store/slices/admin/adminSlice";
import { router, useLocalSearchParams } from "expo-router";
import {
  ADMIN_FIELDS,
  adminInitialValues,
  adminValidationSchema,
} from "../../utility/siteConfig";
import { useAppAlert } from "../context/AlertContext";

const CreateAdmin = () => {
  const dispatch = useDispatch<any>();
  const { showAlert } = useAppAlert();
  const { width } = useWindowDimensions();
  const isMobile = width < 640;
  const { id, mode } = useLocalSearchParams<{
    id?: string;
    mode?: "create" | "edit" | "view";
  }>();

  const isEdit = mode === "edit";
  const isView = mode === "view";

  const { single } = useSelector((state: any) => state.admin);

  const handleCreateAdmin = async (val: any, resetForm: () => void) => {
    let res: any;

    if (isEdit && id) {
      res = await dispatch(updateAdmin({ id, payload: val }));
    } else {
      res = await dispatch(createAdmin(val));
    }

    if (res?.meta?.requestStatus === "fulfilled") {
      showAlert({
        type: "success",
        message:
          res?.payload?.message ||
          (isEdit
            ? "Admin updated successfully"
            : "Admin created successfully"),
        onClose: () => {
          if (isEdit) {
            router.replace("/dashboard/adminList");
          } else {
            resetForm();
          }
        },
      });
    } else {
      showAlert({
        type: "error",
        message:
          res?.payload?.message || res?.payload || "Something went wrong",
      });
    }
  };

  const initialValues =
    isEdit || isView
      ? {
          name: single?.admin?.name || "",
          email: single?.admin?.email || "",
          phone: single?.admin?.phone || "",
          user_role: single?.admin?.user_role || "",
          designation: single?.admin?.designation || "",
          department: single?.admin?.department || "",
        }
      : adminInitialValues;

  useEffect(() => {
    if ((isEdit || isView) && id) {
      dispatch(getSingleAdmin(id));
    }
  }, [id]);

  return (
    <ScrollView className="flex-1">
      {/* HEADER */}
      <View className="flex-row justify-between items-center mb-5">
        <Text className="text-2xl font-semibold text-gray-900">
          {isView ? "View Admin" : isEdit ? "Edit Admin" : "Create New Admin"}
        </Text>
        <CustomButton
          title="Back to List"
          iconName="arrow-back"
          gradient
          onPress={() => router.replace("/dashboard/adminList")}
        />
      </View>

      <Formik
        enableReinitialize
        initialValues={initialValues}
        validationSchema={isView ? null : adminValidationSchema}
        onSubmit={(values, { resetForm }) => {
          handleCreateAdmin(values, resetForm);
        }}
      >
        {({
          values,
          handleChange,
          handleSubmit,
          setFieldValue,
          handleBlur,
          errors,
          touched,
          resetForm,
        }: any) => (
          <View className="bg-white rounded-xl p-4">
            <View className="flex-row flex-wrap justify-between">
              {ADMIN_FIELDS.map((field) => (
                <View
                  key={field.name}
                  className={isMobile ? "w-full mb-4" : "w-[48%] mb-4"}
                >
                  {["text", "email", "number"].includes(field.type) && (
                    <FormTextInput
                      label={field.label}
                      placeholder={field.placeholder}
                      value={values[field.name]}
                      onChangeText={handleChange(field.name)}
                      error={
                        touched[field.name] && errors[field.name]
                          ? errors[field.name]
                          : ""
                      }
                    />
                  )}

                  {field.type === "select" && (
                    <FormSelect
                      label={field.label}
                      options={field.options || []}
                      selectedValue={values[field.name]}
                      onValueChange={(val) => setFieldValue(field.name, val)}
                      error={
                        touched[field.name] && errors[field.name]
                          ? errors[field.name]
                          : ""
                      }
                    />
                  )}
                </View>
              ))}
            </View>

            {/* ACTIONS */}
            {!isView && (
              <View className="flex-row justify-end gap-4 mt-6">
                <CustomButton
                  title={isEdit ? "Update Admin" : "Create Admin"}
                  gradient
                  onPress={handleSubmit as any}
                />
                <CustomButton
                  title="Cancel"
                  gradient={false}
                  onPress={() =>
                    showAlert({
                      type: "info",
                      message: "Form reset",
                      onClose: resetForm,
                    })
                  }
                />
              </View>
            )}
          </View>
        )}
      </Formik>
    </ScrollView>
  );
};

export default CreateAdmin;
