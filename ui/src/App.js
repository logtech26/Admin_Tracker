import { useMemo, useState } from 'react';
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Chip,
  CssBaseline,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  FormControl,
  IconButton,
  InputAdornment,
  LinearProgress,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Toolbar,
  Typography,
  createTheme,
  ThemeProvider,
} from '@mui/material';
import {
  AutoAwesomeRounded,
  AddRounded,
  AccessTimeRounded,
  ArrowForwardRounded,
  CheckCircleRounded,
  DashboardRounded,
  ExpandMoreRounded,
  GroupsRounded,
  MoreHorizRounded,
  NotificationsNoneRounded,
  PendingActionsRounded,
  SearchRounded,
  SettingsRounded,
  TaskAltRounded,
  TrendingUpRounded,
} from '@mui/icons-material';
import './App.css';

const drawerWidth = 248;

const theme = createTheme({
  palette: {
    primary: { main: '#4f46e5', dark: '#3730a3', light: '#eef2ff' },
    background: { default: '#f7f8fc', paper: '#ffffff' },
    text: { primary: '#192238', secondary: '#788198' },
    success: { main: '#159570' },
    warning: { main: '#d98b22' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Inter", "Segoe UI", sans-serif',
    h4: { fontWeight: 700, letterSpacing: '-0.04em' },
    h6: { fontWeight: 650, letterSpacing: '-0.02em' },
    button: { fontWeight: 600, textTransform: 'none' },
  },
});

const initialTasks = [
  { name: 'Q4 product launch plan', project: 'Product', owner: 'Olivia Rhye', initials: 'OR', color: '#e6dcff', due: 'Today', status: 'In progress', progress: 72 },
  { name: 'Update customer onboarding', project: 'Operations', owner: 'Phoenix Baker', initials: 'PB', color: '#fde3d7', due: 'Dec 30, 2026', status: 'In review', progress: 90 },
  { name: 'Review vendor contracts', project: 'Finance', owner: 'Lana Steiner', initials: 'LS', color: '#d9f0e8', due: 'Jan 02, 2027', status: 'In progress', progress: 48 },
  { name: 'Team access audit', project: 'Security', owner: 'Demi Wilkinson', initials: 'DW', color: '#dce9ff', due: 'Jan 04, 2027', status: 'Completed', progress: 100 },
  { name: 'Prepare monthly report', project: 'Finance', owner: 'Candice Wu', initials: 'CW', color: '#ffe5ed', due: 'Jan 06, 2027', status: 'Not started', progress: 0 },
];

const navItems = [
  { label: 'Overview', icon: <DashboardRounded /> },
  { label: 'All tasks', icon: <TaskAltRounded />, count: '24' },
  { label: 'Team', icon: <GroupsRounded /> },
];

const statusStyles = {
  'In progress': { color: '#4f46e5', backgroundColor: '#eef2ff' },
  'In review': { color: '#b7791f', backgroundColor: '#fff7e6' },
  Completed: { color: '#12805c', backgroundColor: '#e8f7f1' },
  'Not started': { color: '#667085', backgroundColor: '#f0f2f5' },
};

function App() {
  const [tasks, setTasks] = useState(initialTasks);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newTaskName, setNewTaskName] = useState('');

  const filteredTasks = useMemo(() => tasks.filter((task) => {
    const matchesSearch = `${task.name} ${task.project} ${task.owner}`.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All statuses' || task.status === statusFilter;
    return matchesSearch && matchesStatus;
  }), [tasks, search, statusFilter]);

  const addTask = (event) => {
    event.preventDefault();
    const name = newTaskName.trim();
    if (!name) return;
    setTasks((currentTasks) => [
      { name, project: 'General', owner: 'You', initials: 'YO', color: '#e6dcff', due: 'No due date', status: 'Not started', progress: 0 },
      ...currentTasks,
    ]);
    setNewTaskName('');
    setDialogOpen(false);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box className="dashboard-shell">
        <Drawer
          variant="permanent"
          className="desktop-sidebar"
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
              borderRight: '1px solid #edf0f5',
              backgroundColor: '#fff',
              px: 2,
            },
          }}
        >
          <Sidebar />
        </Drawer>

        <Box className="dashboard-main">
          <AppBar position="sticky" elevation={0} color="inherit" className="topbar">
            <Toolbar className="topbar-content">
              <Box className="mobile-brand">
                <Brand />
              </Box>
              <Typography className="breadcrumb" color="text.secondary">Workspace /</Typography>
              <Typography className="breadcrumb-current">Overview</Typography>
              <Box sx={{ flexGrow: 1 }} />
              <TextField
                className="search-field"
                size="small"
                placeholder="Search tasks..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><SearchRounded fontSize="small" /></InputAdornment>,
                }}
              />
              <IconButton aria-label="Notifications" className="notification-button">
                <NotificationsNoneRounded />
                <Box className="notification-dot" />
              </IconButton>
              <Avatar className="profile-avatar">JD</Avatar>
            </Toolbar>
          </AppBar>

          <Box component="main" className="page-content">
            <Stack className="page-heading" direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={2}>
              <Box>
                <Typography variant="h4">Good morning, Jordan</Typography>
                <Typography color="text.secondary" sx={{ mt: 0.75 }}>Here&apos;s what&apos;s happening with your team today.</Typography>
              </Box>
              <Button variant="contained" startIcon={<AddRounded />} onClick={() => setDialogOpen(true)} disableElevation>
                New task
              </Button>
            </Stack>

            <Box className="stats-grid">
              <StatCard title="Total tasks" value="24" note="Across all projects" icon={<TaskAltRounded />} tone="indigo" />
              <StatCard title="In progress" value="12" note="4 due this week" icon={<PendingActionsRounded />} tone="amber" />
              <StatCard title="Completed" value="08" note="Up 12% from last month" icon={<CheckCircleRounded />} tone="green" />
              <StatCard title="Team productivity" value="86%" note="Up 8% from last month" icon={<TrendingUpRounded />} tone="purple" />
            </Box>

            <Paper className="tasks-panel" elevation={0}>
              <Stack className="panel-heading" direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'stretch', sm: 'center' }} justifyContent="space-between" spacing={2}>
                <Box>
                  <Typography variant="h6">Recent tasks</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>Keep track of your team&apos;s latest work.</Typography>
                </Box>
                <Stack direction="row" spacing={1.25}>
                  <FormControl size="small" className="status-filter">
                    <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status">
                      <MenuItem value="All statuses">All statuses</MenuItem>
                      <MenuItem value="In progress">In progress</MenuItem>
                      <MenuItem value="In review">In review</MenuItem>
                      <MenuItem value="Completed">Completed</MenuItem>
                      <MenuItem value="Not started">Not started</MenuItem>
                    </Select>
                  </FormControl>
                  <Button className="view-all-button" endIcon={<ArrowForwardRounded />}>View all</Button>
                </Stack>
              </Stack>

              <Box className="table-scroll">
                <Box component="table" className="tasks-table">
                  <thead>
                    <tr>
                      <th>Task name</th>
                      <th>Assignee</th>
                      <th>Due date</th>
                      <th>Status</th>
                      <th>Progress</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTasks.map((task) => (
                      <tr key={`${task.name}-${task.owner}`}>
                        <td>
                          <Typography className="task-name">{task.name}</Typography>
                          <Typography className="task-project">{task.project}</Typography>
                        </td>
                        <td>
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <Avatar className="assignee-avatar" sx={{ bgcolor: task.color }}>{task.initials}</Avatar>
                            <Typography className="assignee-name">{task.owner}</Typography>
                          </Stack>
                        </td>
                        <td>
                          <Stack direction="row" alignItems="center" spacing={0.75} className="due-date">
                            <AccessTimeRounded fontSize="small" />{task.due}
                          </Stack>
                        </td>
                        <td>
                          <Chip label={task.status} size="small" sx={{ ...statusStyles[task.status], fontWeight: 600, borderRadius: 1.5 }} />
                        </td>
                        <td>
                          <Stack direction="row" alignItems="center" spacing={1.25} className="progress-cell">
                            <LinearProgress
                              variant="determinate"
                              value={task.progress}
                              sx={{ width: 76, height: 6, borderRadius: 5, bgcolor: '#edf0f5', '& .MuiLinearProgress-bar': { borderRadius: 5 } }}
                            />
                            <Typography variant="caption" color="text.secondary">{task.progress}%</Typography>
                          </Stack>
                        </td>
                      </tr>
                    ))}
                    {filteredTasks.length === 0 && (
                      <tr><td colSpan="5" className="empty-state">No tasks match your search.</td></tr>
                    )}
                  </tbody>
                </Box>
              </Box>
              <Box className="table-footer">
                <Typography variant="body2" color="text.secondary">Showing {filteredTasks.length} of {tasks.length} tasks</Typography>
              </Box>
            </Paper>

            <Box className="bottom-grid">
              <Paper className="bottom-card" elevation={0}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                  <Box>
                    <Typography variant="subtitle1" fontWeight={650}>Weekly overview</Typography>
                    <Typography variant="body2" color="text.secondary">Tasks completed this week</Typography>
                  </Box>
                  <Chip label="This week" size="small" variant="outlined" />
                </Stack>
                <Box className="weekly-chart" aria-label="Weekly task completion chart">
                  {[42, 65, 50, 78, 58, 92, 70].map((height, index) => (
                    <Box className="chart-column" key={index}>
                      <Box className={`chart-bar${index === 5 ? ' chart-bar-highlight' : ''}`} sx={{ height: `${height}%` }} />
                      <Typography variant="caption" color="text.secondary">{['M', 'T', 'W', 'T', 'F', 'S', 'S'][index]}</Typography>
                    </Box>
                  ))}
                </Box>
              </Paper>
              <Paper className="bottom-card team-card" elevation={0}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="subtitle1" fontWeight={650}>Your team</Typography>
                    <Typography variant="body2" color="text.secondary">5 members · 3 active today</Typography>
                  </Box>
                  <Button size="small" endIcon={<ArrowForwardRounded />}>Manage</Button>
                </Stack>
                <Stack direction="row" className="team-avatars">
                  {initialTasks.slice(0, 5).map((task) => <Avatar key={task.initials} sx={{ bgcolor: task.color }}>{task.initials}</Avatar>)}
                  <Avatar className="more-members">+2</Avatar>
                </Stack>
              </Paper>
            </Box>
          </Box>
        </Box>

        <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="xs">
          <Box component="form" onSubmit={addTask}>
            <DialogTitle>Create a task</DialogTitle>
            <DialogContent>
              <TextField
                autoFocus
                fullWidth
                required
                label="Task name"
                value={newTaskName}
                onChange={(event) => setNewTaskName(event.target.value)}
                sx={{ mt: 1 }}
              />
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
              <Button onClick={() => setDialogOpen(false)} color="inherit">Cancel</Button>
              <Button type="submit" variant="contained" disableElevation>Create task</Button>
            </DialogActions>
          </Box>
        </Dialog>
      </Box>
    </ThemeProvider>
  );
}

