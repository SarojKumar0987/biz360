export const getBusinessActions = (
  row: any,
  handleBusinessTableAction: (type: string, row: any) => void,
) => {
  const { request_status, isSellerBusiness } = row;

  let actions: any[] = [
    {
      label: "View Details",
      icon: "eye-outline",
      onPress: () => handleBusinessTableAction("ViewDetails", row),
    },
  ];

  // ------------------ REQUESTED ------------------
  // if (request_status === "REQUEST_PAYMENT") {
  //   if (!isSellerBusiness) {
  //     actions.push({
  //       label: "Reject",
  //       icon: "close-outline",
  //       onPress: () => handleBusinessTableAction("Reject", row),
  //     });
  //   } else {
  //     actions.push({
  //       label: "View Details",
  //       icon: "eye-outline",
  //       onPress: () => handleBusinessTableAction("ViewDetails", row),
  //     });
  //   }

  return actions;
  // }

  // }
};
