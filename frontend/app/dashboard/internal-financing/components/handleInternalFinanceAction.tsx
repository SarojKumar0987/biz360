export const getBusinessActions = (
  row: any,
  loginSource: string,
  handleFinanceTableAction: (type: string, row: any) => void,
) => {
  const { request_status, isSellerBusiness } = row;
  console.log("Login Source in getBusinessActions:", loginSource);

  let actions: any[] = [
    {
      label: "View Details",
      icon: "eye-outline",
      onPress: () => handleFinanceTableAction("ViewDetails", row),
    },
  ];

  // ------------------ REQUESTED ------------------
  if (request_status === "requested") {
    if (loginSource === "admin_login") {
      actions.push(
        {
          label: "Proceed",
          icon: "arrow-forward-outline",
          onPress: () => handleFinanceTableAction("Proceed", row),
        },
        {
          label: "Disburse",
          icon: "cash-outline",
          onPress: () => handleFinanceTableAction("Disburse", row),
        },
      );
    } else if (loginSource === "user_login") {
      actions.push(
        {
          label: "Update",
          icon: "create-outline",
          onPress: () => handleFinanceTableAction("Update", row),
        },
        {
          label: "Cancel",
          icon: "close-outline",
          onPress: () => handleFinanceTableAction("Cancel", row),
        },
      );
    }
  } else if (request_status === "processing") {
    if (loginSource === "admin_login") {
      actions.push(
        {
          label: "Approve",
          icon: "checkmark-outline",
          onPress: () => handleFinanceTableAction("Approve", row),
        },
        {
          label: "Reject",
          icon: "close-outline",
          onPress: () => handleFinanceTableAction("Reject", row),
        },
      );
    }
  } else if (request_status === "approved") {
    if (loginSource === "admin_login") {
      actions.push({
        label: "Disbursed",
        icon: "checkmark-outline",
        onPress: () => handleFinanceTableAction("Disbursed", row),
      });
    }
  }
  return actions;
};
