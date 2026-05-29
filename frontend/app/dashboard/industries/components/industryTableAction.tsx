export const getIndustryTableAction = (
  row: any,
  handleIndustryTableAction: (type: string, row: any) => void,
) => {
  let actions: any[] = [
    // {
    //   label: "View Details",
    //   icon: "eye-outline",
    //   onPress: () => handleIndustryTableAction("ViewDetails", row),
    // },
    {
      label: "Edit",
      icon: "pencil-outline",
      onPress: () => handleIndustryTableAction("Update", row),
    },
    {
      label: "Delete",
      icon: "trash-outline",
      onPress: () => handleIndustryTableAction("Delete", row),
    },
  ];

  return actions;

  // }
};
