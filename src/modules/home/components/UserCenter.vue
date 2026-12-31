<template>
  <div class="user-center-container" v-if="user">
    <page-header :title="$t('账号设置')"></page-header>
    <div class="user-center-wrapper">
      <van-cell class="user-cell">
        <van-uploader :after-read="afterSelectPhoto">
          <div class="avatar-box">
            <user-avatar :url="avatarUrl" :name="user.name" :uid="user.id" :size="50"></user-avatar>
          </div>
        </van-uploader>
        <div class="name-wrapper">
          <template v-if="isModifyName">
            <van-field class="name-input"
              ref="name_input"
              v-model="name"
              :placeholder="$t('请输入昵称')"
              maxlength="10"
              @blur="nameChanged">
            </van-field>
          </template>
          <template v-else>
            <span class="name">{{ user.name }}</span>
            <span class="user-id">({{ user.id }})</span>
            <i class="iconfont icon-bianji" @click="goModifyName"></i>
          </template>
        </div>
        <van-button size="small" class="logout-btn" @click="logout">{{ $t('退出登录') }}</van-button>
      </van-cell>
      <!-- 资产卡片：云币余额统一展示，充值按钮跳转云币明细页 -->
      <div class="asset-card">
        <div class="asset-head">
          <span class="asset-title">{{ $t('我的资产') }}</span>
          <span class="asset-detail" @click="goPoints">{{ $t('点数明细') }} <i>›</i></span>
        </div>
        <div class="asset-body">
          <div class="asset-item">
            <div class="asset-label">{{ $t('云币余额') }}</div>
            <div class="asset-value">{{ displayBalance }}</div>
            <div class="asset-unit">{{ $t('云币') }}</div>
            <van-button size="mini" round class="asset-btn" @click="goPoints">{{ $t('充值祈福点数') }}</van-button>
          </div>
        </div>
      </div>
      <template v-if="showUserMall">
        <van-cell class="mall-title-cell" :border="false">
          <div class="mall-heading">
            <span>{{ $t('祭奠物品') }}</span>
            <span v-if="mallSpace" class="mall-space" @click="chooseMallSpace">{{ mallSpace.name }}</span>
          </div>
        </van-cell>
        <van-cell class="product-cell" v-for="product in mallProducts" :key="product.id">
          <div class="product-top">
            <span>{{ $t(product.name) }}</span>
            <van-button size="small" class="purchase-btn" :icon="product.point > 0 ? iconMoney : ''" :disabled="mallBusy" @click="buyMallProduct(product)">{{ product.point > 0 ? product.point : $t('使用') }}</van-button>
          </div>
        </van-cell>
        <van-cell class="log-cell" :is-link="true" @click.stop="goLogs">
          <span>{{ $t('充值和扣费记录') }}</span>
        </van-cell>
      </template>
      <van-cell class="account-cell" v-if="showOrder" @click="goViewMyOrder" :is-link="true">
        <span>{{ $t('我的订单') }}</span>
      </van-cell>
      <!-- 语言切换：祈福场景「更多」进入时隐藏这组设置项 -->
      <van-cell v-if="!fromPrayerScene" class="lang-cell" :is-link="true" @click="showLanguageSheet = true">
        <span class="lang-title">{{ $t('语言') }}</span>
        <span class="lang-current">{{ currentLanguageName }}</span>
      </van-cell>
      <!-- 上架必填：App 内必须能访问隐私政策与用户协议（App 内打开官网页面，可返回） -->
      <van-cell v-if="!fromPrayerScene" class="doc-cell" @click="goPrivacy" :is-link="true">
        <span>{{ $t('隐私政策') }}</span>
      </van-cell>
      <van-cell v-if="!fromPrayerScene" class="doc-cell" @click="goTerms" :is-link="true">
        <span>{{ $t('用户协议') }}</span>
      </van-cell>
      <!-- 审核 5.1.1(v)：App 内必须提供注销账号入口；祈福场景「更多」进入时隐藏 -->
      <van-cell v-if="!fromPrayerScene" class="delete-cell">
        <div class="delete-btn" @click="goDeleteAccount">{{ $t('注销账号') }}</div>
      </van-cell>
    </div>
    <!-- 语言切换面板 -->
    <van-action-sheet
      v-model="showLanguageSheet"
      :actions="showLanguageSheet ? languageActions : []"
      :cancel-text="$t('取消')"
      close-on-click-action
      @select="onSelectLanguage"
    />
    <van-action-sheet
      v-model="showSpaceSheet"
      :actions="showSpaceSheet ? mallSpaceActions : []"
      :cancel-text="$t('取消')"
      close-on-click-action
      @select="onSelectMallSpace"
    />
  </div>
