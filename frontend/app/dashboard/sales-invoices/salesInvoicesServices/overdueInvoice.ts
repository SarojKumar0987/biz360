export const getOverdueMeta = (row: any) => {
  if (!row?.due_date) return { isOverdue: false };

  //   const today = new Date();
  //   const dueDate = new Date(row.due_date);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dueDate = new Date(row.due_date);
  dueDate.setHours(0, 0, 0, 0);

  const isOverdue =
    today > dueDate &&
    row.payment_status !== "PAID" &&
    row.current_status !== "CANCELLED";

  if (!isOverdue) return { isOverdue: false };

  const overdueSince = new Date(dueDate);
  overdueSince.setDate(overdueSince.getDate() + 1);

  const overdueDays = Math.floor(
    (today.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24),
  );

  return {
    isOverdue: true,
    overdueDays,
    overdueSince,
  };
};
