export const getCatalogTableAction = (
  row: any,
  handleAction: (type: string, row: any) => void
) => {
  return [
    {
      label: "View Details",
      icon: "eye-outline",
      onPress: () => handleAction("ViewDetails", row),
    },
  ];
};
