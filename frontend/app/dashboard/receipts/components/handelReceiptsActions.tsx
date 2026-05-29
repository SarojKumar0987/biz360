export const paymentsReceiptsActions = (
  row: any,
  paymentsReceiptsTableAction: (type: string, row: any) => void,
) => {
  const { payment_status, isSellerBusiness } = row;

  let actions: any[] = [];

  // ------------------ REQUESTED ------------------
  //   if (payment_status === "PENDING") {
  //     if (!isSellerBusiness) {
  //       actions.push({
  //         label: "View Details",
  //         icon: "eye-outline",
  //         onPress: () => paymentsReceiptsTableAction("ViewDetails", row),
  //       });
  //     } else {
  //       actions = [
  //         {
  //           label: "Confirm",
  //           icon: "checkmark-circle-outline",
  //           onPress: () => paymentsReceiptsTableAction("Confirm", row),
  //         },
  //         {
  //           label: "Reject",
  //           icon: "close-circle-outline",
  //           onPress: () => paymentsReceiptsTableAction("Reject", row),
  //         },
  //       ];
  //     }

  //     return actions;
  //   }

  // ------------------ REJECTED / CANCELLED ------------------
  // else if (request_status === "REJECTED" || request_status === "CANCELLED") {
  return [
    {
      label: "View Details",
      icon: "eye-outline",
      onPress: () => paymentsReceiptsTableAction("ViewDetails", row),
    },
    {
      label: "Download",
      icon: "download-outline",
      onPress: () => paymentsReceiptsTableAction("Download", row),
    },
  ];
  // }
};