</template>

<script>
import { t, languages, setLocale } from '@/i18n'

import LanguageSelector from '@/modules/widget/LanguageSelector'
import constant from '@/config/constant'
import {mapGetters, mapActions} from 'vuex';
import {Link,gUuid,openLegalDoc} from '@/config/utils'
import PageHeader from '@/modules/widget/PageHeader'
import UserAvatar from '@/modules/widget/UserAvatar'
import PrayerApi from '@/modules/prayer/api'
import { isNative } from '@/native/platform'
import * as iap from '@/native/iap'

export default {
  name: 'UserCenter',
  components: {
    LanguageSelector,
    PageHeader,
    UserAvatar
  },
  props: {},
  data () {
    return {
      name:'',
      avatarUrl:'',
      oldName:'',
      isModifyName:false,
      showLanguageSheet: false,
      showSpaceSheet: false,
      // 账号设置页商城：商品列表共用 /products，购买走祈福独立接口 /prayer/spaces/{spaceId}/buy
      mallSpaces: [],
      mallSpace: null,
      mallSpaceId: '',
      products_list: [],
      mallProducts: [],
      mallBusy: false,
      // 点数充值（消耗型内购）：busy 防重复点击，price 取 App Store 本地化价格
      pointsBusy: false,
      pointsPriceText: '',
      // 资产卡片展示的祈福点数余额（来自 /qifu/points/wallet）
      pointBalance: 0,
      iconMoney:'https://static-app01.yugusoft.com/bian/money.png'
    }
  },
  computed: {
    ...mapGetters({
      user: 'userStore/user'
    }),
    supportPay(){
      return config_server.supportPay
    },
    // 是否展示「云币」概念（按次扣点模式开启）
    supportPoint(){
      return !!config_server.supportPoint
    },
    // 只有从祈福场景「更多」进入才展示祭奠物品区块；主菜单「个人信息」入口不带该参数
    fromPrayerScene(){
      return this.$route.query.from === 'prayer'
    },
    showUserMall(){
      return this.fromPrayerScene && !!config_server.supportUserCenterMall && this.supportPay
    },
    // 点数充值走 Apple 消耗型内购，只在原生 App 内提供
    canBuyPoints(){
      return isNative()
    },
    // 云币余额：优先取祈福钱包（与内购充值同一套数据），失败时回退到账号余额
    displayBalance(){
      return Number(this.pointBalance) || Number(this.user && this.user.point) || 0
    },
    mallSpaceActions(){
      return this.mallSpaces.map(item => ({ name: item.name || String(item.id), id: item.id }))
    },
    showOrder(){
      let appid = window.app_id || config_server.wechatAppId
      if(appid && appid == 'wx502b2e237549374c'){
        return true
      }
    },
    currentLanguageName() {
      const cur = languages.find(item => item.code === this.$locale)
      return cur ? cur.name : '简体中文'
    },
    languageActions() {
      return languages.map(item => ({
        name: item.name,
        code: item.code,
        color: item.code === this.$locale ? '#c4822c' : '#333333'
      }))
    }
  },
  methods: {
    ...mapActions({
      updateUserInfo: 'userStore/updateUserInfo'
    }),
    goLogs(){
      Link(`/store/logs`)
    },
    goPoints(){
      Link('/points')
    },
    // 隐私政策 / 用户协议：在 App 内打开官网文档页（容器页自带返回按钮）
    goPrivacy(){
      openLegalDoc('privacy', '隐私政策')
    },
    goTerms(){
      openLegalDoc('agreement', '用户协议')
    },
    // 注销账号：后端脱敏并标记删除，本地清 token 后回到首页
    goDeleteAccount(){
      this.$dialog.confirm({
        title: t('注销账号'),
        message: t('注销后账号内的个人信息将被清除且无法恢复，已创建的纪念馆将保留。确认注销吗？')
      }).then(() => {
        $API.user.deleteAccount({}, rsp => {
          if (rsp && (rsp.result === 0 || rsp.result === '0')){
            this.clearLocalLogin()
            this.$toast && this.$toast(t('账号已注销'))
            Link(`/home`)
          }else{
            this.$toast && this.$toast(t((rsp && rsp.msg) || t('注销失败，请稍后重试')))
          }
        }, error => {
          this.$toast && this.$toast(t('注销失败，请稍后重试'))
        })
      }).catch(()=>{})
    },
    // 清登录态：必须同时清 Vuex（user/token）与本地 token。
    // 只清 localStorage 的话，Vuex 里 user 还在，跳登录页会被 Login.vue 的 created 立刻弹回首页。
    clearLocalLogin(){
      this.$store.dispatch('userStore/clearLogin')
    },
    // 退出登录：清登录态后跳到登录页
    logout(){
      this.$dialog.confirm({
        title: t('退出登录'),
        message: t('确定要退出当前账号吗？')
      }).then(() => {
        this.clearLocalLogin()
        this.$toast && this.$toast(t('已退出登录'))
        Link('/login')
      }).catch(() => {})
    },
    // 祈福点数余额：失败时静默归零，不影响页面其它信息
    async loadPointBalance(){
      try {
        const rsp = await $API.points.wallet()
        this.pointBalance = (rsp && Number(rsp.point)) || 0
      } catch (e) {
        this.pointBalance = 0
      }
    },
    // ============ 祈福点数充值：App Store 消耗型内购（参照 PointsShop.vue） ============
    // 流程：拉起 StoreKit 支付 -> 拿 transactionId -> 后端 /qifu/points/verify 核实发货
    //       -> 后端确认成功后才 finish，避免「扣了钱没到账」
    async buyPoints(){
      if (this.pointsBusy) return
      if (!isNative()){
        this.$toast && this.$toast(t('请在 App 内购买'))
        return
      }
      this.pointsBusy = true
      try {
        this.$toast && this.$toast(t('正在唤起 App Store…'))
        const payload = await iap.order(iap.QIFU_POINT_PRODUCTS.POINT_100)
        if (!payload || !payload.transactionId){
          this.$toast && this.$toast(t('未取到 Apple 交易 ID，请稍后重试'))
          return
        }
        await this.verifyPointOrder(payload)
      } catch (e) {
        console.log('iap points error:', e)
        const msg = (e && e.message) ? e.message : '购买失败'
        if (msg.indexOf('取消') < 0){
          this.$toast && this.$toast(t(msg))
        }
      } finally {
        this.pointsBusy = false
      }
    },
    // 把点数订单的 Apple 交易 ID 交给后端核销，成功后结束交易
    async verifyPointOrder(payload){
      const transactionId = payload && payload.transactionId
      if (!transactionId) return
      try {
        const rsp = await $API.points.verify(transactionId)
        if (!rsp || Number(rsp.result) !== 0){
          this.$toast && this.$toast((rsp && rsp.msg) || t('点数充值失败'))
          return
        }
        iap.finish(transactionId)
        this.$toast && this.$toast(t('充值成功'))
        this.refreshUserInfo()
        this.loadPointBalance()
      } catch (e) {
        console.log('verify points error:', e)
        this.$toast && this.$toast(t('点数充值失败'))
      }
    },
    // 页面加载时只读查询点数商品的 App Store 本地化价格（不初始化 StoreKit、不会发起购买）
    loadPointsPrice(){
      if (!isNative()) return
      iap.getPriceOnly(iap.QIFU_POINT_PRODUCTS.POINT_100).then(text => {
        if (text) this.pointsPriceText = text
      }).catch(() => {})
    },
    refreshUserInfo(){
      $API.user.fetchMyInfo({}, user => {
        if (!user) return
        this.updateUserInfo(Object.assign({}, this.user, {
          point: user.point,
          vip: user.vip,
          vipEndDate: user.vipEndDate
        }))
      }, () => {})
    },
    loadUserMall(){
      if (!this.showUserMall) return
      this.getMallGiftList()
      this.loadMallSpaces()
    },
    getMallGiftList(){
      $API.mortuary.getGiftList({}, (rsp) => {
        this.products_list = Array.isArray(rsp) ? rsp : []
        this.initMallProducts()
      }, () => {
        this.products_list = []
        this.initMallProducts()
      })
    },
    async loadMallSpaces(){
      try {
        const list = await PrayerApi.listSpaces()
        this.mallSpaces = Array.isArray(list) ? list : []
        let selectedId = ''
        try {
          selectedId = localStorage.getItem('bian-prayer-current-space-' + ((this.user && this.user.id) || 'guest')) || ''
        } catch (error) {}
        const selected = this.mallSpaces.find(item => String(item.id) === String(selectedId)) || this.mallSpaces[0]
        this.setMallSpace(selected || null)
      } catch (error) {
        this.mallSpaces = []
        this.setMallSpace(null)
      }
    },
    setMallSpace(space){
      this.mallSpace = space || null
      this.mallSpaceId = space ? space.id : ''
      this.initMallProducts()
    },
    chooseMallSpace(){
      if (!this.mallSpaces.length){
        this.$toast && this.$toast(t('请先选择祈福对象'))
        return
      }
      this.showSpaceSheet = true
    },
    onSelectMallSpace(action){
      this.showSpaceSheet = false
      if (!action || !action.id) return
      const space = this.mallSpaces.find(item => String(item.id) === String(action.id))
      if (!space) return
      this.setMallSpace(space)
      try {
        localStorage.setItem('bian-prayer-current-space-' + ((this.user && this.user.id) || 'guest'), String(space.id))
      } catch (error) {}
    },
    showGift(id){
      return (this.products_list || []).find(item => item && item.id === id)
    },
    initMallProducts(){
      const build = (id, name, fallback) => {
        const gift = this.showGift(id)
        if (!gift || !gift.show) return null
        return { id, name, point: gift.price != null ? gift.price : fallback }
      }
      const flower = this.showGift('item-xuan-hua')
      const products = [{
        id: 'item-xuan-hua',
        name: '送花',
        point: flower && flower.price != null ? flower.price : 9
      }]
      ;[
        ['package-gua-guo', '瓜果贡品（7 天）', 9],
        ['package-jiu-xi', '酒席（7 天）', 50],
        ['package-xiang-zhu', '香烛长燃（1 年）', 660],
        ['item-zhang-min-ding', '长明灯（永久，每次添加两盏，可多次）', 999]
      ].forEach(item => {
        const product = build(item[0], item[1], item[2])
        if (product) products.push(product)
      })
      this.mallProducts = products
    },
    buyMallProduct(product){
      if (this.mallBusy) return
      if (!this.mallSpaceId || !product){
        this.$toast && this.$toast(t('请先选择祈福对象'))
        return
      }
      const point = Number(product.point || 0)
      if (this.user && Number(this.user.point || 0) < point){
        this.$toast && this.$toast(t('余额不足，请先充值'))
        return
      }
      this.mallBusy = true
      PrayerApi.buy(this.mallSpaceId, product.id).then(rsp => {
        this.mallBusy = false
        if (rsp && (rsp.error || rsp.errorCode)){
          this.$toast && this.$toast(t(rsp.error || '购买失败，请稍后重试'))
          return
        }
        const free = !!(rsp && rsp.free)
        const price = rsp && rsp.price !== undefined ? Number(rsp.price) : (free ? 0 : point)
        if (price > 0){
          this.$toast && this.$toast(t('已购买{0} 扣除{1}云币', { 0: t(product.name), 1: price }))
        }else{
          this.$toast && this.$toast(t('已祭奠{0}', { 0: t(product.name) }))
        }
        this.refreshUserInfo()
        eventHub.$emit(constant.EVENT_BUY_PRODUCT_SUCCESS, { id: product.id })
      }).catch(error => {
        this.mallBusy = false
        const msg = error && error.response && error.response.data && error.response.data.error
        this.$toast && this.$toast(t(msg || '购买失败，请稍后重试'))
      })
    },
    afterSelectPhoto(photo,detail){
      let data = {}
      data.identifier = gUuid()
      data.content = photo.content
      data.name = photo.file.name
      data.size = photo.file.size
      data.type = photo.file.type
      data.lastModified = photo.file.lastModified
      global.jumpData = data
      this.$nextTick(()=>{
        Link(`/cropper?avatar_type=normal`)
      })
    },
    updateAvatarData(result){
      let that = this
      let info = result.info

      let cropperData = result.cropperData

      that.loading = true
      $API.space.filesQiniuUploadTicket({
        reqType: 'general_file',
        name: info.name,
        expand: info.name.replace(/.+\./, ''),
        size: info.size,
      }, resp => {
        $API.space.filesQiniuUpload({
          data:cropperData,
          token:resp.uptoken,
          key:resp.key
        },rsp=>{
          that.avatarUrl = rsp.url
          $API.home.updateUserInfo({
            avatarUrl:this.avatarUrl
          },rsp=>{
            let user = that.user
            user.avatarUrl = that.avatarUrl
            that.updateUserInfo(user)
          },error=>{
            this.$toast(t('修改失败，请稍后重试'))
          })
          that.loading = false
        },error=>{
          this.$toast(t('上传失败，请稍后重试'))
          that.loading = false
        })
      },error=>{
        this.$toast(t('上传失败，请稍后重试'))
        that.loading = false
      })
    },
    goModifyName(){
      this.oldName = this.name
      this.isModifyName = true
      setTimeout(() => {
        this.$refs.name_input && this.$refs.name_input.focus()
      }, 200);
    },
    nameChanged(){
      this.isModifyName = false
      //和原来一致就返回
      if (this.oldName == this.name){
        this.oldName = ''
        return
      }
      $API.home.updateUserInfo({
        nickName:this.name
      },rsp=>{
        let user = this.user
        user.name = this.name
        this.updateUserInfo(user)
      },error=>{
        this.$toast(t('修改失败，请稍后重试'))
      })
    },
    registerEvent(){
      eventHub.$on(constant.EVENT_PAY_SUCCESS,this.refreshUserInfo)
      eventHub.$on(constant.EVENT_IMAGE_CROP_COMPLETE,this.updateAvatarData)
    },
    goViewMyOrder(){
      Link('/mortuary/order_list?scope=my')
    },
    onSelectLanguage(action) {
      if (!action || !action.code) return
      if (action.code === this.$locale) return
      const code = action.code
      setLocale(code)
      $API.home.updateUserInfo({
        language: code
      }, rsp => {
        let user = Object.assign({}, this.user, { language: code })
        this.updateUserInfo(user)
        this.$toast && this.$toast(t('修改成功'))
      }, error => {
        console.warn('更新用户语言失败:', error)
      })
    },
  },
  created () {
    if (this.user){
      this.name = this.user.name
      this.avatarUrl = this.user.avatarUrl
    }
    this.loadPointsPrice()
    this.loadPointBalance()
    this.refreshUserInfo()
    this.loadUserMall()
    this.registerEvent()
    // 上次付款后没 finish 的交易，进本页时自动补一次校验发货（点数消耗型商品走 /qifu/points/verify）
    iap.setApprovedHandler(payload => {
      if (payload && payload.productId){
        this.verifyPointOrder(payload)
      }
    })
  },
  mounted () {
  },
  beforeDestroy(){
    eventHub.$off(constant.EVENT_PAY_SUCCESS,this.refreshUserInfo)
    eventHub.$off(constant.EVENT_IMAGE_CROP_COMPLETE,this.updateAvatarData)
    iap.setApprovedHandler(null)
  }
}
</script>

