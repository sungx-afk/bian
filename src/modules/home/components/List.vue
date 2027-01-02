<template>
  <div class="main-container">
    <!-- 引导页：首次进入且未登录时展示，用户主动点"进入"后才走微信授权 -->
    <!-- 内测包临时登录：连点引导页 logo 5 次触发 -->
    <div class="debug-login-mask" v-if="showDebugLogin">
      <div class="debug-login-box">
        <div class="debug-login-title">{{ $t('测试登录') }}</div>
        <input class="debug-login-input" v-model="debugUid" type="number" :placeholder="$t('请输入用户 ID')" />
        <div class="debug-login-btns">
          <span @click="showDebugLogin = false">{{ $t('取消') }}</span>
          <span class="primary" @click="submitDebugLogin">{{ $t('登录') }}</span>
        </div>
      </div>
    </div>
    <Guide v-if="showGuideFlag"
           :show-apple-login="appleLoginAvailable"
           :show-follow="!appleLoginAvailable"
           @enter="onGuideEnter"
           @apple-login="authApple"
           @debug-login="debugLogin" />
    <div class="mortuary-container" v-if="user && user.merchant_manager && user.merchant_id">
      <div class="name">{{user.merchant_name}} {{ $t('殡仪馆') }}</div>
      <div class="setting" @click="goMerchantSetting">
        {{ $t('后台管理') }}
      </div>
    </div>
    <!-- 游客模式提示条：游客仅可预览样例馆，祭拜/祈福/创建/我的等操作需要登录 -->
    <div class="guest-bar" v-if="isGuest">
      <span class="guest-tip">{{ $t('游客模式：仅可浏览样例馆') }}</span>
      <span class="guest-login" @click="goLogin">{{ $t('登录 / 注册') }}</span>
    </div>
    <!-- 语言切换：默认跟随系统，用户可在此手动切换 -->
    <div class="list-language"><language-selector /></div>
    <div class="container-top">
      <img src="~@/modules/images/index_header.jpg" class="header-image" />
      <div class="text-area">
        <div class="text">{{ $t('爱，永存') }}</div>
      </div>
    </div>
    <div class="container-bottom">
      <template v-if="list.length > 0 || visitedList.length > 0 || ((publicList.length > 0 || publicPrayerList.length > 0) && showPublic)">
        <div class="list" v-if="list.length > 0">
          <item v-for="item in list" :key="item.id" :item="item"
                :moreMenu="isSpaceCreator(item)"
                v-on:item-press="goSpaceDetail"
                v-on:menu-press="showMoreMenu">
          </item>
        </div>
        <div class="list" v-if="visitedList.length > 0 && showRecentVisited">
          <div class="list-header">
            <div class="title">{{ $t('最近浏览的纪念馆') }}</div>
            <i class="more iconfont icon-gengduo" @click="moreSpaceVisitedMenu"></i>
          </div>
          <item v-for="item in visitedList" :key="item.id" :item="item" :moreMenu="true"
                v-on:item-press="goSpaceDetail"
                v-on:menu-press="showMoreMenu">
          </item>
        </div>
        <div class="list" v-if="publicList.length > 0 && showPublic">
          <div class="list-header">
            <div class="title">{{ $t('样例纪念馆') }}</div>
            <div class="close" v-if="!isGuest" @click.stop="closePublicSpace"><i class="iconfont icon-guanbi1"></i></div>
          </div>
          <item v-for="item in publicList" :key="item.id" :item="item"
                v-on:item-press="goSpaceDetail">
          </item>
        </div>
        <div class="list" v-if="publicPrayerList.length > 0 && showPublic">
          <div class="list-header">
            <div class="title">{{ $t('样例祈福馆') }}</div>
          </div>
          <item v-for="item in publicPrayerList" :key="'prayer-' + item.id" :item="item"
                v-on:item-press="goSpaceDetail">
          </item>
        </div>
      </template>
      <template v-else>
        <div class="empty" v-if="listLoaded">
          <div class="text">
            <div class="note">
              {{ $t('走了的人只是去了另外一个世界，他/她依然在看着你，感受你的爱。') }}
            </div>
          </div>
          <div class="bottom-button">
            <van-button type="default" size="large" @click.tap="createSpace">{{ $t('为他/她创建纪念馆') }}</van-button>
          </div>
        </div>
      </template>
    </div>
    <div class="main-btn" :class="{'x-bottom':isIPhoneX}" @click="showMainMenu">
      <img class="main-btn-image" src="~@/modules/images/main_btn.png" />
    </div>
    <van-popup v-model="isShowMoreMenu" close-on-popstate>
      <div v-for="menu in menuList" :key="menu.id" @click.stop="moreMenuPressed(menu)" class="menu">{{ $t(menu.name) }}</div>
    </van-popup>
    <van-action-sheet
      v-model="showAction"
      :actions="$localizeActions(actions)"
      close-on-popstate
      close-on-click-action
      @select="onActionSelect"
      @click-overlay="onActionClose">
    </van-action-sheet>
    <van-dialog
      v-model="showDeleteDialog"
      closeOnClickOverlay
      show-cancel-button
      className='custom-delete-dialog'
      :confirmButtonText="$t('取消')"
      :cancelButtonText="$t('删除')"
      :beforeClose="beforeCloseHandler"
      @confirm="cancelDelete">
      <div class="delete-box">
        <div class="tip">{{ $t('删除纪念馆会导致纪念馆所有数据丢失，请谨慎操作。请输入下面的四位数字后进行删除。') }}</div>
        <div class="random">{{ randomStr }}</div>
        <div class="confirm-input">
          <van-password-input
            :value="confirmValue"
            :length="4"
            :mask="false"
            :error-info="$t(errorInfo)"
            :focused="showKeyboard"
            @focus="showKeyboard = true"
          />
        </div>
      </div>
    </van-dialog>
    <van-number-keyboard class="custom-number-keyboard"
      v-model="confirmValue"
      :show="showKeyboard"
      @blur="showKeyboard = false"/>
  </div>
