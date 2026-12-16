// Navigation route types for the approved Phase 4 patient flows.
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Login: undefined;
  OtpVerification: { phone?: string; email?: string; destination: string };
};

export type MainTabParamList = {
  Home: undefined;
  Appointments: undefined;
  Alerts: undefined;
  Profile: undefined;
};

// The authenticated stack: the tab app plus pushed flow/detail screens.
export type MainStackParamList = {
  Tabs: undefined;
  HospitalSelection: undefined;
  HospitalProfile: { hospitalId: string; hospitalName: string };
  DoctorSelection: { hospitalId: string; hospitalName: string };
  AppointmentBooking: { hospitalId: string; doctorId: string; doctorName: string };
  AppointmentConfirmation: { token: string; doctorId: string };
  LiveQueue: { appointmentId?: string; token?: string; doctorId?: string } | undefined;
  QueueDetails: { queueId: string };
  DoctorStatus: { doctorId: string };
  Settings: undefined;
  HelpSupport: undefined;
  Privacy: undefined;
  Terms: undefined;
  About: undefined;
};
