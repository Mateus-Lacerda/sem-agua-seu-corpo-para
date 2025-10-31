import api from './Api';

import User from '../models/User';

export async function login(username: string, password: string) : Promise<User> {
  try {
        const response = await api.post('/auth', {
            username,
            password
        });
        return User.fromJSON(response.data);
  } catch (error) {
    return error;
  }
}
