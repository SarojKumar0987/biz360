export const getActions = ({
  row,
  approveProgramMembership,
  setSelectedMembershipId,
  setTableRowData,
  setActionType,
  setOpenReasonModal,
}: any) => {
  const actions: any[] = [];

  if (row.status === "PENDING") {
    actions.push(
      {
        label: "Approve",
        icon: "checkmark-circle-outline",
        onPress: () => approveProgramMembership(row.id, row.business_id),
      },
      {
        label: "Reject",
        icon: "close-circle-outline",
        onPress: () => {
          setSelectedMembershipId(row.id);
          setActionType("REJECT");
          setOpenReasonModal(true);
        },
      },
    );
  } else if (row.status === "ACTIVE") {
    actions.push({
      label: "Revoke",
      icon: "ban-outline",
      onPress: () => {
        setSelectedMembershipId(row.id);
        setTableRowData(row);
        setActionType("REVOKE");
        setOpenReasonModal(true);
      },
    });
  }

  return actions;
};
