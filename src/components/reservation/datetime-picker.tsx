"use client";

type Props = {
  date: string;
  startHour: number;
  endHour: number;
  onDateChange: (date: string) => void;
  onStartHourChange: (hour: number) => void;
  onEndHourChange: (hour: number) => void;
};

export function DateTimePicker({
  date,
  startHour,
  endHour,
  onDateChange,
  onStartHourChange,
  onEndHourChange,
}: Props) {
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">日付</label>
        <input
          type="date"
          value={date}
          min={today}
          onChange={(e) => onDateChange(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">開始時間</label>
          <select
            value={startHour}
            onChange={(e) => onStartHourChange(Number(e.target.value))}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
          >
            {hours.map((h) => (
              <option key={h} value={h}>
                {String(h).padStart(2, "0")}:00
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">終了時間</label>
          <select
            value={endHour}
            onChange={(e) => onEndHourChange(Number(e.target.value))}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
          >
            {hours
              .filter((h) => h > startHour)
              .map((h) => (
                <option key={h} value={h}>
                  {String(h).padStart(2, "0")}:00
                </option>
              ))}
          </select>
        </div>
      </div>
    </div>
  );
}
