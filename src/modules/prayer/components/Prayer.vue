<template>
  <main class="prayer-app">
    <section v-if="mode === 'scene'" class="prayer-scene">
      <div v-if="flowerWreaths.length" class="prayer-flower-wall" aria-hidden="true">
        <div class="prayer-hua-box">
          <span v-for="(item, index) in flowerWreaths" v-if="index < 6" :key="index" class="prayer-hua"></span>
        </div>
      </div>

      <div v-if="danmakuItems.length" class="danmaku-stage" aria-hidden="true">
        <div
          v-for="(item, index) in danmakuItems"
          :key="item.id"
          class="danmaku-item"
          :style="{
            top: (index % 3) * 26 + 'px',
            animationDelay: -((index * 3) % 14) + 's',
            animationDuration: (13 + (index % 5) * 2) + 's'
          }"
        >{{ item.content }}</div>
      </div>

      <header class="prayer-topbar">
        <button class="round-control" type="button" :aria-label="$t('返回列表')" @click="leavePrayer">
          <van-icon name="arrow-left" aria-hidden="true" />
        </button>
      </header>

      <!-- 顶部牌匾：先辈牌位（文字已在牌位本体上）不显示；其他对象显示名字 -->
      <div v-if="!(currentSpace && currentSpace.prayerCategory === 'ANCESTOR')" class="prayer-plaque" role="heading" aria-level="1" @click="openPicker">
        <span>{{ currentObject ? currentObject.name : $t('选择祈福对象') }}</span>
      </div>

      <div class="prayer-hero" :class="{ 'has-object': !!currentSpace, 'no-plaque': !!(currentSpace && currentSpace.prayerCategory === 'ANCESTOR') }">
        <svg
          v-if="currentSpace && currentObject.category === 'BUDDHIST'"
          class="prayer-halo"
          viewBox="0 0 240 240"
          preserveAspectRatio="xMidYMin meet"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <radialGradient id="prayer-halo-glow">
              <stop offset="0" stop-color="#f5d28a" stop-opacity=".2" />
              <stop offset=".68" stop-color="#d8a64f" stop-opacity=".08" />
              <stop offset="1" stop-color="#d8a64f" stop-opacity="0" />
            </radialGradient>
            <linearGradient id="prayer-halo-ring" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#f3d38f" stop-opacity=".06" />
              <stop offset=".5" stop-color="#e4bd73" stop-opacity=".44" />
              <stop offset="1" stop-color="#f3d38f" stop-opacity=".06" />
            </linearGradient>
          </defs>
          <circle cx="120" cy="120" r="118" fill="url(#prayer-halo-glow)" />
          <g class="prayer-halo-rays" fill="#f5d28a">
            <path d="M120 80 L115 10 L125 10 Z" opacity=".08" />
            <path d="M120 70 L116 4 L124 4 Z" transform="rotate(22.5 120 120)" opacity=".05" />
            <path d="M120 80 L115 10 L125 10 Z" transform="rotate(45 120 120)" opacity=".07" />
            <path d="M120 70 L116 4 L124 4 Z" transform="rotate(67.5 120 120)" opacity=".045" />
            <path d="M120 80 L115 10 L125 10 Z" transform="rotate(90 120 120)" opacity=".08" />
            <path d="M120 70 L116 4 L124 4 Z" transform="rotate(112.5 120 120)" opacity=".05" />
            <path d="M120 80 L115 10 L125 10 Z" transform="rotate(135 120 120)" opacity=".07" />
            <path d="M120 70 L116 4 L124 4 Z" transform="rotate(157.5 120 120)" opacity=".045" />
            <path d="M120 80 L115 10 L125 10 Z" transform="rotate(180 120 120)" opacity=".08" />
            <path d="M120 70 L116 4 L124 4 Z" transform="rotate(202.5 120 120)" opacity=".05" />
            <path d="M120 80 L115 10 L125 10 Z" transform="rotate(225 120 120)" opacity=".07" />
            <path d="M120 70 L116 4 L124 4 Z" transform="rotate(247.5 120 120)" opacity=".045" />
            <path d="M120 80 L115 10 L125 10 Z" transform="rotate(270 120 120)" opacity=".08" />
            <path d="M120 70 L116 4 L124 4 Z" transform="rotate(292.5 120 120)" opacity=".05" />
            <path d="M120 80 L115 10 L125 10 Z" transform="rotate(315 120 120)" opacity=".07" />
            <path d="M120 70 L116 4 L124 4 Z" transform="rotate(337.5 120 120)" opacity=".045" />
          </g>
          <circle cx="120" cy="120" r="88" fill="none" stroke="url(#prayer-halo-ring)" stroke-width="1.5" />
          <circle cx="120" cy="120" r="76" fill="none" stroke="#e9c477" stroke-opacity=".18" stroke-width="1" />
        </svg>
        <img v-if="currentSpace" class="prayer-object-image" :src="currentObject.image" :alt="currentObject.name" />
        <button v-else class="hero-prompt" type="button" @click="openPicker">
          <van-icon name="add-o" aria-hidden="true" />
          <span>{{ $t('选择祈福对象') }}</span>
        </button>
        <div v-if="tabletLayout && currentSpace && currentSpace.prayerCategory === 'ANCESTOR'" class="tablet-title" aria-hidden="true">
          <span v-if="tabletLayout.sharedTop" class="tablet-line tablet-shared">{{ tabletLayout.sharedTop }}</span>
          <div class="tablet-columns">
            <span v-for="(line, index) in tabletLayout.columns" :key="index" class="tablet-line">{{ line }}</span>
          </div>
          <span v-if="tabletLayout.sharedBottom" class="tablet-line tablet-shared">{{ tabletLayout.sharedBottom }}</span>
        </div>
      </div>

      <!-- 送花/贡品：单独一层；香炉与烛台另起一层，对齐纪念馆祭拜页 -->
      <div v-if="hasOffering" class="offerings-stage" role="group" tabindex="0" :aria-label="$t('供品')">
        <div class="offerings-row">
          <span v-for="item in stageOfferings" :key="item.id" class="offering-wrap" :class="item.className">
            <img
              class="offering"
              :class="{ 'offering-arrival': offeringAnimationIds.indexOf(item.id) !== -1 }"
              :src="item.image"
              :alt="$t(item.label)"
              @animationend="clearOfferingAnimation(item.id)"
            />
            <span v-if="item.className === 'lamp-offering'" class="flame-anchor lamp-flame"></span>
          </span>
        </div>
      </div>

      <div v-if="hasRitual" class="ritual-stage" role="group" :aria-label="$t('香') + $t('蜡烛') + $t('长明灯')">
        <span v-for="lamp in lampLayout.firstLeft" :key="'lamp-left-' + lamp" class="lamp-wrap">
          <img class="eternal-lamp" :src="offerings.lamp" :alt="$t('长明灯')" />
          <span class="flame-anchor lamp-flame"></span>
        </span>
        <div class="candle-wrap" role="img" :aria-label="$t('蜡烛')" :style="{ backgroundImage: 'url(' + offerings.candle + ')' }">
          <span v-if="offered.CANDLE" id="prayer-flame-1" class="flame-anchor"></span>
        </div>
        <div class="incense-group">
          <div
            class="burner-offering"
            role="img"
            :aria-label="$t('香炉')"
            :style="{ backgroundImage: 'url(' + offerings.burner + ')' }"
          ></div>
          <div
            class="incense-sticks"
            role="img"
            :aria-label="$t('香')"
            :style="{ backgroundImage: 'url(' + offerings.incense + ')' }"
          ></div>
          <div v-show="offered.INCENSE && showIncenseSmoke" class="incense-smoke-layer" aria-hidden="true">
            <canvas ref="incenseSmokeCanvas0" class="incense-smoke-canvas incense-smoke-0"></canvas>
            <canvas ref="incenseSmokeCanvas1" class="incense-smoke-canvas incense-smoke-1"></canvas>
            <canvas ref="incenseSmokeCanvas2" class="incense-smoke-canvas incense-smoke-2"></canvas>
          </div>
        </div>
        <div class="candle-wrap" role="img" :aria-label="$t('蜡烛')" :style="{ backgroundImage: 'url(' + offerings.candle + ')' }">
          <span v-if="offered.CANDLE" id="prayer-flame-2" class="flame-anchor"></span>
        </div>
        <span v-for="lamp in lampLayout.firstRight" :key="'lamp-right-' + lamp" class="lamp-wrap">
          <img class="eternal-lamp" :src="offerings.lamp" :alt="$t('长明灯')" />
          <span class="flame-anchor lamp-flame"></span>
        </span>
      </div>

      <aside class="prayer-tools" :aria-label="$t('祈福工具')">
        <button v-if="!isPublicSpace" type="button" class="tool-button" :aria-label="$t('更换祈福对象')" @click="openPicker"><van-icon name="apps-o" aria-hidden="true" /></button>
        <button type="button" class="tool-button" :aria-label="$t('祈福记录')" @click="openHistory"><van-icon name="todo-list-o" aria-hidden="true" /></button>
        <button
          type="button"
          class="tool-button sound-control"
          :class="{ muted: !offeringSoundEnabled }"
          :aria-label="$t(offeringSoundEnabled ? '关闭上贡音效' : '开启上贡音效')"
          :aria-pressed="offeringSoundEnabled"
          @click="toggleOfferingSound"
        >
          <van-icon name="volume-o" aria-hidden="true" />
          <span class="sound-slash" aria-hidden="true"></span>
        </button>
      </aside>

      <nav class="offering-actions" :class="{ 'with-paper-money': isAncestorSpace }" :aria-label="$t('祈福操作')">
        <button v-for="action in actionButtons" :key="action.id" type="button" :disabled="!currentSpace || savingAction" @click="openAction(action.id)">
          {{ $t(action.label) }}
        </button>
        <button v-if="isAncestorSpace" type="button" :disabled="!currentSpace || buyingPaperMoney" @click="openPaperMoney">{{ $t('纸钱') }}</button>
        <button type="button" :aria-label="$t('更多') + '：' + $t('个人信息')" @click="openProfile">{{ $t('更多') }}</button>
      </nav>

      <div v-show="atmosphereActive" class="atmosphere-layer" aria-hidden="true">
        <canvas ref="atmosphereCanvas" class="atmosphere-canvas"></canvas>
      </div>

      <!-- 上香拜佛动画（与纪念馆祭拜页一致，3 秒后自动隐藏） -->
      <div v-show="showBaifo" class="baifo-overlay" aria-hidden="true">
        <img :src="baifoGif" alt="" />
      </div>

      <!-- 先辈纸钱燃烧火焰 -->
      <PrayerPaperMoney :active="showPaperMoney" />
    </section>

    <section v-else-if="mode === 'picker'" class="prayer-subpage">
      <header class="subpage-header">
        <button type="button" class="text-control" :aria-label="$t('返回')" @click="backFromPicker"><van-icon name="arrow-left" aria-hidden="true" /></button>
        <h1>{{ $t('选择祈福对象') }}</h1>
        <span class="header-spacer"></span>
      </header>
      <div class="category-tabs" role="tablist">
        <button v-for="category in categories" :key="category.id" type="button" role="tab" :aria-selected="activeCategory === category.id" :class="{ active: activeCategory === category.id }" @click="activeCategory = category.id">
          {{ $t(category.label) }}
        </button>
      </div>
      <div class="picker-scroll">
        <template v-if="activeCategory !== 'ANCESTOR'">
          <p class="section-intro">{{ $t('选择一位祈福对象，开始礼拜') }}</p>
          <button v-for="item in categoryObjects" :key="item.id" type="button" class="catalog-row" @click="chooseCatalog(item)">
            <img :src="item.image" :alt="item.name" />
            <span class="catalog-copy"><strong>{{ $t(item.name) }}</strong><small>{{ $t(item.description) }}</small></span>
            <van-icon name="arrow" aria-hidden="true" />
          </button>
        </template>
        <template v-else>
          <p class="section-intro">{{ $t('为先人祈福，也可以创建专属牌位。') }}</p>
          <button type="button" class="create-tablet" @click="openCreate">
            <span class="create-mark"><van-icon name="plus" aria-hidden="true" /></span>
            <span><strong>{{ $t('创建先辈牌位') }}</strong><small>{{ $t('可选文字、单人或双人牌位') }}</small></span>
            <van-icon name="arrow" aria-hidden="true" />
          </button>
          <button v-for="item in ancestorSpaces" :key="item.id" type="button" class="saved-tablet" @click="selectSpace(item)">
            <img :src="tabletImage(item)" alt="" />
            <span><strong>{{ item.name }}</strong><small>{{ $t('已保存的先辈牌位') }}</small></span>
            <van-icon name="arrow" aria-hidden="true" />
          </button>
          <div v-if="ancestorSpaces.length === 0" class="empty-tablets">{{ $t('尚未创建先辈牌位') }}</div>
        </template>
      </div>
      <div class="subpage-bottom">
        <button type="button" class="secondary-button" @click="mode = 'scene'">{{ $t('返回祈福') }}</button>
        <button v-if="currentSpace && !preview && !isPublicSpace" type="button" class="delete-button" :disabled="deletingSpace" @click="confirmDeleteSpace">{{ $t('删除当前祈福对象') }}</button>
      </div>
    </section>

    <section v-else class="prayer-subpage create-subpage">
      <header class="subpage-header">
        <button type="button" class="text-control" :aria-label="$t('返回')" @click="mode = 'picker'"><van-icon name="arrow-left" aria-hidden="true" /></button>
        <h1>{{ $t('创建先辈牌位') }}</h1>
        <span class="header-spacer"></span>
      </header>
      <div class="create-scroll">
        <div class="form-section">
          <div class="form-label">{{ $t('牌位文字形式') }}</div>
          <div class="segmented-control">
            <button v-for="option in formTypes" :key="option.id" type="button" :class="{ selected: formType === option.id }" @click="formType = option.id">{{ $t(option.label) }}</button>
          </div>
        </div>

        <div v-if="formType === 'TEXT'" class="form-section">
          <label for="prayer-inscription" class="form-label">{{ $t('牌位文字') }}</label>
          <input id="prayer-inscription" v-model.trim="inscription" maxlength="60" :placeholder="$t('例如：先祖之灵位')" />
        </div>
        <div v-else-if="formType === 'SINGLE'" class="form-section field-grid">
          <label class="field-block"><span class="form-label">{{ $t('称谓') }}</span>
            <select v-model="relation"><option :value="'慈父'">{{ $t('慈父') }}</option><option :value="'慈母'">{{ $t('慈母') }}</option><option :value="'先人'">{{ $t('先人') }}</option><option :value="'恩师'">{{ $t('恩师') }}</option></select>
          </label>
          <label class="field-block"><span class="form-label">{{ $t('先辈姓名') }}</span><input v-model.trim="personName" maxlength="30" :placeholder="$t('请输入姓名')" /></label>
        </div>
        <!-- 双人：参考单人，两行「称谓 + 姓名」 -->
        <div v-else class="form-section double-rows">
          <div class="field-grid">
            <label class="field-block"><span class="form-label">{{ $t('称谓') }}</span>
              <select v-model="fatherRelation"><option :value="'慈父'">{{ $t('慈父') }}</option><option :value="'慈母'">{{ $t('慈母') }}</option><option :value="'先人'">{{ $t('先人') }}</option><option :value="'恩师'">{{ $t('恩师') }}</option></select>
            </label>
            <label class="field-block"><span class="form-label">{{ $t('先辈姓名') }}</span><input v-model.trim="fatherName" maxlength="30" :placeholder="$t('选填')" /></label>
          </div>
          <div class="field-grid">
            <label class="field-block"><span class="form-label">{{ $t('称谓') }}</span>
              <select v-model="motherRelation"><option :value="'慈父'">{{ $t('慈父') }}</option><option :value="'慈母'">{{ $t('慈母') }}</option><option :value="'先人'">{{ $t('先人') }}</option><option :value="'恩师'">{{ $t('恩师') }}</option></select>
            </label>
            <label class="field-block"><span class="form-label">{{ $t('先辈姓名') }}</span><input v-model.trim="motherName" maxlength="30" :placeholder="$t('选填')" /></label>
          </div>
        </div>

        <div class="preview-note"><strong>{{ $t('牌位预览') }}</strong><span>{{ previewName || $t('填写姓名后显示牌位文字') }}</span></div>

        <div class="form-section">
          <div class="form-label">{{ $t('牌位样式') }}</div>
          <div class="plaque-styles">
            <button v-for="style in plaqueStyles" :key="style.id" type="button" :class="{ selected: plaqueStyleId === style.id }" :aria-pressed="plaqueStyleId === style.id" @click="plaqueStyleId = style.id">
              <img :src="tablets[style.id]" alt="" /><span>{{ $t(style.label) }}</span>
            </button>
          </div>
        </div>
      </div>
      <div class="subpage-bottom"><button type="button" class="primary-button" :disabled="savingSpace" @click="saveAncestor">{{ savingSpace ? $t('正在保存…') : $t('保存并进入祈福') }}</button></div>
    </section>

    <van-popup v-model="showActionDialog" get-container="body" position="bottom" round close-on-popstate class="prayer-action-sheet" :aria-label="$t('祈愿留言')">
      <div class="sheet-heading"><h2>{{ actionTitle }}</h2><button type="button" :aria-label="$t('关闭')" @click="showActionDialog = false"><van-icon name="cross" aria-hidden="true" /></button></div>
      <div v-if="selectedAction === 'FRUIT'" class="food-offering-picker">
        <div class="food-offering-heading">
          <span>{{ $t('选择贡品') }}</span>
          <span class="food-offering-current">{{ selectedOffering ? $t(selectedOffering.label) : '' }}</span>
        </div>
        <div class="food-offering-categories" role="group" :aria-label="$t('贡品分类')">
          <button
            v-for="category in foodOfferingCategories"
            :key="category.id"
            type="button"
            :aria-pressed="activeOfferingCategory === category.id"
            :class="{ active: activeOfferingCategory === category.id }"
            @click="selectOfferingCategory(category.id)"
          >{{ $t(category.label) }}</button>
        </div>
        <div class="food-offering-scroll" role="group" :aria-label="$t(activeOfferingCategory === 'PASTRY' ? '糕点' : '菜品')">
          <button
            v-for="item in availableOfferingOptions"
            :key="item.id"
            type="button"
            class="food-offering-choice"
            :class="{ selected: selectedOfferingId === item.id }"
            :aria-pressed="selectedOfferingId === item.id"
            @click="selectFoodOffering(item)"
          >
            <img :src="item.image" alt="" />
            <span>{{ $t(item.label) }}</span>
            <van-icon v-if="selectedOfferingId === item.id" name="checked" aria-hidden="true" />
          </button>
        </div>
      </div>
      <label class="wish-label" for="prayer-wish">{{ $t('祈愿内容（选填）') }}</label>
      <textarea id="prayer-wish" v-model.trim="wishContent" maxlength="300" :placeholder="$t('写下此刻的祈愿')"></textarea>
      <div class="sheet-actions"><button type="button" class="secondary-button" @click="showActionDialog = false">{{ $t('取消') }}</button><button type="button" class="primary-button" :disabled="savingAction" @click="saveAction">{{ savingAction ? $t('正在保存…') : $t('确定') }}</button></div>
    </van-popup>

    <van-popup v-model="showHistory" get-container="body" position="bottom" round close-on-popstate class="prayer-history-sheet" :aria-label="$t('祈福记录')">
      <div class="sheet-heading"><h2>{{ $t('祈福记录') }}</h2><button type="button" :aria-label="$t('关闭')" @click="showHistory = false"><van-icon name="cross" aria-hidden="true" /></button></div>
      <div v-if="actionRecords.length" class="history-list"><div v-for="record in actionRecords" :key="record.id" class="history-row"><strong>{{ $t(actionLabel(record.actionType)) }}</strong><span>{{ formatTime(record.createDate) }}</span><p v-if="record.content">{{ record.content }}</p></div></div>
      <div v-else class="history-empty">{{ $t('还没有祈福记录') }}</div>
    </van-popup>

    <van-popup v-model="showPaperMoneyDialog" get-container="body" position="bottom" round close-on-popstate class="prayer-action-sheet" :aria-label="$t('烧纸钱')">
      <div class="sheet-heading"><h2>{{ $t('烧纸钱') }}</h2><button type="button" :aria-label="$t('关闭')" @click="showPaperMoneyDialog = false"><van-icon name="cross" aria-hidden="true" /></button></div>
      <p class="paper-money-tip">{{ $t('烧纸钱将消耗8云币') }}</p>
      <label class="wish-label" for="paper-money-wish">{{ $t('祈愿内容（选填）') }}</label>
      <textarea id="paper-money-wish" v-model.trim="paperMoneyWish" maxlength="300" :placeholder="$t('写下此刻的祈愿')"></textarea>
      <div class="sheet-actions"><button type="button" class="secondary-button" @click="showPaperMoneyDialog = false">{{ $t('取消') }}</button><button type="button" class="primary-button" :disabled="buyingPaperMoney" @click="confirmPaperMoney">{{ buyingPaperMoney ? $t('正在提交…') : $t('确定') }}</button></div>
    </van-popup>

    <van-dialog
      v-model="showDisclaimer"
      :show-cancel-button="false"
      :close-on-click-overlay="false"
      :confirm-button-text="$t('确定')"
      class="prayer-disclaimer-dialog"
      @confirm="confirmDisclaimer"
    >
      <p class="disclaimer-text">{{ $t('祈福免责声明') }}</p>
    </van-dialog>

    <van-dialog
      v-model="showDeleteDialog"
      show-cancel-button
      :confirm-button-text="$t('删除')"
      :cancel-button-text="$t('取消')"
      class="prayer-delete-dialog"
      @confirm="deleteCurrentSpace"
    >
      <p class="delete-confirm-text">{{ $t('删除当前祈福对象后不可恢复，确定删除吗？') }}</p>
    </van-dialog>
  </main>
