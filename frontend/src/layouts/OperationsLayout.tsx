import {
  AppBar,
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  Toolbar,
  Typography,
  Button,
} from '@mui/material';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAppDispatch } from '@/hooks/redux';
import { useAuth } from '@/hooks/usePermission';
import { logout } from '@/store/authSlice';
import { Role } from '@/shared/rbac';

const drawerWidth = 240;

const roleLabels: Record<string, string> = {
  [Role.SALES]: 'Sales',
  [Role.SANCTION]: 'Sanction',
  [Role.DISBURSEMENT]: 'Disbursement',
  [Role.COLLECTION]: 'Collection',
};

export function OperationsLayout() {
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const moduleLabel = user ? roleLabels[user.role] ?? 'Operations' : 'Operations';

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Typography variant="h6">LMS - {moduleLabel}</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="body2">{user?.name}</Typography>
            <Button color="inherit" onClick={handleLogout}>
              Logout
            </Button>
          </Box>
        </Toolbar>
      </AppBar>
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box' },
        }}
      >
        <Toolbar />
        <List>
          <ListItemButton component={Link} to="/operations">
            <ListItemText primary={`${moduleLabel} Dashboard`} />
          </ListItemButton>
        </List>
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 8 }}>
        <Outlet />
      </Box>
    </Box>
  );
}
