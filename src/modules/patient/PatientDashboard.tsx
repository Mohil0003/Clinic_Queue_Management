import React from 'react';
import { useAuth } from '../auth/useAuth';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { RoleLayout } from '../../components/layout/RoleLayout';
import {
  useCreateAppointment,
  useMyAppointments,
  useAppointmentDetail,
  useMyReports,
  useMyPrescriptions,
} from './patientApi';
import type { Report, Prescription } from '../../types/api';

type PatientView = 'appointments' | 'reports' | 'prescriptions';

function getFifteenMinuteSlots(): string[] {
  const slots: string[] = [];
  for (let h = 8; h < 18; h++) {
    for (let m = 0; m < 60; m += 15) {
      const start = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
      const endMin = m + 15;
      const endH = endMin === 60 ? h + 1 : h;
      const endM = endMin === 60 ? 0 : endMin;
      const end = `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;
      slots.push(`${start}-${end}`);
    }
  }
  return slots;
}

const TIME_SLOTS = getFifteenMinuteSlots();

export const PatientDashboard = () => {
  const { clinicName, clinicCode, user, logout } = useAuth();
  const [view, setView] = React.useState<PatientView>('appointments');

  const [appointmentDate, setAppointmentDate] = React.useState('');
  const [timeSlot, setTimeSlot] = React.useState('');
  const [selectedAppointmentId, setSelectedAppointmentId] = React.useState<number | null>(null);
  const [slotError, setSlotError] = React.useState<string | null>(null);

  const createAppointment = useCreateAppointment();
  const { data: myAppointments, isLoading, isError, refetch } = useMyAppointments();
  const { data: appointmentDetail } = useAppointmentDetail(selectedAppointmentId);

  const { data: myReports, isLoading: reportsLoading, isError: reportsError } = useMyReports();
  const { data: myPrescriptions, isLoading: prescriptionsLoading, isError: prescriptionsError } = useMyPrescriptions();

  const submitAppointmentBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setSlotError(null);
    if (!timeSlot.trim()) {
      setSlotError('Please select a time slot.');
      return;
    }
    try {
      await createAppointment.mutateAsync({ appointmentDate, timeSlot });
      setAppointmentDate('');
      setTimeSlot('');
      refetch();
    } catch (bookingError) {
      console.error(bookingError);
      alert('Failed to create appointment. Please try again.');
    }
  };

  const getReportTestRecommended = (reportRecord: Report) =>
    reportRecord.testRecommended ?? reportRecord.test_recommended ?? '—';

  return (
    <RoleLayout
      roleLabel="Patient"
      userName={user?.name ?? null}
      clinicName={clinicName ?? undefined}
      clinicCode={clinicCode ?? undefined}
      accentColor="purple"
      navItems={undefined}
      onLogout={logout}
    >
      <div className="space-y-6">
        <h1 className="text-xl font-semibold">Patient Dashboard</h1>

        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
          <Button
            variant={view === 'appointments' ? 'default' : 'outline'}
            size="sm"
            className={view === 'appointments' ? 'bg-violet-600 hover:bg-violet-700 text-white' : ''}
            onClick={() => setView('appointments')}
          >
            My Appointments
          </Button>
          <Button
            variant={view === 'reports' ? 'default' : 'outline'}
            size="sm"
            className={view === 'reports' ? 'bg-violet-600 hover:bg-violet-700 text-white' : ''}
            onClick={() => setView('reports')}
          >
            My Reports
          </Button>
          <Button
            variant={view === 'prescriptions' ? 'default' : 'outline'}
            size="sm"
            className={view === 'prescriptions' ? 'bg-violet-600 hover:bg-violet-700 text-white' : ''}
            onClick={() => setView('prescriptions')}
          >
            My Prescriptions
          </Button>
        </div>

        {view === 'appointments' && (
          <>
            <section className="max-w-xl border rounded-lg p-4 bg-card space-y-3">
              <h2 className="text-lg font-semibold">Book Appointment</h2>
              <form className="space-y-3" onSubmit={submitAppointmentBooking}>
                <div className="space-y-1">
                  <label className="text-sm font-medium">Appointment Date</label>
                  <Input
                    type="date"
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium">Time Slot</label>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    required
                    className="flex h-9 w-full rounded-md border border-slate-300 bg-white px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500"
                  >
                    <option value="">Select a 15-minute slot</option>
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                  {slotError && <p className="text-xs text-destructive">{slotError}</p>}
                </div>
                <Button
                  type="submit"
                  size="sm"
                  className="bg-violet-600 hover:bg-violet-700 text-white"
                  disabled={createAppointment.isPending}
                >
                  {createAppointment.isPending ? 'Booking…' : 'Book Appointment'}
                </Button>
              </form>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-semibold">My Appointments</h2>
              {isLoading && <p className="text-sm text-muted-foreground">Loading your appointments…</p>}
              {isError && (
                <p className="text-sm text-destructive">Failed to load appointments. Please refresh.</p>
              )}
              {!isLoading && !isError && (
                <div className="grid gap-4 md:grid-cols-[2fr,1.5fr]">
                  <div className="overflow-x-auto border rounded-lg bg-card">
                    <table className="min-w-full text-sm">
                      <thead className="bg-muted">
                        <tr>
                          <th className="px-3 py-2 text-left font-medium">ID</th>
                          <th className="px-3 py-2 text-left font-medium">Date</th>
                          <th className="px-3 py-2 text-left font-medium">Time Slot</th>
                          <th className="px-3 py-2 text-left font-medium">Status</th>
                          <th className="px-3 py-2 text-left font-medium">Queue Token</th>
                          <th className="px-3 py-2 text-left font-medium">Details</th>
                        </tr>
                      </thead>
                      <tbody>
                        {myAppointments?.map((appointmentRecord) => (
                          <tr key={appointmentRecord.id} className="border-t">
                            <td className="px-3 py-2">{appointmentRecord.id}</td>
                            <td className="px-3 py-2">{appointmentRecord.appointmentDate}</td>
                            <td className="px-3 py-2">{appointmentRecord.timeSlot}</td>
                            <td className="px-3 py-2">{appointmentRecord.status}</td>
                            <td className="px-3 py-2">
                              {appointmentRecord.queueEntry ? appointmentRecord.queueEntry.tokenNumber : '-'}
                            </td>
                            <td className="px-3 py-2">
                              <Button
                                size="sm"
                                variant={appointmentRecord.id === selectedAppointmentId ? 'default' : 'outline'}
                                className={appointmentRecord.id === selectedAppointmentId ? 'bg-violet-600 hover:bg-violet-700 text-white' : ''}
                                onClick={() => setSelectedAppointmentId(appointmentRecord.id)}
                              >
                                {appointmentRecord.id === selectedAppointmentId ? 'Selected' : 'View'}
                              </Button>
                            </td>
                          </tr>
                        ))}
                        {myAppointments && myAppointments.length === 0 && (
                          <tr>
                            <td className="px-3 py-4 text-sm text-muted-foreground text-center" colSpan={6}>
                              You do not have any appointments yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  <div className="border rounded-lg p-4 bg-card space-y-2">
                    <h3 className="text-md font-semibold">Selected Appointment Details</h3>
                    {!selectedAppointmentId && (
                      <p className="text-sm text-muted-foreground">Select an appointment to see more details.</p>
                    )}
                    {selectedAppointmentId && appointmentDetail && appointmentDetail[0] && (
                      <div className="text-sm space-y-1">
                        <p><span className="font-medium">ID:</span> {appointmentDetail[0].id}</p>
                        <p><span className="font-medium">Date:</span> {appointmentDetail[0].appointmentDate}</p>
                        <p><span className="font-medium">Time Slot:</span> {appointmentDetail[0].timeSlot}</p>
                        <p><span className="font-medium">Status:</span> {appointmentDetail[0].status}</p>
                        <p><span className="font-medium">Queue Token:</span> {appointmentDetail[0].queueEntry?.tokenNumber ?? '-'}</p>
                        <p><span className="font-medium">Queue Status:</span> {appointmentDetail[0].queueEntry?.status ?? '-'}</p>
                        <p><span className="font-medium">Created At:</span> {appointmentDetail[0].createdAt}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </section>
          </>
        )}

        {view === 'reports' && (
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">My Reports</h2>
            {reportsLoading && <p className="text-sm text-muted-foreground">Loading reports…</p>}
            {reportsError && (
              <p className="text-sm text-destructive">Failed to load reports. Please refresh.</p>
            )}
            {!reportsLoading && !reportsError && (
              <div className="overflow-x-auto border rounded-lg bg-card">
                <table className="min-w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium">Appointment ID</th>
                      <th className="px-3 py-2 text-left font-medium">Diagnosis</th>
                      <th className="px-3 py-2 text-left font-medium">Test recommended</th>
                      <th className="px-3 py-2 text-left font-medium">Remarks</th>
                      <th className="px-3 py-2 text-left font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myReports?.map((reportRecord) => (
                      <tr key={reportRecord.id} className="border-t">
                        <td className="px-3 py-2">{reportRecord.appointmentId}</td>
                        <td className="px-3 py-2">{reportRecord.diagnosis}</td>
                        <td className="px-3 py-2">{getReportTestRecommended(reportRecord)}</td>
                        <td className="px-3 py-2">{reportRecord.remarks || '—'}</td>
                        <td className="px-3 py-2">{reportRecord.createdAt}</td>
                      </tr>
                    ))}
                    {myReports && myReports.length === 0 && (
                      <tr>
                        <td className="px-3 py-4 text-sm text-muted-foreground text-center" colSpan={5}>
                          No reports yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {view === 'prescriptions' && (
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">My Prescriptions</h2>
            {prescriptionsLoading && <p className="text-sm text-muted-foreground">Loading prescriptions…</p>}
            {prescriptionsError && (
              <p className="text-sm text-destructive">Failed to load prescriptions. Please refresh.</p>
            )}
            {!prescriptionsLoading && !prescriptionsError && (
              <div className="space-y-4">
                {myPrescriptions?.map((prescriptionRecord: Prescription) => {
                  const medicineRows = Array.isArray(prescriptionRecord.items)
                    ? prescriptionRecord.items
                    : Array.isArray(prescriptionRecord.medicines)
                    ? prescriptionRecord.medicines
                    : [];
                  return (
                    <div key={prescriptionRecord.id} className="border rounded-lg p-4 bg-card">
                      <div className="flex justify-between text-sm text-muted-foreground mb-2">
                        <span>Appointment: {prescriptionRecord.appointmentId}</span>
                        <span>{prescriptionRecord.createdAt}</span>
                      </div>
                      {prescriptionRecord.notes && <p className="text-sm mb-2">{prescriptionRecord.notes}</p>}
                      <table className="min-w-full text-sm">
                        <thead className="bg-muted">
                          <tr>
                            <th className="px-3 py-2 text-left font-medium">Medicine</th>
                            <th className="px-3 py-2 text-left font-medium">Dosage</th>
                            <th className="px-3 py-2 text-left font-medium">Frequency</th>
                            <th className="px-3 py-2 text-left font-medium">Duration</th>
                          </tr>
                        </thead>
                        <tbody>
                          {medicineRows.map((medicineRow, rowIndex) => (
                            <tr key={rowIndex} className="border-t">
                              <td className="px-3 py-2">{medicineRow.medicineName ?? medicineRow.name ?? '—'}</td>
                              <td className="px-3 py-2">{medicineRow.dosage ?? '—'}</td>
                              <td className="px-3 py-2">{medicineRow.frequency ?? '—'}</td>
                              <td className="px-3 py-2">{medicineRow.duration ?? '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {medicineRows.length === 0 && (
                        <p className="text-sm text-muted-foreground py-2">No medicines in this prescription.</p>
                      )}
                    </div>
                  );
                })}
                {myPrescriptions && myPrescriptions.length === 0 && (
                  <p className="text-sm text-muted-foreground py-4">No prescriptions yet.</p>
                )}
              </div>
            )}
          </section>
        )}
      </div>
    </RoleLayout>
  );
};
