export const getPurchaseOrderActions = (
  row: any,
  handleAction: (type: string, row: any) => void
) => {
  console.log("fffffff: ", row);
  const { status, po_locked } = row;

  let actions: any[] = [];

  // Always allow view
  actions.push({
    label: "View",
    icon: "eye-outline",
    onPress: () => handleAction("view", row),
  });

  if ((status === "CONVERTED_TO_INVOICE" || status === "REJECTED") && po_locked) {
    actions.push({
      label: "Download",
      icon: "download-outline",
      onPress: () => handleAction("download", row),
    });
  }

  // Edit only if not locked
  if (!po_locked) {
    actions.push({
      label: "Edit",
      icon: "create-outline",
      onPress: () => handleAction("edit", row),
    });
  }

  return actions;
};