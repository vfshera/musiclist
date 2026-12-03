import type { User } from '../types/user'
import { fixtureDate } from './helpers'

export const users: User[] = [
  {
    id: 1,
    name: 'Tony Gregory',
    email: 'tony@tonyonthetrack.test',
    email_verified_at: fixtureDate(400),
    access: '0',
    created_at: fixtureDate(400),
    updated_at: fixtureDate(30),
  },
  {
    id: 2,
    name: 'Jane Doe',
    email: 'jane@example.test',
    email_verified_at: fixtureDate(200),
    access: '1',
    created_at: fixtureDate(200),
    updated_at: fixtureDate(10),
  },
]
