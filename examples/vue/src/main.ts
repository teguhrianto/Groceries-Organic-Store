import { createApp } from "vue";
import { FreshceryPlugin } from "@freshcery/vue";
import App from "./App.vue";
import "@freshcery/tokens/tokens.css";
import "@freshcery/core/styles.css";
import "./style.css";

createApp(App).use(FreshceryPlugin).mount("#app");
