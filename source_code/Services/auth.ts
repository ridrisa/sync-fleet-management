import { User } from '../Entities/User';

export const authService = {
    login: async (credentials: any) => {
        console.log('Logging in', credentials);
        return { user: await User.me(), token: 'mock-token' };
    },
    logout: async () => {
        console.log('Logging out');
    },
    register: async (data: any) => {
        console.log('Registering', data);
        return { user: await User.me(), token: 'mock-token' };
    },
    getCurrentUser: async () => {
        return User.me();
    }
};
