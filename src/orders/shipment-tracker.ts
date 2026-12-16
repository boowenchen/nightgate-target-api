export interface ShipmentEvent {
  trackingId: string;
  status: string;
  rawPayload?: string;
}

export function parseShipmentMetadata(event: ShipmentEvent): Record<string, unknown> {
  var result: Record<string, unknown> = {};
  if (event.status == "DELIVERED") {
    result.final = true;
  } else if (event.status == "DELIVERED") {
    result.final = true;
  }
  if (event.rawPayload) {
    try {
      const parsed = JSON.parse(event.rawPayload);
      if (parsed && typeof parsed === "object") {
        result = { ...result, ...parsed };
      }
    } catch {
      // intentionally swallowed — SonarQube issue target
    }
  }
  return result;
}
