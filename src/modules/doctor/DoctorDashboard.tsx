import React from 'react';
import { useAuth } from '../auth/useAuth';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { RoleLayout } from '../../components/layout/RoleLayout';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../../components/ui/dialog';
import { useDoctorQueue, useCreatePrescription, useCreateReport } from './doctorApi';
import type { PrescriptionItem } from '../../types/api';

const createEmptyMedicineRow = (): PrescriptionItem => ({
  medicineName: '',
  dosage: '',
  frequency: '',
  duration: '',
});

export const DoctorDashboard = () => {
  const { clinicName, clinicCode, user, logout } = useAuth();
  const { data: queue, isLoading, isError } = useDoctorQueue();

  const [prescriptionOpen, setPrescriptionOpen] = React.useState(false);
  const [reportOpen, setReportOpen] = React.useState(false);
  const [prescriptionAppointmentId, setPrescriptionAppointmentId] = React.useState<number | null>(null);
  const [reportAppointmentId, setReportAppointmentId] = React.useState<number | null>(null);

  const [medicineRows, setMedicineRows] = React.useState<PrescriptionItem[]>([createEmptyMedicineRow()]);
  const [notes, setNotes] = React.useState('');
  const [prescriptionError, setPrescriptionError] = React.useState<string | null>(null);
  const [prescriptionSuccess, setPrescriptionSuccess] = React.useState(false);

  const [diagnosis, setDiagnosis] = React.useState('');
  const [testRecommended, setTestRecommended] = React.useState('');
  const [remarks, setRemarks] = React.useState('');
  const [reportError, setReportError] = React.useState<string | null>(null);
  const [reportSuccess, setReportSuccess] = React.useState(false);

  const createPrescription = useCreatePrescription(prescriptionAppointmentId);
  const createReport = useCreateReport(reportAppointmentId);

  const openPrescriptionDialog = (appointmentId: number) => {
    setPrescriptionAppointmentId(appointmentId);
    setMedicineRows([createEmptyMedicineRow()]);
    setNotes('');
    setPrescriptionError(null);
    setPrescriptionSuccess(false);
    setPrescriptionOpen(true);
  };

  const openReportDialog = (appointmentId: number) => {
    setReportAppointmentId(appointmentId);
    setDiagnosis('');
    setTestRecommended('');
    setRemarks('');
    setReportError(null);
    setReportSuccess(false);
    setReportOpen(true);
  };

  const addMedicineRow = () => setMedicineRows((prev) => [...prev, createEmptyMedicineRow()]);
  const removeMedicineRow = (rowIndex: number) =>
    setMedicineRows((prev) => (prev.length > 1 ? prev.filter((_, idx) => idx !== rowIndex) : prev));
  const updateMedicineRowField = (rowIndex: number, field: keyof PrescriptionItem, value: string) =>
    setMedicineRows((prev) =>
      prev.map((medicineRow, idx) => (idx === rowIndex ? { ...medicineRow, [field]: value } : medicineRow))
    );

  const submitPrescriptionForm = (e: React.FormEvent) => {
    e.preventDefault();
    setPrescriptionError(null);
    setPrescriptionSuccess(false);
    const medicinesPayload = medicineRows
      .map((medicineRow) => ({
        name: (medicineRow.medicineName ?? medicineRow.name ?? '').trim(),
        dosage: (medicineRow.dosage ?? '').trim(),
        duration: (medicineRow.duration ?? '').trim(),
      }))
      .filter((payload) => payload.name || payload.dosage || payload.duration);
    if (medicinesPayload.length === 0) {
      setPrescriptionError('Add at least one medicine (name, dosage, or duration).');
      return;
    }
    createPrescription.mutate(
      {
        medicines: medicinesPayload,
        notes: notes.trim() || undefined,
      },
      {
        onSuccess: () => {
          setPrescriptionSuccess(true);
          setTimeout(() => {
            setPrescriptionOpen(false);
          }, 800);
        },
        onError: (saveError: unknown) => {
          const responseData = (saveError as { response?: { data?: { message?: string; error?: string } } })
            ?.response?.data;
          const errorMessage = responseData?.message || responseData?.error || (saveError instanceof Error ? saveError.message : 'Failed to save prescription.');
          setPrescriptionError(errorMessage);
        },
      }
    );
  };

  const submitReportForm = (e: React.FormEvent) => {
    e.preventDefault();
    setReportError(null);
    setReportSuccess(false);
    if (!diagnosis.trim()) {
      setReportError('Diagnosis is required.');
      return;
    }
    createReport.mutate(
      {
        diagnosis: diagnosis.trim(),
        testRecommended: testRecommended.trim(),
        remarks: remarks.trim(),
      },
      {
        onSuccess: () => {
          setReportSuccess(true);
          setTimeout(() => setReportOpen(false), 800);
        },
        onError: (saveError: unknown) => {
          const responseData = (saveError as { response?: { data?: { message?: string; error?: string; field?: string } } })?.response?.data;
          const errorMessage = responseData?.error && responseData?.field
            ? `${responseData.error} (field: ${responseData.field})`
            : responseData?.message || responseData?.error || (saveError instanceof Error ? saveError.message : 'Failed to save report.');
          setReportError(errorMessage);
        },
      }
    );
  };

  return (
    <RoleLayout
      roleLabel="Doctor"
      userName={user?.name ?? null}
      clinicName={clinicName ?? undefined}
      clinicCode={clinicCode ?? undefined}
      accentColor="blue"
      navItems={[{ label: "Today's Queue", active: true }]}
      onLogout={logout}
    >
      <div className="space-y-6">
        <h1 className="text-xl font-semibold">Today&apos;s Queue</h1>

        {isLoading && (
          <p className="text-sm text-muted-foreground">Loading queue…</p>
        )}
        {isError && (
          <p className="text-sm text-destructive">
            Failed to load doctor queue. Please refresh.
          </p>
        )}

        {!isLoading && !isError && (
          <div className="overflow-x-auto border rounded-lg bg-card">
            <table className="min-w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Token</th>
                  <th className="px-3 py-2 text-left font-medium">Patient</th>
                  <th className="px-3 py-2 text-left font-medium">Status</th>
                  <th className="px-3 py-2 text-left font-medium">Appointment ID</th>
                  <th className="px-3 py-2 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {queue?.map((queueEntry) => (
                  <tr key={queueEntry.id} className="border-t">
                    <td className="px-3 py-2">{queueEntry.tokenNumber}</td>
                    <td className="px-3 py-2">{queueEntry.patientName ?? '-'}</td>
                    <td className="px-3 py-2">
                      <span className="inline-flex items-center rounded-full bg-sky-100 px-2 py-0.5 text-xs font-medium text-sky-800 capitalize">
                        {queueEntry.status}
                      </span>
                    </td>
                    <td className="px-3 py-2">{queueEntry.appointmentId}</td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          className="bg-sky-600 hover:bg-sky-700 text-white"
                          onClick={() => openPrescriptionDialog(queueEntry.appointmentId)}
                        >
                          Add medicine
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openReportDialog(queueEntry.appointmentId)}
                        >
                          Add report
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {queue && queue.length === 0 && (
                  <tr>
                    <td
                      className="px-3 py-4 text-sm text-muted-foreground text-center"
                      colSpan={5}
                    >
                      No appointments in the queue for today.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Dialog open={prescriptionOpen} onOpenChange={setPrescriptionOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Prescription</DialogTitle>
          </DialogHeader>
          <form onSubmit={submitPrescriptionForm} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700">Appointment ID</label>
              <Input
                value={prescriptionAppointmentId ?? ''}
                readOnly
                className="mt-1 bg-slate-50"
              />
            </div>
            <div>
              <h4 className="text-sm font-medium text-slate-700 mb-2">Medicines</h4>
              <div className="space-y-3">
                {medicineRows.map((medicineRow, rowIndex) => (
                  <div key={rowIndex} className="flex flex-wrap items-end gap-2 p-2 border rounded-md bg-slate-50/50">
                    <div className="flex-1 min-w-[100px]">
                      <label className="text-xs text-slate-500">Name</label>
                      <Input
                        value={medicineRow.medicineName}
                        onChange={(e) => updateMedicineRowField(rowIndex, 'medicineName', e.target.value)}
                        placeholder="Medicine name"
                        className="mt-0.5"
                      />
                    </div>
                    <div className="w-24">
                      <label className="text-xs text-slate-500">Dosage</label>
                      <Input
                        value={medicineRow.dosage}
                        onChange={(e) => updateMedicineRowField(rowIndex, 'dosage', e.target.value)}
                        placeholder="e.g. 1 tab"
                        className="mt-0.5"
                      />
                    </div>
                    <div className="w-24">
                      <label className="text-xs text-slate-500">Duration</label>
                      <Input
                        value={medicineRow.duration}
                        onChange={(e) => updateMedicine(index, 'duration', e.target.value)}
                        placeholder="e.g. 5 days"
                        className="mt-0.5"
                      />
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      onClick={() => removeMedicineRow(rowIndex)}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
                <Button type="button" size="sm" variant="outline" onClick={addMedicineRow}>
                  + Add medicine
                </Button>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Notes (optional)</label>
              <Input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. After food"
                className="mt-1"
              />
            </div>
            {prescriptionError && (
              <p className="text-xs text-destructive">{prescriptionError}</p>
            )}
            {prescriptionSuccess && (
              <p className="text-xs text-green-600">Prescription saved.</p>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setPrescriptionOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-sky-600 hover:bg-sky-700"
                disabled={createPrescription.isPending}
              >
                {createPrescription.isPending ? 'Saving…' : 'Save Prescription'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Medical Report</DialogTitle>
          </DialogHeader>
          <form onSubmit={submitReportForm} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700">Appointment ID</label>
              <Input
                value={reportAppointmentId ?? ''}
                readOnly
                className="mt-1 bg-slate-50"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Diagnosis *</label>
              <Input
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="e.g. Viral Fever"
                className="mt-1"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">
                Test recommended (optional)
              </label>
              <Input
                value={testRecommended}
                onChange={(e) => setTestRecommended(e.target.value)}
                placeholder="e.g. Blood test"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">
                Remarks (optional)
              </label>
              <Input
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="e.g. Rest for 3 days"
                className="mt-1"
              />
            </div>
            {reportError && <p className="text-xs text-destructive">{reportError}</p>}
            {reportSuccess && (
              <p className="text-xs text-green-600">Report saved.</p>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setReportOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-sky-600 hover:bg-sky-700"
                disabled={createReport.isPending}
              >
                {createReport.isPending ? 'Saving…' : 'Save Report'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </RoleLayout>
  );
};
