import { defineStore } from "pinia";

// 当前生就系统信息
export const useArchievementStore = defineStore("archievement", {
    state: () => ({
        name: "archievement",
        total: 0,
        skill: [],
        master: [],
        item: [],
        monster: [],
        pet: []
    }),
    persist: {
        enabled: true,
        strategies: [
            {
                key: 'archievement',
                storage: localStorage,
                paths: ['archievement']
            },
        ],
    },
});