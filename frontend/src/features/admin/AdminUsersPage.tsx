import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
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

  const columns: GridColDef<StaffUser>[] = [
    { field: 'name', headerName: 'Name', flex: 1 },
    { field: 'email', headerName: 'Email', flex: 1 },
    {
      field: 'role',
      headerName: 'Role',
      flex: 1,
      valueFormatter: (value) => ROLE_LABELS[value as string] ?? value,
    },
    {
      field: 'isActive',
      headerName: 'Status',
      flex: 1,
      renderCell: (params) => (
        <Chip
          label={params.row.isActive ? 'Active' : 'Inactive'}
          color={params.row.isActive ? 'success' : 'default'}
          size="small"
        />
      ),
    },
    {
      field: 'createdAt',
      headerName: 'Created',
      flex: 1,
      valueFormatter: (value) => formatDate(value as string),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 1,
      sortable: false,
      renderCell: (params) =>
        params.row.role !== Role.ADMIN ? (
          <Button size="small" onClick={() => openEdit(params.row)}>
            Edit
          </Button>
        ) : null,
    },
  ];

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">User Management</Typography>
        <Button variant="contained" onClick={() => { setCreateOpen(true); setFormError(''); }}>
          Add Executive
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Failed to load users
        </Alert>
      )}

      <Box sx={{ height: 500 }}>
        <DataGrid
          rows={users}
          columns={columns}
          getRowId={(row) => row.id}
          loading={isLoading}
          pageSizeOptions={[10, 25]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
        />
      </Box>

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Executive</DialogTitle>
        <Box component="form" onSubmit={createForm.handleSubmit(onCreate)}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <TextField
              label="Name"
              {...createForm.register('name')}
              error={!!createForm.formState.errors.name}
              helperText={createForm.formState.errors.name?.message}
            />
            <TextField
              label="Email"
              {...createForm.register('email')}
              error={!!createForm.formState.errors.email}
              helperText={createForm.formState.errors.email?.message}
            />
            <TextField
              label="Password"
              type="password"
              {...createForm.register('password')}
              error={!!createForm.formState.errors.password}
              helperText={createForm.formState.errors.password?.message}
            />
            <TextField
              select
              label="Role"
              {...createForm.register('role')}
              error={!!createForm.formState.errors.role}
              helperText={createForm.formState.errors.role?.message}
            >
              {EXECUTIVE_ROLES.map((role) => (
                <MenuItem key={role} value={role}>
                  {ROLE_LABELS[role]}
                </MenuItem>
              ))}
            </TextField>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={creating}>
              {creating ? 'Creating...' : 'Create'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog open={!!editUser} onClose={() => setEditUser(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Executive</DialogTitle>
        <Box component="form" onSubmit={editForm.handleSubmit(onUpdate)}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {formError && <Alert severity="error">{formError}</Alert>}
            <TextField
              label="Name"
              {...editForm.register('name')}
              error={!!editForm.formState.errors.name}
              helperText={editForm.formState.errors.name?.message}
            />
            <TextField
              select
              label="Role"
              {...editForm.register('role')}
              error={!!editForm.formState.errors.role}
              helperText={editForm.formState.errors.role?.message}
            >
              {EXECUTIVE_ROLES.map((role) => (
                <MenuItem key={role} value={role}>
                  {ROLE_LABELS[role]}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              label="Status"
              value={editForm.watch('isActive') ? 'true' : 'false'}
              onChange={(e) => editForm.setValue('isActive', e.target.value === 'true')}
            >
              <MenuItem value="true">Active</MenuItem>
              <MenuItem value="false">Inactive</MenuItem>
            </TextField>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditUser(null)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={updating}>
              {updating ? 'Saving...' : 'Save'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
}