<style rel="stylesheet/less" lang="less" scoped>
   @import "~@/config/config.less";
  .user-center-container{
    background: @BG_GRAY;
    display: flex;
    flex-direction: column;
    height: 100%;
    .user-center-wrapper{
      background: @BG_WHITE;

      /deep/.van-cell__value{
        display: flex;
        align-items: center;
        .avatar-box{
          .avatar{
            width:50px;
            height:50px;
            border-radius:50%;
            flex-shrink:0;
          }
        }

        .name-wrapper{
          margin-left: 12px;
          .name{
            font-size: 14px;
            color: @FONT_THIRD_COLOR;
          }
          // 用户名后的 ID（替代原独立"账号ID"行）
          .user-id{
            margin-left: 4px;
            font-size: 12px;
            color: @FONT_FOUR_COLOR;
          }
          .iconfont{
            margin-left: 8px;
            font-size: 14px;
            color: @FONT_THIRD_COLOR;
          }
          .name-input{
            padding-left: 0;
          }
        }
        .charge-remain{
          font-weight: bold;
        }
      }
      /* 尊贵会员卡片：淡金底 + VIP 徽标 + 状态标签 + 主按钮，恢复购买降级为底部文字链 */
      .vip-card{
        /* 通栏整条：去掉左右外边距与圆角，横向铺满、与上下行左右对齐 */
        margin: 12px 0;
        padding: 16px;
        border-radius: 0;
        background: linear-gradient(135deg, #fdf7ec 0%, #f8ecd7 100%);
        box-shadow: 0 2px 10px rgba(196, 130, 44, 0.12);
        /deep/.van-cell__value{
          display: block;
        }
        .vip-head{
          display: flex;
          align-items: center;
        }
        .vip-logo{
          flex-shrink: 0;
          width: 40px;
          height: 40px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.5px;
          color: @FONT_WHITE_COLOR;
          background: linear-gradient(135deg, #e9c483 0%, @SECOND_THEME_COLOR 100%);
          box-shadow: 0 2px 6px rgba(196, 130, 44, 0.35);
        }
        .vip-info{
          flex: 1;
          min-width: 0;
          margin-left: 12px;
        }
        .vip-title{
          display: flex;
          align-items: center;
          font-size: 15px;
          font-weight: 600;
          color: @FONT_SECOND_COLOR;
        }
        .vip-state{
          margin-left: 8px;
          padding: 1px 6px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 400;
          color: @FONT_THIRD_COLOR;
          background: rgba(0, 0, 0, 0.06);
          &.is-active{
            color: @FONT_WHITE_COLOR;
            background: @SECOND_THEME_COLOR;
          }
        }
        .vip-desc{
          margin-top: 5px;
          font-size: 12px;
          color: #9a8663;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .vip-btn{
          flex-shrink: 0;
          margin-left: 12px;
          height: 30px;
          padding: 0 16px;
          font-size: 13px;
          color: @FONT_WHITE_COLOR;
          border: none;
          background: linear-gradient(135deg, #dda94f 0%, @SECOND_THEME_COLOR 100%);
          box-shadow: 0 2px 8px rgba(196, 130, 44, 0.3);
        }
        /* 订阅周期：审核 3.1.2 要求明确披露订阅长度 */
        .vip-period{
          margin-top: 10px;
          font-size: 13px;
          color: #9a8663;
        }
        /* 价格：Apple 3.1.2(c) 要求为最醒目元素（大字、金色、加粗） */
        .vip-price{
          margin-top: 12px;
          display: flex;
          align-items: baseline;
          .price-amount{
            font-size: 30px;
            font-weight: 700;
            color: @SECOND_THEME_COLOR;
          }
          .price-unit{
            margin-left: 2px;
            font-size: 14px;
            color: #9a8663;
          }
        }
        /* 权益说明：明确花钱能得到什么 */
        .vip-benefits{
          margin-top: 8px;
          font-size: 13px;
          line-height: 1.5;
          color: #9a8663;
        }
        /* 自动续订披露（小字、浅色，Apple 3.1.2(c) 强制要求） */
        .vip-renew{
          margin-top: 6px;
          font-size: 11px;
          line-height: 1.4;
          color: #b7a582;
        }
        .vip-restore{
          margin-top: 14px;
          padding-top: 12px;
          border-top: 1px solid rgba(196, 130, 44, 0.18);
          text-align: center;
          font-size: 13px;
          color: @SECOND_THEME_COLOR;
          &:active{
            opacity: 0.6;
          }
        }
      }
      .logout-btn{
        margin-left: auto;
        color: #d43c33;
        border: 1px solid #d43c33;
      }
      /* 顶部资产卡片：云币余额 + 祈福点数合并展示 */
      .asset-card{
        margin: 12px;
        padding: 16px 16px 14px;
        border-radius: 12px;
        background: linear-gradient(135deg, #5a3c1c 0%, #2e1f10 100%);
        box-shadow: 0 4px 16px rgba(69, 45, 18, 0.24);
        color: @FONT_WHITE_COLOR;
        .asset-head{
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 14px;
        }
        .asset-title{
          font-size: 15px;
          font-weight: 600;
          color: #f4dfb6;
        }
        .asset-detail{
          font-size: 12px;
          color: #e3c58c;
          i{
            font-style: normal;
            font-size: 16px;
            margin-left: 2px;
          }
        }
        .asset-body{
          display: flex;
          align-items: stretch;
        }
        .asset-item{
          flex: 1;
          min-width: 0;
          text-align: center;
        }
        .asset-split{
          width: 1px;
          margin: 4px 8px;
          background: rgba(255, 255, 255, 0.16);
        }
        .asset-label{
          font-size: 12px;
          color: rgba(255, 255, 255, 0.72);
        }
        .asset-value{
          margin-top: 2px;
          font-size: 26px;
          font-weight: 700;
          line-height: 1.25;
          color: @FONT_WHITE_COLOR;
        }
        .asset-unit{
          font-size: 11px;
          color: rgba(255, 255, 255, 0.6);
        }
        .asset-btn{
          margin-top: 10px;
          padding: 0 14px;
          color: #4a3218;
          background: #f0d49a;
          border: none;
        }
        .asset-price{
          margin-top: 6px;
          font-size: 11px;
          color: #e3c58c;
        }
      }
      .mall-title-cell{
        padding: 14px 15px 6px;
        /deep/.van-cell__value{
          display: block;
        }
        .mall-heading{
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 14px;
          color: @FONT_THIRD_COLOR;
        }
        .mall-space{
          margin-left: auto;
          max-width: 60%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          color: @SECOND_THEME_COLOR;
        }
      }
      .product-cell{
        /deep/.van-cell__value{
          flex-direction: column;
          align-items: flex-start;
        }
        .product-top{
          width: 100%;
          display: flex;
          align-items: center;
        }
        .purchase-btn{
          min-width: 64px;
          margin-left: auto;
          color: @SECOND_THEME_COLOR;
          border: 1px solid @SECOND_THEME_COLOR;
        }
      }
      .lang-cell{
        margin-top: 12px;
        /deep/.van-cell__value{
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
        }
        .lang-title{
          font-size: 14px;
          color: @FONT_SECOND_COLOR;
        }
        .lang-current{
          font-size: 14px;
          color: @FONT_THIRD_COLOR;
          margin-right: 4px;
        }
      }
      .doc-cell{
        margin-top: 12px;
      }
      .delete-cell{
        margin-top: 12px;
        .delete-btn{
          width: 100%;
          text-align: center;
          color: #d43c33;
          font-size: 14px;
        }
      }
    }
  }
</style>
