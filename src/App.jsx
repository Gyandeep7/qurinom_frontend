import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext.jsx';
import Login from './auth/Login.jsx';
import Register from './auth/Register.jsx';
import Dashboard from './boards/Dashboard.jsx';
import BoardView from './boards/BoardView.jsx';
import { AppBar, Box, Button, Container, Toolbar, Typography } from '@mui/material';

function PrivateRoute({ children }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

function Layout({ children }) {
  const { user, logout } = useAuth();
  return (
    <Box>
      <AppBar position="sticky" color="primary">
        <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="h6" component={Link} to="/" sx={{ color: 'inherit', textDecoration: 'none', fontWeight: 700 }}>
            Quarioum Tasks
          </Typography>
          <Box>
            {user ? (
              <>
                <Typography component="span" sx={{ mr: 2 }}>Hi, {user.name}</Typography>
                <Button variant="outlined" color="inherit" onClick={logout}>Logout</Button>
              </>
            ) : (
              <>
                <Button component={Link} to="/login" color="inherit" sx={{ mr: 1 }}>Login</Button>
                <Button component={Link} to="/register" color="inherit">Register</Button>
              </>
            )}
          </Box>
        </Toolbar>
      </AppBar>
      <Container sx={{ py: 2 }}>
        {children}
      </Container>
    </Box>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/board/:boardId" element={<PrivateRoute><BoardView /></PrivateRoute>} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </Layout>
    </AuthProvider>
  );
}


