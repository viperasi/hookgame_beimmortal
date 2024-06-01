import { defineStore } from "pinia";

// 保存的游戏数据
export const useSavedStore = defineStore("saved", {
    state: () => ({
        name: "saved",
        items: [],
    }),
    persist: {
        enabled: true,
        strategies: [
            {
                key: 'saved',
                storage: localStorage,
                paths: ['saved']
            },
        ],
    },
    getters: {},
    actions: {}
});