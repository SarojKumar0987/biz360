export const getBidsActions = (
  row: any,
  handleBidsTableAction: (type: string, row: any) => void,
) => {
  const { request_status, isSellerBusiness } = row;

  let actions: any[] = [];

  // ------------------ REQUESTED ------------------
  if (request_status === "SENT") {
    if (!isSellerBusiness) {
      actions.push({
        label: "Negotiate",
        icon: "swap-horizontal-outline",
        onPress: () => handleBidsTableAction("negotiate", row),
      });
      actions.push({
        label: "Accept",
        icon: "checkmark-circle-outline",
        onPress: () => handleBidsTableAction("accept", row),
      });
      actions.push({
        label: "Reject",
        icon: "close-outline",
        onPress: () => handleBidsTableAction("reject", row),
      });
    }
    return actions;
  }
  if (request_status === "DRAFT" || request_status === "NEGOTIATION" ||
      request_status === "REJECTED" || request_status === "ACCEPTED" || request_status === "RECEIVED") 
      {
    actions.push({
      label: "View Details",
      icon: "eye-outline",
      onPress: () => handleBidsTableAction("viewDetails", row),
    });
    return actions;
  }

  // }
};
