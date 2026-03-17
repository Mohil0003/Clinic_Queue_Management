import React from 'react';
import { useAuth } from '../auth/useAuth';
import { useAdminUsers, useCreateUser, useAdminClinic } from './adminApi';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import type { CreateUserRole, User } from '../../types/api';
import { RoleLayout } from '../../components/layout/RoleLayout';

const roles: { label: string; value: CreateUserRole }[] = [
  { label: 'Doctor', value: 'doctor' },
  { label: 'Receptionist', value: 'receptionist' },
  { label: 'Patient', value: 'patient' },
];

export const AdminDashboard = () => {
  const { clinicName, clinicCode, user, logout } = useAuth();
  const { data: clinicData } = useAdminClinic();
  const { data: usersResponseData, isLoading: usersLoading, isError: usersError } = useAdminUsers();
  const createUser = useCreateUser();

  const [isCreating, setIsCreating] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [role, setRole] = React.useState<CreateUserRole>('doctor');

  const usersList: User[] = React.useMemo(() => {
    if (!usersResponseData) return [];
    if (Array.isArray(usersResponseData)) return usersResponseData as User[];
    if (Array.isArray((usersResponseData as { items?: User[] }).items)) return (usersResponseData as { items: User[] }).items;
    return [];
  }, [usersResponseData]);

  const clearUserForm = () => {
    setName('');
    setEmail('');
    setPassword('');
    setPhone('');
    setRole('doctor');
    setFormError(null);
  };

  const submitNewUserForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      await createUser.mutateAsync({ name, email, password, phone, role });
      clearUserForm();
      setIsCreating(false);
    } catch (createUserError) {
      console.error(createUserError);
      setFormError('Failed to create user. Please check the data and try again.');
    }
  };

  return (
    <RoleLayout
      roleLabel="Admin"
      userName={user?.name ?? null}
      clinicName={clinicName ?? undefined}
      clinicCode={clinicCode ?? undefined}
      accentColor="blue"
      navItems={[{ label: 'Overview', active: true }, { label: 'Users' }]}
      onLogout={logout}
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
          <Button size="sm" onClick={() => setIsCreating(true)}>
            + Create User
          </Button>
        </div>

        {clinicData && (
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="border rounded-lg p-4 bg-card">
              <div className="text-sm text-muted-foreground">Total Users</div>
              <div className="mt-1 text-2xl font-semibold">{clinicData.userCount}</div>
            </div>
            <div className="border rounded-lg p-4 bg-card">
              <div className="text-sm text-muted-foreground">Appointments</div>
              <div className="mt-1 text-2xl font-semibold">
                {clinicData.appointmentCount}
              </div>
            </div>
            <div className="border rounded-lg p-4 bg-card">
              <div className="text-sm text-muted-foreground">Queue Entries</div>
              <div className="mt-1 text-2xl font-semibold">{clinicData.queueCount}</div>
            </div>
          </section>
        )}

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">Users</h2>
          {usersLoading && <p className="text-sm text-muted-foreground">Loading users…</p>}
          {usersError && (
            <p className="text-sm text-destructive">Failed to load users. Please refresh.</p>
          )}
          {!usersLoading && !usersError && (
            <div className="overflow-x-auto border rounded-lg bg-card">
              <table className="min-w-full text-sm">
                <thead className="bg-muted">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium">ID</th>
                    <th className="px-3 py-2 text-left font-medium">Name</th>
                    <th className="px-3 py-2 text-left font-medium">Email</th>
                    <th className="px-3 py-2 text-left font-medium">Phone</th>
                    <th className="px-3 py-2 text-left font-medium">Role</th>
                  </tr>
                </thead>
                <tbody>
                  {usersList.map((userRecord) => (
                    <tr key={userRecord.id} className="border-t">
                      <td className="px-3 py-2">{userRecord.id}</td>
                      <td className="px-3 py-2">{userRecord.name}</td>
                      <td className="px-3 py-2">{userRecord.email}</td>
                      <td className="px-3 py-2">{(userRecord as User & { phone?: string }).phone ?? '-'}</td>
                      <td className="px-3 py-2">{String(userRecord.role)}</td>
                    </tr>
                  ))}
                  {usersList.length === 0 && (
                    <tr>
                      <td
                        className="px-3 py-4 text-sm text-muted-foreground text-center"
                        colSpan={5}
                      >
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {isCreating && (
          <section className="max-w-lg border rounded-lg p-4 bg-card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Create User</h2>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsCreating(false);
                  clearUserForm();
                }}
              >
                Close
              </Button>
            </div>
            <form className="space-y-3" onSubmit={submitNewUserForm}>
              <div className="space-y-1">
                <label className="text-sm font-medium">Name</label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Email</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@example.com"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Password</label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Phone</label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone number"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Role</label>
                <select
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                  value={role}
                  onChange={(e) => setRole(e.target.value as CreateUserRole)}
                >
                  {roles.map((roleOption) => (
                    <option key={roleOption.value} value={roleOption.value}>
                      {roleOption.label}
                    </option>
                  ))}
                </select>
              </div>
              {formError && (
                <p className="text-xs text-destructive">{formError}</p>
              )}
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setIsCreating(false);
                    clearUserForm();
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={createUser.isPending}>
                  {createUser.isPending ? 'Creating…' : 'Create User'}
                </Button>
              </div>
            </form>
          </section>
        )}
      </div>
    </RoleLayout>
  );
};

