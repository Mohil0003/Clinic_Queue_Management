import { useState, useMemo } from 'react';
import { useReceptionQueue } from './receptionistApi';

const formatDateForApi = (dateValue: Date) => dateValue.toISOString().slice(0, 10);

export const ReceptionistTvDisplay = () => {
  const [selectedDate, setSelectedDate] = useState(() => formatDateForApi(new Date()));
  const { data: queue, isLoading, isError } = useReceptionQueue(selectedDate);

  const filteredQueue = useMemo(() => {
    const list = queue ?? [];
    return [...list].sort((a, b) => a.tokenNumber - b.tokenNumber);
  }, [queue]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-center">TV display - Queue</h1>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <label className="text-sm font-medium text-slate-700">Date</label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="rounded border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      {isLoading && (
        <p className="text-sm text-muted-foreground text-center">Loading queue…</p>
      )}
      {isError && (
        <p className="text-sm text-destructive text-center">
          Failed to load queue.
        </p>
      )}

      {!isLoading && !isError && (
        <div className="space-y-3">
          {filteredQueue.map((queueEntry) => (
            <div
              key={queueEntry.id}
              className="flex items-center gap-4 p-3 rounded-lg border border-slate-200 bg-slate-50/50"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-500 text-white font-semibold text-lg">
                {queueEntry.tokenNumber}
              </span>
              <span className="text-base font-medium text-slate-800">
                {queueEntry.appointment?.patient?.name ?? '—'}
              </span>
            </div>
          ))}
          {filteredQueue.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-6">
              No entries in the queue for this date.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
