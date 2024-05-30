<script setup>
const items = [
  { title: "导入存档", divider: true, icon: "", color: "" },
  { title: "下载存档", divider: false, icon: "", color: "" },
  { title: "导出存档", divider: true, icon: "", color: "" },
  { title: "删除本地存档", divider: false, icon: "", color: "red" },
];
</script>
<template>
  <v-card class="mx-auto" style="margin-top: 10px" width="1000">
    <template v-slot:title>
      <span
        class="font-weight-black"
        style="font-size: 56px; display: block; text-align: center"
        >魂穿何处</span
      >
    </template>

    <v-list lines="three">
      <v-list-item>
        <v-card color="#385F73">
          <v-layout>
            <v-app-bar color="black">
              <v-toolbar-title>#1</v-toolbar-title>

              <v-spacer></v-spacer>

              <v-menu location="left">
                <template v-slot:activator="{ props }">
                  <v-btn icon="mdi-cog" v-bind="props"></v-btn>
                </template>

                <v-list>
                  <template v-for="(item, index) in items" :key="index">
                    <v-list-item>
                      <v-list-item-title :style="`color:${item.color}`">{{
                        item.title
                      }}</v-list-item-title>
                    </v-list-item>
                    <v-divider v-if="item.divider"></v-divider>
                  </template>
                </v-list>
              </v-menu>
            </v-app-bar>

            <v-main>
              <v-container>
                <v-card>
                  <v-card-title class="text-h5">
                    Unlimited music now
                  </v-card-title>

                  <v-card-subtitle>
                    Listen to your favorite artists and albums whenever and
                    wherever, online and offline.
                  </v-card-subtitle>

                  <v-card-actions>
                    <v-btn text="Listen Now" variant="text"></v-btn>
                  </v-card-actions>
                </v-card>
              </v-container>
            </v-main>
          </v-layout>
        </v-card>
      </v-list-item>
    </v-list>
  </v-card>
</template>
