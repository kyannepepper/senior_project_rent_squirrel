/**
 * Color helpers for status and priority badges
 */

export const getStatusColor = (status: string): string => {
  switch (status) {
    case "pending":
      return "#f59e0b";
    case "in_progress":
      return "#3b82f6";
    case "completed":
      return "#10b981";
    case "cancelled":
      return "#ef4444";
    default:
      return "#6b7280";
  }
};

export const getPriorityColor = (priority: string): string => {
  switch (priority) {
    case "low":
      return "#10b981";
    case "medium":
      return "#f59e0b";
    case "high":
      return "#ef4444";
    case "urgent":
      return "#8b0000";
    default:
      return "#6b7280";
  }
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export const formatDateTime = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const capitalizeStatus = (status: string): string => {
  return status.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
};

export const capitalizePriority = (priority: string): string => {
  return priority.charAt(0).toUpperCase() + priority.slice(1);
};
