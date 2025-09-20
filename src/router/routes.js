const gameRoutes = [
    {
        path: '/shop',
        name: 'Shop',
        component: () => import('../pages/shop.vue'),
        meta: {
            title: '商店',
            icon: 'mdi-folder'
        }
    },
    {
        path: '/warehouse',
        name: 'Warehouse',
        component: () => import('../pages/test.vue'),
        meta: {
            title: '仓库',
            icon: 'mdi-folder'
        }
    },
    {
        path: '/personal',
        name: 'Personal',
        meta: {
            title: '个人'
        },
        children: [
            {
                path: '/personal/fight',
                name: 'Fight',
                component: () => import('../pages/test.vue'),
                meta: {
                    title: '战斗',
                    icon: 'mdi-folder'
                }
            },
            {
                path: '/personal/fight',
                name: 'Body',
                component: () => import('../pages/test.vue'),
                meta: {
                    title: '体修',
                    icon: 'mdi-folder'
                }
            },
            {
                path: '/personal/fight',
                name: 'Mind',
                component: () => import('../pages/test.vue'),
                meta: {
                    title: '气修',
                    icon: 'mdi-folder'
                }
            },
            {
                path: '/personal/fight',
                name: 'Spirit',
                component: () => import('../pages/test.vue'),
                meta: {
                    title: '内力',
                    icon: 'mdi-folder'
                }
            },
            {
                path: '/personal/fight',
                name: 'Life',
                component: () => import('../pages/test.vue'),
                meta: {
                    title: '生命',
                    icon: 'mdi-folder'
                }
            },
            {
                path: '/personal/fight',
                name: 'Gongfa',
                component: () => import('../pages/test.vue'),
                meta: {
                    title: '功法',
                    icon: 'mdi-folder'
                }
            },
            {
                path: '/personal/fight',
                name: 'Artifact',
                component: () => import('../pages/test.vue'),
                meta: {
                    title: '神器',
                    icon: 'mdi-folder'
                }
            },
            {
                path: '/personal/fight',
                name: 'Evil',
                component: () => import('../pages/test.vue'),
                meta: {
                    title: '善恶',
                    icon: 'mdi-folder'
                }
            }
        ]
    },
    {
        path: '/garden',
        name: 'Garden',
        meta: {
            title: '家园'
        },
        children: [
            {
                path: '/garden/zhongzhu',
                name: 'Plant',
                component: () => import('../pages/test.vue'),
                meta: {
                    title: '种植',
                    icon: 'mdi-folder'
                }
            },
            {
                path: '/garden/menpai',
                name: 'Menpai',
                component: () => import('../pages/test.vue'),
                meta: {
                    title: '门派',
                    icon: 'mdi-folder'
                }
            }
        ]
    },
    {
        path: '/life',
        name: 'Life',
        meta: {
            title: '生活'
        },
        children: [
            {
                path: '/life/chuangshi',
                name: 'Chuangshi',
                component: () => import('../pages/test.vue'),
                meta: {
                    title: '伐木',
                    icon: 'mdi-folder'
                }
            },
            {
                path: '/life/diaofa',
                name: 'Diaofa',
                component: () => import('../pages/test.vue'),
                meta: {
                    title: '钓鱼',
                    icon: 'mdi-folder'
                }
            },
            {
                path: '/life/shenghuo',
                name: 'Shenghuo',
                component: () => import('../pages/test.vue'),
                meta: {
                    title: '生火',
                    icon: 'mdi-folder'
                }
            },
            {
                path: '/life/pengcai',
                name: 'Pengcai',
                component: () => import('../pages/test.vue'),
                meta: {
                    title: '烹饪',
                    icon: 'mdi-folder'
                }
            },
            {
                path: '/life/caimin',
                name: 'Caimin',
                component: () => import('../pages/test.vue'),
                meta: {
                    title: '采矿',
                    icon: 'mdi-folder'
                }
            },
            {
                path: '/life/zhiling',
                name: 'Zhiling',
                component: () => import('../pages/test.vue'),
                meta: {
                    title: '锻造',
                    icon: 'mdi-folder'
                }
            },
            {
                path: '/life/lianshi',
                name: 'Lianshi',
                component: () => import('../pages/test.vue'),
                meta: {
                    title: '炼器',
                    icon: 'mdi-folder'
                }
            },
            {
                path: '/life/lianda',
                name: 'Lianda',
                component: () => import('../pages/test.vue'),
                meta: {
                    title: '炼丹',
                    icon: 'mdi-folder'
                }
            },
            {
                path: '/life/shenshou',
                name: 'Shenshou',
                component: () => import('../components/BeastInterface.tsx'),
                meta: {
                    title: '神兽',
                    icon: 'mdi-folder'
                }
            }
        ]
    },
    {
        path: '/other',
        name: 'Other',
        meta: {
            title: '其他'
        },
        children: [
            {
                path: '/other/archievement',
                name: 'Archievement',
                component: () => import('../pages/test.vue'),
                meta: {
                    title: '成就',
                    icon: 'mdi-folder'
                }
            },
            {
                path: '/other/quest',
                name: 'Quest',
                component: () => import('../pages/test.vue'),
                meta: {
                    title: '任务',
                    icon: 'mdi-folder'
                }
            },
            {
                path: '/other/data',
                name: 'Data',
                component: () => import('../pages/test.vue'),
                meta: {
                    title: '数据',
                    icon: 'mdi-folder'
                }
            },
            {
                path: '/other/setting',
                name: 'Setting',
                component: () => import('../pages/test.vue'),
                meta: {
                    title: '设置',
                    icon: 'mdi-folder'
                }
            }
        ]
    },
    {
        path: '#',
        name: 'Social',
        meta: {
            title: '社交'
        },
        children: [
            {  
                path: 'http://baidu.com',
                name: '百科',
                meta: {
                    title: '百科',
                    icon: 'mdi-folder',
                    target: '_blank'
                }
            },
            {
                path: 'http://zhihu.com',
                name: 'Discord',
                meta: {
                    title: 'Discord',
                    target: '_blank',
                    icon: 'mdi-folder'
                }
            },
            {
                path: 'http://weibo.com',
                name: '微博',
                meta: {
                    title: '微博',
                    target: '_blank',
                    icon: 'mdi-folder'
                }
            },
            {
                path: 'http://bilibili.com',
                name: 'Bilibili',
                meta: {
                    title: 'Bilibili',
                    target: '_blank',
                    icon: 'mdi-folder'
                }
            },
        ]
    }
]

export default gameRoutes;