export const getPaymentsActions = (
  row: any,
  handlePaymentsTableAction: (type: string, row: any) => void,
) => {
  const { request_status, isSellerBusiness } = row;

  let actions: any[] = [];

  // ------------------ REQUESTED ------------------
  if (
    request_status === "REQUEST_PAYMENT" ||
    request_status === "PAYMENT_REQUESTED" ||
    request_status === "PAYMENT_REJECTED"
  ) {
    if (!isSellerBusiness) {
      actions.push(
        {
          label: "View Details",
          icon: "eye-outline",
          onPress: () => handlePaymentsTableAction("ViewDetails", row),
        },
        {
          label: "Record Payment",
          icon: "cash-outline",
          onPress: () => handlePaymentsTableAction("RecordPayment", row),
        },
        {
          label: "Reject",
          icon: "close-outline",
          onPress: () => handlePaymentsTableAction("Reject", row),
        },
      );
    } else {
      actions = [
        {
          label: "View Details",
          icon: "eye-outline",
          onPress: () => handlePaymentsTableAction("ViewDetails", row),
        },
        {
          label: "Update",
          icon: "create-outline",
          onPress: () => handlePaymentsTableAction("Update", row),
        },
        {
          label: "Cancel",
          icon: "close-circle-outline",
          onPress: () => handlePaymentsTableAction("Cancel", row),
        },
        {
          label: "Payment Reminder",
          icon: "time-outline",
          onPress: () => handlePaymentsTableAction("paymentReminder", row),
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
      onPress: () => handlePaymentsTableAction("ViewDetails", row),
    },
  ];
  // }
};