</template>

<script>
import { mapGetters } from 'vuex'
import { Link } from '@/config/utils'
import constant from '@/config/constant'
import { isNative } from '@/native/platform'
import PrayerApi from '../api'
import { categories, objects, flowerOptions, foodOfferingCategories, foodOfferingOptions, offerings, tablets, objectForSpace } from '../catalog'
// 复用纪念馆祭拜页的上香/点烛动画：拜佛 GIF + 三路 canvas 烟雾 + PIXI 烛火
import IncenseSmoke from '@/modules/space/components/sacrifice/incenseSmoke'
import flameLayer from '@/modules/space/components/sacrifice/flameLayer'
import AtmospherePlayer from '../atmosphere'
import PrayerPaperMoney from './PrayerPaperMoney'
const baifoGif = require('@/modules/space/components/sacrifice/images/baifo.gif')
const disclaimerStorageKey = 'bian-prayer-disclaimer-confirmed'

const ACTIONS = [
  { id: 'INCENSE', label: '上香' },
  { id: 'CANDLE', label: '点烛' },
  { id: 'FLOWER', label: '送花' }
]
// 历史记录类型：贡品入口已移除，但历史贡品/长明灯仍要正常显示
const RECORD_ACTION_TYPES = ['INCENSE', 'CANDLE', 'FLOWER', 'FRUIT', 'LAMP']
// 商城商品对应的 bian-mobile 供品图：一笔购买展开为 mobile 祭拜页的一整组供品
const MOBILE_OFFERING_IMAGES = {
  'package-gua-guo': [
    require('@/modules/space/components/sacrifice/images/item_shuiguo.png'),
    require('@/modules/space/components/sacrifice/images/item_mantou.png'),
    require('@/modules/space/components/sacrifice/images/item_pan_ya.png'),
    require('@/modules/space/components/sacrifice/images/item_jiu_01.png')
  ],
  'package-jiu-xi': [
    require('@/modules/space/components/sacrifice/images/item_pk_jiuxi_hongsaorou.png'),
    require('@/modules/space/components/sacrifice/images/item_pk_jiuxi_ji.png'),
    require('@/modules/space/components/sacrifice/images/item_pk_jiuxi_maotai.png'),
    require('@/modules/space/components/sacrifice/images/item_pk_jiuxi_mifan.png'),
    require('@/modules/space/components/sacrifice/images/item_pk_jiuxi_mantou.png'),
    require('@/modules/space/components/sacrifice/images/item_pk_jiuxi_ya.png'),
    require('@/modules/space/components/sacrifice/images/item_pk_jiuxi_yu.png')
  ]
}

