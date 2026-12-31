<template>
  <div class="points-shop">
    <page-header :title="$t('祈福点数')"></page-header>
    <div class="points-content">
      <div class="balance-card">
        <span>{{ $t('当前点数') }}</span>
        <strong>{{ balance }}</strong>
      </div>

      <h3 class="section-title">{{ $t('购买点数') }}</h3>
      <div class="product-list">
        <div v-for="item in products" :key="item.productId" class="product-card">
          <div class="product-info">
            <strong>{{ item.label || (item.points + $t('点数')) }}</strong>
            <span class="product-price">{{ priceText(item) }}</span>
          </div>
          <van-button size="small" type="primary" :loading="busyId === item.productId" @click="buy(item)">{{ $t('购买') }}</van-button>
        </div>
      </div>
      <p class="tip">{{ $t('点数用于在 App 内进行上香、点烛、送花和贡品等祈福行为。') }}</p>

      <div class="tabs">
        <button :class="{active: tab === 'orders'}" @click="switchTab('orders')">{{ $t('充值记录') }}</button>
        <button :class="{active: tab === 'logs'}" @click="switchTab('logs')">{{ $t('点数流水') }}</button>
      </div>
      <div v-if="tab === 'orders'" class="record-list">
        <div v-for="row in orders" :key="row._id" class="record-row">
          <span>{{ row.productId }}</span>
          <span>+{{ row.buyPoint }}</span>
          <small>{{ formatTime(row.createDate) }}</small>
        </div>
        <div v-if="!orders.length" class="empty">{{ $t('暂无充值记录') }}</div>
      </div>
      <div v-else class="record-list">
        <div v-for="row in logs" :key="row._id" class="record-row">
          <span>{{ row.summary }}</span>
          <span :class="{plus: row.type === 'RECHARGE'}">{{ row.type === 'RECHARGE' ? '+' : '-' }}{{ Math.abs(Number(row.change) || 0) }}</span>
          <small>{{ formatTime(row.createDate) }}</small>
        </div>
        <div v-if="!logs.length" class="empty">{{ $t('暂无点数流水') }}</div>
      </div>

      <!-- iOS 审核合规：App 内必须能访问隐私政策与用户协议（暂用彼岸思念文档，后续替换链接即可） -->
      <div class="legal-card">
        <div class="legal-row" @click="goPrivacy">
          <span>{{ $t('隐私政策') }}</span>
          <i>›</i>
        </div>
        <div class="legal-row" @click="goTerms">
          <span>{{ $t('用户协议') }}</span>
          <i>›</i>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import PageHeader from '@/modules/widget/PageHeader'
import constant from '@/config/constant'
import { isNative } from '@/native/platform'
import * as iap from '@/native/iap'
import { openLegalDoc } from '@/config/utils'

// 云币充值档位：与 App Store Connect 的五个消耗型商品一一对应
const POINT_PRODUCTS = [
  { productId: iap.QIFU_POINT_PRODUCTS.POINT_10, points: 10 },
  { productId: iap.QIFU_POINT_PRODUCTS.POINT_100, points: 100 },
  { productId: iap.QIFU_POINT_PRODUCTS.POINT_500, points: 500 },
  { productId: iap.QIFU_POINT_PRODUCTS.POINT_1000, points: 1000 },
  { productId: iap.QIFU_POINT_PRODUCTS.POINT_2000, points: 2000 }
]

