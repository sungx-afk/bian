<template>
  <div class="login-page">
    <!-- 顶部柔光氛围层（CSS 拟合，不依赖图片资源） -->
    <div class="login-ambient" aria-hidden="true"></div>

    <div class="login-card">
      <!-- 游客误入登录页时的返回入口（App 内无浏览器返回键） -->
      <button class="login-back" v-if="isGuest" type="button" :aria-label="$t('返回')" @click="goBackForGuest">
        <van-icon name="arrow-left" aria-hidden="true" />
        <span>{{ $t('返回') }}</span>
      </button>
      <!-- 语言切换：默认跟随系统，未登录也可手动切换 -->
      <language-selector light class="login-language" />
      <div class="login-brand">
        <img class="login-brand-logo" src="~@/modules/images/index_header.jpg" :alt="$t('彼岸思念')" />
        <h1 class="login-brand-title">{{ $t('彼岸思念') }}</h1>
        <p class="login-brand-sub">{{ $t('逝者已矣，生者如斯') }}</p>
      </div>

      <div class="login-actions">
        <button class="login-btn login-btn--apple" @click="doAppleLogin">
          <svg class="login-btn-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12.152 6.896c-.022-2.303 1.88-3.405 1.966-3.46-1.072-1.566-2.74-1.78-3.333-1.805-1.418-.144-2.773.835-3.498.835-.722 0-1.84-.815-3.028-.793-1.558.022-2.994.904-3.796 2.303-1.62 2.813-.414 6.977 1.164 9.273.772 1.118 1.692 2.372 2.898 2.327 1.162-.046 1.603-.75 3.01-.75 1.405 0 1.8.75 3.033.728 1.252-.022 2.045-1.14 2.813-2.26 1.252-1.63 1.77-3.21 1.79-3.297-.04-.016-2.81-1.077-2.84-4.206zM9.8 3.18c.638-.773 1.068-1.844.951-2.91-.919.038-2.03.612-2.69 1.385-.593.683-1.112 1.777-1.072 2.823.996.078 2.016-.508 2.811-1.298z"/>
          </svg>
          <span>{{ $t('Apple 登录 / 注册') }}</span>
        </button>
      </div>

      <p class="login-tip">
        {{ $t('Apple 登录同时用于注册账号。') }}
      </p>

      <div class="login-divider" v-if="isDebug"><span>{{ $t('调试模式') }} · {{ $t('其他登录方式') }}</span></div>

      <div class="login-uid" v-if="isDebug">
        <input
          v-model.trim="uid"
          class="login-uid-input"
          type="text"
          inputmode="numeric"
          :placeholder="$t('请输入用户 ID')"
          @keyup.enter="doUidLogin"
        />
        <button class="login-btn login-btn--uid" :disabled="!uid" @click="doUidLogin">
          {{ $t('UID 登录') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { t } from '@/i18n'

import LanguageSelector from '@/modules/widget/LanguageSelector'
import * as auth from '@/native/auth'
import { mapGetters } from 'vuex'
import config_server from '@/config/config'

export default {
    components: { LanguageSelector },
  name: 'Login',
  data () {
    return {
      uid: ''
    }
  },
  computed: {
    isDebug () {
      // 调试模式（dev / 本地浏览器 / ?debug=1）或手动开启配置时显示 UID 登录
      return !!(config_server.showUidDebugLogin || config_server.debugMode)
    },
    ...mapGetters({ user: 'userStore/user', isGuest: 'userStore/isGuest' })
  },
  created () {
    this.uid = this.$route.query.uid || ''
    // 已登录（如刷新后 store 仍有用户信息）直接跳走；游客进入登录页是为了升级为正式账号，不能弹走
    if (this.user && !this.isGuest) {
      this.goAfterLogin()
    }
  },
  methods: {
    // 游客从受保护操作/页面被带到这里时，允许放弃登录回到游客可访问的原页面
    goBackForGuest () {
      const redirect = this.$route.query.redirect || ''
      let target = '/list'
      if (redirect) {
        try {
          const resolved = this.$router.resolve(redirect)
          const guestAllowed = resolved.route && resolved.route.matched.some(r => r.meta && r.meta.guest)
          if (guestAllowed) target = redirect
        } catch (e) {}
      }
      this.$router.replace(target)
    },
    goAfterLogin () {
      const redirect = this.$route.query.redirect
      if (redirect) {
        this.$router.replace(redirect)
      } else {
        this.$router.replace('/home')
      }
    },
    async doAppleLogin () {
      try {
        const res = await auth.loginByApple()
        await this.$store.dispatch('userStore/loginWithApple', res)
        this.goAfterLogin()
      } catch (e) {
        if (e && e.message && e.message.indexOf('不可用') > -1) {
          this.$toast && this.$toast(t(e.message))
        } else if (e && e.message && e.message.indexOf('取消') === -1) {
          this.$toast && this.$toast(t('Apple 登录失败，请重试'))
        }
      }
    },
    async doUidLogin () {
      if (!this.uid) return
      try {
        await this.$store.dispatch('userStore/loginWithUid', { uid: this.uid })
        this.goAfterLogin()
      } catch (e) {
        this.$toast && this.$toast(t(e && e.message) || t('UID 登录失败，请重试'))
      }
    }
  }
}
</script>

<style scoped>
.login-page {
  position: relative;
  height: 100%;
  min-height: 0;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 32px 24px;
  /* 沉静祭奠夜色：近黑底 + 暖色烛光径向晕染 */
  background:
    radial-gradient(120% 80% at 50% 8%, rgba(232, 176, 107, 0.18) 0%, rgba(232, 176, 107, 0) 55%),
    linear-gradient(180deg, #14110f 0%, #0e0c0b 55%, #080706 100%);
  overflow-x: hidden;
  overflow-y: auto;
}

/* 烛光柔光层，缓慢呼吸，营造庄重氛围（尊重系统“减弱动态效果”） */
.login-ambient {
  position: absolute;
  top: -20%;
  left: 50%;
  width: 120vw;
  height: 60vh;
  transform: translateX(-50%);
  background: radial-gradient(closest-side, rgba(232, 176, 107, 0.22), rgba(232, 176, 107, 0));
  filter: blur(8px);
  animation: ambient-breathe 6s ease-in-out infinite;
  pointer-events: none;
}
@media (prefers-reduced-motion: reduce) {
  .login-ambient { animation: none; }
}
@keyframes ambient-breathe {
  0%, 100% { opacity: 0.6; transform: translateX(-50%) scale(1); }
  50% { opacity: 1; transform: translateX(-50%) scale(1.06); }
}

.login-card {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 360px;
  flex-shrink: 0;
  margin: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.login-back {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 36px;
  padding: 6px 10px;
  border: none;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.06);
  color: rgba(244, 237, 227, 0.82);
  font-size: 14px;
}
.login-back:active {
  background: rgba(255, 255, 255, 0.14);
}

.login-language { margin-bottom: 24px; }

.login-brand {
  text-align: center;
  margin-bottom: 40px;
}
.login-brand-logo {
  width: 88px;
  height: 88px;
  border-radius: 22px;
  object-fit: cover;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(232, 176, 107, 0.25);
}
.login-brand-title {
  font-size: 24px;
  font-weight: 600;
  letter-spacing: 4px;
  margin: 18px 0 8px;
  color: #f4ede3;
}
.login-brand-sub {
  font-size: 13px;
  letter-spacing: 2px;
  color: rgba(244, 237, 227, 0.7);
  margin: 0;
}

.login-actions {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.login-btn {
  width: 100%;
  min-height: 50px;
  height: auto;
  padding: 12px;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  cursor: pointer;
  color: #fff;
  transition: transform 0.12s ease, opacity 0.2s ease;
}
.login-btn:active {
  transform: scale(0.98);
}
.login-btn-icon {
  width: 20px;
  height: 20px;
  fill: currentColor;
  flex: none;
}

/* Apple 黑 */
.login-btn--apple {
  background: #000;
}
.login-btn--apple:active {
  background: #1a1a1a;
}

.login-tip {
  margin-top: 28px;
  font-size: 12px;
  line-height: 1.7;
  color: rgba(244, 237, 227, 0.65);
  text-align: center;
  max-width: 300px;
}

.login-divider {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 32px 0 18px;
  color: rgba(244, 237, 227, 0.45);
  font-size: 12px;
  letter-spacing: 1px;
}
.login-divider::before,
.login-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, rgba(232, 176, 107, 0), rgba(232, 176, 107, 0.35), rgba(232, 176, 107, 0));
}

.login-uid {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.login-uid-input {
  width: 100%;
  min-height: 50px;
  padding: 12px 16px;
  box-sizing: border-box;
  border: 1px solid rgba(232, 176, 107, 0.35);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.04);
  color: #f4ede3;
  font-size: 16px;
  outline: none;
  transition: border-color 0.2s ease, background 0.2s ease;
}
.login-uid-input::placeholder {
  color: rgba(244, 237, 227, 0.4);
}
.login-uid-input:focus {
  border-color: rgba(232, 176, 107, 0.8);
  background: rgba(255, 255, 255, 0.07);
}

/* UID 登录：沉静暖金描边款，与 Apple 黑形成对比但仍克制 */
.login-btn--uid {
  background: transparent;
  border: 1px solid rgba(232, 176, 107, 0.7);
  color: #e8b06b;
}
.login-btn--uid:active {
  background: rgba(232, 176, 107, 0.12);
}
.login-btn--uid:disabled {
  opacity: 0.4;
  border-color: rgba(232, 176, 107, 0.3);
  color: rgba(232, 176, 107, 0.5);
  cursor: not-allowed;
}
</style>
