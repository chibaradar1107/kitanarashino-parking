export type Profile = {
  id: string;
  email: string;
  name: string;
  role: "driver" | "admin";
  created_at: string;
};

export type ParkingLot = {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  photos: string[];
  hourly_rate: number;
  opening_time: string;
  closing_time: string;
  is_active: boolean;
  created_at: string;
};

export type ParkingSpace = {
  id: string;
  parking_lot_id: string;
  label: string;
  status: "available" | "occupied" | "reserved";
  created_at: string;
};

export type Reservation = {
  id: string;
  user_id: string;
  parking_space_id: string;
  start_time: string;
  end_time: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  created_at: string;
};

export type Payment = {
  id: string;
  reservation_id: string;
  amount: number;
  parking_fee: number;
  driver_fee: number;
  owner_fee: number;
  stripe_fee: number;
  platform_revenue: number;
  stripe_payment_id: string | null;
  status: "pending" | "succeeded" | "failed" | "refunded";
  created_at: string;
};

export type FeeSettings = {
  id: number;
  driver_fee_rate: number;
  owner_fee_rate: number;
  updated_at: string;
};

export type ParkingLotWithSpaces = ParkingLot & {
  parking_spaces: ParkingSpace[];
};
