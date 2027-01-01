import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  AppBar,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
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
  Tooltip,
  Toolbar,
  Typography,
  createTheme,
  ThemeProvider,
} from '@mui/material';
import {
  AutoAwesomeRounded,
  AddRounded,
  AccessTimeRounded,
  CheckCircleRounded,
  DeleteOutlineRounded,
  DashboardRounded,
  EditOutlined,
  ExpandMoreRounded,
  GroupsRounded,
  MoreHorizRounded,
  NotificationsNoneRounded,
  PendingActionsRounded,
  RefreshRounded,
  SearchRounded,
  SettingsRounded,
  TaskAltRounded,
  TrendingUpRounded,
} from '@mui/icons-material';
import './App.css';
import { createTask, deleteTask, getTasks, updateTask } from './api/tasks';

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

const avatarColors = ['#e6dcff', '#fde3d7', '#d9f0e8', '#dce9ff', '#ffe5ed', '#e1eaf0'];
const taskStatuses = ['Not started', 'In progress', 'In review', 'Completed'];
const emptyTaskForm = {
  name: '',
  project: '',
  assignee: '',
  dueDate: '',
  status: 'Not started',
  progress: 0,
};

const statusStyles = {
  'In progress': { color: '#4f46e5', backgroundColor: '#eef2ff' },
  'In review': { color: '#b7791f', backgroundColor: '#fff7e6' },
  Completed: { color: '#12805c', backgroundColor: '#e8f7f1' },
  'Not started': { color: '#667085', backgroundColor: '#f0f2f5' },
};

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [form, setForm] = useState(emptyTaskForm);

  const loadTasks = useCallback(async (signal) => {
    setLoading(true);
    try {
      const response = await getTasks(signal);
      setTasks(response);
      setError('');
    } catch (requestError) {
      if (requestError.name !== 'AbortError') {
        setError(`Could not load tasks from the API. ${requestError.message}`);
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadTasks(controller.signal);
    return () => controller.abort();
  }, [loadTasks]);

  const filteredTasks = useMemo(() => tasks.filter((task) => {
    const matchesSearch = `${task.name} ${task.project} ${task.assignee}`.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All statuses' || task.status === statusFilter;
    return matchesSearch && matchesStatus;
  }), [tasks, search, statusFilter]);

  const inProgressCount = tasks.filter((task) => task.status === 'In progress').length;
  const completedCount = tasks.filter((task) => task.status === 'Completed').length;
  const averageProgress = tasks.length
    ? Math.round(tasks.reduce((total, task) => total + task.progress, 0) / tasks.length)
    : 0;
  const statusCounts = taskStatuses.map((status) => ({
    status,
    count: tasks.filter((task) => task.status === status).length,
  }));
  const teamMembers = [...new Map(tasks.map((task) => [task.assignee, task.assignee])).values()];

  const openCreateDialog = () => {
    setEditingTask(null);
    setForm(emptyTaskForm);
    setDialogOpen(true);
  };

  const openEditDialog = (task) => {
    setEditingTask(task);
    setForm({
      name: task.name,
      project: task.project,
      assignee: task.assignee,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
      status: task.status,
      progress: task.progress,
    });
    setDialogOpen(true);
  };

  const saveTask = async (event) => {
    event.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      progress: Number(form.progress),
      dueDate: form.dueDate ? `${form.dueDate}T00:00:00Z` : null,
    };
    try {
      if (editingTask) {
        await updateTask(editingTask.id, payload);
      } else {
        await createTask(payload);
      }
      setDialogOpen(false);
      await loadTasks();
    } catch (requestError) {
      setError(`Could not save the task. ${requestError.message}`);
    } finally {
      setSaving(false);
    }
  };

  const confirmDeleteTask = async () => {
    if (!taskToDelete) return;
    setSaving(true);
    try {
      await deleteTask(taskToDelete.id);
      setTaskToDelete(null);
      await loadTasks();
    } catch (requestError) {
      setError(`Could not delete the task. ${requestError.message}`);
    } finally {
      setSaving(false);
    }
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
          <Sidebar taskCount={tasks.length} teamCount={teamMembers.length} />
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
                slotProps={{
                  input: {
                    startAdornment: <InputAdornment position="start"><SearchRounded fontSize="small" /></InputAdornment>,
                  },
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
            {error && (
              <Alert
                severity="error"
                action={<Button color="inherit" size="small" onClick={() => loadTasks()}>Retry</Button>}
                sx={{ mb: 2 }}
              >
                {error}
              </Alert>
            )}
            <Stack className="page-heading" direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' } }} spacing={2}>
              <Box>
                <Typography variant="h4">Good morning, Jordan</Typography>
                <Typography color="text.secondary" sx={{ mt: 0.75 }}>Here&apos;s what&apos;s happening with your team today.</Typography>
              </Box>
              <Button variant="contained" startIcon={<AddRounded />} onClick={openCreateDialog} disableElevation>
                New task
              </Button>
            </Stack>

            <Box className="stats-grid">
              <StatCard title="Total tasks" value={tasks.length} note="Across all projects" icon={<TaskAltRounded />} tone="indigo" />
              <StatCard title="In progress" value={inProgressCount} note="Currently being worked on" icon={<PendingActionsRounded />} tone="amber" />
              <StatCard title="Completed" value={completedCount} note="Marked as completed" icon={<CheckCircleRounded />} tone="green" />
              <StatCard title="Average progress" value={`${averageProgress}%`} note="Average across all tasks" icon={<TrendingUpRounded />} tone="purple" />
            </Box>

            <Paper className="tasks-panel" elevation={0}>
              <Stack className="panel-heading" direction={{ xs: 'column', sm: 'row' }} sx={{ alignItems: { xs: 'stretch', sm: 'center' }, justifyContent: 'space-between' }} spacing={2}>
                <Box>
                  <Typography variant="h6">Recent tasks</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>Live tasks from your workspace.</Typography>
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
                  <Button className="view-all-button" startIcon={<RefreshRounded />} onClick={() => loadTasks()} disabled={loading}>
                    Refresh
                  </Button>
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
                      <th aria-label="Task actions" />
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan="6" className="empty-state"><CircularProgress size={22} /></td></tr>
                    ) : filteredTasks.map((task) => (
                      <tr key={task.id}>
                        <td>
                          <Typography className="task-name">{task.name}</Typography>
                          <Typography className="task-project">{task.project}</Typography>
                        </td>
                        <td>
                          <Stack direction="row" sx={{ alignItems: 'center' }} spacing={1}>
                            <Avatar className="assignee-avatar" sx={{ bgcolor: avatarColor(task.id) }}>{initials(task.assignee)}</Avatar>
                            <Typography className="assignee-name">{task.assignee}</Typography>
                          </Stack>
                        </td>
                        <td>
                          <Stack direction="row" sx={{ alignItems: 'center' }} spacing={0.75} className="due-date">
                            <AccessTimeRounded fontSize="small" />{formatDueDate(task.dueDate)}
                          </Stack>
                        </td>
                        <td>
                          <Chip label={task.status} size="small" sx={{ ...getStatusStyle(task.status), fontWeight: 600, borderRadius: 1.5 }} />
                        </td>
                        <td>
                          <Stack direction="row" sx={{ alignItems: 'center' }} spacing={1.25} className="progress-cell">
                            <LinearProgress
                              variant="determinate"
                              value={task.progress}
                              sx={{ width: 76, height: 6, borderRadius: 5, bgcolor: '#edf0f5', '& .MuiLinearProgress-bar': { borderRadius: 5 } }}
                            />
                            <Typography variant="caption" color="text.secondary">{task.progress}%</Typography>
                          </Stack>
                        </td>
                        <td>
                          <Stack direction="row" spacing={0.25}>
                            <Tooltip title="Edit task">
                              <IconButton aria-label={`Edit ${task.name}`} size="small" onClick={() => openEditDialog(task)}>
                                <EditOutlined fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete task">
                              <IconButton aria-label={`Delete ${task.name}`} size="small" color="error" onClick={() => setTaskToDelete(task)}>
                                <DeleteOutlineRounded fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </td>
                      </tr>
                    ))}
                    {!loading && filteredTasks.length === 0 && (
                      <tr><td colSpan="6" className="empty-state">{tasks.length === 0 ? 'No tasks yet. Create a task to get started.' : 'No tasks match your search.'}</td></tr>
                    )}
                  </tbody>
                </Box>
              </Box>
              <Box className="table-footer">
                <Typography variant="body2" color="text.secondary">{loading ? 'Loading tasks…' : `Showing ${filteredTasks.length} of ${tasks.length} tasks`}</Typography>
              </Box>
            </Paper>

            <Box className="bottom-grid">
              <Paper className="bottom-card" elevation={0}>
                <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box>
                    <Typography variant="subtitle1" fontWeight={650}>Task status</Typography>
                    <Typography variant="body2" color="text.secondary">Current task distribution</Typography>
                  </Box>
                  <Chip label={`${tasks.length} total`} size="small" variant="outlined" />
                </Stack>
                <Box className="task-status-chart" aria-label="Task counts by status">
                  {statusCounts.map(({ status, count }) => (
                    <Stack key={status} direction="row" sx={{ alignItems: 'center' }} spacing={1.5} className="status-chart-row">
                      <Typography variant="caption">{status}</Typography>
                      <LinearProgress
                        variant="determinate"
                        value={tasks.length ? (count / tasks.length) * 100 : 0}
                        sx={{ flexGrow: 1, height: 7, borderRadius: 5, bgcolor: '#edf0f5', '& .MuiLinearProgress-bar': { borderRadius: 5, ...getStatusStyle(status) } }}
                      />
                      <Typography variant="caption" color="text.secondary">{count}</Typography>
                    </Stack>
                  ))}
                </Box>
              </Paper>
              <Paper className="bottom-card team-card" elevation={0}>
                <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="subtitle1" fontWeight={650}>Your team</Typography>
                    <Typography variant="body2" color="text.secondary">{teamMembers.length} assignees on current tasks</Typography>
                  </Box>
                  <Typography variant="caption" color="text.secondary">{tasks.length} tasks</Typography>
                </Stack>
                <Stack direction="row" className="team-avatars">
                  {teamMembers.slice(0, 6).map((assignee, index) => (
                    <Tooltip title={assignee} key={assignee}>
                      <Avatar sx={{ bgcolor: avatarColors[index % avatarColors.length] }}>{initials(assignee)}</Avatar>
                    </Tooltip>
                  ))}
                  {teamMembers.length > 6 && <Avatar className="more-members">+{teamMembers.length - 6}</Avatar>}
                </Stack>
              </Paper>
            </Box>
          </Box>
        </Box>

        <Dialog open={dialogOpen} onClose={() => !saving && setDialogOpen(false)} fullWidth maxWidth="sm">
          <Box component="form" onSubmit={saveTask}>
            <DialogTitle>{editingTask ? 'Edit task' : 'Create a task'}</DialogTitle>
            <DialogContent>
              <Stack spacing={2} sx={{ mt: 1 }}>
                <TextField
                  autoFocus
                  fullWidth
                  required
                  label="Task name"
                  slotProps={{ htmlInput: { maxLength: 200 } }}
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                />
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <TextField
                    fullWidth
                    required
                    label="Project"
                    slotProps={{ htmlInput: { maxLength: 100 } }}
                    value={form.project}
                    onChange={(event) => setForm({ ...form, project: event.target.value })}
                  />
                  <TextField
                    fullWidth
                    required
                    label="Assignee"
                    slotProps={{ htmlInput: { maxLength: 100 } }}
                    value={form.assignee}
                    onChange={(event) => setForm({ ...form, assignee: event.target.value })}
                  />
                </Stack>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <TextField
                    fullWidth
                    select
                    label="Status"
                    value={form.status}
                    onChange={(event) => setForm({ ...form, status: event.target.value })}
                  >
                    {taskStatuses.map((status) => <MenuItem key={status} value={status}>{status}</MenuItem>)}
                  </TextField>
                  <TextField
                    fullWidth
                    type="date"
                    label="Due date"
                    slotProps={{ inputLabel: { shrink: true } }}
                    value={form.dueDate}
                    onChange={(event) => setForm({ ...form, dueDate: event.target.value })}
                  />
                  <TextField
                    fullWidth
                    type="number"
                    label="Progress (%)"
                    slotProps={{ htmlInput: { min: 0, max: 100 } }}
                    value={form.progress}
                    onChange={(event) => setForm({ ...form, progress: event.target.value })}
                  />
                </Stack>
              </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
              <Button onClick={() => setDialogOpen(false)} color="inherit" disabled={saving}>Cancel</Button>
              <Button type="submit" variant="contained" disableElevation disabled={saving}>
                {saving ? 'Saving…' : editingTask ? 'Save changes' : 'Create task'}
              </Button>
            </DialogActions>
          </Box>
        </Dialog>
        <Dialog open={Boolean(taskToDelete)} onClose={() => !saving && setTaskToDelete(null)} maxWidth="xs" fullWidth>
          <DialogTitle>Delete task?</DialogTitle>
          <DialogContent>
            <Typography color="text.secondary">
              This will permanently delete “{taskToDelete?.name}”.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setTaskToDelete(null)} color="inherit" disabled={saving}>Cancel</Button>
            <Button onClick={confirmDeleteTask} color="error" variant="contained" disableElevation disabled={saving}>
              {saving ? 'Deleting…' : 'Delete task'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </ThemeProvider>
  );
}