export default {
  name: 'Prayer',
  components: { PrayerPaperMoney },
  data () {
    return {
      mode: 'scene',
      presetBgm: [
        { key: 'prayer_buddhist', name: '佛教祈福背景音乐', author: '祈福', url: '/static/audio/fojiao.m4a' },
        { key: 'prayer_taoist', name: '道教祈福背景音乐', author: '祈福', url: '/static/audio/daojiao.m4a' },
        { key: 'prayer_ancestor', name: '先辈祈福背景音乐', author: '祈福', url: 'https://static-app01.yugusoft.com/bian/zangli.mp3' }
      ],
      currentBgmKey: '',
      categories,
      objects,
      flowerOptions,
      foodOfferingCategories,
      foodOfferingOptions,
      offerings,
      tablets,
      actionButtons: ACTIONS,
      formTypes: [
        { id: 'TEXT', label: '文字' },
        { id: 'SINGLE', label: '单人' },
        { id: 'DOUBLE', label: '双人' }
      ],
      plaqueStyles: [
        { id: 'rosewood', label: '红木' },
        { id: 'plain', label: '素木' },
        { id: 'carved', label: '雕花' }
      ],
      spaces: [],
      currentSpace: null,
      activeCategory: 'BUDDHIST',
      formType: 'SINGLE',
      plaqueStyleId: 'rosewood',
      relation: '慈父',
      personName: '',
      fatherRelation: '慈父',
      motherRelation: '慈母',
      fatherName: '',
      motherName: '',
      inscription: '',
      showActionDialog: false,
      showHistory: false,
      showDisclaimer: false,
      showDeleteDialog: false,
      deletingSpace: false,
      showPaperMoneyDialog: false,
      buyingPaperMoney: false,
      paperMoneyWish: '',
      showPaperMoney: false,
      wishContent: '',
      visibility: 'PRIVATE',   // 固定私语，不展示留言/私语选择
      selectedAction: 'INCENSE',
      selectedFlowerId: flowerOptions.length ? flowerOptions[0].id : 'rose',
      activeOfferingCategory: 'PASTRY',
      selectedOfferingId: 'shoutao',
      selectedOfferingByCategory: { PASTRY: 'shoutao', DISH: 'luohan-zhai' },
      actionRecords: [],
      offeringAnimationIds: [],
      offeringSoundEnabled: true,
      atmosphereActive: false,
      savingSpace: false,
      savingAction: false,
      loadingSpaces: false,
      preview: false,
      incenseLit: false,
      showIncense: false,      // 香支显示开关：拜佛 GIF 播完后才置 true
      showBaifo: false,        // 上香拜佛 GIF 动画
      showIncenseSmoke: false, // 三路烟雾 canvas
      baifoGif,
      pickerFromList: false   // 是否从首页「创建祈福」(?picker=1) 进入，决定左上角返回去向
    }
  },
  computed: {
    ...mapGetters({ user: 'userStore/user', isGuest: 'userStore/isGuest' }),
    // 公开祈福馆（样例馆）：只读预览，不提供更换/删除祈福对象；登录用户可在其中祈福
    isPublicSpace () {
      return !!(this.currentSpace && this.currentSpace.type === 2)
    },
    currentObject () {
      return objectForSpace(this.currentSpace)
    },
    categoryObjects () {
      return this.objects.filter(item => item.category === this.activeCategory)
    },
    ancestorSpaces () {
      return this.spaces.filter(item => item.prayerCategory === 'ANCESTOR')
    },
    isAncestorSpace () {
      return !!(this.currentSpace && this.currentSpace.prayerCategory === 'ANCESTOR')
    },
    // 牌位文字的公共展示数据：返回要显示的行（佛菩萨 1 行；先辈 TEXT/SINGLE 1 行；双人 2 行，父在前母在后）
    tabletLines () {
      if (!this.currentSpace) return []
      const space = this.currentSpace
      if (space.prayerCategory !== 'ANCESTOR') {
        return this.currentObject ? [this.currentObject.name] : []
      }
      if (space.formType === 'TEXT') {
        return [space.inscription || space.name || '']
      }
      if (space.formType === 'SINGLE') {
        return [(space.relation || '先人') + (space.personName || '') + '之灵位']
      }
      if (space.formType === 'DOUBLE') {
        const lines = []
        if (space.fatherName) lines.push((space.fatherRelation || '慈父') + space.fatherName + '之灵位')
        if (space.motherName) lines.push((space.motherRelation || '慈母') + space.motherName + '之灵位')
        return lines
      }
      return [space.name || '']
    },
    // 牌位竖排展示：双人「慈父/慈母」时共用首尾「慈」「之灵位」，中间父/母名两列（父右母左）
    tabletLayout () {
      const lines = this.tabletLines
      if (!lines.length) return null
      const space = this.currentSpace
      if (lines.length === 2 && space && space.formType === 'DOUBLE'
          && (space.fatherRelation || '慈父') === '慈父' && (space.motherRelation || '慈母') === '慈母'){
        return {
          sharedTop: '慈',
          columns: ['父' + (space.fatherName || ''), '母' + (space.motherName || '')],
          sharedBottom: '之灵位'
        }
      }
      return { sharedTop: '', columns: lines, sharedBottom: '' }
    },
    previewName () {
      if (this.formType === 'TEXT') return this.inscription
      if (this.formType === 'SINGLE') return this.personName ? this.relation + this.personName + '之灵位' : ''
      const names = []
      if (this.fatherName) names.push(this.fatherRelation + this.fatherName + '之灵位')
      if (this.motherName) names.push(this.motherRelation + this.motherName + '之灵位')
      return names.join(' / ')
    },
    canSaveAncestor () {
      if (this.formType === 'TEXT') return !!this.inscription
      if (this.formType === 'SINGLE') return !!this.personName
      return !!(this.fatherName || this.motherName)
    },
    actionTitle () {
      return this.$t(this.actionButtons.find(item => item.id === this.selectedAction).label)
    },
    // 仍在有效期内的祈福记录（无 endDate 的历史记录按未过期处理，避免老数据突然消失）
    activeRecords () {
      const now = Date.now()
      return this.actionRecords.filter(record => {
        if (!record) return false
        if (!record.endDate) return true
        const time = new Date(record.endDate).getTime()
        return !isNaN(time) && time > now
      })
    },
    // 已供过且仍在有效期的类型；香/烛容器常驻，这里只表示是否处于点燃状态
    offered () {
      const result = {}
      this.activeRecords.forEach(record => {
        if (record.productId === 'item-zhang-min-ding' || record.actionType === 'LAMP') {
          result.LAMP = true
          return
        }
        if (RECORD_ACTION_TYPES.indexOf(record.actionType) !== -1) result[record.actionType] = true
      })
      return result
    },
    offeringItems () {
      const items = []
      this.activeRecords.forEach(record => {
        if (record.actionType === 'FLOWER') {
          const flower = this.flowerOptions.find(item => item.id === record.flowerId)
          if (flower) {
            items.push({
              id: 'flower-' + record.id,
              className: 'flower-offering',
              image: flower.image,
              label: flower.label
            })
          }
        } else if (record.actionType === 'FRUIT') {
          const bundle = MOBILE_OFFERING_IMAGES[record.productId]
          if (bundle && bundle.length) {
            bundle.forEach((image, index) => {
              items.push({
                id: 'food-' + record.id + '-' + index,
                className: 'food-offering',
                image,
                label: '贡品'
              })
            })
            return
          }
          const selectedOffering = this.foodOfferingOptions.find(item => item.id === record.offeringId)
          if (selectedOffering) {
            items.push({
              id: 'food-' + record.id,
              className: 'food-offering',
              image: selectedOffering.image,
              label: selectedOffering.label
            })
          }
        }
      })
      return items
    },
    availableOfferingOptions () {
      return this.foodOfferingOptions.filter(item => item.category === this.activeOfferingCategory)
    },
    selectedOffering () {
      return this.foodOfferingOptions.find(item => item.id === this.selectedOfferingId) || null
    },
    hasOffering () {
      return this.stageOfferings.length > 0
    },
    hasRitual () {
      // 香炉与蜡烛容器常驻，只有点燃/熄灭状态由 offered 区分
      return !!this.currentSpace
    },
    eternalLampCount () {
      const purchases = this.activeRecords.filter(record => record && (record.productId === 'item-zhang-min-ding' || record.actionType === 'LAMP')).length
      return Math.min(purchases * 2, 12)
    },
    lampLayout () {
      const left = []
      const right = []
      for (let i = 0; i < this.eternalLampCount; i++) {
        if (i % 2 === 0) left.push(i)
        else right.push(i)
      }
      return {
        firstLeft: left.slice(-2).reverse(),
        firstRight: right.slice(0, 2),
        second: left.slice(0, -2).reverse().concat(right.slice(2))
      }
    },
    extraLampOfferings () {
      return this.lampLayout.second.map(id => ({
        id: 'lamp-extra-' + id,
        className: 'lamp-offering',
        image: this.offerings.lamp,
        label: '长明灯'
      }))
    },
    stageOfferings () {
      return this.extraLampOfferings.concat(this.offeringItems)
    },
    flowerWreaths () {
      const products = this.currentSpace && this.currentSpace.products
      return Array.isArray(products) ? products.filter(item => item === 'item-hua-quan') : []
    },
    danmakuItems () {
      return this.actionRecords
        .filter(record => record.content && String(record.content).trim())
        .slice(-30)
        .map(record => ({ id: record.id, content: String(record.content).trim() }))
    },
    storageKey () {
      return 'bian-prayer-current-space-' + (this.preview ? 'preview' : (this.user && this.user.id) || 'guest')
    }
  },
  watch: {
    'offered.CANDLE' () {
      // 有效期变化导致烛火点燃/熄灭时，重建火焰层
      this.$nextTick(this.syncFlames)
    },
    'offered.INCENSE' () {
      // 有效期变化导致香点燃/熄灭时，重建烟雾层
      this.$nextTick(this.syncEffects)
    },
    '$route.params.id' (id) {
      if (id && id !== 'preview' && !this.preview) this.loadRouteSpace(id)
    },
    currentSpace (space) {
      const bgmKey = this.prayerBgmKey(space)
      if (!bgmKey || this.currentBgmKey === bgmKey) return
      // 尊重用户的 bgm_play_state：用户停止后切换祈福对象不再强制播放
      this.$nextTick(() => this.tryHandleBgm(space))
    },
    mode (next) {
      if (next === 'scene') {
        this.syncEffects()
      } else {
        this.destroyFlames()
        this.destroyIncenseSmoke()
        this.destroyAtmosphere()
      }
    }
  },
  created () {
    this._offeringAnimationTimers = Object.create(null)
    try {
      if (typeof window !== 'undefined') {
        this.offeringSoundEnabled = window.localStorage.getItem('bian-prayer-offering-sound') !== 'off'
        this.showDisclaimer = window.localStorage.getItem(disclaimerStorageKey) !== '1'
      }
    } catch (error) {
      this.showDisclaimer = true
    }
    this.initialize()
    eventHub.$on(constant.EVENT_BUY_PRODUCT_SUCCESS, this.onBuyProductSuccess)
  },
  beforeDestroy () {
    // 退出/删除祈福馆（返回列表、跳其他页等）时停止背景音乐，避免声音残留
    this.stopBgm(true)
    eventHub.$off(constant.EVENT_BUY_PRODUCT_SUCCESS, this.onBuyProductSuccess)
    clearTimeout(this._baifoTimer)
    Object.keys(this._offeringAnimationTimers || {}).forEach(id => clearTimeout(this._offeringAnimationTimers[id]))
    this.destroyAtmosphere()
    this.destroyIncenseSmoke()
    this.destroyFlames()
    if (this._offeringAudioContext && this._offeringAudioContext.close) {
      this._offeringAudioContext.close().catch(() => {})
      this._offeringAudioContext = null
    }
  },
  methods: {
    async initialize () {
      const routeId = this.$route.params.id
      this.preview = process.env.NODE_ENV === 'development' && routeId === 'preview'
      if (this.preview) {
        this.spaces = this.readPreviewSpaces()
        this.currentSpace = { id: 'preview', spaceKind: 'PRAYER', prayerCategory: 'BUDDHIST', catalogId: 'shakyamuni', name: '释迦牟尼佛' }
        this.loadPreviewRecords()
        return
      }
      if (routeId) {
        await this.loadRouteSpace(routeId)
        // 从列表「修改祈福对象」进入：直接打开对象选择页，chooseCatalog 会更新当前空间
        if (this.$route.query && this.$route.query.change === '1') {
          this.openPicker()
        }
        return
      }
      // 从首页「创建祈福」进来带 ?picker=1：先切到 picker 页再加载数据，
      // 避免异步期间先渲染一帧祈福场景（中间页面）
      const openPicker = !!(this.$route.query && this.$route.query.picker === '1')
      this._pendingPicker = openPicker
      if (openPicker) {
        this.pickerFromList = true
        this.activeCategory = 'BUDDHIST'
        if (!this.showDisclaimer) this.mode = 'picker'
      }
      this.loadingSpaces = true
      try {
        this.spaces = await PrayerApi.listSpaces()
        const selectedId = localStorage.getItem(this.storageKey)
        this.currentSpace = this.spaces.find(item => String(item.id) === String(selectedId)) || null
        if (this.currentSpace) await this.loadSpaceState(this.currentSpace.id)
        // 列表没有祭拜对象时，确认免责后直接进入新建/选择页
        if (!this.currentSpace && !this.spaces.length) this._pendingPicker = true
        if (this._pendingPicker && !this.showDisclaimer) this.mode = 'picker'
      } catch (error) {
        this.$toast(this.$t('祈福对象加载失败，请稍后重试'))
      } finally {
        this.loadingSpaces = false
      }
    },
    onBuyProductSuccess () {
      if (!this.currentSpace || !this.currentSpace.id || this.preview) return
      PrayerApi.getSpace(this.currentSpace.id).then(space => {
        if (!space || space.spaceKind !== 'PRAYER') return
        this.currentSpace = space
        return PrayerApi.listActions(this.currentSpace.id)
      }).then(records => {
        if (!Array.isArray(records)) return
        this.actionRecords = records
        this.incenseLit = this.activeRecords.some(record => record.actionType === 'INCENSE')
        this.showIncense = this.incenseLit
        this.$nextTick(this.syncEffects)
      }).catch(() => {})
    },
    async loadRouteSpace (id) {
      if (id === 'preview') return
      try {
        const space = await PrayerApi.getSpace(id)
        if (!space || space.spaceKind !== 'PRAYER') throw new Error('not a prayer space')
        this.currentSpace = space
        localStorage.setItem(this.storageKey, String(space.id))
        await this.loadSpaceState(space.id)
      } catch (error) {
        this.currentSpace = null
        this.actionRecords = []
        this.incenseLit = false
        this.showIncense = false
        this.showBaifo = false
        clearTimeout(this._baifoTimer)
        this.destroyIncenseSmoke()
        this.destroyFlames()
        // 游客访问非公开祈福馆（后端 403/未登录）：跳登录，登录后回到本页
        const status = error && error.response && error.response.status
        const data = error && error.response && error.response.data
        if (this.isGuest && (status === 403 || status === 401 || (data && data.result == -10001))) {
          this.$router.replace({ path: '/login', query: { redirect: this.$route.fullPath } })
          return
        }
        this.$toast(this.$t('祈福对象加载失败，请稍后重试'))
      }
    },
    async loadSpaceState (spaceId) {
      if (this.preview) {
        this.loadPreviewRecords(spaceId)
        return
      }
      this.actionRecords = await PrayerApi.listActions(spaceId)
      this.incenseLit = this.activeRecords.some(record => record.actionType === 'INCENSE')
      this.showIncense = this.incenseLit
      this.syncPaperMoneyState()
      this.syncEffects()
    },
    syncPaperMoneyState () {
      const space = this.currentSpace
      const products = space && space.products
      this.showPaperMoney = !!(this.isAncestorSpace && Array.isArray(products) && products.indexOf('item-zhi-qian') >= 0)
    },
    // 根据当前记录恢复视觉特效：三路烟雾 + 烛火
    syncEffects () {
      this.$nextTick(() => {
        this.initIncenseSmoke()
        this.syncFlames()
      })
    },
    initIncenseSmoke () {
      this.destroyIncenseSmoke()
      if (!this.offered.INCENSE || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
        this.showIncenseSmoke = false
        return
      }
      this.showIncenseSmoke = true
      this.$nextTick(() => {
        this._incenseSmoke = [0, 1, 2].map(index => {
          const canvas = this.$refs['incenseSmokeCanvas' + index]
          return canvas ? new IncenseSmoke(canvas, { emitterIndex: index }) : null
        }).filter(Boolean)
      })
    },
    destroyIncenseSmoke () {
      if (this._incenseSmoke) {
        this._incenseSmoke.forEach(instance => instance && instance.destroy())
        this._incenseSmoke = null
      }
      this.showIncenseSmoke = false
    },
    syncFlames () {
      if (typeof flameLayer === 'undefined') return
      // 先清掉共享层里可能残留的其他页面烛火，再按当前记录重建
      flameLayer.clear()
      this._flames = {}
      let anchors = []
      if (this.offered.CANDLE) {
        anchors = anchors.concat(['prayer-flame-1', 'prayer-flame-2']
          .map(id => document.getElementById(id)).filter(Boolean))
      }
      anchors = anchors.concat(Array.prototype.slice.call(document.querySelectorAll('.lamp-flame')))
      anchors.forEach((el, index) => { this._flames[el.id || 'lamp-flame-' + index] = flameLayer.addFlame(el) })
      flameLayer.updatePositions()
    },
    destroyFlames () {
      if (flameLayer && flameLayer.clear) flameLayer.clear()
      this._flames = {}
    },
    playBaifo () {
      // 上香成功：先播拜佛 GIF 3 秒，再显示香支与烟雾（与纪念馆祭拜页一致）
      this.showBaifo = false
      this.showIncense = false
      this.$nextTick(() => {
        this.showBaifo = true
        clearTimeout(this._baifoTimer)
        this._baifoTimer = setTimeout(() => {
          this.showBaifo = false
          this.showIncense = true
          this.$nextTick(this.initIncenseSmoke)
        }, 3000)
      })
    },
    // 游客点击祈福相关操作：跳登录页，登录成功后回到当前祈福页
    requireLogin () {
      if (!this.isGuest) return false
      this.$router.push({ path: '/login', query: { redirect: this.$route.fullPath } })
      return true
    },
    openHistory () {
      if (this.requireLogin()) return
      this.showHistory = true
    },
    async openPicker () {
      // 公开祈福馆没有"更换祈福对象"；游客需要登录后才能选择/更换祈福对象
      if (this.isPublicSpace) return
      if (this.requireLogin()) return
      this.activeCategory = 'BUDDHIST'
      if (!this.preview && !this.spaces.length && !this.loadingSpaces) {
        try { this.spaces = await PrayerApi.listSpaces() } catch (error) { this.$toast(this.$t('祈福对象加载失败，请稍后重试')) }
      }
      this.mode = 'picker'
    },
    openCreate () {
      if (this.isPublicSpace) return
      if (this.requireLogin()) return
      this.formType = 'SINGLE'
      this.personName = ''
      this.fatherName = ''
      this.motherName = ''
      this.inscription = ''
      this.plaqueStyleId = 'rosewood'
      this.mode = 'create'
    },
    async chooseCatalog (item) {
      if (this.isPublicSpace) return
      if (this.requireLogin()) return
      // 选择/创建祈福对象对所有登录用户开放
      if (this.preview) {
        this.enterSpace({ id: 'preview-' + item.id, spaceKind: 'PRAYER', prayerCategory: item.category, catalogId: item.id, name: item.name })
        return
      }
      // 已在某个祈福空间里点「更换对象」：更新当前空间的对象，不新建（保留历史祈福记录）
      if (this.currentSpace && this.currentSpace.id && !this.pickerFromList) {
        this.savingSpace = true
        try {
          const payload = { prayerCategory: item.category, catalogId: item.id }
          const space = await PrayerApi.updateSpace(this.currentSpace.id, payload)
          eventHub.$emit(constant.EVENT_MODIFY_SPACE_SUCCESS, space)
          const index = this.spaces.findIndex(s => s.id === space.id)
          if (index > -1) this.spaces.splice(index, 1, space)
          else this.spaces.unshift(space)
          this.enterSpace(space)
        } catch (error) {
          this.handlePrayerError(error, '保存失败，请稍后重试')
        } finally {
          this.savingSpace = false
        }
        return
      }
      // 从首页「创建祈福」进来（或尚未选中空间）：已有同对象则直接切换，否则新建
      const existing = this.spaces.find(space => space.catalogId === item.id)
      if (existing) {
        this.selectSpace(existing)
        return
      }
      this.savingSpace = true
      try {
        const space = await PrayerApi.createSpace({ prayerCategory: item.category, catalogId: item.id })
        eventHub.$emit(constant.EVENT_CREATE_SPACE_SUCCESS, space)
        this.spaces.unshift(space)
        this.enterSpace(space)
      } catch (error) {
        this.handlePrayerError(error, '保存失败，请稍后重试')
      } finally {
        this.savingSpace = false
      }
    },
    selectSpace (space) {
      if (this.isPublicSpace) return
      if (this.requireLogin()) return
      this.enterSpace(space)
    },
    enterSpace (space) {
      const switched = !this.currentSpace || String(this.currentSpace.id) !== String(space.id) || this.currentSpace.catalogId !== space.catalogId
      if (switched) {
        this.actionRecords = []
        this.incenseLit = false
        this.showIncense = false
        this.destroyFlames()
        this.destroyIncenseSmoke()
        this.destroyAtmosphere()
      }
      this.currentSpace = space
      this.mode = 'scene'
      // 已进入场景：后续点「更换对象」应走更新当前空间，不再当「从首页创建」处理
      this.pickerFromList = false
      localStorage.setItem(this.storageKey, String(space.id))
      this.syncPaperMoneyState()
      if (this.preview) {
        this.loadPreviewRecords()
      } else {
        const path = '/prayer/' + space.id
        if (this.$route.path === path) this.loadRouteSpace(space.id)
        else this.$router.replace(path)
      }
    },
    async saveAncestor () {
      if (this.isPublicSpace) return
      if (this.requireLogin()) return
      if (this.savingSpace) return
      if (!this.canSaveAncestor) {
        this.$toast(this.$t(this.formType === 'TEXT' ? '请先填写牌位文字' : '请先填写先辈姓名'))
        return
      }
      const payload = {
        prayerCategory: 'ANCESTOR',
        formType: this.formType,
        plaqueStyleId: this.plaqueStyleId,
        relation: this.relation,
        personName: this.personName,
        fatherRelation: this.fatherRelation,
        motherRelation: this.motherRelation,
        fatherName: this.fatherName,
        motherName: this.motherName,
        inscription: this.inscription
      }
      this.savingSpace = true
      try {
        let space
        if (this.preview) {
          space = Object.assign({ id: 'preview-ancestor-' + Date.now(), spaceKind: 'PRAYER', prayerCategory: 'ANCESTOR' }, payload, { name: this.previewName })
          const saved = this.readPreviewSpaces()
          saved.unshift(space)
          localStorage.setItem('bian-prayer-preview-spaces', JSON.stringify(saved))
          this.spaces = saved
        } else {
          space = await PrayerApi.createSpace(payload)
          eventHub.$emit(constant.EVENT_CREATE_SPACE_SUCCESS, space)
          this.spaces.unshift(space)
        }
        this.enterSpace(space)
      } catch (error) {
        this.handlePrayerError(error, '保存失败，请稍后重试')
      } finally {
        this.savingSpace = false
      }
    },
    openAction (action) {
      if (this.requireLogin()) return
      if (!this.currentSpace) {
        this.$toast(this.$t('请先选择祈福对象'))
        this.openPicker()
        return
      }
      // 贡品沿用纪念馆的祭品商城页（截图中的 /store/info）
      if (action === 'FRUIT') {
        if (String(this.currentSpace.id).indexOf('preview') === 0) {
          this.$toast(this.$t('请先选择祈福对象'))
          return
        }
        Link(`/store/info?space_id=${this.currentSpace.id}&kind=prayer`)
        return
      }
      this.selectedAction = action
      if ((action === 'FLOWER' || action === 'FRUIT') && this.offeringSoundEnabled) this.prepareOfferingAudio()
      if (action === 'FLOWER' && !this.flowerOptions.some(item => item.id === this.selectedFlowerId)) {
        this.selectedFlowerId = this.flowerOptions[0].id
      }
      if (action === 'FRUIT' && !this.foodOfferingOptions.some(item => item.id === this.selectedOfferingId)) {
        this.selectedOfferingId = this.foodOfferingOptions[0].id
        this.activeOfferingCategory = this.foodOfferingOptions[0].category
      }
      this.wishContent = ''
      this.visibility = 'PRIVATE'
      this.showActionDialog = true
    },
    openPaperMoney () {
      if (this.requireLogin()) return
      if (!this.currentSpace || !this.isAncestorSpace) return
      if (String(this.currentSpace.id).indexOf('preview') === 0) {
        this.$toast(this.$t('预览模式不支持购买'))
        return
      }
      this.paperMoneyWish = ''
      this.showPaperMoneyDialog = true
    },
    async confirmPaperMoney () {
      if (!this.currentSpace || this.buyingPaperMoney) return
      this.buyingPaperMoney = true
      const spaceId = this.currentSpace.id
      const content = this.paperMoneyWish
      try {
        const rsp = await PrayerApi.buy(spaceId, 'item-zhi-qian', { content, visibility: 'PRIVATE' })
        this.showPaperMoneyDialog = false
        this.showPaperMoney = true
        if (!Array.isArray(this.currentSpace.products)) this.currentSpace.products = []
        if (this.currentSpace.products.indexOf('item-zhi-qian') < 0) this.currentSpace.products.push('item-zhi-qian')
        if (rsp && rsp.record) this.actionRecords.unshift(rsp.record)
        this.$toast(this.$t('纸钱已送达'))
      } catch (error) {
        const data = error && error.response && error.response.data
        const code = data && data.errorCode
        if (code === -9999 || (data && String(data.error || '').indexOf('余额不足') > -1)) {
          this.$toast(data.error || this.$t('余额不足，请先充值'))
          setTimeout(() => Link(isNative() ? '/points' : `/store/info?space_id=${spaceId}&kind=prayer`), 1500)
        } else {
          this.handlePrayerError(error, '购买失败，请稍后重试')
        }
      } finally {
        this.buyingPaperMoney = false
      }
    },
    async saveAction () {
      if (!this.currentSpace || this.savingAction) return
      if (this.wishContent.length > 300) {
        this.$toast(this.$t('祈愿内容最多300字'))
        return
      }
      this.savingAction = true
      try {
        const payload = { actionType: this.selectedAction, content: this.wishContent, visibility: 'PRIVATE' }
        // 仅在原生 App 内按点数计费；H5/旧前端不传该字段，后端保持原逻辑
        if (isNative() && window.CdvPurchase) payload.chargePoints = true
        if (this.selectedAction === 'FLOWER') payload.flowerId = this.selectedFlowerId
        if (this.selectedAction === 'FRUIT') payload.offeringId = this.selectedOfferingId
        const responseRecord = this.preview
          ? Object.assign({ id: Date.now(), createDate: new Date().toISOString() }, payload)
          : await PrayerApi.createAction(this.currentSpace.id, payload)
        const record = Object.assign({}, responseRecord, payload)
        this.actionRecords.unshift(record)
        if (this.selectedAction === 'FLOWER' || this.selectedAction === 'FRUIT') {
          this.animateNewOffering(record)
          this.playOfferingChime()
        }
        if (this.selectedAction === 'FLOWER') this.playAtmosphere()
        if (this.selectedAction === 'INCENSE') { this.incenseLit = true; this.playBaifo() }
        if (this.selectedAction === 'CANDLE') this.$nextTick(this.syncFlames)
        if (this.preview) localStorage.setItem(this.previewRecordsKey(this.currentSpace.id), JSON.stringify(this.actionRecords))
        this.showActionDialog = false
        this.$toast(this.$t('祈福已记录'))
      } catch (error) {
        const data = error && error.response && error.response.data
        const message = String((data && (data.message || data.msg || data.error)) || '')
        if (data && data.errorCode === -9999 || message.indexOf('点数不足') > -1 || message.indexOf('余额不足') > -1) {
          this.$toast(this.$t('点数不足，请先购买点数'))
          Link('/points')
          return
        }
        this.handlePrayerError(error, '保存失败，请稍后重试')
      } finally {
        this.savingAction = false
      }
    },
    selectOfferingCategory (categoryId) {
      this.activeOfferingCategory = categoryId
      const options = this.foodOfferingOptions.filter(item => item.category === categoryId)
      if (options.length) {
        const previousId = this.selectedOfferingByCategory[categoryId]
        this.selectedOfferingId = options.some(item => item.id === previousId) ? previousId : options[0].id
      }
    },
    selectFoodOffering (item) {
      this.selectedOfferingId = item.id
      this.selectedOfferingByCategory[item.category] = item.id
    },
    toggleOfferingSound () {
      this.offeringSoundEnabled = !this.offeringSoundEnabled
      try {
        window.localStorage.setItem('bian-prayer-offering-sound', this.offeringSoundEnabled ? 'on' : 'off')
      } catch (error) {}
      if (this.offeringSoundEnabled) this.prepareOfferingAudio()
    },
    prefersReducedMotion () {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    },
    playAtmosphere () {
      if (this.prefersReducedMotion()) return
      const subject = this.currentSpace || this.currentObject
      this.atmosphereActive = true
      this.$nextTick(() => {
        const canvas = this.$refs.atmosphereCanvas
        if (!canvas) return
        if (!this._atmosphere || this._atmosphere.canvas !== canvas) {
          if (this._atmosphere) this._atmosphere.destroy()
          this._atmosphere = new AtmospherePlayer(canvas)
        }
        this._atmosphere.play({
          subject,
          onDone: () => {
            this.atmosphereActive = false
          }
        })
      })
    },
    destroyAtmosphere () {
      if (this._atmosphere) {
        this._atmosphere.destroy()
        this._atmosphere = null
      }
      this.atmosphereActive = false
    },
    animateNewOffering (record) {
      const itemId = (record.actionType === 'FLOWER' ? 'flower-' : 'food-') + record.id
      const reduceMotion = this.prefersReducedMotion()
      if (!reduceMotion) {
        this.offeringAnimationIds.push(itemId)
        this._offeringAnimationTimers[itemId] = setTimeout(() => this.clearOfferingAnimation(itemId), 900)
      }
      this.$nextTick(() => {
        const stage = this.$el.querySelector('.offerings-stage')
        if (!stage) return
        const target = stage.querySelector(reduceMotion ? '.offering' : '.offering-arrival')
        if (target) stage.scrollLeft = Math.max(0, target.offsetLeft - 8)
      })
    },
    clearOfferingAnimation (itemId) {
      if (this._offeringAnimationTimers && this._offeringAnimationTimers[itemId]) {
        clearTimeout(this._offeringAnimationTimers[itemId])
        delete this._offeringAnimationTimers[itemId]
      }
      this.offeringAnimationIds = this.offeringAnimationIds.filter(id => id !== itemId)
    },
    prepareOfferingAudio () {
      if (!this.offeringSoundEnabled || typeof window === 'undefined') return
      const AudioContext = window.AudioContext || window.webkitAudioContext
      if (!AudioContext) return
      try {
        if (!this._offeringAudioContext) this._offeringAudioContext = new AudioContext()
        if (this._offeringAudioContext.state === 'suspended') {
          this._offeringAudioContext.resume().catch(() => {})
        }
      } catch (error) {
        this._offeringAudioContext = null
      }
    },
    playOfferingChime () {
      if (!this.offeringSoundEnabled || document.hidden) return
      this.prepareOfferingAudio()
      const context = this._offeringAudioContext
      if (!context || context.state === 'closed') return
      const play = () => {
        if (context.state && context.state !== 'running') return
        const now = context.currentTime
        ;[
          { frequency: 659.25, delay: 0, duration: 0.46, volume: 0.06 },
          { frequency: 987.77, delay: 0.07, duration: 0.56, volume: 0.03 }
        ].forEach(tone => {
          const oscillator = context.createOscillator()
          const gain = context.createGain()
          const start = now + tone.delay
          oscillator.type = 'sine'
          oscillator.frequency.setValueAtTime(tone.frequency, start)
          gain.gain.setValueAtTime(0.0001, start)
          gain.gain.exponentialRampToValueAtTime(tone.volume, start + 0.025)
          gain.gain.exponentialRampToValueAtTime(0.0001, start + tone.duration)
          oscillator.connect(gain)
          gain.connect(context.destination)
          oscillator.start(start)
          oscillator.stop(start + tone.duration + 0.02)
          oscillator.onended = () => { oscillator.disconnect(); gain.disconnect() }
        })
      }
      if (context.state === 'suspended') context.resume().then(play).catch(() => {})
      else play()
    },
    tabletImage (space) {
      return tablets[space.plaqueStyleId] || tablets.rosewood
    },
    actionLabel (id) {
      if (id === 'ZHIQIAN') return '烧纸钱'
      const action = this.actionButtons.find(item => item.id === id)
      return action ? action.label : '祈福'
    },
    formatTime (value) {
      const date = value ? new Date(value) : new Date()
      if (isNaN(date.getTime())) return ''
      return date.toLocaleString()
    },
    readPreviewSpaces () {
      try { return JSON.parse(localStorage.getItem('bian-prayer-preview-spaces') || '[]') } catch (error) { return [] }
    },
    previewRecordsKey (spaceId) {
      return 'bian-prayer-preview-records-' + spaceId
    },
    loadPreviewRecords (spaceId) {
      const key = this.previewRecordsKey(spaceId || (this.currentSpace && this.currentSpace.id) || 'default')
      try { this.actionRecords = JSON.parse(localStorage.getItem(key) || '[]') } catch (error) { this.actionRecords = [] }
      this.incenseLit = this.activeRecords.some(record => record.actionType === 'INCENSE')
      this.showIncense = this.incenseLit
      this.syncEffects()
    },
    confirmDisclaimer () {
      try { window.localStorage.setItem(disclaimerStorageKey, '1') } catch (error) {}
      this.showDisclaimer = false
      if (this._pendingPicker) {
        this._pendingPicker = false
        this.activeCategory = 'BUDDHIST'
        this.mode = 'picker'
      }
    },
    confirmDeleteSpace () {
      if (this.isPublicSpace || this.requireLogin()) return
      if (!this.currentSpace || this.preview || this.deletingSpace) return
      this.showDeleteDialog = true
    },
    async deleteCurrentSpace () {
      const space = this.currentSpace
      if (!space || !space.id || this.preview || this.deletingSpace) return
      this.deletingSpace = true
      try {
        await PrayerApi.deleteSpace(space.id)
        this.spaces = this.spaces.filter(item => String(item.id) !== String(space.id))
        try { localStorage.removeItem(this.storageKey) } catch (error) {}
        this.currentSpace = null
        this.actionRecords = []
        this.incenseLit = false
        this.showIncense = false
        this.showBaifo = false
        clearTimeout(this._baifoTimer)
        this.destroyFlames()
        this.destroyIncenseSmoke()
        this.destroyAtmosphere()
        this.$toast(this.$t('删除成功'))
        this.stopBgm(true)
        eventHub.$emit(constant.EVENT_DELETE_SPACE_SUCCESS, space.id)
        this.$router.replace('/list')
      } catch (error) {
        this.handlePrayerError(error, '删除失败，请稍后重试')
      } finally {
        this.deletingSpace = false
      }
    },
    handlePrayerError (error, fallbackKey) {
      this.$toast(this.$t(fallbackKey))
    },
    openProfile () {
      if (this.requireLogin()) return
      // 从祈福场景「更多」进入时带上来源与当前祈福对象，账号设置页据此展示祭奠物品商城
      const spaceId = this.currentSpace && String(this.currentSpace.id).indexOf('preview') !== 0 ? this.currentSpace.id : ''
      Link('/user_center', { from: 'prayer', space_id: spaceId })
    },
    backFromPicker () {
      // 从首页「创建祈福」进来的：返回祈福馆列表；从祈福场景内进来的：退回场景
      if (this.pickerFromList){
        this.stopBgm(true)
        this.$router.replace('/list')
        return
      }
      this.mode = 'scene'
    },
    leavePrayer () {
      if (this.mode !== 'scene') {
        this.mode = 'scene'
        return
      }
      if (this.preview) {
        this.stopBgm(true)
        this.$router.replace('/space/sacrifice/preview')
        return
      }
      // 返回祈福馆列表页（/list 已改为展示用户创建的祈福馆）
      this.stopBgm(true)
      this.$router.replace('/list')
    }
  }
}
</script>

