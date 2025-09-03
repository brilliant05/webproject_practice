// import './assets/main.css'

import { Dialog } from 'vant';
import 'vant/es/dialog/style';
import 'vant/es/notify/style';
import { createApp } from 'vue';
import api from './api';
import App from './App.vue';
import router from './router';

router.beforeEach((to, from) => {
  const token=localStorage.getItem('h5_token')
  if(!token && to.path !== '/login'){
    return '/login'
  }else if(token && to.path === '/login'){
    return '/'
  }else{
    return true
  }
  
})

const app = createApp(App)
app.config.globalProperties.$api = api
app.use(Dialog)
app.use(router)

app.mount('#app')
