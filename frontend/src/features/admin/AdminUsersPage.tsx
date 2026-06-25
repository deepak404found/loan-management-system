'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  createStaffUserSchema,
  updateStaffUserSchema,
  type CreateStaffUserForm,
  type UpdateStaffUserForm,
} from '@/schemas';
import {
  useCreateStaffUserMutation,
  useGetStaffUsersQuery,
  useUpdateStaffUserMutation,
} from '@/services/api';
import { Role } from '@/shared/rbac';
import { formatDate } from '@/utils/format';
import type { StaffUser } from '@/types';
import { Alert, Badge } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { PasswordInput } from '@/components/ui/PasswordInput';
import { Modal, ModalActions } from '@/components/ui/Modal';
import { Table, type Column } from '@/components/ui/Table';

const ROLE_LABELS: Record<string, string> = {
  [Role.ADMIN]: 'Admin',
  [Role.SALES]: 'Sales',
  [Role.SANCTION]: 'Sanction',
  [Role.DISBURSEMENT]: 'Disbursement',
  [Role.COLLECTION]: 'Collection',
};

const EXECUTIVE_ROLES = [Role.SALES, Role.SANCTION, Role.DISBURSEMENT, Role.COLLECTION];

export function AdminUsersPage() {
  const { data, isLoading, error } = useGetStaffUsersQuery();
  const [createUser, { isLoading: creating }] = useCreateStaffUserMutation();
  const [updateUser, { isLoading: updating }] = useUpdateStaffUserMutation();

  const [createOpen, setCreateOpen] = useState(false);
  const [editUser, setEditUser] = useState<StaffUser | null>(null);
  const [formError, setFormError] = useState('');

  const users = data?.data ?? [];

  const createForm = useForm<CreateStaffUserForm>({
    resolver: zodResolver(createStaffUserSchema),
    defaultValues: { role: Role.SALES },
  });

  const editForm = useForm<UpdateStaffUserForm>({
    resolver: zodResolver(updateStaffUserSchema),
  });

  const openEdit = (user: StaffUser) => {
    if (user.role === Role.ADMIN) return;
    setEditUser(user);
    editForm.reset({
      name: user.name,
      role: user.role as UpdateStaffUserForm['role'],
      isActive: user.isActive,
    });
    setFormError('');
  };

  const onCreate = async (formData: CreateStaffUserForm) => {
    setFormError('');
    try {
      await createUser(formData).unwrap();
      setCreateOpen(false);
      createForm.reset({ role: Role.SALES });
    } catch (e) {
      setFormError((e as { data?: { message?: string } }).data?.message ?? 'Failed to create user');
    }
  };

  const onUpdate = async (formData: UpdateStaffUserForm) => {
    if (!editUser) return;
    setFormError('');
    try {
      await updateUser({ id: editUser.id, ...formData }).unwrap();
      setEditUser(null);
    } catch (e) {
      setFormError((e as { data?: { message?: string } }).data?.message ?? 'Failed to update user');
    }
  };

  const columns: Column<StaffUser>[] = [
    { key: 'name', header: 'Name' },
    { key: 'email', header: 'Email' },
    { key: 'role', header: 'Role', render: (r) => ROLE_LABELS[r.role] ?? r.role },
    {
      key: 'isActive',
      header: 'Status',
      render: (r) => <Badge color={r.isActive ? 'green' : 'slate'}>{r.isActive ? 'Active' : 'Inactive'}</Badge>,
    },
    { key: 'createdAt', header: 'Created', render: (r) => formatDate(r.createdAt) },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) =>
        r.role !== Role.ADMIN ? (
          <Button size="sm" variant="secondary" onClick={() => openEdit(r)}>
            Edit
          </Button>
        ) : null,
    },
  ];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-slate-900">User Management</h1>
        <Button
          onClick={() => {
            setCreateOpen(true);
            setFormError('');
          }}
        >
          Add Executive
        </Button>
      </div>

      {error && <Alert className="mb-4">Failed to load users</Alert>}

      <Table columns={columns} rows={users} rowKey={(r) => r.id} loading={isLoading} />

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Add Executive">
        <form onSubmit={createForm.handleSubmit(onCreate)} className="flex flex-col gap-3">
          {formError && <Alert>{formError}</Alert>}
          <Input label="Name" {...createForm.register('name')} error={createForm.formState.errors.name?.message} />
          <Input label="Email" {...createForm.register('email')} error={createForm.formState.errors.email?.message} />
          <PasswordInput
            label="Password"
            {...createForm.register('password')}
            error={createForm.formState.errors.password?.message}
          />
          <Select
            label="Role"
            options={EXECUTIVE_ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role] }))}
            {...createForm.register('role')}
            error={createForm.formState.errors.role?.message}
          />
          <ModalActions>
            <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={creating}>{creating ? 'Creating...' : 'Create'}</Button>
          </ModalActions>
        </form>
      </Modal>

      <Modal open={!!editUser} onClose={() => setEditUser(null)} title="Edit Executive">
        <form onSubmit={editForm.handleSubmit(onUpdate)} className="flex flex-col gap-3">
          {formError && <Alert>{formError}</Alert>}
          <Input label="Name" {...editForm.register('name')} error={editForm.formState.errors.name?.message} />
          <Select
            label="Role"
            options={EXECUTIVE_ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role] }))}
            {...editForm.register('role')}
            error={editForm.formState.errors.role?.message}
          />
          <Select
            label="Status"
            options={[
              { value: 'true', label: 'Active' },
              { value: 'false', label: 'Inactive' },
            ]}
            value={editForm.watch('isActive') ? 'true' : 'false'}
            onChange={(e) => editForm.setValue('isActive', e.target.value === 'true')}
          />
          <ModalActions>
            <Button type="button" variant="secondary" onClick={() => setEditUser(null)}>Cancel</Button>
            <Button type="submit" disabled={updating}>{updating ? 'Saving...' : 'Save'}</Button>
          </ModalActions>
        </form>
      </Modal>
    </div>
  );
}
