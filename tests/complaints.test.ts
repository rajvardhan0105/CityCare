import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { CityIssueMap } from "@/components/complaints/CityIssueMap";
import { ComplaintCard } from "@/components/complaints/ComplaintCard";
import { PriorityBadge, StatusBadge } from "@/components/complaints/StatusBadge";
import { complaintSchema, updateStatusSchema } from "@/schemas/complaintSchema";
import { computeAnalyticsFromComplaints } from "@/services/analyticsService";
import { validateComplaintImages, validateImageFile } from "@/services/storageService";
import type { Complaint } from "@/types/complaint.types";
import { DEFAULT_MAP_CENTER, STATUS_TRANSITIONS } from "@/utils/constants";
import { formatComplaintId } from "@/utils/generateComplaintId";
import {
  calculateDistanceMeters,
  computeMapCenter,
  filterGeotaggedComplaints,
  findNearbySimilarComplaints,
  getPriorityPinColor,
  getStatusPinColor,
  hasValidCoordinates,
} from "@/utils/mapHelpers";
import { getSlaInfo, assetUrl } from "@/utils/helpers";
import { localDemoStore } from "@/services/localDemoStore";
import { ExploreIssues } from "@/pages/public/ExploreIssues";
import { PublicTrack } from "@/pages/public/PublicTrack";

vi.mock("react-leaflet", () => ({
  MapContainer: ({ children }: { children?: React.ReactNode }) =>
    React.createElement("div", { "data-testid": "leaflet-map" }, children),
  TileLayer: () => React.createElement("div", { "data-testid": "tile-layer" }),
  Marker: ({ children }: { children?: React.ReactNode }) =>
    React.createElement("div", { "data-testid": "map-marker" }, children),
  Popup: ({ children }: { children?: React.ReactNode }) =>
    React.createElement("div", { "data-testid": "map-popup" }, children),
  useMap: () => ({
    setView: vi.fn(),
    fitBounds: vi.fn(),
    getZoom: () => 13,
  }),
  useMapEvents: () => ({}),
}));

const baseComplaint: Complaint = {
  complaintId: "CC-2026-0001",
  userId: "citizen-1",
  title: "Large pothole blocking main intersection",
  description: "Deep pothole near the central market signal causing slow traffic and safety risk.",
  category: "Road Damage and Potholes",
  imageUrls: [],
  location: "Central Market Junction",
  latitude: 28.615,
  longitude: 77.211,
  departmentId: "dept-roads",
  assignedStaffId: "staff-1",
  status: "In Progress",
  priority: "High",
  createdAt: new Date("2026-03-01T10:00:00Z"),
  updatedAt: new Date("2026-03-02T12:00:00Z"),
  resolvedAt: null,
};

