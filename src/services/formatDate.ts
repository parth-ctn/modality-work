// utils/formatDate.ts

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return ""; // invalid date guard

  const day = date.getDate();
  const month = date.toLocaleString("en-US", { month: "short" }); // e.g., Oct
  const year = date.getFullYear();
  const hours = date.getHours().toString().padStart(2, "0"); // 24-hour format
  const minutes = date.getMinutes().toString().padStart(2, "0");

  return `${day} ${month}, ${year} | ${hours}:${minutes}`;
}

// Cross-platform safe date comparison
export function compareDate(formattedDate: string): boolean {
  // Extract just the "day month" part
  const datePart = formattedDate.split("|")[0].trim(); // e.g., "31 Oct"
  const [dayStr, monthStr] = datePart.split(" ");

  const day = parseInt(dayStr, 10);
  const monthIndex = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ].indexOf(monthStr);

  if (monthIndex === -1 || isNaN(day)) return false;

  const today = new Date();
  return (
    day === today.getDate() &&
    monthIndex === today.getMonth() &&
    today.getFullYear() === today.getFullYear()
  );
}
