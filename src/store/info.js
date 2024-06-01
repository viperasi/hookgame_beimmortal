import { defineStore } from "pinia";

// 当前选择用户信息
export const useInfoStore = defineStore("info", {
    state: () => ({
        name: "info",
        info: {},
    }),
    persist: {
        enabled: true,
        strategies: [
            {
                key: 'info',
                storage: localStorage,
                paths: ['info']
            },
        ],
    },
});