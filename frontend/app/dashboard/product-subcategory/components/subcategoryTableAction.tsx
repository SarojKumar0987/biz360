export const getSubcategoryTableAction = (
  row: any,
  handleAction: (type: string, row: any) => void,
) => {
  return [
    // {
    //   label: "View Details",
    //   icon: "eye-outline",
    //   onPress: () => handleAction("ViewDetails", row),
    // },
    {
      label: "Edit",
      icon: "pencil-outline",
      onPress: () => handleAction("Update", row),
    },
    {
      label: "Delete",
      icon: "trash-outline",
      onPress: () => handleAction("Delete", row),
    },
  ];
};
