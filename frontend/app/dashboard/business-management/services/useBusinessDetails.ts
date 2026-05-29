import { useAppAlert } from "@/app/context/AlertContext";
import { callCommonApi } from "@/store/slices/commonAPISlice";
import React from "react";
import { useDispatch } from "react-redux";

export const useBusinessDetails = (id: string) => {
  const dispatch = useDispatch<any>();
  const { showAlert } = useAppAlert();

  const [isLoading, setIsLoading] = React.useState(false);
  const [data, setData] = React.useState<any>(null);

  React.useEffect(() => {
    if (!id) return;
    loadBusinessDetails();
  }, [id]);

  const loadBusinessDetails = async () => {
    setIsLoading(true);
    try {
      const endpoint = `/admin/business_profile/${id}`;

      const res: any = await dispatch(
        callCommonApi({
          method: "GET",
          endpoint,
        }),
      );

      console.log("Business Details Response:", res);

      if (res.meta.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          if (!res.payload?.data?.profile) {
            setData(null);
            return;
          }
          setData(res.payload?.data.profile);
        } else {
          setData(null);
          showAlert({
            type: "error",
            message: res.payload?.message || "Failed to load details",
          });
        }
      }
    } catch (err: any) {
      showAlert({
        type: "error",
        message: err?.message || "Something went wrong",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return {
    data,
    isLoading,
    reload: loadBusinessDetails,
  };
};