<style lang="less" scoped>
@import "~@/config/config.less";

.prayer-app {
  position: fixed;
  inset: 0;
  overflow: hidden;
  color: #f5ead6;
  background: radial-gradient(ellipse at 50% 43%, rgba(126, 126, 126, .13) 0%, rgba(67, 67, 67, .065) 30%, rgba(15, 15, 15, 0) 68%), #050505;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
  button { font: inherit; cursor: pointer; }
  button:focus-visible, input:focus-visible, textarea:focus-visible, select:focus-visible { outline: 2px solid #efd093; outline-offset: 2px; }
  button:active { opacity: .78; }
}

.prayer-scene { position: absolute; inset: 0; overflow: hidden; }
.prayer-topbar { position: absolute; z-index: 3; top: ~"max(8px, env(safe-area-inset-top))"; left: 12px; right: 12px; height: 48px; display: flex; align-items: center; justify-content: space-between; }
.round-control, .tool-button { display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%; background: #825621; color: #fff8e9; font-size: 20px; }
.sound-control { position: relative; }
.sound-slash { position: absolute; top: 21px; left: 12px; width: 21px; height: 2px; border-radius: 1px; background: #fff8e9; opacity: 0; transform: rotate(-45deg); transition: opacity .16s ease; }
.sound-control.muted .sound-slash { opacity: 1; }
.prayer-plaque { position: absolute; top: ~"max(8px, env(safe-area-inset-top) + 6px)"; left: 16%; right: 16%; height: 44px; display: flex; align-items: center; justify-content: center; border: 0; background: transparent; box-shadow: none; color: #d8a54d; font-family: STKaiti, KaiTi, serif; font-size: 18px; letter-spacing: 4px; cursor: pointer; }
.prayer-plaque:active { opacity: .8; }
.prayer-hero { position: absolute; top: 12%; bottom: 40%; left: 12%; right: 12%; display: flex; align-items: center; justify-content: center; }
.prayer-hero.no-plaque { top: 8%; }
.prayer-halo { position: absolute; z-index: 0; top: -8%; left: 50%; width: 88%; height: 72%; transform: translateX(-50%); overflow: visible; pointer-events: none; }
.prayer-halo circle:first-of-type { transform-box: view-box; transform-origin: 50% 50%; animation: prayer-halo-pulse 4.8s ease-in-out infinite; }
.prayer-halo-rays { transform-box: view-box; transform-origin: 50% 50%; animation: prayer-halo-rotate 48s linear infinite, prayer-halo-glint 6.8s ease-in-out infinite; }
.prayer-halo circle:nth-of-type(2) { animation: prayer-halo-glint 6.8s ease-in-out infinite; }
.prayer-halo circle:nth-of-type(3) { animation: prayer-halo-glint 6.8s ease-in-out -3.4s infinite; }
.prayer-object-image { position: relative; z-index: 1; width: 100%; height: 100%; object-fit: contain; object-position: center bottom; }
.hero-prompt { min-width: ~"min(68vw, 330px)"; min-height: 84px; display: flex; align-items: center; justify-content: center; gap: 12px; border: 1px solid rgba(190, 135, 72, .65); border-radius: 7px; background: rgba(46, 26, 13, .88); color: #f4e5cb; font-size: 19px; letter-spacing: 1px; }
.hero-prompt .van-icon { font-size: 23px; color: #d8a54d; }
.tablet-title { position: absolute; z-index: 2; top: 20%; bottom: 28%; left: 50%; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; }
.tablet-columns { display: flex; flex-direction: row-reverse; align-items: flex-start; justify-content: center; gap: 10px; }
.tablet-line { writing-mode: vertical-rl; text-orientation: upright; letter-spacing: 5px; color: #f6db95; font-family: STKaiti, KaiTi, serif; font-size: clamp(15px, 4.2vw, 22px); text-align: center; text-shadow: 0 1px 4px #571800; }
.tablet-shared { letter-spacing: 5px; }
.offerings-stage { position: absolute; z-index: 1; left: 11%; right: ~"max(56px, 11%)"; bottom: ~"calc(max(150px, env(safe-area-inset-bottom) + 140px))"; height: 20vw; max-height: 110px; min-height: 72px; overflow-x: auto; overflow-y: hidden; overscroll-behavior-x: contain; scroll-snap-type: x proximity; scroll-behavior: smooth; -webkit-overflow-scrolling: touch; scrollbar-width: thin; scrollbar-color: rgba(193, 144, 81, .55) transparent; }
.offerings-stage:focus-visible { outline: 2px solid #efd093; outline-offset: 2px; }
.offerings-stage::-webkit-scrollbar { height: 2px; }
.offerings-stage::-webkit-scrollbar-track { background: transparent; }
.offerings-stage::-webkit-scrollbar-thumb { border-radius: 2px; background: rgba(193, 144, 81, .55); }
.offerings-row { display: flex; align-items: flex-end; justify-content: center; gap: ~"min(2vw, 10px)"; width: max-content; min-width: 100%; height: 100%; box-sizing: border-box; padding: 0 4px; }
.offering-wrap { position: relative; flex: 0 0 auto; height: 100%; display: flex; align-items: flex-end; justify-content: center; }
.offering { display: block; width: 100%; height: 100%; object-fit: contain; filter: drop-shadow(0 2px 5px rgba(183, 121, 46, .2)); }
.offering-arrival { transform-origin: center bottom; animation: offering-arrival .62s cubic-bezier(.2, .78, .25, 1) both; }
@keyframes offering-arrival {
  0% { opacity: 0; transform: translate3d(0, 16px, 0) scale(.88); }
  72% { opacity: 1; transform: translate3d(0, -2px, 0) scale(1.025); }
  100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
}
.atmosphere-layer { position: absolute; z-index: 2; inset: 0; overflow: hidden; pointer-events: none; }
.atmosphere-canvas { display: block; width: 100%; height: 100%; }
.flower-offering, .fruit-offering, .food-offering { flex: 0 0 auto; width: ~"min(11vw, 48px)"; height: ~"min(11vw, 48px)"; align-self: flex-end; scroll-snap-align: start; }
.lamp-offering { flex: 0 0 auto; width: ~"min(8.8vw, 38.4px)"; height: ~"min(8.8vw, 38.4px)"; align-self: flex-end; scroll-snap-align: start; }
.ritual-stage { position: absolute; z-index: 1; left: 11%; right: ~"max(56px, 11%)"; bottom: ~"calc(max(214px, env(safe-area-inset-bottom) + 204px))"; height: 20vw; max-height: 96px; min-height: 76px; display: flex; align-items: flex-end; justify-content: center; gap: ~"min(2vw, 10px)"; }
.ritual-stage::before { content: ''; position: absolute; left: -4%; right: -4%; bottom: -4px; height: 10px; border-radius: 50%; background: linear-gradient(90deg, transparent, rgba(139, 88, 39, .5) 12%, rgba(207, 148, 76, .68) 50%, rgba(139, 88, 39, .5) 88%, transparent); box-shadow: 0 4px 12px rgba(0, 0, 0, .6); pointer-events: none; }
.lamp-wrap { position: relative; flex: 0 0 auto; width: ~"min(8.8vw, 38.4px)"; height: ~"min(8.8vw, 38.4px)"; display: flex; align-items: flex-end; justify-content: center; }
.eternal-lamp { display: block; width: 100%; height: 100%; object-fit: contain; pointer-events: none; }
.incense-group { position: relative; z-index: 2; flex: 0 0 auto; width: ~"min(10vw, 48px)"; height: ~"min(10vw, 48px)"; }
.burner-offering { position: absolute; top: 0; right: 0; bottom: 0; left: 0; background-position: center; background-repeat: no-repeat; background-size: 100% 100%; }
.candle-wrap { position: relative; flex: 0 0 auto; width: ~"min(10vw, 48px)"; height: ~"min(10vw, 48px)"; background-position: center; background-repeat: no-repeat; background-size: 100% 100%; }
.flame-anchor { position: absolute; left: 50%; top: -35%; width: 40%; height: 40%; transform: translateX(-50%); pointer-events: none; }
.lamp-flame { top: -13px; width: ~"min(10vw, 48px)"; height: ~"min(10vw, 48px)"; transform: translateX(-50%) scale(.5); transform-origin: center top; }
.incense-sticks { position: absolute; z-index: 1; left: 50%; bottom: ~"calc(80% - 10px)"; width: 42px; height: 82px; transform: translateX(-50%) scaleX(.9); background-position: center bottom; background-repeat: no-repeat; background-size: cover; pointer-events: none; }
.incense-smoke-layer { position: absolute; z-index: 2; left: 50%; bottom: ~"calc(80% - 10px)"; width: 42px; height: 82px; transform: translateX(-50%); pointer-events: none; }
.incense-smoke-canvas { position: absolute; bottom: ~"calc(100% - 10px)"; width: 42px; height: 112px; pointer-events: none; }
.incense-smoke-0 { left: 1px; }
.incense-smoke-1 { left: 0; }
.incense-smoke-2 { left: -1px; }
.baifo-overlay { position: absolute; z-index: 11; left: 0; right: 0; bottom: 0; height: 360px; display: flex; align-items: flex-end; justify-content: center; pointer-events: none; }
.baifo-overlay img { width: 250px; height: 366px; }
.prayer-flower-wall { position: absolute; z-index: 0; left: 0; right: 0; top: 0; bottom: 0; background: url('~@/modules/space/components/sacrifice/images/generated/memorial-flower-wall.webp') center top / 100% auto no-repeat; opacity: .95; filter: drop-shadow(0 10px 12px rgba(24, 10, 3, .28)); pointer-events: none; }
.prayer-hua-box { position: absolute; top: 46%; left: 0; right: 0; display: flex; flex-direction: row; justify-content: center; }
.prayer-hua { display: block; width: 15vw; max-width: 70px; height: 15vw; max-height: 70px; background: url('~@/modules/space/components/sacrifice/images/item_hua_01.png') center / 100% 100% no-repeat; }
.danmaku-stage { position: absolute; z-index: 9999; left: 8px; right: 8px; top: 54%; height: 88px; overflow: hidden; pointer-events: none; }
.danmaku-item { position: absolute; left: 100%; max-width: 90%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 4px 12px; border: 1px solid rgba(222, 164, 84, .3); border-radius: 14px; background: rgba(32, 20, 10, .6); color: #f4e2c6; font-size: 12px; line-height: 18px; text-shadow: 0 1px 3px #000; box-shadow: 0 2px 8px rgba(0, 0, 0, .35); animation-name: danmaku-float; animation-timing-function: linear; animation-iteration-count: infinite; will-change: transform; }
@keyframes danmaku-float { from { transform: translateX(0); } to { transform: translateX(~"calc(-100vw - 100%)"); } }
@keyframes prayer-halo-pulse { 0%, 100% { opacity: .72; transform: scale(.94); } 50% { opacity: 1; transform: scale(1.04); } }
@keyframes prayer-halo-rotate { to { transform: rotate(360deg); } }
@keyframes prayer-halo-glint { 0%, 100% { opacity: .55; } 50% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  .prayer-halo circle, .prayer-halo-rays { animation: none !important; }
  .offerings-stage { scroll-behavior: auto; }
  .offering-arrival { animation: none !important; }
  .atmosphere-layer { display: none !important; }
  .danmaku-stage { display: none !important; }
}
/* 底部菜单与纪念馆祭拜页 .buttons/.main-buttons/.side-buttons 保持同一尺寸 */
.prayer-tools { position: absolute; z-index: 3; right: 5px; bottom: ~"calc(env(safe-area-inset-bottom) + 42px)"; display: flex; flex-direction: column; gap: 10px; background: transparent; }
.tool-button { width: 36px; height: 36px; border: 0; font-size: 17px; }
.sound-slash { top: 17px; left: 9px; width: 18px; }
.offering-actions { position: absolute; z-index: 3; left: 0; right: 0; bottom: 0; bottom: env(safe-area-inset-bottom); padding: 5px; display: grid; grid-template-columns: ~"repeat(4, minmax(0, 1fr))"; gap: 4px; }
.offering-actions.with-paper-money { grid-template-columns: ~"repeat(5, minmax(0, 1fr))"; }
.offering-actions button { min-width: 0; min-height: 0; padding: 6px 2px; border: 0; background: #C58233; color: #fff; font-size: 14px; font-weight: bold; }
.offering-actions button:disabled { opacity: .48; cursor: default; }

.prayer-subpage { position: absolute; inset: 0; display: flex; flex-direction: column; padding: env(safe-area-inset-top) 0 env(safe-area-inset-bottom); background: radial-gradient(ellipse at 50% 0%, rgba(103, 73, 43, .22), transparent 47%), #090807; }
.subpage-header { flex: 0 0 56px; display: grid; grid-template-columns: 52px 1fr 52px; align-items: center; padding: 0 12px; border-bottom: 1px solid rgba(193, 144, 81, .25); }
.subpage-header h1 { margin: 0; color: #f2dfbf; font-size: 18px; font-weight: 500; text-align: center; }
.text-control { display: flex; align-items: center; justify-content: flex-start; width: 44px; height: 44px; padding: 0 6px; border: 0; background: transparent; color: #e8cc9e; font-size: 21px; }
.header-spacer { width: 44px; }
.category-tabs { flex: 0 0 52px; display: grid; grid-template-columns: repeat(3, 1fr); border-bottom: 1px solid rgba(193, 144, 81, .18); }
.category-tabs button { position: relative; border: 0; background: transparent; color: #a99b88; font-size: 16px; }
.category-tabs button.active { color: #e4b863; font-weight: 600; }
.category-tabs button.active:after { content: ''; position: absolute; bottom: 0; left: 28%; right: 28%; height: 2px; background: #c18a3d; }
.picker-scroll, .create-scroll { flex: 1 1 auto; overflow: auto; overscroll-behavior: contain; padding: 10px 16px 22px; }
.section-intro { margin: 8px 0 14px; color: #c7b79e; font-size: 14px; line-height: 1.5; }
.catalog-row, .create-tablet, .saved-tablet { width: 100%; min-height: 94px; display: flex; align-items: center; gap: 12px; margin: 0 0 10px; padding: 10px; border: 1px solid rgba(194, 146, 87, .28); border-radius: 8px; background: rgba(37, 27, 18, .82); color: #f4e5ca; text-align: left; }
.catalog-row > img, .saved-tablet > img { flex: 0 0 62px; width: 62px; height: 74px; object-fit: contain; border-radius: 4px; background: #050505; }
.catalog-copy, .create-tablet > span:nth-child(2), .saved-tablet > span { flex: 1 1 auto; display: flex; flex-direction: column; gap: 5px; }
.catalog-row strong, .create-tablet strong, .saved-tablet strong { font-size: 16px; font-weight: 600; }
.catalog-row small, .create-tablet small, .saved-tablet small { color: #c1b39e; font-size: 13px; line-height: 1.45; }
.catalog-row > .van-icon:last-child, .create-tablet > .van-icon:last-child, .saved-tablet > .van-icon:last-child { color: #bb8540; font-size: 18px; }
.create-tablet { min-height: 82px; border-color: rgba(198, 145, 69, .6); background: linear-gradient(100deg, rgba(67, 40, 20, .9), rgba(34, 23, 15, .9)); }
.create-mark { flex: 0 0 44px; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; border-radius: 50%; background: #865d2b; color: white; font-size: 20px; }
.empty-tablets { padding: 22px 10px; color: #a79b89; font-size: 14px; text-align: center; }
.subpage-bottom { flex: 0 0 auto; padding: 10px 16px; padding-bottom: ~"max(14px, env(safe-area-inset-bottom))"; border-top: 1px solid rgba(193, 144, 81, .2); background: rgba(8, 7, 6, .97); }
.primary-button, .secondary-button, .delete-button { min-height: 48px; border: 1px solid #b7833d; border-radius: 5px; font-size: 16px; font-weight: 600; }
.primary-button { width: 100%; background: #b77c30; color: #fff; }
.primary-button:disabled { opacity: .48; cursor: default; }
.secondary-button { width: 100%; background: transparent; color: #e1c28d; }
.delete-button { width: 100%; margin-top: 10px; background: transparent; border-color: #9c4a3a; color: #d98a76; }
.delete-button:disabled { opacity: .48; cursor: default; }
.prayer-delete-dialog { background: #1b1815; }
.delete-confirm-text { padding: 26px 24px; color: #e1c28d; font-size: 15px; line-height: 1.6; text-align: center; }
.create-scroll { padding-top: 18px; }
.form-section { margin-bottom: 22px; }
.form-label { display: block; margin-bottom: 9px; color: #eddbbd; font-size: 14px; font-weight: 600; }
.segmented-control { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.segmented-control button { min-height: 44px; border: 1px solid rgba(193, 144, 81, .35); border-radius: 5px; background: #16120e; color: #c8b89f; }
.segmented-control button.selected { border-color: #ca9146; background: #402812; color: #f4d398; }
.form-section input, .form-section select { width: 100%; min-height: 46px; box-sizing: border-box; padding: 0 12px; border: 1px solid rgba(193, 144, 81, .4); border-radius: 5px; background: #120f0c; color: #f3e5ce; font: inherit; font-size: 15px; }
.form-section input::placeholder { color: #8e8374; }
.field-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.double-rows .field-grid + .field-grid { margin-top: 16px; }
.field-block { min-width: 0; }
.preview-note { display: flex; flex-direction: column; gap: 8px; margin: 0 0 22px; padding: 14px; border-left: 3px solid #bb8745; background: rgba(87, 63, 33, .34); color: #f2dbad; }
.preview-note strong { font-size: 13px; }
.preview-note span { min-height: 24px; color: #f5e7cb; font-family: STKaiti, KaiTi, serif; font-size: 17px; }
.plaque-styles { display: grid; grid-template-columns: ~"repeat(3, minmax(0, 1fr))"; gap: 10px; }
.plaque-styles button { min-width: 0; min-height: 114px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; border: 1px solid rgba(193, 144, 81, .28); border-radius: 6px; background: #120f0c; color: #c9b896; font-size: 13px; }
.plaque-styles button.selected { border-color: #d3a04f; box-shadow: 0 0 0 1px rgba(211, 160, 79, .2); color: #f0cd84; }
.plaque-styles img { width: 48px; height: 70px; object-fit: contain; }

.prayer-action-sheet, .prayer-history-sheet { width: 100%; max-height: 82vh; padding: 8px 18px; padding-bottom: ~"max(16px, env(safe-area-inset-bottom))"; box-sizing: border-box; overflow: auto; background: #17120d; color: #f1e3cc; font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif; button { font: inherit; cursor: pointer; } }
.sheet-heading { display: flex; align-items: center; justify-content: space-between; min-height: 48px; }
.sheet-heading h2 { margin: 0; font-size: 18px; font-weight: 600; }
.sheet-heading button { width: 44px; height: 44px; border: 0; background: transparent; color: #d6c3a3; font-size: 18px; }
.food-offering-picker { margin: 6px 0 12px; }
.food-offering-heading { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 7px; color: #c8b89d; font-size: 14px; }
.food-offering-current { color: #e6c585; }
.food-offering-categories { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px; }
.food-offering-categories button { min-height: 44px; border: 1px solid rgba(193, 144, 81, .32); border-radius: 5px; background: #100d0a; color: #c8b89d; }
.food-offering-categories button.active { border-color: #d3a04f; background: rgba(92, 59, 25, .5); color: #f0cd84; }
.food-offering-scroll { display: flex; gap: 8px; overflow-x: auto; padding: 2px 1px 8px; overscroll-behavior-x: contain; scroll-snap-type: x mandatory; -webkit-overflow-scrolling: touch; scrollbar-width: thin; scrollbar-color: rgba(193, 144, 81, .55) transparent; }
.food-offering-choice { position: relative; flex: 0 0 76px; min-height: 90px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; padding: 4px; border: 1px solid rgba(193, 144, 81, .28); border-radius: 6px; background: #100d0a; color: #c8b89d; scroll-snap-align: start; }
.food-offering-choice.selected { border-color: #d3a04f; background: rgba(92, 59, 25, .5); color: #f0cd84; box-shadow: inset 0 0 0 1px rgba(211, 160, 79, .2); }
.food-offering-choice img { width: 58px; height: 58px; object-fit: contain; }
.food-offering-choice span { max-width: 100%; overflow: hidden; font-size: 12px; line-height: 1.3; text-overflow: ellipsis; white-space: nowrap; }
.food-offering-choice .van-icon { position: absolute; top: 3px; right: 3px; color: #f0cd84; font-size: 13px; }
.wish-label { display: block; margin: 10px 0 8px; color: #c8b89d; font-size: 14px; }
.prayer-action-sheet textarea { width: 100%; min-height: 104px; box-sizing: border-box; margin-bottom: 10px; padding: 12px; border: 1px solid rgba(193, 144, 81, .3); border-radius: 5px; resize: vertical; background: #0d0a08; color: #f5ead6; font: inherit; font-size: 15px; }
.prayer-action-sheet textarea::placeholder { color: #817666; }
.sheet-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.paper-money-tip { margin: 0 0 14px; color: #c9ab7a; font-size: 13px; line-height: 1.5; text-align: center; }
.prayer-history-sheet { min-height: 230px; }
.history-list { max-height: 58vh; overflow: auto; }
.history-row { padding: 12px 2px; border-bottom: 1px solid rgba(193, 144, 81, .18); }
.history-row strong { color: #e6c585; font-size: 15px; }
.history-row span { float: right; color: #a89a84; font-size: 12px; }
.history-row p { margin: 8px 0 0; color: #e1d2b8; font-size: 14px; line-height: 1.5; }
.history-empty { padding: 36px 10px; color: #a89a84; text-align: center; }

@media (max-height: 740px) {
  .prayer-plaque { height: 40px; font-size: 17px; }
  .prayer-hero { top: 10%; bottom: 42%; }
  .prayer-hero.no-plaque { top: 6%; }
  .offerings-stage { bottom: ~"calc(max(136px, env(safe-area-inset-bottom) + 126px))"; height: 18vw; }
  .ritual-stage { bottom: ~"calc(max(196px, env(safe-area-inset-bottom) + 186px))"; height: 14vw; }
  .prayer-tools { bottom: ~"calc(env(safe-area-inset-bottom) + 42px)"; }
}
@media (min-width: 600px) {
  .prayer-plaque { left: 25%; right: 25%; }
  .prayer-hero { left: 25%; right: 25%; }
  .offerings-stage { left: 31%; right: 31%; max-height: 130px; }
  .ritual-stage { left: 34%; right: 34%; max-height: 96px; }
  .offering-actions { left: ~"calc(50% - 250px)"; right: ~"calc(50% - 250px)"; }
  .prayer-tools { right: ~"max(24px, calc(50% - 290px))"; }
  .prayer-subpage { left: 50%; right: auto; width: ~"min(100%, 560px)"; transform: translateX(-50%); border-left: 1px solid rgba(193,144,81,.2); border-right: 1px solid rgba(193,144,81,.2); }
}
@media (prefers-reduced-motion: reduce) {
  .prayer-halo circle, .prayer-halo-rays { animation: none !important; }
}
.prayer-disclaimer-dialog .van-dialog__header { padding-top: 20px; }
.disclaimer-text { margin: 0; padding: 24px 20px 20px; color: #3f2d1b; font-size: 14px; line-height: 1.7; text-align: center; }
</style>