</template>
<script>
  import { t } from '@/i18n'

  import LanguageSelector from '@/modules/widget/LanguageSelector'
  import {mapGetters,mapActions} from 'vuex';
  import {Link, getLastSpaceId, clearLastSpaceId} from '@/config/utils'
  import {setPendingBackgroundId} from '@/modules/space/components/sacrifice/pendingSpace'
  import constant from '@/config/constant'
  import config_server from '@/config/config'
  import Item from '@/modules/widget/space/Item'
  import PrayerApi from '@/modules/prayer/api'
  import Guide from '@/modules/widget/guide/Guide'  // 引导页组件
  import * as auth from '@/native/auth'             // 登录桥接（App 走 Apple 登录）

  import Vue from 'vue';
  import { Dialog, PasswordInput, NumberKeyboard } from 'vant';

  // 全局注册（与设置页 Setting.vue 一致）
  Vue.use(Dialog);
  Vue.use(PasswordInput);
  Vue.use(NumberKeyboard);

  import base64 from 'js-base64'

  var LoginState = {
    UNDO: 0,
    DOING: 1,
    DONE: 2,
  };

  export default{
    data(){
      return {
        list:[],
        memorialSpaces:[],
        prayerSpaces:[],
        visitedList:[],
        publicList:[],
        publicPrayerList:[],
        isShowMoreMenu:false,
        menuList:[],
        loginState:LoginState.UNDO,
        showAction:false,
        actions:[],
        needRefreshList:false,
        showPublic:false,
        showRecentVisited:true,
        listLoaded:false,
        merchant:null,
        showDeleteDialog:false,
        confirmValue:'',
        showKeyboard:false,
        errorInfo:'',
        randomStr:'',
        deleteTarget:null,
        showGuideFlag:false,   // 控制引导页显示（方案B：用 data 变量，不依赖 $refs）
        enteredLastSpace:false,// 本次是否已自动进入"最后访问的纪念馆"
        hasJumpIntent:false,   // 本次是否带有分享/移交/通知等指定跳转意图
        appleLoginAvailable:false, // iOS App 内且已装 Apple 登录插件时为 true
        showDebugLogin:false,      // 内测包临时登录弹层
        debugUid:'',
      }
    },
    components: {
      LanguageSelector,
      Item,
      Guide
    },
    computed:{
      ...mapGetters({
        user: 'userStore/user',
        expire:'userStore/expire',
        userSetting: 'userStore/userSetting',
        isGuest: 'userStore/isGuest'
      }),
      isIPhoneX(){
        return false
      },
    },
    watch:{
      user(newVal){
        // 退出登录/注销：user 被清空，重置为未登录态并清列表，
        // 否则 loginState 会残留 DONE，菜单判断误走已登录逻辑
        if (!newVal){
          this.loginState = LoginState.UNDO
          this.list = []
          this.memorialSpaces = []
          this.prayerSpaces = []
          this.visitedList = []
          return
        }
        this.userChanged()
      },
      expire(newVal,oldVal){
        if (newVal){
          this.tokenExpire()
        }
      },
      userSetting(){
        this.initShowPublic()
        if (this.showPublic){
          this.getSpacesPublic()
          this.getPublicPrayerSpaces()
        }
        this.initShowRecentVisited()
        if (this.showRecentVisited){
          this.getSpacesVisited()
        }
      }
    },
    methods:{
      ...mapActions({
        setUserSetting: 'userStore/setUserSetting',
        updateRequestParams:'userStore/updateRequestParams'
      }),
      initShowPublic(){
        // 游客始终展示公开馆（样例纪念馆 + 样例祈福馆）；游客没有 userSetting
        if (this.isGuest){
          this.showPublic = true
          return
        }
        let result = true
        if (!this.userSetting || this.userSetting && this.userSetting['public_space_close']){
          result = false
        }
        this.showPublic = result
      },
      // 最近浏览的纪念馆开关：setting 不存在或为 '0' 时显示，'1' 时隐藏
      initShowRecentVisited(){
        let result = true
        if (this.userSetting && this.userSetting['recent_visited_close'] === '1'){
          result = false
        }
        this.showRecentVisited = result
        if (!result){
          this.visitedList = []
        }
      },
      /**
       * 引导页"进入纪念馆"回调：用户主动触发 -> 走微信授权
       * Guide 内部已记录"本轮已展示"，再次 tryLogin 时不会重复弹出
       */
      onGuideEnter(){
        sessionStorage.setItem('GUIDE_SHOWN', '1')
        this.showGuideFlag = false
        this.$router.push('/login')
      },
      getSpaceList(){
        this.getSpacesPersonal()
        if (this.showPublic){
          this.getSpacesPublic()
          this.getPublicPrayerSpaces()
        }
      },
      getSpacesPersonal(){
        // 游客不请求"我的纪念馆/祈福馆"列表
        if (this.isGuest){
          return
        }
        // 共用一个馆列表：纪念馆（/spaces）与祈福馆（/prayer/spaces）合并展示，
        // 用 spaceKind 区分类型，点击后分别进入各自的祭拜页 / 祈福页。
        $API.home.getSpaceList((rsp)=>{
          const memorialList = (rsp || []).map(item => Object.assign({}, item, { spaceKind: item.spaceKind || 'MEMORIAL' }))
          this.mergeSpaceList(memorialList, this.prayerSpaces)
          this.listLoaded = true
        },(error)=>{
          console.log("error:",error)
          this.listLoaded = true
        })
        PrayerApi.listSpaces().then(rsp=>{
          this.prayerSpaces = (rsp || []).map(item => Object.assign({}, item, { spaceKind: 'PRAYER' }))
          this.mergeSpaceList(this.memorialSpaces, this.prayerSpaces)
        }).catch(error=>{
          console.log("prayer spaces error:",error)
        })
      },
      mergeSpaceList(memorialList, prayerList){
        this.memorialSpaces = memorialList || []
        this.prayerSpaces = prayerList || []
        const timeOf = (item) => {
          const raw = item.createDate || item.create_date || 0
          const n = new Date(raw).getTime()
          return isNaN(n) ? Number(raw) || 0 : n
        }
        this.list = this.memorialSpaces.concat(this.prayerSpaces).sort((a,b) => timeOf(b) - timeOf(a))
      },
      getSpacesPublic(){
        $API.home.getSpacesPublic({start:0,limit:6},(rsp)=>{
          this.publicList = rsp
        },(error)=>{
          console.log("error:",error)
        })
      },
      // 公开祈福馆（样例祈福馆）：与公开纪念馆一起展示给所有用户（含游客）
      getPublicPrayerSpaces(){
        PrayerApi.listPublicSpaces().then(rsp=>{
          this.publicPrayerList = (rsp || []).map(item => Object.assign({}, item, { spaceKind: 'PRAYER' }))
        }).catch(error=>{
          console.log("public prayer spaces error:",error)
        })
      },
      getSpacesVisited(){
        if (this.isGuest){
          this.visitedList = []
          return
        }
        if (!this.showRecentVisited){
          this.visitedList = []
          return
        }
        let that = this
        $API.home.getSpacesVisited({start:0,limit:3},(rsp)=>{
          that.visitedList = rsp.map(item=>{
            if (item){
              let o = item
              o.isVisited = true
              return o
            }
          })
        },error=>{
          console.log("error:",error)
        })
      },
      goPrayer(){
        if (this.requireLogin()) return
        this.isShowMoreMenu = false
        Link('/prayer', {picker: '1'})
      },
      // 游客态：需要账号的操作统一跳登录页，登录成功后回到当前页
      goLogin(){
        this.$router.push({path: '/login', query: {redirect: this.$route.fullPath}})
      },
      requireLogin(){
        if (!this.isGuest) return false
        this.goLogin()
        return true
      },
      createSpace(){
        if (this.requireLogin()) return
        this.actions = [{
          id:'kinsfolk',
          name:'为亲属创建',
        },{
          id:'friends',
          name:'为朋友/老师/同事创建',
        }]
        this.showAction = true
      },
      goSpaceDetail(item){
        // 祈福馆与纪念馆共用一个列表，但各自进入独立的祈福页 / 祭拜页
        if (item && item.spaceKind === 'PRAYER'){
          Link(`/prayer/${item.id}`)
          return
        }
        //this.tryHandleBgm(item)
        // 进馆前把列表项已带的主题信息(backgroundId)透传，供祭拜页首帧直接用，避免闪默认主题
        setPendingBackgroundId(item)
        Link(`/space/sacrifice/${item.id}`)
      },
      linkToSpaceDetail(spaceId,scene){
        let url = `/space/sacrifice/${spaceId}`
        if (scene){
          url = `${url}?scene=${scene}`
        }
        Link(url)
      },
      onActionSelect(item){
        this.showAction = false
        this.actions = []
        let menu = item.id
        if (menu === 'create_prayer'){
          this.goPrayer()
          return
        }
        if(menu == 'setting' || menu == 'order'){
          if(menu == 'setting'){
            Link(`/mortuary/setting`)
          }else if(menu == 'order'){
            Link(`/mortuary/order_list`)
          }
        }else{
          let type = 0
          if (menu === 'friends'){
            type = 1
          }else if(menu === 'public'){
            type = 2
          }

          Link(`/space/create?type=${type}`)
        }

      },
      onActionClose(){
        this.showAction = false
        this.actions = []
      },
      moreSpaceVisitedMenu(){
        this.menuList = [ {
          id:'clear_visited',
          name: '清空浏览记录',
        }]
        this.isShowMoreMenu = true
      },
      showMainMenu(){
        this.menuList = [ {
          id:'create',
          name: '创建纪念馆',
        },{
          id:'create_prayer',
          name: '创建祈福',
        }]
        // 云追悼会（讣告）属中文语境功能，非中文语言（ja/en/ko）下隐藏入口
        if (this.$isChineseLocale){
          this.menuList.push({
            id:'meeting',
            name: '云追悼会（讣告）',
          })
        }
        this.menuList.push({
          id:'user_center',
          name: '个人信息',
        })
        let appid = window.app_id || config_server.wechatAppId
        if(appid && appid == 'wx502b2e237549374c'){
          this.menuList.push({
            id:'create_order',
            name: '送祭品',
          })
          this.menuList.push({
            id:'my_order',
            name: '我的订单',
          })
        }



        if (config_server.supportFeedback){
          this.menuList.push({
            id:'feedback',
            name: '意见与反馈',
          })
        }
        if (this.user){
          let reportHandler = [101592]
          let flag = reportHandler.some(item=>item == this.user.id)
          if (flag){
            this.menuList.push({
              id:'report',
              name: '处理举报',
            })
          }
        }
        // if(this.merchant && this.merchant.id || (this.user && this.user.id == '107102')){
        //   this.menuList.push({
        //     id:'merchant_setting',
        //     name: '殡仪馆设置',
        //   })
        // }
        this.isShowMoreMenu = true
      },
      showMoreMenu(item){
        if (item.isVisited){
          this.menuList = [ {
            id:'delete_visited',
            name:'删除访问记录',
            data:item
          }]
        }else if (this.isPrayerSpace(item)){
          // 祈福馆独立的修改/删除入口，纪念馆管理菜单不变
          this.menuList = [ {
            id:'enter_prayer',
            name:'进入祈福',
            data:item
          },{
            id:'modify_prayer',
            name:'修改祈福对象',
            data:item
          },{
            id:'delete_prayer',
            name:'删除祈福对象',
            data:item
          }]
        }else if (this.isSpaceCreator(item)){
          this.menuList = [ {
            id:'modify_space',
            name:'修改纪念馆',
            data:item
          },{
            id:'delete_space',
            name:'删除纪念馆',
            data:item
          }]
        }
        this.isShowMoreMenu = true
      },
      isPrayerSpace(item){
        return !!(item && item.spaceKind === 'PRAYER')
      },
      isSpaceCreator(item){
        // 公开馆（type=2）没有设置/修改功能
        if (item && item.type === 2) return false
        return !!(this.user && item && item.creatorId != null && String(item.creatorId) === String(this.user.id))
      },
      moreMenuPressed(menu){
        this.isShowMoreMenu = false
        // 游客（以及未登录兜底）：菜单项都是需要账号的操作，统一跳登录页
        if (!this.user || this.isGuest){
          this.goLogin()
          return
        }
        switch (menu.id) {
          case 'create':
            this.createSpace()
            break
          case 'create_prayer':
            this.goPrayer()
            break
          case 'enter_prayer':
            this.goSpaceDetail(menu.data)
            break
          case 'modify_prayer':
            Link(`/prayer/${menu.data.id}`, {change: '1'})
            break
          case 'delete_prayer':
            this.deletePrayerSpace(menu.data)
            break
          case 'feedback':
            this.goFeedback()
            break
          case 'delete_visited':
            this.deleteSpaceVisited(menu.data)
            break
          case 'modify_space':
            Link(`/space/create?space_id=${menu.data.id}`)
            break
          case 'delete_space':
            this.deleteSpace(menu.data)
            break
          case 'clear_visited':
            this.clearSpaceVisited()
            break
          case 'meeting':
            this.goMeetingIntro()
            break
          case 'user_center':
            this.goUserCenter()
            break
          case 'report':
            this.goReportHandle()
            break
          case 'merchant_setting':
            this.goMerchantSetting()
            break
          case 'create_order':
            this.goNewOrder()
            break
          case 'my_order':
            this.goMyOrder()
            break




        }
      },
      goFeedback(){
        let url = 'https://support.qq.com/product/63016'
        window.open(url)
      },
      goMeetingIntro(){
        Link(`/meeting_intro`)
      },
      goUserCenter(){
        Link(`/user_center`)
      },
      goReportHandle(){
        Link(`/report_handle/list`)
      },
      deleteSpace(space){
        if (!space){
          return
        }
        //与设置页 Setting.vue 一致的交互：弹出四位随机数字校验后再删除
        let random = Math.floor(Math.random() * 9000) + 1000
        this.randomStr = random.toString()
        this.deleteTarget = space
        this.showDeleteDialog = true
        this.showKeyboard = true
      },
      deletePrayerSpace(item){
        if (!item || !item.id) return
        this.$dialog.confirm({
          title: this.$t('删除'),
          message: this.$t('删除当前祈福对象后不可恢复，确定删除吗？')
        }).then(() => {
          PrayerApi.deleteSpace(item.id).then(() => {
            this.prayerSpaces = this.prayerSpaces.filter(row => String(row.id) !== String(item.id))
            this.mergeSpaceList(this.memorialSpaces, this.prayerSpaces)
            this.$toast(this.$t('删除成功'))
          }).catch(() => {
            this.$toast(this.$t('删除失败，请稍后重试'))
          })
        }).catch(() => {})
      },
      resetDeleteInfo(){
        this.confirmValue = ''
        this.showKeyboard = false
        this.randomStr = ''
        this.errorInfo = ''
        this.deleteTarget = null
      },
      cancelDelete(){
        this.resetDeleteInfo()
      },
      beforeCloseHandler(action, done){
        if (action == 'confirm' || action == 'overlay'){
          this.resetDeleteInfo()
          done()
        }else{
          //判断是否匹配上了
          if (this.confirmValue != this.randomStr){
            this.errorInfo = '输入数字未匹配'
            done(false)
            return
          }
          let space = this.deleteTarget
          $API.space.deleteSpace({
            sid: space.id
          }, rsp=>{
            this.resetDeleteInfo()
            done()
            //复用现有事件：List 自身监听了该事件并会刷新列表，其他缓存页面（如祭拜页）也能同步感知
            eventHub.$emit(constant.EVENT_DELETE_SPACE_SUCCESS, space.id)
          }, error=>{
            this.$toast(t('删除失败，请稍后重试'))
            done(false)
          })
        }
      },
      deleteSpaceVisited(space){
        let that = this
        $API.home.deleteSpaceVisited({
          sid: space.id
        },rsp=>{
          let index = that.visitedList.findIndex(some=>{
            return space.id === some.id
          })
          if (index > -1){
            that.visitedList.splice(index,1)
          }
        }, error=>{
            this.$toast(t('删除失败，请稍后重试'))
        })
      },
      clearSpaceVisited(){
        let that = this
        $API.home.clearSpaceVisited(rsp=>{
            that.visitedList = []
          }, error=>{
            this.$toast(t('操作失败，请稍后重试'))
        })
      },
      closePublicSpace(){
        if (this.requireLogin()) return
        this.$dialog.confirm({
          message: t('确认关闭样例馆入口吗？')
        }).then(() => {
          this.setUserSetting({key:'public_space_close',value:'1'})
          this.showPublic = false
        }).catch(()=>{

        })
      },
      registerEvent(){
        eventHub.$on(constant.EVENT_CREATE_SPACE_SUCCESS,this.getSpaceList)
        eventHub.$on(constant.EVENT_MODIFY_SPACE_SUCCESS,this.getSpaceList)
        eventHub.$on(constant.EVENT_DELETE_SPACE_SUCCESS,this.getSpaceList)
        eventHub.$on(constant.EVENT_EXIT_SPACE_SUCCESS,this.getSpaceList)
        eventHub.$on(constant.EVENT_UPDATE_BGM_SUCCESS,this.updateSpaceBgm)
      },
      tryLogin(){
        if (this.loginState !== LoginState.UNDO){
          return
        }
        this.loginState = LoginState.DOING
        //先找本地有没有保存token
        let key = getLocalTokenKey();
        let param = localStorage.getItem(key);
        let token = ''
        do{
          if (param){
            param = JSON.parse(param)
            if (param.token){
              token = param.token
              break
            }
          }
        }while (0)

        //token存在，则直接获取信息
        if (token){
          this.fetchMyInfo(token)
        }else {
          // 未登录兜底：路由守卫正常会自动领取游客身份，这里失败时再尝试一次游客登录
          this.$store.dispatch('userStore/loginAsGuest')
            .then(() => { this.userChanged() })
            .catch(() => this.$router.push('/login'))
        }
      },
      fetchMyInfo(token){
        this.$store.dispatch('userStore/fetchMyInfo',{token}).then(() => {
          this.checkSwitchPage();
        })
      },
      // 临时登录：输入用户 ID 直接登录（后端 /user/sessions/uid）。
      // 注意：不能用 window.prompt，WKWebView 默认不弹 prompt，点了会毫无反应。
      // 仅用于 iOS 自签包/内测包验证功能，正式版走 Apple 登录与微信 OpenSDK。
      debugLogin(){
        // 正式包隐藏 UID 调试弹层；内测时在 config_server.showUidDebugLogin 打开
        if (!config_server.showUidDebugLogin) return
        this.debugUid = ''
        this.showDebugLogin = true
      },
      submitDebugLogin(){
        const uid = (this.debugUid || '').trim()
        if (!uid){
          return
        }
        this.showDebugLogin = false
        this.$store.dispatch('userStore/loginWithUid', {uid})
      },
      // iOS App：Sign in with Apple（审核 4.8）
      async authApple(){
        try {
          const res = await auth.loginByApple()
          this.$store.dispatch('userStore/loginWithApple', res)
        } catch (e) {
          console.log('apple login failed:', e)
          // 用户主动取消不打扰；其余情况给一次提示
          if (e && e.message && e.message.indexOf('不可用') > -1){
            this.$toast && this.$toast(t(e.message))
          }
        }
      },
      loginWithToken(token){
        this.fetchMyInfo(token)
      },
      loginWithUid(uid){
        console.log("===loginWithUid====");
        this.$store.dispatch('userStore/loginWithUid', {uid})
      },
      userChanged(){
        this.loginState = LoginState.DONE //完成登录
        this.initShowPublic()
        if (this.isGuest){
          // 游客模式：只展示公开馆（样例纪念馆 + 样例祈福馆），不请求"我的/最近浏览"
          this.list = []
          this.visitedList = []
          this.listLoaded = true
          if (this.showPublic){
            this.getSpacesPublic()
            this.getPublicPrayerSpaces()
          }
          return
        }
        this.dispatchWithQuery()
        this.getSpaceList()
        this.getSpacesVisited()
        // 自动进入"最后访问的纪念馆"暂时关闭：登录后停留在列表页，由用户自己点进馆
        // this.tryEnterLastSpace()
      },
      tokenExpire(){
        // token 过期：游客静默重领游客身份；正式账号 App 内走 Apple 重新登录，其余跳登录页
        if (this.isGuest){
          this.$store.dispatch('userStore/loginAsGuest')
            .then(() => { this.userChanged() })
            .catch(() => this.$router.push('/login'))
          return
        }
        if (this.appleLoginAvailable){
          this.authApple()
        }else {
          this.$router.push('/login')
        }
      },
      initLogin(){
        let query = this.$route.query

        this.query = query
        this.checkJumpIntent(query)
        if(query){
          if(query.app_id){
            window.app_id = query.app_id;
          }
          if (query.mchId){
            this.updateRequestParams({mchId: query.mchId})
          }
        }
        // 游客打开分享/加好友/移交/通知等带身份意图的深链：先登录，登录后回到本页由 dispatchWithQuery 处理
        if (this.isGuest && this.hasJumpIntent){
          this.$router.replace({path: '/login', query: {redirect: this.$route.fullPath}})
          return
        }
        // 已登录（例如刚从登录页登录后跳回 /list）：直接进入已登录流程并加载列表。
        // 不能只依赖 user watcher：组件创建时 store 里 user 就已存在，watcher 不会触发，
        // 会导致「登录后首页列表为空、菜单被误判为未登录而点不动」。
        if (this.user){
          this.userChanged()
          return
        }
        // 未登录：交由路由守卫 / 本地 token 处理
        this.tryLogin()
      },
      dispatchWithQuery(){
        if (this.query){
          let from = this.query.origin_from
          let spaceId = this.query.space_id
          let inviteUserId = this.query.invite_user_id
          let timestamp = this.query.timestamp
          let ticket = ''
          //如果是链接分享的
          if (this.query.copylink){
            let content = this.query.copylink
            content = content.replace(/-/g, '+').replace(/_/g, '/') // Convert '-' to '+', '_' to '/'
            content = base64.Base64.decode(content)
            let params = content.split('&')
            let query = {}
            for (let i = 0; i < params.length; i++) {
              let param = params[i].split('=')
              query[param[0]] = param[1]
            }

            from = query.origin_from
            spaceId = query.space_id
            inviteUserId = query.invite_user_id
            timestamp = query.timestamp
            ticket = query.ticket
          }
          //检查时效性
          let now = new Date().getTime()
          if (timestamp && now > parseInt(timestamp) + 2 * 24 * 60 * 60 * 1000){
            return
          }

          //分享、加好友、云追悼会、移交等指定跳转，优先于"最后访问的纪念馆"
          if (from === 'space_detail' || from === 'meeting' || from === 'add_friends' || from === 'transfer_space'){
            this.hasJumpIntent = true
          }

          if (from === 'space_detail'){
            if (inviteUserId != this.user.id){
              this.needRefreshList = true
            }
            this.linkToSpaceDetail(spaceId)
          }else if (from === 'meeting'){
            let scene = ''
            if (inviteUserId != this.user.id){
              this.needRefreshList = true
              scene = 'memorial_meeting'
            }
            this.linkToSpaceDetail(spaceId,scene)
          } else if(from === 'add_friends'){
            if (inviteUserId == this.user.id){ //如果链接是当前用户发起的，直接进入即可
              this.linkToSpaceDetail(spaceId)
            }else{
              this.addMemberToSpace(spaceId)
            }
          }else if(from === 'transfer_space'){
            if (inviteUserId == this.user.id){ //如果链接是当前用户发起的，直接进入即可
              this.linkToSpaceDetail(spaceId)
            }else{
              this.transferSpace(spaceId,ticket)
            }
          }
          this.query = '' //把query置空
        }
      },
      addMemberToSpace(spaceId){
        let userId = this.user.id
        $API.space.addFriend({
          sid:spaceId,
          userId:userId,
        }, rsp=>{
          this.needRefreshList = true
          this.linkToSpaceDetail(spaceId)
        })
      },
      transferSpace(spaceId,ticket){
        $API.space.transferSpaceWithTicket({
          sid:spaceId,
          ticket
        }, rsp=>{
          this.needRefreshList = true
          this.linkToSpaceDetail(spaceId)
        })
      },
      updateSpaceBgm(data){

        if (data){
          let index = this.list.findIndex(item=>item.id == data.spaceId)
          if (index > -1){
            if (!this.list[index].music){
              this.list[index].music = {}
            }
            this.list[index].music.key = data.bgmKey
            if (data.usedIndex !== undefined){
              this.list[index].music.usedIndex = data.usedIndex
            }
            if (data.selfUpload){
              this.list[index].music.selfUpload = data.selfUpload
            }
          }
        }
      },
      initMortuary(){
        if(this.$route.query.mortuary_id){
          let id = this.$route.query.mortuary_id;
          $API.mortuary.getMortuaryDetail({id}, rsp => {
            this.merchant = rsp;
          })
        }
      },
      goMerchantSetting(){
        // Link(`/mortuary/setting`)
        this.actions = [{
          id:'order',
          name:'服务订单',
        },{
          id:'setting',
          name:'管理设置',
        }]
        this.showAction = true
      },
      goNewOrder(){
        Link('/mortuary/new_order');
      },
      goMyOrder(){
        Link('/mortuary/order_list?scope=my')
      },
      /*================= 记住"最后访问的纪念馆" =================*/
      //判断本次进入是否带有指定跳转意图（分享、加好友、云追悼会、移交、通知、殡仪馆等），有则让位
      checkJumpIntent(query){
        if (query && (query.copylink || query.origin_from || query.space_id || query.redirect_opt || query.mortuary_id)){
          this.hasJumpIntent = true
        }
      },
      //自动进入"最后访问的纪念馆"
      tryEnterLastSpace(){
        if (this.enteredLastSpace || this.hasJumpIntent){
          return
        }
        let userId = this.user && this.user.id
        if (!userId){
          return
        }
        let spaceId = getLastSpaceId(userId)
        if (!spaceId){
          return
        }
        this.enteredLastSpace = true
        //用 replace：自动进馆后历史栈就是 [/space/sacrifice/<id>]，
        //这样按返回一定是退出 WebView（不依赖 WeChat/WebView 是否把瞬时 /list 计入返回栈），
        //需要回 /list 时点祭拜页左上角的"返回列表"按钮（仅在 auto=1 时显示）。
        Link(`/space/sacrifice/${spaceId}?auto=1`, {}, true)
      },
      checkSwitchPage(){
        let source_query = localStorage.getItem("bian-query")
        console.log("checkSwitchPage",source_query)
        if(source_query){
          source_query = JSON.parse(source_query);
          if(source_query.redirect_opt){//需要跳转
            let query = {
              opt_from:"notice"
            }
            let opt = source_query.redirect_opt;
            if(opt == 'new_order'){
              Link('/mortuary/new_order',query,true);
            }else if(opt == 'order_detail'){
              if(source_query.subject_id){
                query.id = source_query.subject_id;
                Link('/mortuary/order_detail',query,true);
              }
            }
            localStorage.removeItem("bian-query")
          }


        }


      }
    },
    created() {
      // iOS App 内且已安装 Apple 登录插件时，引导页显示「通过 Apple 登录」
      this.appleLoginAvailable = auth.appleLoginAvailable()
      this.initLogin()
      this.registerEvent()
      this.initMortuary();
    },
    activated(){
      if (this.loginState === LoginState.DONE && this.needRefreshList){
        this.needRefreshList = false
        this.getSpaceList()
        this.getSpacesVisited()
      }
    },
    beforeDestroy() {
      eventHub.$off(constant.EVENT_CREATE_SPACE_SUCCESS,this.getSpaceList)
      eventHub.$off(constant.EVENT_MODIFY_SPACE_SUCCESS,this.getSpaceList)
      eventHub.$off(constant.EVENT_DELETE_SPACE_SUCCESS,this.getSpaceList)
      eventHub.$off(constant.EVENT_EXIT_SPACE_SUCCESS,this.getSpaceList)
      eventHub.$off(constant.EVENT_UPDATE_BGM_SUCCESS,this.updateSpaceBgm)
    }
  }
