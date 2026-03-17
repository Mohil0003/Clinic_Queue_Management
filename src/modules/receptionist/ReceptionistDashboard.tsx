import { useState } from 'react';
import { useReceptionQueue, useUpdateQueueStatus } from './receptionistApi';
import { Button } from '../../components/ui/button';

const getStatusBadgeClassName = (status: string) => {
  switch (status) {
    case 'waiting':
      return 'bg-amber-100 text-amber-800';
    case 'in-progress':
      return 'bg-sky-100 text-sky-800';
    case 'done':
      return 'bg-emerald-100 text-emerald-800';
    default:
      return 'bg-slate-100 text-slate-800';
  }
};

const formatDateForApi = (dateValue: Date) => dateValue.toISOString().slice(0, 10);

export const ReceptionistDashboard = () => {
  const [selectedDate, setSelectedDate] = useState(() => formatDateForApi(new Date()));
  const { data: queue, isLoading, isError, refetch } = useReceptionQueue(selectedDate);
  const updateStatus = useUpdateQueueStatus();

  const queueEntriesForDate = queue ?? [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Queue (manage)</h1>
        <Button size="sm" variant="outline" onClick={() => refetch()}>
          Refresh
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="text-sm font-medium text-slate-700">Date</label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="rounded border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      {isLoading && (
        <p className="text-sm text-muted-foreground">Loading queue…</p>
      )}
      {isError && (
        <p className="text-sm text-destructive">
          Failed to load queue. Please refresh.
        </p>
      )}

      {!isLoading && !isError && (
        <div className="overflow-x-auto border rounded-lg bg-card mt-2">
          <table className="min-w-full text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="px-3 py-2 text-left font-medium">Token</th>
                <th className="px-3 py-2 text-left font-medium">Patient</th>
                <th className="px-3 py-2 text-left font-medium">Phone</th>
                <th className="px-3 py-2 text-left font-medium">Time slot</th>
                <th className="px-3 py-2 text-left font-medium">Status</th>
                <th className="px-3 py-2 text-left font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {queueEntriesForDate.map((queueEntry) => (
                <tr key={queueEntry.id} className="border-t">
                  <td className="px-3 py-2">{queueEntry.tokenNumber}</td>
                  <td className="px-3 py-2">{queueEntry.appointment?.patient?.name ?? '—'}</td>
                  <td className="px-3 py-2">{queueEntry.appointment?.patient?.phone ?? '—'}</td>
                  <td className="px-3 py-2">{queueEntry.appointment?.timeSlot ?? '—'}</td>
                  <td className="px-3 py-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize ${getStatusBadgeClassName(
                        queueEntry.status
                      )}`}
                    >
                      {queueEntry.status}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      {queueEntry.status === 'waiting' && (
                        <>
                          <Button
                            size="sm"
                            className="bg-amber-500 hover:bg-amber-600 text-white"
                            disabled={updateStatus.isPending}
                            onClick={() =>
                              updateStatus.mutate({
                                queueId: queueEntry.id,
                                status: 'in-progress',
                              })
                            }
                          >
                            In progress
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-slate-600 border-slate-300"
                            disabled={updateStatus.isPending}
                            onClick={() =>
                              updateStatus.mutate({
                                queueId: queueEntry.id,
                                status: 'done',
                              })
                            }
                          >
                            Skip
                          </Button>
                        </>
                      )}
                      {queueEntry.status === 'in-progress' && (
                        <Button
                          size="sm"
                          className="bg-amber-500 hover:bg-amber-600 text-white"
                          disabled={updateStatus.isPending}
                          onClick={() =>
                            updateStatus.mutate({
                              queueId: queueEntry.id,
                              status: 'done',
                            })
                          }
                        >
                          Done
                        </Button>
                      )}
                      {queueEntry.status === 'done' && (
                        <span className="text-xs text-slate-500">—</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {queueEntriesForDate.length === 0 && (
                <tr>
                  <td
                    className="px-3 py-4 text-sm text-muted-foreground text-center"
                    colSpan={6}
                  >
                    No entries in the queue for this date.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
