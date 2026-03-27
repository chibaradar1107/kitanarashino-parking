type Props = {
  parkingFee: number;
  driverFee: number;
  amount: number;
  hours: number;
  hourlyRate: number;
};

export function FeeSummary({
  parkingFee,
  driverFee,
  amount,
  hours,
  hourlyRate,
}: Props) {
  return (
    <div className="bg-gray-50 rounded-lg p-4 space-y-3">
      <div className="flex justify-between text-sm text-gray-600">
        <span>
          駐車料金（<span>¥{hourlyRate} × {hours}時間</span>）
        </span>
        <span>¥{parkingFee.toLocaleString()}</span>
      </div>
      <div className="flex justify-between text-sm text-gray-600">
        <span>サービス料</span>
        <span>¥{driverFee.toLocaleString()}</span>
      </div>
      <div className="border-t pt-3 flex justify-between font-bold">
        <span>合計</span>
        <span>¥{amount.toLocaleString()}</span>
      </div>
    </div>
  );
}