</script>

<style rel="stylesheet/less" lang="less" scoped>
  @import "~@/config/config.less";

  /* 内测包临时登录弹层 */
  .debug-login-mask {
    position: fixed;
    inset: 0;
    z-index: 10001;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, .6);
    .debug-login-box {
      width: 260px;
      padding: 18px 16px 12px;
      border-radius: 12px;
      background: #fff;
      .debug-login-title {
        margin-bottom: 12px;
        font-size: 15px;
        font-weight: bold;
        text-align: center;
        color: #333;
      }
      .debug-login-input {
        width: 100%;
        height: 38px;
        padding: 0 10px;
        box-sizing: border-box;
        border: 1px solid #ddd;
        border-radius: 6px;
        font-size: 14px;
      }
      .debug-login-btns {
        display: flex;
        justify-content: flex-end;
        margin-top: 14px;
        font-size: 14px;
        span {
          padding: 6px 10px;
          color: #999;
        }
        .primary {
          color: @MAIN_THEME_COLOR;
          font-weight: bold;
        }
      }
    }
  }

  .main-container {
    height: 100%;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    .guest-bar{
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 16px;
      background: #fdf6ea;
      color: #825621;
      font-size: 13px;
      .guest-tip{
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .guest-login{
        flex: 0 0 auto;
        margin-left: 12px;
        padding: 4px 12px;
        border-radius: 14px;
        background: @MAIN_THEME_COLOR;
        color: #fff;
        font-size: 12px;
      }
    }
    .mortuary-container{
      display: flex;
      justify-content: space-between;
      padding:20px 10px;
      background-color: #825621;
      color:#fff;
      .name{
        font-size: 16px;
        font-weight: 700;
      }
      .setting{
        font-size: 14px;
      }
    }

    .container-top {
      position: relative;
      height: 220px;
      flex-shrink: 0;
      .header-image {
        width: 100%;
        height: 100%;
      }
      .text-area{
        position: absolute;
        display: flex;
        justify-content: center;
        top: 90px;
        width: 100%;
        .text{
          text-align: center;
          color: white;
          font-size: 22px;
          padding: 2px 20px;
          background: rgba(0,0,0,0.5);
        }
      }
    }
    .container-bottom {
      flex-grow: 1;
      margin-bottom: 100px;
      .list {
        .list-header{
          display:flex;
          align-items:center;
          height:30px;
          padding: 0px 20px 0px 25px;
          background:#eeeeee;
          .title{
            font-size: 12px;
            color: #666666;
          }
          .more,.all{
            margin-left: auto;
          }
          .close{
            margin-left: auto;
            color: #666666;
          }
        }
      }
      .empty {
        .text {
          padding: 30px 30px 20px;
          text-align: center;
          font-size: 17px;
          .note {
            color: @MAIN_THEME_COLOR;
          }
        }
        .bottom-button {
          display: flex;
          justify-content: center;
          margin-top: 12px;
          .van-button--large{
            width: 90%;
            color: white;
            height: 40px;
            line-height: 38px;
            background-color: @MAIN_THEME_COLOR;
          }
        }
      }
    }
    .main-btn{
      position:fixed;
      bottom:25px;
      right:20px;
      .main-btn-image{
        width: 50px;
        height: 50px;
      }
      &.x-bottom{
        bottom:55px;
      }
    }
  }

</style>

<style rel="stylesheet/less" lang="less">
  /* 与设置页 Setting.vue 的删除弹窗样式保持一致 */
  .custom-delete-dialog .van-dialog__footer .van-dialog__cancel{
    color: #ee0a24 !important;
  }
  .custom-delete-dialog .van-dialog__footer .van-dialog__confirm{
    color: #666666 !important;
  }
  .custom-delete-dialog{
    .delete-box{
      padding: 20px;
      .tip{
        font-size: 14px;
        color: #333333;
      }
      .random{
        margin-top: 12px;
        font-size: 20px;
        text-align: center;
      }
      .confirm-input{
        margin-top: 12px;
        .van-password-input__security{
          &::after{
            border-color: #aaaaaa;
          }
        }
        .van-password-input__item{
          &::after{
            border-color: #aaaaaa;
          }
        }
      }
    }
  }
  .custom-number-keyboard{
    z-index: 999999 !important;
  }

</style>

<style scoped>
.list-language { display: flex; justify-content: flex-end; padding: 0 16px; background: #fff; }
</style>
