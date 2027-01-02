<template>
  <div class="user-center-container" v-if="user">
    <page-header :title="$t('账号设置')" @click.native="onTitleTap"></page-header>
    <div class="user-center-wrapper">
      <!-- 账户卡片：保留卡片化布局，整合用户信息、云币余额与充值/消费记录入口 -->
      <div class="account-card">
        <div class="account-user">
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
        </div>
        <div class="account-asset" v-if="supportPay && supportPoint">
          <div class="asset-top">
            <div class="asset-label">{{ $t('云币余额') }}</div>
            <div class="asset-balance">
              <strong>{{ user.point || 0 }}</strong>
              <span>{{ $t('云币') }}</span>
            </div>
          </div>
          <div class="asset-tip">{{ $t('云币在纪念馆与祈福馆共用，可用于祭奠物品与祈福行为') }}</div>
          <div class="asset-actions">
            <button type="button" class="asset-btn asset-btn--primary" @click="charge">{{ $t('充值云币') }}</button>
            <button type="button" class="asset-btn asset-btn--secondary" @click="goLogs">{{ $t('充值和扣费记录') }}</button>
          </div>
        </div>
      </div>
      <!-- 祭奠物品：与账号设置统一为同一页面，纪念馆与祈福馆共用同一云币余额 -->
      <div class="offering-section" v-if="itemProducts.length">
        <van-cell class="mall-title-cell" :border="false" v-if="fromPrayerScene && !space">
          <div class="mall-heading">
            <span>{{ $t('祭奠物品') }}</span>
            <span v-if="mallSpace" class="mall-space" @click="chooseMallSpace">{{ mallSpace.name }}</span>
          </div>
        </van-cell>
        <van-cell-group>
          <van-cell class="product-cell" v-for="product in itemProducts" :key="product.id">
            <div class="product-top">
              <span>{{ $t(product.name) }}</span>
              <van-button size="small" class="purchase-btn" :icon="product.point > 0 ? iconMoney : ''" @click="buyProduct(product)">{{ $t(buyProductBtnText(product)) }}</van-button>
            </div>
            <div class="product-bottom" v-if="product.tip">
              <span class="product-tip">{{ $t(product.tip) }}</span>
            </div>
          </van-cell>
        </van-cell-group>
      </div>
      <van-cell class="account-cell" v-if="showOrder" @click="goViewMyOrder" :is-link="true">
        <span>{{ $t('我的订单') }}</span>
      </van-cell>
      <!-- 语言切换 -->
      <van-cell class="lang-cell" :is-link="true" @click="showLanguageSheet = true">
        <span class="lang-title">{{ $t('语言') }}</span>
        <span class="lang-current">{{ currentLanguageName }}</span>
      </van-cell>
      <!-- 首页“最近浏览的纪念馆”开关：关闭后首页不展示，可在此随时重新开启 -->
      <van-switch-cell
        :title="$t('显示最近浏览的纪念馆')"
        active-color="#825621"
        v-model="showRecentVisited"
        @change="onToggleRecentVisited">
      </van-switch-cell>
      <!-- 纪念馆统计区块：仅从纪念馆进入时展示，祈福馆不展示 -->
      <div class="analyze" v-if="showMemorialStats">
        <p class="label">{{ $t('逝者已矣，生者如斯') }}</p>
        <p>{{ $t('到访人次：') }}<span class="num">{{space.visitedTimes}}</span>
          <i class="iconfont icon-wenhao" @click="goShowVisitedTip"></i>
          <span v-if="isSpaceCreator" @click="goViewVisitedLog" class="view-log">{{ $t('查看到访人员 >') }}</span>
        </p>
        <p>{{ $t('上香次数：') }}<span class="num">{{space.worshipTimes || 0}}</span></p>
        <p>{{ $t('点烛次数：') }}<span class="num">{{space.lazuTimes || 0}}</span></p>
        <p>{{ $t('纸钱次数：') }}<span class="num">{{space.zhiQianTimes || 0}}</span></p>
        <p>{{ $t('送花次数：') }}<span class="num">{{space.huaTimes || 0}}</span></p>
        <p>{{ $t('长明灯次数：') }}<span class="num">{{space.dengTimes || 0}}</span></p>
        <p class="create-info">{{ $t('纪念馆创建者', { creator: (space.creator && space.creator.name) || '', date: $options.filters.timesToDate(space.createDate, 'yyyy-MM-dd HH:mm') }) }}</p>
      </div>
      <!-- 上架必填：App 内必须能访问隐私政策与用户协议（App 内打开官网页面，可返回） -->
      <van-cell class="doc-cell" @click="goPrivacy" :is-link="true">
        <span>{{ $t('隐私政策') }}</span>
      </van-cell>
      <van-cell class="doc-cell" @click="goTerms" :is-link="true">
        <span>{{ $t('用户协议') }}</span>
      </van-cell>
      <!-- 审核 5.1.1(v)：App 内必须提供注销账号入口 -->
      <van-cell class="delete-cell">
        <div class="delete-btn" @click="goDeleteAccount">{{ $t('注销账号') }}</div>
      </van-cell>
    </div>
    <van-popup class="visited-tip-popup-area" v-model="showVisitedTip" closeable :round="false" close-on-popstate @closed="tipPopupClosed">
      <div class="text">
        {{ $t('到访人次以每次进入纪念馆详情页为准，包括创建者本人进入记录') }}
      </div>
    </van-popup>
    <van-action-sheet
      v-model="showSpaceSheet"
      :actions="showSpaceSheet ? mallSpaceActions : []"
      :cancel-text="$t('取消')"
      close-on-click-action
      @select="onSelectMallSpace"
    />
    <!-- 语言切换面板 -->
    <van-action-sheet
      v-model="showLanguageSheet"
      :actions="showLanguageSheet ? languageActions : []"
      :cancel-text="$t('取消')"
      close-on-click-action
      @select="onSelectLanguage"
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
      // 祭奠物品与纪念馆统计（从 /store/info?space_id=... 进入时加载）
      spaceId: '',
      spaceIsPrayer: false,
      space: null,
      products: [],
      products_list: [],
      iconMoney: 'https://static-app01.yugusoft.com/bian/money.png',
      buyBusy: false,
      showVisitedTip: false,
      // 祈福场景「更多」未带 space_id 时的祈福对象选择与商城
      showSpaceSheet: false,
      mallSpaces: [],
      mallSpace: null,
      mallSpaceId: ''
    }
  },
  computed: {
    ...mapGetters({
      user: 'userStore/user',
      userSetting: 'userStore/userSetting',
      merchant: 'userStore/merchant'
    }),
    fromPrayerScene(){
      return !!(this.$route && this.$route.query && this.$route.query.from === 'prayer')
    },
    mallSpaceActions(){
      return this.mallSpaces.map(item => ({ name: item.name || String(item.id), id: item.id }))
    },
    isPrayerSpace(){
      return !!(this.space && (this.space.spaceKind === 'PRAYER' || this.space.prayerCategory))
    },
    showMemorialStats(){
      return !!(this.space && !this.isPrayerSpace)
    },
    isSpaceCreator(){
      return !!(this.space && this.user && this.user.id === this.space.creatorId)
    },
    itemProducts(){
      return this.products
    },
    supportPay(){
      if (this.merchant && this.merchant.virtual_goods_free == 1) return false
      return !!config_server.supportPay
    },
    // 是否展示「云币」余额与充值/流水入口
    supportPoint(){
      return !!config_server.supportPoint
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
  watch: {
    // 设置从后端拉回/更新时，同步开关显示状态
    userSetting(){
      this.syncRecentVisitedSwitch()
    }
  },
  methods: {
    ...mapActions({
      updateUserInfo: 'userStore/updateUserInfo',
      setUserSetting: 'userStore/setUserSetting',
    }),
    goLogs(){
      Link(`/store/logs`)
    },
    // 最近浏览开关：与首页 List.vue 的 initShowRecentVisited 共用同一 setting key
    syncRecentVisitedSwitch(){
      this.showRecentVisited = !(this.userSetting && this.userSetting['recent_visited_close'] === '1')
    },
    onToggleRecentVisited(value){
      this.setUserSetting({key:'recent_visited_close', value: value ? '0' : '1'}).then(() => {
        this.$toast(t('设置已保存'))
      }).catch(() => {
        this.$toast(t('设置失败，请稍后重试'))
        // 接口失败：还原到真实状态，避免开关与实际不符
        this.syncRecentVisitedSwitch()
      })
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
    charge(){
      // iOS 消耗型点数走 App Store 内购（/points），微信/H5 走 /store/charge；
      // 两条充值链路共用同一 user.point 余额与 amount_logs 流水。
      Link(isNative() ? '/points' : '/store/charge')
    },
    updateInfo(){
      // 充值成功后从后端回拉真实余额，避免多端/多入口扣点导致本地累加值漂移
      $API.user.fetchMyInfo({}, user => {
        if (!user) return
        this.updateUserInfo(Object.assign({}, this.user, {
          point: user.point
        }))
      }, () => {})
      // 余额统一取 user.point，已由 fetchMyInfo 刷新，无需再查馆详情
    },
    // ============ 祭奠物品与纪念馆统计 ============
    getDetail(){
      if (!this.spaceId) return Promise.resolve(null)
      return new Promise((resolve, reject) => {
        const apply = rsp => {
          this.space = rsp
          this.spaceIsPrayer = !!(rsp && (rsp.spaceKind === 'PRAYER' || rsp.prayerCategory))
          resolve(rsp)
        }
        // 按馆类型分流：纪念馆走 /spaces/{id}，祈福馆走 /prayer/spaces/{id}
        if (this.spaceIsPrayer) {
          PrayerApi.getSpace(this.spaceId).then(apply).catch(reject)
        } else {
          $API.space.getSpaceDetail({sid: this.spaceId}, apply, () => {
            // 未带类型参数的旧入口兜底：纪念馆查不到时再按祈福馆查
            this.spaceIsPrayer = true
            PrayerApi.getSpace(this.spaceId).then(apply).catch(reject)
          })
        }
      })
    },
    getProductsList(){
      return new Promise(resolve => {
        $API.mortuary.getGiftList({}, rsp => {
          this.products_list = rsp || []
          resolve()
        }, () => resolve())
      })
    },
    showGift(id){
      return (this.products_list || []).filter(a => a.id == id)[0]
    },
    initProducts(target){
      return this.getProductsList().then(() => {
        const space = target || this.space
        if (!space && !this.fromPrayerScene) return
        const isPrayerTarget = !!(this.isPrayerSpace || this.fromPrayerScene || (!this.space && this.mallSpaceId))
        let products = []
        products.push({
          id: 'item-xuan-hua',
          name: '送花',
          point: space && space.type == 2 ? 0 : 9
        })
        const giftIds = [
          ['package-gua-guo', '瓜果贡品（7 天）'],
          ['package-jiu-xi', '酒席（7 天）'],
          ['package-hua-quan', '花圈装饰（永久）'],
          ['package-xiang-zhu', '香烛长燃（1 年）']
        ]
        giftIds.forEach(([id, name]) => {
          // 花圈仅用于纪念馆祭奠，祈福场景不提供
          if (isPrayerTarget && id === 'package-hua-quan') return
          const gift = this.showGift(id)
          if (gift && gift.show) products.push({id, name, point: gift.price})
        })
        const lamp = this.showGift('item-zhang-min-ding')
        if (lamp && lamp.show) {
          products.push({
            id: 'item-zhang-min-ding',
            name: '长明灯（永久）',
            point: lamp.price
          })
        }
        // 样例纪念馆免费；公开祈福馆（kind=prayer）仍按正常价格展示（与 /prayer/.../buy 后端扣费一致）
        if ((space && space.type === 2 && !isPrayerTarget) || !this.supportPay) {
          products = products.map(item => Object.assign({}, item, {point: 0}))
        }
        this.products = products
      })
    },
    loadPrayerMall(){
      // 祈福场景「更多」且未指定对象时，沿用 ios-qifu 商城：可选祈福对象，购买走 /prayer/spaces/{spaceId}/buy
      this.initProducts(null)
      this.loadMallSpaces()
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
    },
    chooseMallSpace(){
      if (!this.mallSpaces.length) {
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
    buyProductBtnText(product){
      return product.point > 0 ? product.point : '祭奠'
    },
    buyProduct(product){
      if (this.buyBusy) return
      const spaceId = this.spaceId || this.mallSpaceId
      if (!spaceId) {
        this.$toast(t('请先选择祈福对象'))
        return
      }
      const point = Number(this.user && this.user.point) || 0
      if (this.supportPoint && point < product.point) {
        this.$toast(t('余额不足，请先充值'))
        setTimeout(() => Link(isNative() ? '/points' : '/store/charge'), 1200)
        return
      }
      const productId = product.id
      const isPrayerTarget = this.isPrayerSpace || !!(this.mallSpaceId && !this.spaceId)
      this.buyBusy = true
      const onSuccess = () => {
        this.$toast(t('已购买{0} 扣除{1}云币', { 0: t(product.name), 1: product.point }))
        this.buyBusy = false
        this.updateInfo()
        eventHub.$emit(constant.EVENT_BUY_PRODUCT_SUCCESS, {id: product.id})
        setTimeout(() => this.$router.go(-1), 1000)
      }
      const onFail = () => {
        this.$toast(t('购买失败，请稍后重试'))
        this.buyBusy = false
      }
      if (isPrayerTarget) {
        PrayerApi.buy(spaceId, productId).then(onSuccess).catch(onFail)
      } else {
        $API.space.buy({productId, spaceId}, onSuccess, onFail)
      }
    },
    goViewVisitedLog(){
      Link(`/space/manage/${this.spaceId}`)
    },
    goShowVisitedTip(){
      this.showVisitedTip = true
    },
    tipPopupClosed(){
      this.showVisitedTip = false
    },
    // 隐藏调试入口：连点标题 5 次 → 开关 vConsole（沿用原祭奠物品页）
    onTitleTap(){
      this.debugTaps = (this.debugTaps || 0) + 1
      clearTimeout(this._debugTimer)
      this._debugTimer = setTimeout(() => { this.debugTaps = 0 }, 1500)
      if (this.debugTaps < 5) return
      this.debugTaps = 0
      clearTimeout(this._debugTimer)
      let on = false
      try {
        on = localStorage.getItem('bian_debug') === '1'
        if (on) localStorage.removeItem('bian_debug')
        else localStorage.setItem('bian_debug', '1')
      } catch (e) {}
      this.$toast && this.$toast(t(on ? t('已关闭调试面板') : t('已开启调试面板，正在重载…')))
      const base = (location.href.split('?')[0] || '').split('#')[0] || location.href
      const hash = location.hash || ''
      setTimeout(() => {
        location.href = on ? (base + hash) : (base + '?debug=1' + hash)
      }, 600)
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
      eventHub.$on(constant.EVENT_PAY_SUCCESS,this.updateInfo)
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
    this.syncRecentVisitedSwitch()
    this.registerEvent()
    const query = this.$route.query
    if (query && query.space_id){
      this.spaceId = query.space_id
      this.spaceIsPrayer = !!(this.fromPrayerScene || query.kind === 'prayer')
      this.getDetail().then(() => this.initProducts())
    } else if (this.fromPrayerScene) {
      this.loadPrayerMall()
    }
  },
  mounted () {
  },
  beforeDestroy(){
    clearTimeout(this._debugTimer)
    eventHub.$off(constant.EVENT_PAY_SUCCESS,this.updateInfo)
    eventHub.$off(constant.EVENT_IMAGE_CROP_COMPLETE,this.updateAvatarData)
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
      flex: 1;
      overflow-y: auto;

      /* 账户卡片：延续原会员卡片的淡金通栏布局，承载用户信息、云币余额与充值/流水入口 */
      .account-card{
        margin: 0 0 12px;
        background: linear-gradient(135deg, #fdf7ec 0%, #f8ecd7 100%);
        box-shadow: 0 2px 10px rgba(196, 130, 44, 0.12);
        .account-user{
          display: flex;
          align-items: center;
          padding: 16px;
          .avatar-box{
            .avatar{
              width: 50px;
              height: 50px;
              border-radius: 50%;
              flex-shrink: 0;
            }
          }
          .name-wrapper{
            flex: 1;
            min-width: 0;
            margin-left: 12px;
            .name{
              font-size: 14px;
              font-weight: 600;
              color: @FONT_SECOND_COLOR;
            }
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
          .logout-btn{
            flex-shrink: 0;
            color: #d43c33;
            border: 1px solid #d43c33;
          }
        }
        .account-asset{
          padding: 14px 16px 16px;
          border-top: 1px solid rgba(196, 130, 44, 0.18);
          .asset-top{
            display: flex;
            align-items: baseline;
            justify-content: space-between;
          }
          .asset-label{
            font-size: 13px;
            color: #9a8663;
          }
          .asset-balance{
            display: flex;
            align-items: baseline;
            strong{
              font-size: 30px;
              font-weight: 700;
              color: @SECOND_THEME_COLOR;
              line-height: 1;
            }
            span{
              margin-left: 4px;
              font-size: 13px;
              color: #9a8663;
            }
          }
          .asset-tip{
            margin-top: 8px;
            font-size: 11px;
            line-height: 1.5;
            color: #b7a582;
          }
          .asset-actions{
            margin-top: 14px;
            display: flex;
            gap: 10px;
          }
          .asset-btn{
            flex: 1;
            height: 36px;
            border-radius: 8px;
            font-size: 13px;
            cursor: pointer;
            &:active{
              opacity: 0.85;
            }
            &.asset-btn--primary{
              border: none;
              color: @FONT_WHITE_COLOR;
              background: linear-gradient(135deg, #dda94f 0%, @SECOND_THEME_COLOR 100%);
              box-shadow: 0 2px 8px rgba(196, 130, 44, 0.25);
            }
            &.asset-btn--secondary{
              border: 1px solid rgba(196, 130, 44, 0.5);
              color: @SECOND_THEME_COLOR;
              background: rgba(255, 255, 255, 0.45);
            }
          }
        }
      }
      /* 祭奠物品：与原祭奠物品页保持一致的列表样式 */
      .offering-section{
        background: @BG_WHITE;
        .mall-title-cell{
          padding: 12px 16px 8px;
        }
        .mall-heading{
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 15px;
          font-weight: 600;
          color: @FONT_SECOND_COLOR;
          .mall-space{
            font-size: 13px;
            font-weight: 400;
            color: @SECOND_THEME_COLOR;
          }
        }
        .van-cell-group__title{
          color: @FONT_SECOND_COLOR;
        }
        .product-cell{
          .van-cell__value{
            display: flex;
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
      }
      /* 纪念馆统计区块：仅纪念馆来源展示 */
      .analyze{
        font-size: 14px;
        background: @BG_WHITE;
        margin: 12px 0 0;
        padding: 8px 16px;
        color: @FONT_SECOND_COLOR;
        p{
          min-height: 24px;
          line-height: 24px;
          .num{
            font-weight: bold;
          }
        }
        .label{
          font-size: 16px;
          line-height: 22px;
          margin-bottom: 12px;
        }
        .iconfont{
          color: @FONT_THIRD_COLOR;
          margin: 0 12px;
        }
        .create-info{
          margin-top: 12px;
          font-size: 12px;
          color: @FONT_FOUR_COLOR;
        }
        .view-log{
          color: @MAIN_THEME_COLOR;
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
    .visited-tip-popup-area{
      .text{
        padding: 60px 20px;
        color: @FONT_THIRD_COLOR;
        font-size: 14px;
      }
    }
  }
</style>
