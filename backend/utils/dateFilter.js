export const getDateRange = (range = "monthly") => {
  const now = new Date();
  let start = new Date();

  switch (range.toLowerCase()) {
    case "daily":
      start.setHours(0, 0, 0, 0);
      break;
    case "weekly":
      start.setDate(now.getDate() - 7);
      start.setHours(0, 0, 0, 0);
      break;
    case "yearly":
      start = new Date(now.getFullYear(), 0, 1);
      break;
    case "monthly":
    default:
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
  }

  return { start, end: now };
};