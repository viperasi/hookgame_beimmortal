export interface Sect {
  id: string
  name: string
  description: string
  level: number
  cultivation: number
  resources: {
    spiritStones: number
    herbs: number
    artifacts: number
  }
  disciples: number
  maxDisciples: number
  techniques: string[]
  requirements: {
    level: number
    cultivation: number
  }
  benefits: {
    cultivationSpeed: number
    resourceGain: number
    experienceGain: number
  }
}

export const SECTS: Sect[] = [
  {
    id: 'taixu',
    name: '太虚门',
    description: '以修炼太虚之力为主，擅长空间法术',
    level: 1,
    cultivation: 0,
    resources: {
      spiritStones: 1000,
      herbs: 500,
      artifacts: 100
    },
    disciples: 0,
    maxDisciples: 100,
    techniques: ['太虚遁法', '虚空斩', '空间禁锢'],
    requirements: {
      level: 1,
      cultivation: 0
    },
    benefits: {
      cultivationSpeed: 1.2,
      resourceGain: 1.1,
      experienceGain: 1.15
    }
  },
  {
    id: 'xuanwu',
    name: '玄武门',
    description: '以防御见长，修炼玄武之力',
    level: 1,
    cultivation: 0,
    resources: {
      spiritStones: 1000,
      herbs: 500,
      artifacts: 100
    },
    disciples: 0,
    maxDisciples: 100,
    techniques: ['玄武护盾', '玄冰护体', '玄武真身'],
    requirements: {
      level: 1,
      cultivation: 0
    },
    benefits: {
      cultivationSpeed: 1.1,
      resourceGain: 1.2,
      experienceGain: 1.1
    }
  },
  {
    id: 'qingyun',
    name: '青云门',
    description: '以剑修为主，修炼青云剑诀',
    level: 1,
    cultivation: 0,
    resources: {
      spiritStones: 1000,
      herbs: 500,
      artifacts: 100
    },
    disciples: 0,
    maxDisciples: 100,
    techniques: ['青云剑诀', '御剑术', '剑气纵横'],
    requirements: {
      level: 1,
      cultivation: 0
    },
    benefits: {
      cultivationSpeed: 1.15,
      resourceGain: 1.1,
      experienceGain: 1.2
    }
  }
] 