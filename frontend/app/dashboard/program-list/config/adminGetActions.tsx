// config/actions.ts

export const getProgramActions = ({
  row,
  isAdmin,
  businessId,
  router,
  openModal,
}: any) => {
  const canEdit = isAdmin || row.is_anchor;

  return [
    {
      label: "View",
      icon: "eye-outline",
      onPress: () => openModal("details", row.id),
    },
    ...(canEdit
      ? [
          {
            label: "Edit",
            icon: "create-outline",
            onPress: () =>
              router.push(`/dashboard/createProgram?id=${row.id}&mode=edit`),
          },
          {
            label: "Invite Member",
            icon: "person-add-outline",
            onPress: () => openModal("invite", row.id),
          },
        ]
      : []),
  ];
};
