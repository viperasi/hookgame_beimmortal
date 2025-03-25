export enum FiveElements {
  Jin = '金', // 金
  Mu = '木',  // 木
  Shui = '水', // 水
  Huo = '火',  // 火
  Tu = '土'    // 土
}

// 五行相生关系
export const generatingRelationship = {
  [FiveElements.Mu]: FiveElements.Huo,   // 木生火
  [FiveElements.Huo]: FiveElements.Tu,   // 火生土
  [FiveElements.Tu]: FiveElements.Jin,   // 土生金
  [FiveElements.Jin]: FiveElements.Shui, // 金生水
  [FiveElements.Shui]: FiveElements.Mu   // 水生木
}

// 五行相克关系
export const overcomingRelationship = {
  [FiveElements.Mu]: FiveElements.Tu,    // 木克土
  [FiveElements.Tu]: FiveElements.Shui,  // 土克水
  [FiveElements.Shui]: FiveElements.Huo, // 水克火
  [FiveElements.Huo]: FiveElements.Jin,  // 火克金
  [FiveElements.Jin]: FiveElements.Mu    // 金克木
}

// 五行对应颜色
export const elementColors = {
  [FiveElements.Mu]: '#4CAF50',   // 青色/绿色
  [FiveElements.Huo]: '#F44336',  // 赤色/红色
  [FiveElements.Tu]: '#FFC107',   // 黄色
  [FiveElements.Jin]: '#E0E0E0',  // 白色
  [FiveElements.Shui]: '#2196F3'  // 黑色/蓝色(为了UI好看用蓝色)
} 