function Sidebar() {
  return (
    <Box className="sidebar-content">
      <Brand />
      <Box className="workspace-switcher">
        <Avatar className="workspace-avatar">A</Avatar>
        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
          <Typography className="workspace-title">Acme Inc.</Typography>
          <Typography className="workspace-subtitle">Workspace</Typography>
        </Box>
        <ExpandMoreRounded sx={{ color: 'text.secondary', fontSize: 18 }} />
      </Box>
      <Typography className="nav-label">WORKSPACE</Typography>
      <List disablePadding className="primary-nav">
        {navItems.map((item, index) => (
          <ListItemButton key={item.label} selected={index === 0} className="nav-item">
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
            {item.count && <Typography className="nav-count">{item.count}</Typography>}
          </ListItemButton>
        ))}
      </List>
      <Box className="sidebar-spacer" />
      <Paper className="upgrade-card" elevation={0}>
        <Box className="upgrade-spark"><AutoAwesomeRounded fontSize="small" /></Box>
        <Typography variant="subtitle2" fontWeight={650}>Unlock your team&apos;s potential</Typography>
        <Typography variant="caption" color="text.secondary">Get more done with advanced reports and unlimited projects.</Typography>
        <Button size="small" variant="outlined" fullWidth sx={{ mt: 1.5 }}>Explore plans</Button>
      </Paper>
      <Divider sx={{ my: 1.5 }} />
      <List disablePadding>
        <ListItemButton className="nav-item">
          <ListItemIcon><SettingsRounded /></ListItemIcon>
          <ListItemText primary="Settings" />
        </ListItemButton>
      </List>
      <Stack direction="row" alignItems="center" spacing={1.25} className="sidebar-profile">
        <Avatar className="profile-avatar">JD</Avatar>
        <Box sx={{ flexGrow: 1 }}>
          <Typography className="workspace-title">Jordan Davis</Typography>
          <Typography className="workspace-subtitle">jordan@acme.co</Typography>
        </Box>
        <MoreHorizRounded sx={{ color: 'text.secondary' }} />
      </Stack>
    </Box>
  );
}

function Brand() {
  return (
    <Stack direction="row" alignItems="center" spacing={1.25} className="brand">
      <Box className="brand-mark"><TaskAltRounded /></Box>
      <Typography variant="h6" className="brand-name">Trackly</Typography>
    </Stack>
  );
}

function StatCard({ title, value, note, icon, tone }) {
  return (
    <Paper className="stat-card" elevation={0}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
        <Typography variant="body2" color="text.secondary">{title}</Typography>
        <Box className={`stat-icon stat-icon-${tone}`}>{icon}</Box>
      </Stack>
      <Typography className="stat-value">{value}</Typography>
      <Typography className="stat-note">{note}</Typography>
    </Paper>
  );
}

export default App;
