// components/handlePreOrderActions.ts

export const getPreOrderActions = (
  row: any,
  handleAction: (type: string, row: any) => void
) => {
  const { po_locked, status } = row;

  let actions: any[] = [];

  actions.push({
    label: "View",
    icon: "eye-outline",
    onPress: () => handleAction("view", row),
  });

  if (status === "CONVERTED_TO_INVOICE" && po_locked) {
    actions.push({
      label: "Download",
      icon: "download-outline",
      onPress: () => handleAction("download", row),
    })
  }

  if (!po_locked) {
    actions.push({
      label: "Edit",
      icon: "create-outline",
      onPress: () => handleAction("edit", row),
    });
  }

  return actions;
};