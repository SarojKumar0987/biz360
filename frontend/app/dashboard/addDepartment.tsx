import CustomCrudPage from "@/components/custom/CustomCrudPage";
import React from "react";
import * as Yup from "yup";

const AddDepartment: React.FC<any> = (props) => {
  const id = props?.route?.params?.id ?? null;

  const navigation = props?.navigation ?? {
    goBack: () => window.history.back(),
  };

  const departmentFields: Field[] = [
    {
      label: "Department Name",
      name: "department_name",
      placeholder: "Enter Department Name",
      type: "text",
      required: true,
    },

    {
      label: "Established Date",
      name: "established_date",
      placeholder: "Select Date",
      type: "date",
    },

    {
      label: "Department Type",
      name: "department_type",
      type: "select",
      options: [
        { label: "IT", value: "it" },
        { label: "HR", value: "hr" },
        { label: "Finance", value: "finance" },
      ],
    },
    {
      label: "Department Tags",
      name: "department_tags",
      placeholder: "Add tags",
      type: "multiSelect",
      required: false,
    },

    {
      label: "Upload Document",
      name: "document_file",
      type: "file",
      accept: ".png,.jpg,.pdf",
    },

    {
      label: "Description",
      name: "description",
      placeholder: "Write department description",
      type: "textarea",
    },
  ];

  const initialValues = (data?: any) => ({
    department_name: data?.department_name || "",
    established_date: data?.established_date || "",
    department_tags: data?.department_tags || [],
    department_type: data?.department_type || "",
    document_file: null,
    description: data?.description || "",
  });

  const validationSchema = Yup.object().shape({
    department_name: Yup.string().required("Department name is required"),
    established_date: Yup.string().nullable(),
    department_type: Yup.string().nullable(),
    document_file: Yup.mixed().nullable(),
    description: Yup.string().nullable(),
  });

  const fakeAPI = {
    add: async (payload: any) => {
      await new Promise((r) => setTimeout(r, 800));
      console.log("ADD:", payload);
      return true;
    },
    update: async (id: string, payload: any) => {
      await new Promise((r) => setTimeout(r, 800));
      console.log("UPDATE:", id, payload);
      return true;
    },
    delete: async (id: string) => {
      await new Promise((r) => setTimeout(r, 800));
      console.log("DELETE:", id);
      return true;
    },
    fetchById: async (id: string) => {
      await new Promise((r) => setTimeout(r, 400));
      return {
        department_name: "Existing Department",
        established_date: "2023-05-20",
        department_type: "it",
        description: "Old department information",
      };
    },
  };

  const [data, setData] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (id) {
      setLoading(true);
      fakeAPI.fetchById(id).then((res) => {
        setData(res);
        setLoading(false);
      });
    }
  }, [id]);

  return (
    <CustomCrudPage
      pageName="Department"
      loading={loading}
      id={id}
      fields={departmentFields}
      data={data}
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={async (values, formId) => {
        if (formId) return await fakeAPI.update(formId, values);
        return await fakeAPI.add(values);
      }}
      onDelete={async (deleteId) => await fakeAPI.delete(deleteId)}
      onBack={() => navigation.goBack()}
    />
  );
};

export default AddDepartment;

export type Field = {
  label: string;
  name: string;
  placeholder?: string;
  required?: boolean;
  type:
    | "text"
    | "email"
    | "password"
    | "number"
    | "textarea"
    | "select"
    | "date"
    | "file"
    | "radio"
    | "status"
    | "multiSelect"
    | "switch";

  options?: { label: string; value: any }[];
  accept?: string;
};
