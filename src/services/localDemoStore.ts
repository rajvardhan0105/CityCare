import type { User } from "firebase/auth";
import type {
  Complaint,
  ComplaintStatus,
  CreateComplaintInput,
  StatusHistoryEntry,
  UpdateComplaintStatusInput,
} from "@/types/complaint.types";
import type { Department, DepartmentInput } from "@/types/department.types";
import type { AppNotification } from "@/types/notification.types";
import type { UpdateProfileInput, UserProfile, UserRole } from "@/types/user.types";
import { STATUS_TRANSITIONS } from "@/utils/constants";
import { formatComplaintId } from "@/utils/generateComplaintId";

const STORAGE_KEY = "citycare_local_demo_state_v2";

interface StoredUser extends Omit<UserProfile, "createdAt" | "updatedAt"> {
  password: string;
  createdAt: string;
  updatedAt: string;
}

interface StoredComplaint extends Omit<Complaint, "createdAt" | "updatedAt" | "resolvedAt"> {
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
}

interface StoredHistory extends Omit<StatusHistoryEntry, "createdAt"> {
  createdAt: string;
}

interface StoredDepartment extends Omit<Department, "createdAt"> {
  createdAt: string;
}

interface StoredNotification extends Omit<AppNotification, "createdAt"> {
  createdAt: string;
}

interface DemoDbState {
  currentUserId: string | null;
  complaintSeq: number;
  users: StoredUser[];
  departments: StoredDepartment[];
  complaints: StoredComplaint[];
  statusHistory: StoredHistory[];
  notifications: StoredNotification[];
}

