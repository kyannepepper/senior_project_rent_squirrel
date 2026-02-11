import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { MaintenanceRequest } from "../types/models";

interface MaintenanceRequestCardProps {
  request: MaintenanceRequest;
  propertyName: string;
  tenantName: string;
  onPress: () => void;
}

export default function MaintenanceRequestCard({
  request,
  propertyName,
  tenantName,
  onPress,
}: MaintenanceRequestCardProps) {
  const getStatusColor = (status: string) => {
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

  const getPriorityColor = (priority: string) => {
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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <Pressable style={styles.requestCard} onPress={onPress}>
      <View style={styles.text}>
        <View style={styles.requestHeader}>
          <View style={styles.titleRow}>
            <Text style={styles.requestTitle} numberOfLines={2}>
              {request.title}
            </Text>
            <Text style={styles.propertyName}>{propertyName}</Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(request.status) },
            ]}
          >
            <Text style={styles.badgeText}>
              {request.status.replace("_", " ")}
            </Text>
          </View>
        </View>

        <Text style={styles.tenantName}>Tenant: {tenantName}</Text>

        <Text style={styles.requestDescription} numberOfLines={2}>
          {request.description}
        </Text>

        <View style={styles.requestFooter}>
          <View
            style={[
              styles.priorityBadge,
              { backgroundColor: getPriorityColor(request.priority) },
            ]}
          >
            <Text style={styles.priorityText}>
              {request.priority.charAt(0).toUpperCase() +
                request.priority.slice(1)}
            </Text>
          </View>
          <Text style={styles.dateText}>{formatDate(request.createdAt)}</Text>
        </View>
      </View>

      {request.imageUri ? (
        <Image
          source={{ uri: request.imageUri }}
          style={styles.thumbnail}
        />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  requestCard: {
    backgroundColor: "#fff",
    borderRadius: 5,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  text: {
    padding: 20,
  },
  requestHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  titleRow: {
    flex: 1,
    marginRight: 8,
  },
  requestTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  propertyName: {
    fontSize: 12,
    color: "#9ca3af",
    marginTop: 4,
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  badgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  tenantName: {
    fontSize: 13,
    color: "#6b7280",
    marginBottom: 8,
    fontWeight: "500",
  },
  requestDescription: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 12,
    lineHeight: 20,
  },
  requestFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  priorityBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  priorityText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600",
  },
  dateText: {
    fontSize: 12,
    color: "#9ca3af",
  },
  thumbnail: {
    width: "100%",
    height: 200,
    borderBottomRightRadius: 5,
    borderBottomLeftRadius: 5,
    marginTop: 8,
    resizeMode: "cover",
  },
});