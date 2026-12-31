import Vue from 'vue'
import Router from 'vue-router'

import Home from '@/modules/home/router'
import Space from '@/modules/space/router'
import Report from '@/modules/report/router'
import Mortuary from '@/modules/mortuary/router'
import User from '@/modules/user/router'
import Prayer from '@/modules/prayer/router'
import Points from '@/modules/points/router'
import store from '@/store';
import config_server from '@/config/config';

Vue.use(Router)

const router = new Router({
  saveScrollPosition: true,
  transitionOnLoad: true,
  hashbang: false,
  history: true,
  mode: 'history', //'hash'则一切正常
  routes: [
    // App 打开的是根路径（capacitor://localhost/），没有这条会匹配不到路由导致白屏
    {path: '/', redirect: '/home'},
    ...Home,
    ...Space,
    ...Report,
    ...Mortuary,
    ...User,
    ...Prayer,
    ...Points
  ]
})

router.beforeEach((to, from, next) => {
  // 仅开发环境允许用固定样例预览原祭拜/祈福组件，不放开真实馆或生产登录。
  if (process.env.NODE_ENV === 'development' && to.path === '/space/sacrifice/preview') {
    next();
    return;
  }
  if (process.env.NODE_ENV === 'development' && to.path === '/prayer/preview') {
    next();
    return;
  }
  if(to.query.app_id){
      window.app_id = to.query.app_id;
  }
  let key = getLocalTokenKey();
  let comm = getRequestParam()
  if (to.query && to.query.plat){
    comm.plat = to.query.plat
    $axios.defaults.params = comm;//重新修改全局联网配置
    localStorage.setItem(key, JSON.stringify(comm));
  }

  // 登录/注册页、协议文档页不需要拦截（隐私政策/用户协议为公开文档，未登录也要能查看）
  const whiteList = ['/login', '/register', '/webdoc']
  if (whiteList.indexOf(to.path) !== -1) {
    next();
    return;
  }

  // URL 上直接带 token：写入本地后拉取用户信息（后端回调 / 调试常用）
  if (to.query.token) {
    comm.token = to.query.token
    $axios.defaults.params = comm;
    localStorage.setItem(key, JSON.stringify(comm));
    store.dispatch('userStore/fetchMyInfo', {token: to.query.token})
      .then(() => next())
      .catch(() => next({path: '/login', query: {redirect: to.fullPath}}));
    return;
  }

  // URL 上直接带 uid：用 ?uid= 调试登录（代码保留，正式包由配置隐藏）
  if (config_server.showUidDebugLogin && to.query.uid) {
    store.dispatch('userStore/loginWithUid', {uid: to.query.uid})
      .then(() => next())
      .catch(() => next({path: '/login', query: {redirect: to.fullPath}}));
    return;
  }

  // 已持有 token 但还没拿到用户信息：补拉一次
  let user = store.getters['userStore/user']
  if (comm.token && !user) {
    store.dispatch('userStore/fetchMyInfo', {token: comm.token})
      .then(() => next())
      .catch(() => next({path: '/login'}));
    return;
  }

  // 没有任何登录信息：跳到登录/注册页，并记录来源以便登录后跳回
  if (!comm.token && !user) {
    next({path: '/login', query: {redirect: to.fullPath}});
    return;
  }

  next();
})

export default router;