function hoursAgoIso(hours: number): string {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

function daysAgoIso(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

function buildSeedState(): DemoDbState {
  return {
    currentUserId: null,
    complaintSeq: 8,
    users: [
      {
        uid: "demo-citizen-1",
        name: "Aarav Sharma",
        email: "citizen@citycare.org",
        phone: "+91 98765 43210",
        password: "Password1",
        role: "citizen",
        profileImage: null,
        isActive: true,
        createdAt: daysAgoIso(45),
        updatedAt: daysAgoIso(2),
      },
      {
        uid: "demo-citizen-2",
        name: "Meera Nair",
        email: "meera@citycare.org",
        phone: "+91 98111 22334",
        password: "Password1",
        role: "citizen",
        profileImage: null,
        isActive: true,
        createdAt: daysAgoIso(30),
        updatedAt: daysAgoIso(5),
      },
      {
        uid: "demo-admin-1",
        name: "Rajesh Verma",
        email: "admin@citycare.org",
        phone: "+91 99000 11223",
        password: "Password1",
        role: "admin",
        profileImage: null,
        isActive: true,
        createdAt: daysAgoIso(90),
        updatedAt: daysAgoIso(1),
      },
    ],
    departments: [
      {
        departmentId: "dept-roads",
        name: "Roads & Bridges Division",
        description: "Handles carriageway resurfacing, potholes, divider repairs, and footpath restoration.",
        assignedStaff: [
          { staffId: "stf-1", name: "Vikram Malhotra", email: "vikram@citycare.org", designation: "Senior Civil Engineer" },
          { staffId: "stf-2", name: "Priya Deshmukh", email: "priya@citycare.org", designation: "Site Inspector" },
        ],
        createdAt: daysAgoIso(120),
      },
      {
        departmentId: "dept-water",
        name: "Water Supply & Sewerage",
        description: "Resolves pipeline bursts, low water pressure, blocked storm drains, and sewage overflow.",
        assignedStaff: [
          { staffId: "stf-3", name: "Rohan Kulkarni", email: "rohan@citycare.org", designation: "Hydraulic Engineer" },
          { staffId: "stf-4", name: "Neha Tiwari", email: "neha@citycare.org", designation: "Drainage Supervisor" },
        ],
        createdAt: daysAgoIso(120),
      },
      {
        departmentId: "dept-sanitation",
        name: "Sanitation & Waste Management",
        description: "Manages daily waste collection routes, overflowing bins, and public market cleaning.",
        assignedStaff: [
          { staffId: "stf-5", name: "Sanjay Yadav", email: "sanjay@citycare.org", designation: "Sanitation Officer" },
        ],
        createdAt: daysAgoIso(120),
      },
      {
        departmentId: "dept-lighting",
        name: "Street Lighting & Electrical",
        description: "Repairs faulty LED streetlamps, feeder pillars, junction timers, and park lighting.",
        assignedStaff: [
          { staffId: "stf-6", name: "Karan Patel", email: "karan@citycare.org", designation: "Electrical Supervisor" },
        ],
        createdAt: daysAgoIso(120),
      },
    ],
    complaints: [
      {
        complaintId: "CC-2026-0001",
        userId: "demo-citizen-1",
        title: "Deep pothole near Central Market signal",
        description: "Heavy monsoon traffic washed out asphalt leaving a 2-foot wide pothole right before the pedestrian crossing.",
        category: "Road Damage and Potholes",
        imageUrls: ["images/demo/pothole-evidence.svg"],
        location: "Central Market Junction, Connaught Place",
        latitude: 28.6315,
        longitude: 77.2167,
        departmentId: "dept-roads",
        assignedStaffId: "stf-1",
        status: "In Progress",
        priority: "Critical",
        upvotes: 18,
        upvotedBy: ["demo-citizen-1", "demo-citizen-2"],
        createdAt: hoursAgoIso(14),
        updatedAt: hoursAgoIso(3),
        resolvedAt: null,
      },
      {
        complaintId: "CC-2026-0002",
        userId: "demo-citizen-1",
        title: "Bank of 6 streetlights dark on Park Avenue",
        description: "Feeder box tripped three nights ago making the evening stretch near Block C playground completely dark.",
        category: "Streetlight Problems",
        imageUrls: ["images/demo/streetlight-evidence.svg"],
        location: "Park Avenue Block C, Civil Lines",
        latitude: 28.6762,
        longitude: 77.2248,
        departmentId: "dept-lighting",
        assignedStaffId: "stf-6",
        status: "Assigned",
        priority: "High",
        upvotes: 11,
        upvotedBy: ["demo-citizen-1"],
        createdAt: hoursAgoIso(19),
        updatedAt: hoursAgoIso(6),
        resolvedAt: null,
      },
      {
        complaintId: "CC-2026-0003",
        userId: "demo-citizen-1",
        title: "Overflowing garbage compactor behind Metro Gate 2",
        description: "Smart bin compactor has not been emptied for two days and stray waste is blocking the service lane.",
        category: "Garbage Collection",
        imageUrls: ["images/demo/garbage-evidence.svg"],
        location: "Metro Gate 2 Service Lane, Karol Bagh",
        latitude: 28.6442,
        longitude: 77.1888,
        departmentId: "dept-sanitation",
        assignedStaffId: "stf-5",
        status: "Resolved",
        priority: "Medium",
        upvotes: 7,
        upvotedBy: ["demo-citizen-1"],
        createdAt: daysAgoIso(6),
        updatedAt: daysAgoIso(5),
        resolvedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000 + 8 * 60 * 60 * 1000).toISOString(),
      },
      {
        complaintId: "CC-2026-0004",
        userId: "demo-citizen-1",
        title: "Clean water main leakage opposite City Hospital",
        description: "Continuous pressurized water jet coming from underground valve pit wasting drinking water since morning.",
        category: "Water Supply",
        imageUrls: ["images/demo/waterleak-evidence.svg"],
        location: "Main Hospital Road, Sector 14",
        latitude: 28.6129,
        longitude: 77.2295,
        departmentId: null,
        assignedStaffId: null,
        status: "Submitted",
        priority: "Critical",
        upvotes: 24,
        upvotedBy: ["demo-citizen-1"],
        createdAt: hoursAgoIso(4),
        updatedAt: hoursAgoIso(4),
        resolvedAt: null,
      },
      {
        complaintId: "CC-2026-0005",
        userId: "demo-citizen-2",
        title: "Choked stormwater drain causing waterlogging",
        description: "Silt and plastic debris blocked the curbside catch-basin grate near the school bus stop.",
        category: "Drainage and Sewage",
        imageUrls: [],
        location: "Vidyalaya Marg, Lajpat Nagar",
        latitude: 28.5677,
        longitude: 77.2433,
        departmentId: "dept-water",
        assignedStaffId: "stf-4",
        status: "Under Review",
        priority: "High",
        upvotes: 14,
        upvotedBy: ["demo-citizen-2"],
        createdAt: daysAgoIso(2),
        updatedAt: daysAgoIso(1),
        resolvedAt: null,
      },
      {
        complaintId: "CC-2026-0006",
        userId: "demo-citizen-2",
        title: "Damaged pedestrian railing outside District Library",
        description: "Two metal guardrail sections bent after delivery truck brushed the curb yesterday.",
        category: "Public Infrastructure",
        imageUrls: [],
        location: "Library Chowk, Mandi House",
        latitude: 28.6258,
        longitude: 77.2341,
        departmentId: "dept-roads",
        assignedStaffId: "stf-2",
        status: "Resolved",
        priority: "Low",
        upvotes: 4,
        upvotedBy: [],
        createdAt: daysAgoIso(35),
        updatedAt: daysAgoIso(33),
        resolvedAt: daysAgoIso(33),
      },
      {
        complaintId: "CC-2026-0007",
        userId: "demo-citizen-1",
        title: "Public restroom sanitation maintenance needed",
        description: "Automated water tap and exhaust fan inside the market public utility block need servicing.",
        category: "Sanitation",
        imageUrls: [],
        location: "Sarojini Community Complex",
        latitude: 28.5745,
        longitude: 77.1994,
        departmentId: "dept-sanitation",
        assignedStaffId: "stf-5",
        status: "Resolved",
        priority: "Medium",
        upvotes: 9,
        upvotedBy: ["demo-citizen-1"],
        createdAt: daysAgoIso(62),
        updatedAt: daysAgoIso(60),
        resolvedAt: daysAgoIso(60),
      },
      {
        complaintId: "CC-2026-0008",
        userId: "demo-citizen-2",
        title: "Illegal construction debris dumped on footpath",
        description: "Rubble mound forcing pedestrians onto the main carriageway near Metro Pillar 48.",
        category: "Other Public Issues",
        imageUrls: [],
        location: "Pillar 48 Ring Road, Rajouri Garden",
        latitude: 28.6421,
        longitude: 77.1189,
        departmentId: "dept-roads",
        assignedStaffId: "stf-2",
        status: "Assigned",
        priority: "Medium",
        upvotes: 6,
        upvotedBy: ["demo-citizen-2"],
        createdAt: daysAgoIso(3),
        updatedAt: daysAgoIso(2),
        resolvedAt: null,
      },
    ],
    statusHistory: [
      {
        historyId: "hist-1",
        complaintId: "CC-2026-0001",
        previousStatus: null,
        newStatus: "Submitted",
        updatedBy: "demo-citizen-1",
        remarks: "Complaint logged by citizen via CityCare portal.",
        createdAt: hoursAgoIso(14),
      },
      {
        historyId: "hist-2",
        complaintId: "CC-2026-0001",
        previousStatus: "Submitted",
        newStatus: "Assigned",
        updatedBy: "demo-admin-1",
        remarks: "Dispatched hot-mix repair crew from Roads & Bridges Division.",
        createdAt: hoursAgoIso(8),
      },
      {
        historyId: "hist-3",
        complaintId: "CC-2026-0001",
        previousStatus: "Assigned",
        newStatus: "In Progress",
        updatedBy: "demo-admin-1",
        remarks: "Barricading placed and road milling underway on site.",
        createdAt: hoursAgoIso(3),
      },
      {
        historyId: "hist-4",
        complaintId: "CC-2026-0002",
        previousStatus: null,
        newStatus: "Submitted",
        updatedBy: "demo-citizen-1",
        remarks: "Complaint logged by citizen via CityCare portal.",
        createdAt: hoursAgoIso(19),
      },
      {
        historyId: "hist-5",
        complaintId: "CC-2026-0002",
        previousStatus: "Submitted",
        newStatus: "Assigned",
        updatedBy: "demo-admin-1",
        remarks: "Assigned to Karan Patel for feeder panel inspection tonight.",
        createdAt: hoursAgoIso(6),
      },
      {
        historyId: "hist-6",
        complaintId: "CC-2026-0003",
        previousStatus: null,
        newStatus: "Submitted",
        updatedBy: "demo-citizen-1",
        remarks: "Complaint logged by citizen via CityCare portal.",
        createdAt: daysAgoIso(6),
      },
      {
        historyId: "hist-7",
        complaintId: "CC-2026-0003",
        previousStatus: "Submitted",
        newStatus: "Resolved",
        updatedBy: "demo-admin-1",
        remarks: "Compactor cleared, pressure-washed lane, and restored sensor.",
        createdAt: daysAgoIso(5),
      },
      {
        historyId: "hist-8",
        complaintId: "CC-2026-0004",
        previousStatus: null,
        newStatus: "Submitted",
        updatedBy: "demo-citizen-1",
        remarks: "Complaint logged by citizen via CityCare portal.",
        createdAt: hoursAgoIso(4),
      },
    ],
    notifications: [
      {
        notificationId: "notif-1",
        userId: "demo-citizen-1",
        complaintId: "CC-2026-0001",
        title: "Complaint CC-2026-0001: In Progress",
        message: "Barricading placed and road milling underway on site.",
        isRead: false,
        createdAt: hoursAgoIso(3),
      },
      {
        notificationId: "notif-2",
        userId: "demo-citizen-1",
        complaintId: "CC-2026-0002",
        title: "Complaint CC-2026-0002: Assigned",
        message: "Assigned to Karan Patel for feeder panel inspection tonight.",
        isRead: false,
        createdAt: hoursAgoIso(6),
      },
      {
        notificationId: "notif-3",
        userId: "demo-citizen-1",
        complaintId: "CC-2026-0003",
        title: "Complaint CC-2026-0003: Resolved",
        message: "Compactor cleared, pressure-washed lane, and restored sensor.",
        isRead: true,
        createdAt: daysAgoIso(5),
      },
    ],
  };
}

let memoryFallbackState: DemoDbState | null = null;
const listeners = new Set<() => void>();

function readState(): DemoDbState {
  if (typeof window === "undefined" || !window.localStorage) {
    if (!memoryFallbackState) memoryFallbackState = buildSeedState();
    return memoryFallbackState;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = buildSeedState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw) as DemoDbState;
  } catch {
    if (!memoryFallbackState) memoryFallbackState = buildSeedState();
    return memoryFallbackState;
  }
}

