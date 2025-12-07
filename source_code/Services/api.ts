export const api = {
    get: async (url: string) => {
        console.log(`GET ${url}`);
        return { data: [] };
    },
    post: async (url: string, data: any) => {
        console.log(`POST ${url}`, data);
        return { data: {} };
    },
    put: async (url: string, data: any) => {
        console.log(`PUT ${url}`, data);
        return { data: {} };
    },
    delete: async (url: string) => {
        console.log(`DELETE ${url}`);
        return { data: {} };
    }
};
