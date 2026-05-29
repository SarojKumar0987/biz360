export const paymentsHistoryActions = (
  row: any,
  paymentsHistoryTableAction: (type: string, row: any) => void,
) => {
  const { payment_status, isSellerBusiness } = row;

  let actions: any[] = [];

  // ------------------ REQUESTED ------------------
  if (payment_status === "PENDING") {
    if (!isSellerBusiness) {
      actions.push({
        label: "View Details",
        icon: "eye-outline",
        onPress: () => paymentsHistoryTableAction("ViewDetails", row),
      });
    } else {
      actions = [
        {
          label: "Confirm",
          icon: "checkmark-circle-outline",
          onPress: () => paymentsHistoryTableAction("Confirm", row),
        },
        {
          label: "Reject",
          icon: "close-circle-outline",
          onPress: () => paymentsHistoryTableAction("Reject", row),
        },
      ];
    }

    return actions;
  }

  // ------------------ REJECTED / CANCELLED ------------------
  // else if (request_status === "REJECTED" || request_status === "CANCELLED") {
  return [
    {
      label: "View Details",
      icon: "eye-outline",
      onPress: () => paymentsHistoryTableAction("ViewDetails", row),
    },
  ];
  // }
};
