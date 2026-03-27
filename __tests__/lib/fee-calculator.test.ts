import { describe, it, expect } from "vitest";
import { calculateFees } from "@/lib/fee-calculator";

describe("calculateFees", () => {
  it("駐車料金¥1000、ドライバー手数料10%、オーナー手数料30%で正しく計算する", () => {
    const result = calculateFees({
      parkingFee: 1000,
      driverFeeRate: 0.1,
      ownerFeeRate: 0.3,
      stripeFeeRate: 0.036,
    });

    expect(result.parkingFee).toBe(1000);
    expect(result.driverFee).toBe(100);
    expect(result.ownerFee).toBe(300);
    expect(result.amount).toBe(1100);
    expect(result.stripeFee).toBe(40);
    expect(result.platformRevenue).toBe(360);
  });

  it("端数は切り上げる", () => {
    const result = calculateFees({
      parkingFee: 333,
      driverFeeRate: 0.1,
      ownerFeeRate: 0.3,
      stripeFeeRate: 0.036,
    });

    expect(result.driverFee).toBe(34);
    expect(result.ownerFee).toBe(100);
    expect(result.amount).toBe(367);
    expect(result.stripeFee).toBe(14);
    expect(result.platformRevenue).toBe(120);
  });

  it("駐車時間から料金を計算する", () => {
    const result = calculateFees({
      hourlyRate: 200,
      hours: 3,
      driverFeeRate: 0.1,
      ownerFeeRate: 0.3,
      stripeFeeRate: 0.036,
    });

    expect(result.parkingFee).toBe(600);
    expect(result.driverFee).toBe(60);
    expect(result.amount).toBe(660);
  });
});