function initials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function avatarColor(id) {
  return avatarColors[id % avatarColors.length];
}

function formatDueDate(date) {
  if (!date) return 'No due date';
  const dateOnly = date.slice(0, 10);
  return new Date(`${dateOnly}T12:00:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

function getStatusStyle(status) {
  return statusStyles[status] || { color: '#667085', backgroundColor: '#f0f2f5' };
}

function Sidebar({ taskCount, teamCount }) {
  const navItems = [
    { label: 'Overview', icon: <DashboardRounded /> },
    { label: 'All tasks', icon: <TaskAltRounded />, count: taskCount },
    { label: 'Team', icon: <GroupsRounded />, count: teamCount },
  ];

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
      <Stack direction="row" sx={{ alignItems: 'center' }} spacing={1.25} className="sidebar-profile">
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
    <Stack direction="row" sx={{ alignItems: 'center' }} spacing={1.25} className="brand">
      <Box className="brand-mark"><TaskAltRounded /></Box>
      <Typography variant="h6" className="brand-name">Trackly</Typography>
    </Stack>
  );
}

function StatCard({ title, value, note, icon, tone }) {
  return (
    <Paper className="stat-card" elevation={0}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Typography variant="body2" color="text.secondary">{title}</Typography>
        <Box className={`stat-icon stat-icon-${tone}`}>{icon}</Box>
      </Stack>
      <Typography className="stat-value">{value}</Typography>
      <Typography className="stat-note">{note}</Typography>
    </Paper>
  );
}

export default App;