describe("Complaint validation, ID formatting, storage, analytics & map utilities", () => {
  it("formats sequential complaint IDs cleanly", () => {
    expect(formatComplaintId(1, 2026)).toBe("CC-2026-0001");
    expect(formatComplaintId(42, 2026)).toBe("CC-2026-0042");
    expect(formatComplaintId(1205, 2025)).toBe("CC-2025-1205");
  });

  it("enforces complaint creation & admin status transition schemas", () => {
    const bad = complaintSchema.safeParse({
      title: "Bad",
      description: "Too short",
      category: "Road Damage and Potholes",
      priority: "High",
      location: "ABC",
      latitude: 28.6,
      longitude: 77.2,
    });
    expect(bad.success).toBe(false);

    const good = complaintSchema.safeParse({
      title: "Broken water main near Gate 3",
      description: "Clean drinking water is overflowing onto the street since early morning.",
      category: "Water Supply",
      priority: "Critical",
      location: "Gate 3, Sector 14",
      latitude: 28.6139,
      longitude: 77.209,
    });
    expect(good.success).toBe(true);

    expect(
      updateStatusSchema.safeParse({ newStatus: "Assigned", departmentId: "dept-water", remarks: "Dispatched" }).success
    ).toBe(true);
    expect(STATUS_TRANSITIONS.Submitted).toContain("Under Review");
    expect(STATUS_TRANSITIONS.Resolved).toHaveLength(0);
  });

  it("validates uploaded image MIME types, size caps, and file count", () => {
    const validFile = new File([new Uint8Array(1024)], "evidence.jpg", { type: "image/jpeg" });
    expect(validateImageFile(validFile)).toBeNull();

    const badMime = new File(["plain"], "doc.pdf", { type: "application/pdf" });
    expect(validateImageFile(badMime)).toContain("Only JPEG, PNG, and WebP");

    const tooMany = Array.from({ length: 6 }, (_, i) => new File(["x"], `p${i}.png`, { type: "image/png" }));
    expect(validateComplaintImages(tooMany)).toContain("up to 5 images");
  });

  it("computes overview analytics metrics accurately", () => {
    const resolvedItem: Complaint = {
      ...baseComplaint,
      complaintId: "CC-2026-0002",
      status: "Resolved",
      priority: "Medium",
      createdAt: new Date("2026-03-01T08:00:00Z"),
      resolvedAt: new Date("2026-03-01T14:00:00Z"),
    };

    const summary = computeAnalyticsFromComplaints([baseComplaint, resolvedItem], [
      { departmentId: "dept-roads", name: "Public Works", description: "Roads", assignedStaff: [], createdAt: null },
    ]);

    expect(summary.total).toBe(2);
    expect(summary.inProgress).toBe(1);
    expect(summary.resolved).toBe(1);
    expect(summary.resolutionRate).toBe(50);
    expect(summary.averageResolutionHours).toBe(6);
    expect(summary.byDepartment[0]).toEqual({ name: "Public Works", count: 2, resolved: 1 });
  });

  it("filters geotagged complaints and computes map pin metadata", () => {
    expect(getPriorityPinColor("Critical")).toBe("#dc2626");
    expect(getStatusPinColor("Resolved")).toBe("#059669");

    const invalidCoords: Complaint = { ...baseComplaint, complaintId: "CC-2026-0003", latitude: Number.NaN, longitude: 200 };
    expect(hasValidCoordinates(baseComplaint)).toBe(true);
    expect(hasValidCoordinates(invalidCoords)).toBe(false);

    const filtered = filterGeotaggedComplaints([baseComplaint, invalidCoords]);
    expect(filtered).toHaveLength(1);
    expect(computeMapCenter(filtered)).toEqual([28.615, 77.211]);
    expect(computeMapCenter([])).toEqual(DEFAULT_MAP_CENTER);
  });

  it("renders StatusBadge, PriorityBadge, ComplaintCard, and CityIssueMap", () => {
    render(
      React.createElement(
        MemoryRouter,
        { future: { v7_startTransition: true, v7_relativeSplatPath: true } },
        React.createElement(StatusBadge, { status: "In Progress" }),
        React.createElement(PriorityBadge, { priority: "Critical" }),
        React.createElement(ComplaintCard, { complaint: baseComplaint, detailsHref: "/citizen/complaints/CC-2026-0001" }),
        React.createElement(CityIssueMap, { complaints: [baseComplaint], baseDetailPath: "/citizen/complaints" })
      )
    );

    expect(screen.getAllByText("In Progress").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Critical").length).toBeGreaterThan(0);
    expect(screen.getAllByText("CC-2026-0001").length).toBeGreaterThan(0);
    expect(screen.getByText("Plotting 1 geotagged issue — click any pin to inspect details")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Color by Status" }));
    expect(screen.getByText("Under Review")).toBeInTheDocument();
  });

  it("renders CityIssueMap empty state cleanly when no complaints have valid coordinates", () => {
    render(
      React.createElement(
        MemoryRouter,
        { future: { v7_startTransition: true, v7_relativeSplatPath: true } },
        React.createElement(CityIssueMap, { complaints: [], baseDetailPath: "/admin/complaints" })
      )
    );

    expect(screen.getByText("No geotagged complaints match the current selection")).toBeInTheDocument();
  });

  it("computes SLA windows and persists complaints in Local Demo Sandbox", () => {
    const slaActive = getSlaInfo({
      priority: "Critical",
      status: "Submitted",
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      resolvedAt: null,
    });
    expect(slaActive.breached).toBe(false);
    expect(slaActive.label).toContain("left");

    const loginRes = localDemoStore.demoLogin("citizen");
    expect(loginRes.role).toBe("citizen");
    const created = localDemoStore.createComplaint({
      title: "Broken street signal near Gate 1",
      description: "Traffic controller blinking amber continuously since morning rush hour.",
      category: "Streetlight Problems",
      imageUrls: [],
      location: "Gate 1, Ring Road",
      latitude: 28.62,
      longitude: 77.22,
      priority: "High",
    });
    expect(created.complaintId).toMatch(/^CC-\d{4}-\d{4}$/);
    expect(localDemoStore.getComplaint(created.complaintId)?.status).toBe("Submitted");
  });

  it("resolves asset URLs safely and detects SLA breaches", () => {
    expect(assetUrl("/logo.svg")).toMatch(/logo\.svg$/);
    expect(assetUrl("https://example.com/photo.jpg")).toBe("https://example.com/photo.jpg");

    const overdue = getSlaInfo({
      priority: "Critical",
      status: "In Progress",
      createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
      resolvedAt: null,
    });
    expect(overdue.breached).toBe(true);
    expect(overdue.label).toContain("Overdue");
  });

  it("renders PublicTrack and ExploreIssues smoke views without errors", async () => {
    const { AuthContext } = await import("@/context/AuthContext");
    const mockAuth = {
      firebaseUser: null,
      profile: null,
      role: null,
      loading: false,
      refreshProfile: async () => undefined,
    };
    render(
      React.createElement(
        MemoryRouter,
        { future: { v7_startTransition: true, v7_relativeSplatPath: true } },
        React.createElement(
          AuthContext.Provider,
          { value: mockAuth },
          React.createElement(PublicTrack),
          React.createElement(ExploreIssues)
        )
      )
    );
    expect(screen.getByText("Public Complaint Status Tracker")).toBeInTheDocument();
    expect(screen.getByText("Live Citywide Issue Explorer")).toBeInTheDocument();
  });

  it("detects nearby active similar complaints by Haversine distance", () => {
    expect(calculateDistanceMeters(28.6139, 77.209, 28.6139, 77.209)).toBe(0);

    const nearbyActive: Complaint = {
      ...baseComplaint,
      complaintId: "CC-2026-0091",
      latitude: 28.615,
      longitude: 77.21,
      status: "In Progress",
    };
    const farActive: Complaint = {
      ...baseComplaint,
      complaintId: "CC-2026-0092",
      latitude: 28.7,
      longitude: 77.3,
      status: "Submitted",
    };
    const nearbyResolved: Complaint = {
      ...baseComplaint,
      complaintId: "CC-2026-0093",
      latitude: 28.614,
      longitude: 77.2091,
      status: "Resolved",
    };

    const matches = findNearbySimilarComplaints(
      [nearbyActive, farActive, nearbyResolved],
      baseComplaint.category,
      28.6139,
      77.209,
      1200
    );
    expect(matches).toHaveLength(1);
    expect(matches[0].complaint.complaintId).toBe("CC-2026-0091");
    expect(matches[0].distanceMeters).toBeGreaterThan(0);
    expect(matches[0].distanceMeters).toBeLessThanOrEqual(1200);
  });
});