export default {
  name: 'PointsShop',
  components: { PageHeader },
  data () {
    return {
      products: POINT_PRODUCTS,
      prices: {},
      priceLoading: true,
      balance: 0,
      orders: [],
      logs: [],
      tab: 'orders',
      busyId: ''
    }
  },
  mounted () {
    iap.setApprovedHandler(payload => this.verifyAndFinish(payload))
    this.load()
  },
  beforeDestroy () {
    iap.setApprovedHandler(null)
  },
  methods: {
    async load () {
      this.loadPrices()
      try {
        const [wallet, orderData, logData] = await Promise.all([
          $API.points.wallet(),
          $API.points.orders(),
          $API.points.logs()
        ])
        this.balance = wallet.point || 0
        this.orders = orderData.list || []
        this.logs = logData.list || []
      } catch (error) {
        this.$toast(this.$t('加载失败，请稍后重试'))
      }
    },
    // 价格独立于账号接口加载：接口失败也不影响 App Store 价格展示
    async loadPrices () {
      if (!isNative()) {
        this.priceLoading = false
        return
      }
      this.priceLoading = true
      try {
        const ids = this.products.map(item => item.productId)
        let prices = await iap.getPrices(ids)
        // 偶发查询失败时补一次；仍缺的通常是 App Store Connect 商品状态/ID 问题
        let missing = ids.filter(id => !prices[id])
        if (missing.length) {
          await new Promise(resolve => setTimeout(resolve, 800))
          const retry = await iap.getPrices(missing)
          prices = Object.assign({}, prices, retry)
          missing = ids.filter(id => !prices[id])
        }
        if (missing.length) {
          console && console.log && console.log('[points] App Store 未返回价格的商品:', missing)
        }
        this.prices = prices
      } catch (error) {
        this.prices = {}
      } finally {
        this.priceLoading = false
      }
    },
    priceText (item) {
      const price = this.prices[item.productId]
      if (price) return price
      return this.priceLoading ? this.$t('价格获取中') : this.$t('价格暂不可用')
    },
    async buy (item) {
      if (!isNative()) {
        this.$toast(this.$t('请在 App 内购买'))
        return
      }
      if (this.busyId) return
      this.busyId = item.productId
      try {
        const payload = await iap.order(item.productId)
        await this.verifyAndFinish(payload)
      } catch (error) {
        if (error && error.message && error.message.indexOf('取消') < 0) {
          this.$toast(error.message)
        }
      } finally {
        this.busyId = ''
      }
    },
    async verifyAndFinish (payload) {
      const productId = payload && payload.productId
      const transactionId = payload && payload.transactionId
      if (!transactionId) return
      try {
        const result = await $API.points.verify(transactionId)
        if (!result || result.result !== 0) {
          this.$toast((result && result.msg) || this.$t('点数充值失败'))
          return
        }
        await iap.finish(transactionId)
        this.$toast(this.$t('充值成功'))
        // 通知账号设置/商城页刷新同一 user.point 余额
        eventHub && eventHub.$emit && eventHub.$emit(constant.EVENT_PAY_SUCCESS, result.points)
        await this.load()
      } catch (error) {
        this.$toast(this.$t('点数充值失败'))
      }
    },
    switchTab (tab) {
      this.tab = tab
    },
    goPrivacy () {
      openLegalDoc('privacy', '隐私政策')
    },
    goTerms () {
      openLegalDoc('agreement', '用户协议')
    },
    formatTime (value) {
      if (!value) return ''
      const d = new Date(value)
      if (isNaN(d.getTime())) return ''
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    }
  }
}
</script>

<style scoped>
.points-shop { min-height: 100vh; background: #0b0907; color: #f1e3cc; }
.points-content { padding: 14px 16px 30px; }
.balance-card { display: flex; align-items: center; justify-content: space-between; padding: 16px; border: 1px solid rgba(193,144,81,.35); border-radius: 8px; background: rgba(60,38,18,.55); font-size: 14px; }
.balance-card strong { color: #e9bd6a; font-size: 26px; }
.section-title { margin: 22px 0 10px; font-size: 15px; font-weight: 500; color: #d8b77f; }
.product-list { display: flex; flex-direction: column; gap: 10px; }
.product-card { display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; border: 1px solid rgba(193,144,81,.25); border-radius: 8px; background: rgba(255,255,255,.03); }
.product-info { display: flex; align-items: baseline; gap: 8px; font-size: 15px; }
.product-price { color: #e9bd6a; font-size: 13px; }
.tip { margin: 12px 0 20px; color: #9d8e79; font-size: 12px; line-height: 1.6; }
.tabs { display: flex; gap: 8px; margin-bottom: 10px; }
.tabs button { flex: 1; height: 36px; border: 1px solid rgba(193,144,81,.25); border-radius: 6px; background: transparent; color: #a99b88; }
.tabs button.active { border-color: #c18a3d; background: rgba(193,138,61,.18); color: #f2dfbf; }
.record-list { display: flex; flex-direction: column; }
.record-row { display: grid; grid-template-columns: 1fr auto auto; gap: 10px; align-items: center; padding: 10px 2px; border-bottom: 1px solid rgba(193,144,81,.15); font-size: 13px; }
.record-row .plus { color: #8fd18b; }
.record-row small { color: #8b7e6c; font-size: 11px; }
.empty { padding: 24px 0; color: #8b7e6c; text-align: center; font-size: 13px; }
.legal-card { margin-top: 24px; border: 1px solid rgba(193,144,81,.25); border-radius: 8px; background: rgba(255,255,255,.03); overflow: hidden; }
.legal-row { display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; font-size: 13px; color: #d8b77f; }
.legal-row + .legal-row { border-top: 1px solid rgba(193,144,81,.15); }
.legal-row i { font-style: normal; color: #8b7e6c; font-size: 18px; }
</style>
