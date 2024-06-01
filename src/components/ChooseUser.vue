<script setup>
import { useRoute, useRouter } from 'vue-router'
import { useInfoStore } from '@/store/info'

const router = useRouter()
const route = useRoute()

const infoStore = useInfoStore()

const savedSlot = 8;

const items = [
  { title: "导入存档", divider: true, icon: "", color: "" },
  { title: "下载存档", divider: false, icon: "", color: "" },
  { title: "导出存档", divider: true, icon: "", color: "" },
  { title: "删除本地存档", divider: false, icon: "", color: "red" },
];

function toMain() {
  infoStore.info = {
    name: '必永生'
  }
  router.push("/warehouse");
}
</script>
<template>
  <div class="flex-col">
    <span class="text_1">君欲魂穿何处?</span>
    <div class="group_1 flex-col">
      <div class="box_2 flex-row justify-between">
        <span class="text_2">#1</span>
        <v-menu location="left">
          <template v-slot:activator="{ props }">
            <v-icon class="label_1" icon="mdi-cog" v-bind="props"></v-icon>
          </template>

          <v-list>
            <template v-for="(item, index) in items" :key="index">
              <v-list-item>
                <v-list-item-title :style="`color: ${item.color};`">{{ item.title }}</v-list-item-title>
              </v-list-item>
              <v-divider v-if="item.divider"></v-divider>
            </template>
          </v-list>
        </v-menu>
      </div>
      <div class="box_3 flex-col" @click="toMain">
        <div class="group_2 flex-row">
          <div class="box_4 flex-col"></div>
          <span class="text_3">必永生</span>
          <div class="text-wrapper_1 flex-col justify-between">
            <span class="text_4">练气一层</span>
            <span class="text_5">5,000,000灵石</span>
          </div>
        </div>
        <div class="text-wrapper_2 flex-row justify-between">
          <span class="text_6">打铁&nbsp;2&nbsp;秒</span>
          <span class="text_7">最后保存:&nbsp;2024-05-24&nbsp;12:20:34</span>
        </div>
      </div>
    </div>
    <div class="group_3 flex-col">
      <div class="group_4 flex-row justify-between">
        <span class="text_8">#2</span>
        <v-menu location="left">
          <template v-slot:activator="{ props }">
            <v-icon class="label_1" icon="mdi-cog" v-bind="props"></v-icon>
          </template>

          <v-list>
            <template v-for="(item, index) in items" :key="index">
              <v-list-item>
                <v-list-item-title :style="`color: ${item.color};`">{{ item.title }}</v-list-item-title>
              </v-list-item>
              <v-divider v-if="item.divider"></v-divider>
            </template>
          </v-list>
        </v-menu>
      </div>
      <div class="text-wrapper_3 flex-col">
        <span class="text_9">点击创建角色</span>
      </div>
    </div>
  </div>
</template>
<style scoped>
.v-toolbar__content {
  height: 29px !important;
}

.text_1 {
  width: 413px;
  height: 77px;
  overflow-wrap: break-word;
  color: rgba(231, 220, 204, 1);
  font-size: 64px;
  font-family: Alimama DaoLiTi-Regular;
  font-weight: normal;
  text-align: left;
  white-space: nowrap;
  line-height: 77px;
  margin: 32px 0 0 753px;
}

.group_1 {
  background-color: rgba(70, 104, 121, 1);
  border-radius: 5px;
  width: 800px;
  height: 164px;
  margin: 41px 0 0 560px;
}

.box_2 {
  width: 783px;
  height: 29px;
  margin: 7px 0 0 8px;
}

.text_2 {
  width: 23px;
  height: 29px;
  overflow-wrap: break-word;
  color: rgba(231, 220, 204, 1);
  font-size: 24px;
  font-family: Alimama DaoLiTi-Regular;
  font-weight: normal;
  text-align: left;
  white-space: nowrap;
  line-height: 29px;
}

