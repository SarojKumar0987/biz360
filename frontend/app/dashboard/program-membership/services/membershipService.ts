import { callCommonApi } from "@/store/slices/commonAPISlice";
import siteConfig, { getAdminId } from "@/utility/siteConfig";

export const handleMembershipApi = async ({
  dispatch,
  endpoint,
  payload,
  showAlert,
  onSuccess,
  setIsLoading,
}: any) => {
  try {
    setIsLoading?.(true);

    const res = await dispatch(
      callCommonApi({
        method: "PUT",
        endpoint,
        payload,
      }),
    );

    if (res.meta.requestStatus === "fulfilled") {
      if (res.payload?.status) {
        showAlert?.({
          type: "success",
          message: res.payload?.message || "Success",
        });
        onSuccess?.();
      } else {
        showAlert?.({
          type: "error",
          message: res.payload?.message || "Failed",
        });
      }
    } else {
      showAlert?.({
        type: "error",
        message: res.payload?.message || "Failed",
      });
    }
  } catch (err: any) {
    showAlert?.({
      type: "error",
      message: err?.message || "Failed",
    });
  } finally {
    setIsLoading?.(false);
  }
};

export const approveMembership = async ({
  dispatch,
  membershipId,
  businessId,
  business_id,
  refreshList,
  showAlert,
  setIsLoading,
  loginSrc,
}: any) => {
  console.log("ddddddddddddddddddd", loginSrc, businessId);
  const adminId = await getAdminId();
  let endpoint = "";
  let reqPayload: any = {};
  if (loginSrc === "admin_login") {
    endpoint = siteConfig.APPROVE_PROGRAM_MEMBERSHIP;
    reqPayload = {
      admin_id: adminId,
      membership_id: membershipId,
      business_id,
    };
  } else if (loginSrc === "user_login") {
    endpoint = siteConfig.APPROVE_PROGRAM_ANCHOR;
    reqPayload = {
      membership_id: membershipId,
      business_id: businessId,
    };
  }

  return handleMembershipApi({
    dispatch,
    endpoint: endpoint,
    payload: reqPayload,
    onSuccess: refreshList,
    showAlert,
    setIsLoading,
  });
};

export const rejectMembership = async ({
  dispatch,
  membershipId,
  reason,
  refreshList,
  showAlert,
  setIsLoading,
  loginSrc,
  businessId,
}: any) => {
  const adminId = await getAdminId();
  let endpoint;
  let reqPayload;
  if (loginSrc === "admin_login") {
    endpoint = siteConfig.REJECT_PROGRAM_MEMBERSHIP;
    reqPayload = {
      membership_id: membershipId,
      admin_id: adminId,
      rejection_reason: reason,
    };
  } else if (loginSrc === "user_login") {
    endpoint = siteConfig.REJECT_PROGRAM_ANCHOR;
    reqPayload = {
      membership_id: membershipId,
      business_id: businessId,
      rejection_reason: reason,
    };
  }

  return handleMembershipApi({
    dispatch,
    endpoint: endpoint,
    payload: reqPayload,
    onSuccess: refreshList,
    showAlert,
    setIsLoading,
  });
};

export const revokeMembership = async ({
  dispatch,
  membershipId,
  reason,
  refreshList,
  showAlert,
  setIsLoading,
  loginSrc,
  anchor_id,
  businessId,
}: any) => {
  const adminId = await getAdminId();
  let endpoint;
  let reqPayload;
  if (loginSrc === "admin_login") {
    endpoint = siteConfig.REVOKE_PROGRAM_MEMBERSHIP;
    reqPayload = {
      membership_id: membershipId,
      admin_id: adminId,
      revocation_reason: reason,
    };
  } else if (loginSrc === "user_login") {
    endpoint = siteConfig.REVOKE_PROGRAM_ANCHOR;
    reqPayload = {
      membership_id: membershipId,
      anchor_id: anchor_id,
      Business_id: businessId,
      revocation_reason: reason,
    };
  }
  return handleMembershipApi({
    dispatch,
    endpoint: endpoint,
    payload: reqPayload,
    onSuccess: refreshList,
    showAlert,
    setIsLoading,
  });
};
