import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { FeeSummary } from "@/components/reservation/fee-summary";

describe("FeeSummary", () => {
  it("料金内訳を正しく表示する", () => {
    render(
      <FeeSummary
        parkingFee={600}
        driverFee={60}
        amount={660}
        hours={3}
        hourlyRate={200}
      />
    );

    expect(screen.getByText("¥200 × 3時間")).toBeInTheDocument();
    expect(screen.getByText("¥600")).toBeInTheDocument();
    expect(screen.getByText("¥60")).toBeInTheDocument();
    expect(screen.getByText("¥660")).toBeInTheDocument();
  });
});
