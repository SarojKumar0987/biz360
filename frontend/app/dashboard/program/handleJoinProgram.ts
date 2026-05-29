import { callCommonApi } from "@/store/slices/commonAPISlice";
import siteConfig, { getbusinessId } from "@/utility/siteConfig";

export const handleJoinProgram = async ({
  id,
  dispatch,
  showAlert,
  router,
  getClickType,
  isShowAlert = true,
  setLoading,
  onClose,
  membershipData,
}: any) => {
  try {
    if (!id) {
      showAlert({
        type: "error",
        message: "Program id not found",
      });
      return;
    }

    const callApi = async () => {
      const res = await joinProgramApi({
        id,
        dispatch,
        setLoading,
        onClose,
        getClickType,
        isShowAlert,
        membershipData,
      });

      console.log("API Response:", res);

      if (res?.meta?.requestStatus === "fulfilled") {
        if (res.payload?.status) {
          showAlert({
            type: "success",
            message:
              getClickType === "Leave Program"
                ? res.payload?.message || "Program left successfully 👋"
                : res.payload?.message || "Program joined successfully 🎉",
            onClose: () => router.replace("/dashboard/join-programs"),
          });
        } else {
          showAlert({
            type: "error",
            message: res.payload?.message || "Failed to perform action",
          });
        }
      } else {
        showAlert({
          type: "error",
          message: res?.payload?.message || "Something went wrong",
        });
      }
    };

    if (isShowAlert || getClickType === "Leave Program") {
      if (getClickType === "Leave Program") {
        onClose();
      }
      showAlert({
        type: getClickType === "Leave Program" ? "warning" : "info",
        message:
          getClickType === "Leave Program"
            ? "Do you want to leave this program?"
            : "Do you want to join this program?",
        onConfirm: callApi,
      });
    } else {
      await callApi();
    }
  } catch (err) {
    showAlert({
      type: "error",
      message: "Something went wrong",
    });
  }
};

const joinProgramApi = async ({
  id,
  dispatch,
  setLoading,
  onClose,
  getClickType,
  isShowAlert,
  membershipData,
}: any) => {
  try {
    setLoading(true);

    const BUSINESS_ID: any = await getbusinessId();

    let reqPayload;
    let methodType:
      | "GET"
      | "POST"
      | "PUT"
      | "DELETE"
      | "POST_FORMDATA"
      | "PUT_FORMDATA" = "POST";
    let endpoint = "";
    if (getClickType === "Leave Program") {
      methodType = "PUT";
      endpoint = siteConfig.LEAVE_PROGRAM_BY_BUSINESS_ID;
      reqPayload = {
        membership_id: membershipData?.membership_id,
        Business_id: BUSINESS_ID,
        leave_reason: "I no longer require these services.",
      };
    } else {
      methodType = "POST";
      endpoint = siteConfig.JOIN_PROGRAM;
      reqPayload = {
        program_id: String(id),
        business_id: BUSINESS_ID,
      };
    }
    const res = await dispatch(
      callCommonApi({
        method: methodType,
        endpoint,
        payload: reqPayload,
      }),
    );

    console.log("API Responseaaasasas:", res);
    return res;
  } catch (err) {
    console.log(err);
    return null;
  } finally {
    setLoading(false);
    if (!isShowAlert) {
      onClose();
    }
  }
};
