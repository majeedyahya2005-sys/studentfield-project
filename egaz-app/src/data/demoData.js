export const demoUsers = [
  {
    id: "student-1",
    full_name: "Asha Hamis",
    email: "asha@student.egaz",
    role: "student",
    registration_no: "EGAZ/2025/001",
  },
  {
    id: "supervisor-1",
    full_name: "Salma Juma",
    email: "salma@supervisor.egaz",
    role: "supervisor",
    registration_no: "SUP/2025/001",
  },
  {
    id: "admin-1",
    full_name: "Kassim Mkude",
    email: "admin@egaz.go.tz",
    role: "admin",
    registration_no: "ADM/2025/001",
  },
];

export const demoPlacements = [
  {
    id: "placement-1",
    student_id: "student-1",
    supervisor_id: "supervisor-1",
    organization_name: "Zanzibar City Hospital",
    location: "Stone Town",
    start_date: "2026-01-10",
    end_date: "2026-03-10",
    description:
      "Join the community health department and support patient record management.",
    status: "approved",
    created_at: "2025-12-20",
  },
  {
    id: "placement-2",
    student_id: "student-2",
    supervisor_id: "supervisor-1",
    organization_name: "Tanzania Electric Company",
    location: "Pemba",
    start_date: "2026-02-01",
    end_date: "2026-04-15",
    description:
      "Training in network construction and electricity service management.",
    status: "pending",
    created_at: "2026-01-05",
  },
];

export const demoLogbooks = [
  {
    id: "logbook-1",
    placement_id: "placement-1",
    student_id: "student-1",
    entry_date: "2026-01-12",
    activities:
      "Supported patient reception, record keeping, and health staff activities.",
    hours: 6,
    supervisor_feedback: "Good work; continue maintaining accurate records.",
    created_at: "2026-01-12",
  },
];

export const demoAppState = {
  auth: {
    user: {
      id: "student-1",
      full_name: "Asha Hamis",
      email: "asha@student.egaz",
      role: "student",
      registration_no: "EGAZ/2025/001",
    },
  },
  users: demoUsers,
  placements: demoPlacements,
  logbooks: demoLogbooks,
};
