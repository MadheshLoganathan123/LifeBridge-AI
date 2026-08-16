import { Router, Request, Response } from 'express';
import { User } from '../types';

const router = Router();

const syntheticUsers: User[] = [
  {
    id: 'usr-001',
    name: 'Dr. Maya Chen',
    email: 'maya.chen@stmarys.org',
    role: 'dispatcher',
    organization: "St. Mary's Emergency Network",
    token: 'jwt-mock-token-maya-dispatcher',
  },
  {
    id: 'usr-002',
    name: 'Dr. Rajesh Deshmukh',
    email: 'rajesh.deshmukh@apollo.org',
    role: 'blood_bank_coordinator',
    organization: 'Apollo Central Blood Bank',
    token: 'jwt-mock-token-rajesh-bloodbank',
  },
  {
    id: 'usr-003',
    name: 'Suresh Patil',
    email: 'suresh.patil@rapidresponse.in',
    role: 'courier_driver',
    organization: 'Rapid Response Medical Logistics',
    token: 'jwt-mock-token-suresh-courier',
  },
];

router.post('/register', (req: Request, res: Response) => {
  const { name, email, role, organization } = req.body;
  if (!name || !email) {
    res.status(400).json({ error: 'Name and email are required' });
    return;
  }

  const newUser: User = {
    id: `usr-${Date.now()}`,
    name,
    email,
    role: role || 'hospital_staff',
    organization: organization || 'Emergency Department',
    token: `jwt-token-${Date.now()}`,
  };
  syntheticUsers.push(newUser);

  res.status(201).json({
    message: 'User registered successfully',
    user: newUser,
    token: newUser.token,
  });
});

router.post('/login', (req: Request, res: Response) => {
  const { email } = req.body;
  const user = syntheticUsers.find((u) => u.email === email) || syntheticUsers[0];

  res.json({
    message: 'Authentication successful',
    user,
    token: user.token,
  });
});

router.post('/logout', (_req: Request, res: Response) => {
  res.json({ message: 'Logged out successfully' });
});

router.get('/me', (_req: Request, res: Response) => {
  res.json({ user: syntheticUsers[0] });
});

export default router;
