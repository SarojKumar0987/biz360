export const getBusinessActions = (
  row: any,
  loginSource: string,
  handleFinanceTableAction: (type: string, row: any) => void,
) => {
  const { repayment_status, request_id, lender_id } = row;

  let actions: any[] = [
    {
      label: "View Details",
      icon: "eye-outline",
      onPress: () => handleFinanceTableAction("ViewDetails", row),
    },
  ];

  // ------------------ REQUESTED ------------------
  if (repayment_status === "pending") {
    if (loginSource === "admin_login") {
      // actions.push({
      //   label: "Disbursed",
      //   icon: "checkmark-outline",
      //   onPress: () => handleFinanceTableAction("Disbursed", row),
      // });
      // actions.push({
      //   label: "Reject",
      //   icon: "close-outline",
      //   onPress: () => handleFinanceTableAction("Reject", row),
      // });
    } else if (!request_id && !lender_id) {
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
  }
  return actions;
};
