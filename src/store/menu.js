import { defineStore } from "pinia";

// 当前菜单信息
export const useMenuStore = defineStore("menu", {
    state: () => ({
        name: "menu",
        items: [],
    }),
    persist: {
        enabled: true,
        strategies: [
            {
                key: 'menu',
                storage: localStorage,
                paths: ['menu']
            },
        ],
    },
});