.label_1 {
  width: 24px;
  height: 24px;
  margin-top: 5px;
}

.box_3 {
  box-shadow: 0px 4px 10px 0px rgba(0, 0, 0, 0.4);
  background-color: rgba(54, 75, 95, 1);
  border-radius: 5px;
  height: 104px;
  width: 783px;
  margin: 10px 0 14px 8px;
}

.group_2 {
  width: 759px;
  height: 40px;
  margin: 19px 0 0 12px;
}

.box_4 {
  background-color: rgba(216, 216, 216, 1);
  width: 40px;
  height: 40px;
}

.text_3 {
  width: 72px;
  height: 29px;
  overflow-wrap: break-word;
  color: rgba(231, 220, 204, 1);
  font-size: 24px;
  font-family: Alimama DaoLiTi-Regular;
  font-weight: normal;
  text-align: left;
  white-space: nowrap;
  line-height: 29px;
  margin: 6px 0 0 5px;
}

.text-wrapper_1 {
  width: 102px;
  height: 40px;
  margin-left: 540px;
}

.text_4 {
  width: 64px;
  height: 19px;
  overflow-wrap: break-word;
  color: rgba(231, 220, 204, 1);
  font-size: 16px;
  font-family: Alimama DaoLiTi-Regular;
  font-weight: normal;
  text-align: left;
  white-space: nowrap;
  line-height: 19px;
  margin-left: 38px;
}

.text_5 {
  width: 102px;
  height: 19px;
  overflow-wrap: break-word;
  color: rgba(144, 184, 184, 1);
  font-size: 16px;
  font-family: Alimama DaoLiTi-Regular;
  font-weight: normal;
  text-align: left;
  white-space: nowrap;
  line-height: 19px;
  margin-top: 2px;
}

.text-wrapper_2 {
  width: 759px;
  height: 21px;
  margin: 13px 0 11px 12px;
}

.text_6 {
  width: 58px;
  height: 17px;
  overflow-wrap: break-word;
  color: rgba(231, 220, 204, 1);
  font-size: 14px;
  font-family: Alimama DaoLiTi-Regular;
  font-weight: normal;
  text-align: left;
  white-space: nowrap;
  line-height: 17px;
}

.text_7 {
  width: 190px;
  height: 17px;
  overflow-wrap: break-word;
  color: rgba(231, 220, 204, 1);
  font-size: 14px;
  font-family: Alimama DaoLiTi-Regular;
  font-weight: normal;
  text-align: left;
  white-space: nowrap;
  line-height: 17px;
  margin-top: 4px;
}

.group_3 {
  background-color: rgba(70, 104, 121, 1);
  border-radius: 5px;
  width: 800px;
  height: 128px;
  margin: 26px 0 612px 560px;
}

.group_4 {
  width: 783px;
  height: 29px;
  margin: 7px 0 0 8px;
}

.text_8 {
  width: 28px;
  height: 29px;
  overflow-wrap: break-word;
  color: rgba(231, 220, 204, 1);
  font-size: 24px;
  font-family: Alimama DaoLiTi-Regular;
  font-weight: normal;
  text-align: left;
  white-space: nowrap;
  line-height: 29px;
}

.label_2 {
  width: 24px;
  height: 24px;
  margin-top: 5px;
}

.text-wrapper_3 {
  background-color: rgba(36, 44, 50, 1);
  border-radius: 5px;
  height: 66px;
  border: 3px solid rgba(232, 192, 147, 1);
  width: 783px;
  margin: 10px 0 16px 8px;
}

.text_9 {
  width: 144px;
  height: 29px;
  overflow-wrap: break-word;
  color: rgba(231, 220, 204, 1);
  font-size: 24px;
  font-family: Alimama DaoLiTi-Regular;
  font-weight: normal;
  text-align: left;
  white-space: nowrap;
  line-height: 29px;
  margin: 19px 0 0 28px;
}
</style>