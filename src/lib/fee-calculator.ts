type FeeInput =
  | {
      parkingFee: number;
      driverFeeRate: number;
      ownerFeeRate: number;
      stripeFeeRate: number;
    }
  | {
      hourlyRate: number;
      hours: number;
      driverFeeRate: number;
      ownerFeeRate: number;
      stripeFeeRate: number;
    };

export type FeeResult = {
  parkingFee: number;
  driverFee: number;
  ownerFee: number;
  amount: number;
  stripeFee: number;
  platformRevenue: number;
};

export function calculateFees(input: FeeInput): FeeResult {
  const parkingFee =
    "parkingFee" in input ? input.parkingFee : input.hourlyRate * input.hours;
  const driverFee = Math.ceil(parkingFee * input.driverFeeRate);
  const ownerFee = Math.ceil(parkingFee * input.ownerFeeRate);
  const amount = parkingFee + driverFee;
  const stripeFee = Math.ceil(amount * input.stripeFeeRate);
  const platformRevenue = driverFee + ownerFee - stripeFee;

  return {
    parkingFee,
    driverFee,
    ownerFee,
    amount,
    stripeFee,
    platformRevenue,
  };
}