function writeState(next: DemoDbState): void {
  memoryFallbackState = next;
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota warnings on large inline image previews.
    }
  }
  listeners.forEach((cb) => cb());
}

function subscribeStore(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function mapUser(u: StoredUser): UserProfile {
  return {
    uid: u.uid,
    name: u.name,
    email: u.email,
    phone: u.phone,
    role: u.role,
    profileImage: u.profileImage,
    isActive: u.isActive,
    createdAt: new Date(u.createdAt),
    updatedAt: new Date(u.updatedAt),
  };
}

function mapComplaint(c: StoredComplaint): Complaint {
  return {
    ...c,
    createdAt: new Date(c.createdAt),
    updatedAt: new Date(c.updatedAt),
    resolvedAt: c.resolvedAt ? new Date(c.resolvedAt) : null,
  };
}

function mapHistory(h: StoredHistory): StatusHistoryEntry {
  return { ...h, createdAt: new Date(h.createdAt) };
}

function mapDepartment(d: StoredDepartment): Department {
  return { ...d, createdAt: new Date(d.createdAt) };
}

function mapNotification(n: StoredNotification): AppNotification {
  return { ...n, createdAt: new Date(n.createdAt) };
}

export function toSessionUser(u: StoredUser): User {
  return {
    uid: u.uid,
    email: u.email,
    displayName: u.name,
    photoURL: u.profileImage,
    emailVerified: true,
    isAnonymous: false,
    providerData: [],
    metadata: {},
    refreshToken: "demo-refresh-token",
    tenantId: null,
    providerId: "password",
    phoneNumber: u.phone,
    delete: async () => undefined,
    getIdToken: async () => "demo-jwt-token",
    getIdTokenResult: async () => ({
      token: "demo-jwt-token",
      authTime: new Date().toISOString(),
      issuedAtTime: new Date().toISOString(),
      expirationTime: new Date(Date.now() + 3600_000).toISOString(),
      signInProvider: "password",
      signInSecondFactor: null,
      claims: { role: u.role },
    }),
    reload: async () => undefined,
    toJSON: () => ({ uid: u.uid, email: u.email }),
  } as unknown as User;
}

export const localDemoStore = {
  getCurrentSessionUser(): User | null {
    const state = readState();
    if (!state.currentUserId) return null;
    const found = state.users.find((u) => u.uid === state.currentUserId && u.isActive !== false);
    return found ? toSessionUser(found) : null;
  },

  subscribeAuth(callback: (user: User | null) => void): () => void {
    callback(this.getCurrentSessionUser());
    let lastUid = this.getCurrentSessionUser()?.uid ?? null;
    return subscribeStore(() => {
      const current = this.getCurrentSessionUser();
      const nextUid = current?.uid ?? null;
      if (nextUid !== lastUid) {
        lastUid = nextUid;
        callback(current);
      }
    });
  },

  login(email: string, password: string): { user: User; role: UserRole; profile: UserProfile } {
    const state = readState();
    const normalized = email.trim().toLowerCase();
    const found = state.users.find((u) => u.email.toLowerCase() === normalized && u.password === password);
    if (!found) {
      throw new Error("Invalid email or password. Try citizen@citycare.org or admin@citycare.org (Password1), or use 1-Click Demo Sign In.");
    }
    if (found.isActive === false) {
      throw new Error("Your account has been deactivated by an administrator.");
    }
    writeState({ ...state, currentUserId: found.uid });
    return { user: toSessionUser(found), role: found.role, profile: mapUser(found) };
  },

  demoLogin(targetRole: UserRole): { user: User; role: UserRole; profile: UserProfile } {
    const state = readState();
    const found =
      state.users.find((u) => u.role === targetRole && u.isActive !== false) ??
      buildSeedState().users.find((u) => u.role === targetRole)!;
    if (!state.users.some((u) => u.uid === found.uid)) {
      state.users.push(found);
    }
    writeState({ ...state, currentUserId: found.uid });
    return { user: toSessionUser(found), role: found.role, profile: mapUser(found) };
  },

  register(payload: { name: string; email: string; phone: string; password: string }): UserProfile {
    const state = readState();
    const email = payload.email.trim().toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === email)) {
      throw new Error("An account with this email already exists.");
    }
    const now = new Date().toISOString();
    const newUser: StoredUser = {
      uid: `demo-user-${Date.now().toString(36)}`,
      name: payload.name.trim(),
      email,
      phone: payload.phone.trim(),
      password: payload.password,
      role: "citizen",
      profileImage: null,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };
    const welcomeNotif: StoredNotification = {
      notificationId: `notif-${Date.now().toString(36)}`,
      userId: newUser.uid,
      complaintId: "CC-2026-0001",
      title: "Welcome to CityCare",
      message: "Your citizen account is active. You can report geotagged civic issues immediately.",
      isRead: false,
      createdAt: now,
    };
    writeState({
      ...state,
      currentUserId: newUser.uid,
      users: [newUser, ...state.users],
      notifications: [welcomeNotif, ...state.notifications],
    });
    return mapUser(newUser);
  },

  logout(): void {
    const state = readState();
    writeState({ ...state, currentUserId: null });
  },

  getUser(uid: string): UserProfile | null {
    const found = readState().users.find((u) => u.uid === uid);
    return found ? mapUser(found) : null;
  },

  updateProfile(uid: string, input: UpdateProfileInput): void {
    const state = readState();
    const users = state.users.map((u) =>
      u.uid === uid
        ? {
            ...u,
            name: input.name.trim(),
            phone: input.phone.trim(),
            ...(input.profileImage !== undefined ? { profileImage: input.profileImage } : {}),
            updatedAt: new Date().toISOString(),
          }
        : u
    );
    writeState({ ...state, users });
  },

  subscribeUsers(onData: (users: UserProfile[]) => void): () => void {
    const emit = () => {
      const sorted = [...readState().users].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(mapUser);
      onData(sorted);
    };
    emit();
    return subscribeStore(emit);
  },

  adminManageUser(targetUid: string, payload: { role?: UserRole; isActive?: boolean }): void {
    const state = readState();
    const users = state.users.map((u) =>
      u.uid === targetUid
        ? {
            ...u,
            role: payload.role ?? u.role,
            isActive: payload.isActive ?? u.isActive,
            updatedAt: new Date().toISOString(),
          }
        : u
    );
    writeState({ ...state, users });
  },

  createComplaint(input: CreateComplaintInput): { complaintId: string; status: ComplaintStatus } {
    const state = readState();
    const uid = state.currentUserId ?? "demo-citizen-1";
    const nextSeq = state.complaintSeq + 1;
    const complaintId = formatComplaintId(nextSeq, new Date().getFullYear());
    const now = new Date().toISOString();

    const record: StoredComplaint = {
      complaintId,
      userId: uid,
      title: input.title.trim(),
      description: input.description.trim(),
      category: input.category,
      imageUrls: input.imageUrls,
      location: input.location.trim(),
      latitude: input.latitude,
      longitude: input.longitude,
      departmentId: null,
      assignedStaffId: null,
      status: "Submitted",
      priority: input.priority,
      upvotes: 1,
      upvotedBy: [uid],
      createdAt: now,
      updatedAt: now,
      resolvedAt: null,
    };

    const historyEntry: StoredHistory = {
      historyId: `hist-${Date.now().toString(36)}`,
      complaintId,
      previousStatus: null,
      newStatus: "Submitted",
      updatedBy: uid,
      remarks: "Complaint logged by citizen via CityCare portal.",
      createdAt: now,
    };

    const notif: StoredNotification = {
      notificationId: `notif-${Date.now().toString(36)}`,
      userId: uid,
      complaintId,
      title: `Complaint ${complaintId} Submitted`,
      message: `Your issue "${record.title}" has been received and queued for municipal review.`,
      isRead: false,
      createdAt: now,
    };

    writeState({
      ...state,
      complaintSeq: nextSeq,
      complaints: [record, ...state.complaints],
      statusHistory: [...state.statusHistory, historyEntry],
      notifications: [notif, ...state.notifications],
    });
    return { complaintId, status: "Submitted" };
  },

  updateComplaintStatus(input: UpdateComplaintStatusInput): { success: boolean; complaintId: string; status: ComplaintStatus } {
    const state = readState();
    const existing = state.complaints.find((c) => c.complaintId === input.complaintId);
    if (!existing) throw new Error(`Complaint ${input.complaintId} was not found.`);

    const allowed = existing.status === input.newStatus || (STATUS_TRANSITIONS[existing.status] ?? []).includes(input.newStatus);
    if (!allowed) {
      throw new Error(`Invalid transition from "${existing.status}" to "${input.newStatus}".`);
    }
    const nextDepartmentId = input.departmentId !== undefined ? input.departmentId : existing.departmentId;
    if (input.newStatus === "Assigned" && !nextDepartmentId) {
      throw new Error("Please select a municipal department before marking Assigned.");
    }

    const now = new Date().toISOString();
    const complaints = state.complaints.map((c) =>
      c.complaintId === input.complaintId
        ? {
            ...c,
            status: input.newStatus,
            departmentId: nextDepartmentId ?? null,
            assignedStaffId: input.assignedStaffId !== undefined ? input.assignedStaffId : c.assignedStaffId,
            updatedAt: now,
            resolvedAt: input.newStatus === "Resolved" ? c.resolvedAt ?? now : c.resolvedAt,
          }
        : c
    );

    const historyEntry: StoredHistory = {
      historyId: `hist-${Date.now().toString(36)}`,
      complaintId: input.complaintId,
      previousStatus: existing.status,
      newStatus: input.newStatus,
      updatedBy: state.currentUserId ?? "demo-admin-1",
      remarks: input.remarks.trim(),
      createdAt: now,
    };

    const notif: StoredNotification = {
      notificationId: `notif-${Date.now().toString(36)}`,
      userId: existing.userId,
      complaintId: input.complaintId,
      title: `Complaint ${input.complaintId}: ${input.newStatus}`,
      message: input.remarks.trim(),
      isRead: false,
      createdAt: now,
    };

    writeState({
      ...state,
      complaints,
      statusHistory: [...state.statusHistory, historyEntry],
      notifications: [notif, ...state.notifications],
    });
    return { success: true, complaintId: input.complaintId, status: input.newStatus };
  },

  toggleUpvote(complaintId: string, uid: string): void {
    const state = readState();
    const complaints = state.complaints.map((c) => {
      if (c.complaintId !== complaintId) return c;
      const list = c.upvotedBy ?? [];
      const already = list.includes(uid);
      const nextList = already ? list.filter((id) => id !== uid) : [...list, uid];
      const baseCount = typeof c.upvotes === "number" ? c.upvotes : list.length;
      return {
        ...c,
        upvotedBy: nextList,
        upvotes: Math.max(0, already ? baseCount - 1 : baseCount + 1),
      };
    });
    writeState({ ...state, complaints });
  },

  getComplaint(complaintId: string): Complaint | null {
    const found = readState().complaints.find((c) => c.complaintId === complaintId);
    return found ? mapComplaint(found) : null;
  },

  subscribeComplaint(complaintId: string, onData: (c: Complaint | null) => void): () => void {
    const emit = () => onData(this.getComplaint(complaintId));
    emit();
    return subscribeStore(emit);
  },

  subscribeCitizenComplaints(userId: string, onData: (list: Complaint[]) => void): () => void {
    const emit = () => {
      const list = readState()
        .complaints.filter((c) => c.userId === userId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map(mapComplaint);
      onData(list);
    };
    emit();
    return subscribeStore(emit);
  },

  subscribeAllComplaints(onData: (list: Complaint[]) => void): () => void {
    const emit = () => {
      const list = [...readState().complaints].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(mapComplaint);
      onData(list);
    };
    emit();
    return subscribeStore(emit);
  },

  subscribeHistory(complaintId: string, onData: (list: StatusHistoryEntry[]) => void): () => void {
    const emit = () => {
      const list = readState()
        .statusHistory.filter((h) => h.complaintId === complaintId)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .map(mapHistory);
      onData(list);
    };
    emit();
    return subscribeStore(emit);
  },

  subscribeDepartments(onData: (list: Department[]) => void): () => void {
    const emit = () => {
      const list = [...readState().departments].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(mapDepartment);
      onData(list);
    };
    emit();
    return subscribeStore(emit);
  },

  createDepartment(input: DepartmentInput): string {
    const state = readState();
    const id = `dept-${Date.now().toString(36)}`;
    const next: StoredDepartment = {
      departmentId: id,
      name: input.name.trim(),
      description: input.description.trim(),
      assignedStaff: input.assignedStaff ?? [],
      createdAt: new Date().toISOString(),
    };
    writeState({ ...state, departments: [next, ...state.departments] });
    return id;
  },

  updateDepartment(departmentId: string, input: Partial<DepartmentInput>): void {
    const state = readState();
    const departments = state.departments.map((d) =>
      d.departmentId === departmentId
        ? {
            ...d,
            ...(input.name !== undefined ? { name: input.name.trim() } : {}),
            ...(input.description !== undefined ? { description: input.description.trim() } : {}),
            ...(input.assignedStaff !== undefined ? { assignedStaff: input.assignedStaff } : {}),
          }
        : d
    );
    writeState({ ...state, departments });
  },

  deleteDepartment(departmentId: string): void {
    const state = readState();
    writeState({ ...state, departments: state.departments.filter((d) => d.departmentId !== departmentId) });
  },

  subscribeNotifications(userId: string, onData: (list: AppNotification[]) => void): () => void {
    const emit = () => {
      const list = readState()
        .notifications.filter((n) => n.userId === userId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 50)
        .map(mapNotification);
      onData(list);
    };
    emit();
    return subscribeStore(emit);
  },

  markNotificationRead(notificationId: string): void {
    const state = readState();
    writeState({
      ...state,
      notifications: state.notifications.map((n) => (n.notificationId === notificationId ? { ...n, isRead: true } : n)),
    });
  },

  markAllNotificationsRead(notificationIds: string[]): void {
    const ids = new Set(notificationIds);
    const state = readState();
    writeState({
      ...state,
      notifications: state.notifications.map((n) => (ids.has(n.notificationId) ? { ...n, isRead: true } : n)),
    });
  },

  getAnalyticsOverview(): Record<string, unknown> {
    const list = readState().complaints;
    const total = list.length;
    const pending = list.filter((c) => ["Submitted", "Under Review", "Assigned"].includes(c.status)).length;
    const inProgress = list.filter((c) => c.status === "In Progress").length;
    const resolved = list.filter((c) => c.status === "Resolved").length;
    const rejected = list.filter((c) => c.status === "Rejected").length;
    return {
      mode: "Local Persistent Sandbox",
      total,
      pending,
      inProgress,
      resolved,
      rejected,
      resolutionRate: total > 0 ? Math.round((resolved / total) * 1000) / 10 : 0,
      updatedAt: new Date().toISOString(),
    };
  },

  resetDemoData(): void {
    const currentId = readState().currentUserId;
    const fresh = buildSeedState();
    fresh.currentUserId = currentId && fresh.users.some((u) => u.uid === currentId) ? currentId : null;
    writeState(fresh);
  },
};
