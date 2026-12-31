<template>
  <div v-show="active" class="prayer-paper-money">
    <canvas ref="fireCanvas" class="fire-canvas"></canvas>
  </div>
</template>

<script>
// 纸钱燃烧火焰：从纪念馆祭拜页 initBigFire 抽出的自包含 canvas 粒子系统，
// 改为组件内 canvas（用 ref 取节点），避免与祭拜页的 #big-fire 冲突。
export default {
  name: 'PrayerPaperMoney',
  props: {
    active: { type: Boolean, default: false }
  },
  data () {
    return { _stopLoop: null }
  },
  watch: {
    active (val) {
      if (val) this.$nextTick(this.start)
      else this.stop()
    }
  },
  mounted () {
    if (this.active) this.$nextTick(this.start)
  },
  beforeDestroy () {
    this.stop()
  },
  methods: {
    stop () {
      if (this._stopLoop) {
        this._stopLoop()
        this._stopLoop = null
      }
    },
    start () {
      this.stop()
      'use strict';
      var _createClass = function () {
        function defineProperties(target, props) {
          for (var i = 0; i < props.length; i++) {
            var descriptor = props[i];
            descriptor.enumerable = descriptor.enumerable || false;
            descriptor.configurable = true;
            if ("value" in descriptor) descriptor.writable = true;
            Object.defineProperty(target, descriptor.key, descriptor);
          }
        }
        return function (Constructor, protoProps, staticProps) {
          if (protoProps) defineProperties(Constructor.prototype, protoProps);
          if (staticProps) defineProperties(Constructor.prototype, staticProps);
          return Constructor;
        };
      }();
      function _classCallCheck(instance, Constructor) {
        if (!(instance instanceof Constructor)) {
          throw new TypeError("Cannot call a class as a function");
        }
      }
      var $ = {};
      $.PI = Math.PI;
      $.TAU = $.PI * 2;
      $.rand = function (min, max) { return Math.random() * (max - min) + min; };
      $.hsla = function (h, s, l, a) { return 'hsla(' + h + ', ' + s + '%, ' + l + '%, ' + a + ')'; };
      $.baseRange = function (base, range) { return base + $.rand(-range, range); };
      $.Pool = function () {
        function _class(base, preallocateAmount) {
          _classCallCheck(this, _class);
          this.base = base;
          this.preallocateAmount = preallocateAmount || 0;
          this.alive = [];
          this.dead = [];
          this.length = 0;
          this.deadLength = 0;
          if (this.preallocateAmount) this.preallocate();
        }
        _createClass(_class, [{
          key: 'preallocate', value: function preallocate() {
            for (var i = 0; i < this.preallocateAmount; i++) { this.dead.push(new this.base()); this.deadLength++; }
          }
        }, {
          key: 'create', value: function create(opt) {
            if (this.deadLength) {
              var obj = this.dead.pop(); obj.init(opt); this.alive.push(obj); this.deadLength--; this.length++; return obj;
            } else {
              var newItem = new this.base(); newItem.init(opt); this.alive.push(newItem); this.length++; return newItem;
            }
          }
        }, {
          key: 'release', value: function release(obj) {
            var i = this.alive.indexOf(obj);
            if (i > -1) { this.dead.push(this.alive.splice(i, 1)[0]); this.length--; this.deadLength++; }
          }
        }, {
          key: 'empty', value: function empty() {
            this.alive.length = 0; this.dead.length = 0; this.length = 0; this.deadLength = 0;
          }
        }, {
          key: 'each', value: function each(action) {
            var i = this.length; while (i--) { this.alive[i][action](i); }
          }
        }]);
        return _class;
      }();
      $.Particle = function () {
        function _class2() { _classCallCheck(this, _class2); }
        _createClass(_class2, [{
          key: 'init', value: function init(opt) { Object.assign(this, opt); this.life = 1; }
        }, {
          key: 'step', value: function step() {
            this.velocity += this.acceleration;
            this.angle += $.rand(-this.wander, this.wander);
            this.x += Math.cos(this.angle) * this.velocity;
            this.y += Math.sin(this.angle) * this.velocity;
            this.life -= this.decay;
            this.alpha = this.fade ? this.life * 1.5 : 1;
            if (this.life < 0) this.parent.particles.release(this);
          }
        }, {
          key: 'draw', value: function draw() {
            $.ctx.beginPath();
            $.ctx.arc(this.x, this.y, this.radius, 0, $.TAU);
            $.ctx.fillStyle = $.hsla(this.hue, this.saturation, this.lightness, this.alpha);
            $.ctx.fill();
          }
        }]);
        return _class2;
      }();
      $.ParticleEmitter = function () {
        function _class3(opt) {
          _classCallCheck(this, _class3);
          Object.assign(this, opt);
          this.particles = new $.Pool($.Particle, 100);
        }
        _createClass(_class3, [{
          key: 'step', value: function step() {
            if ($.tick % this.interval === 0) {
              this.particles.create({
                parent: this,
                x: $.baseRange(this.x.base, this.x.range),
                y: $.baseRange(this.y.base, this.y.range),
                radius: $.baseRange(this.radius.base, this.radius.range),
                angle: $.baseRange(this.angle.base, this.angle.range),
                velocity: $.baseRange(this.velocity.base, this.velocity.range),
                acceleration: $.baseRange(this.acceleration.base, this.acceleration.range),
                decay: $.baseRange(this.decay.base, this.decay.range),
                hue: $.baseRange(this.hue.base, this.hue.range),
                saturation: $.baseRange(this.saturation.base, this.saturation.range),
                lightness: $.baseRange(this.lightness.base, this.lightness.range),
                wander: this.wander,
                fade: this.fade
              });
            }
            this.particles.each('step');
          }
        }, {
          key: 'draw', value: function draw() {
            $.ctx.globalCompositeOperation = this.blend;
            this.particles.each('draw');
          }
        }]);
        return _class3;
      }();
      var c = this.$refs.fireCanvas;
      if (!c) return;
      $.c = c;
      $.ctx = $.c.getContext('2d');
      $.w = $.c.width = 400;
      $.h = $.c.height = 400;
      $.particleEmitters = [];
      $.tick = 1;
      $.particleEmitters.push(new $.ParticleEmitter({
        x: { base: $.w * 0.5, range: 20 }, y: { base: $.h, range: 20 },
        radius: { base: 0.75, range: 0.4 }, angle: { base: -$.PI * 0.5, range: $.PI * 0.01 },
        velocity: { base: 0.5, range: 0.5 }, acceleration: { base: 0.01, range: 0.01 },
        decay: { base: 0.005, range: 0.001 }, hue: { base: 30, range: 30 },
        saturation: { base: 80, range: 20 }, lightness: { base: 80, range: 20 },
        wander: 0.06, blend: 'lighter', fade: true, interval: 5
      }));
      $.particleEmitters.push(new $.ParticleEmitter({
        x: { base: $.w - 100, range: 25 }, y: { base: $.h, range: 5 },
        radius: { base: 20, range: 10 }, angle: { base: -$.PI * 0.55, range: $.PI * 0.05 },
        velocity: { base: 2, range: 0 }, acceleration: { base: 0.02, range: 0.01 },
        decay: { base: 0.001, range: 0 }, hue: { base: 0, range: 0 },
        saturation: { base: 0, range: 0 }, lightness: { base: 0, range: 0 },
        wander: 0.05, blend: 'destination-out', fade: false, interval: 1
      }));
      $.particleEmitters.push(new $.ParticleEmitter({
        x: { base: 100, range: 25 }, y: { base: $.h, range: 5 },
        radius: { base: 20, range: 10 }, angle: { base: -$.PI * 0.45, range: $.PI * 0.05 },
        velocity: { base: 2, range: 0 }, acceleration: { base: 0.02, range: 0.01 },
        decay: { base: 0.001, range: 0 }, hue: { base: 0, range: 0 },
        saturation: { base: 0, range: 0 }, lightness: { base: 0, range: 0 },
        wander: 0.05, blend: 'destination-out', fade: false, interval: 1
      }));
      $.particleEmitters.push(new $.ParticleEmitter({
        x: { base: $.w * 0.5, range: 20 }, y: { base: $.h, range: 20 },
        radius: { base: 15, range: 5 }, angle: { base: -$.PI * 0.5, range: $.PI * 0.05 },
        velocity: { base: 1.5, range: 0 }, acceleration: { base: 0.02, range: 0.01 },
        decay: { base: 0.0075, range: 0 }, hue: { base: 60, range: 0 },
        saturation: { base: 100, range: 0 }, lightness: { base: 70, range: 0 },
        wander: 0.01, blend: 'source-over', fade: false, interval: 2
      }));
      $.particleEmitters.push(new $.ParticleEmitter({
        x: { base: $.w * 0.5, range: 20 }, y: { base: $.h - 20, range: 20 },
        radius: { base: 2, range: 1 }, angle: { base: -$.PI * 0.5, range: $.PI * 0.001 },
        velocity: { base: 0.5, range: 0 }, acceleration: { base: 0.02, range: 0.02 },
        decay: { base: 0.0075, range: 0 }, hue: { base: 60, range: 0 },
        saturation: { base: 90, range: 0 }, lightness: { base: 100, range: 0 },
        wander: 0.025, blend: 'source-over', fade: false, interval: 3
      }));
      $.particleEmitters.push(new $.ParticleEmitter({
        x: { base: $.w * 0.5, range: 20 }, y: { base: $.h - 20, range: 15 },
        radius: { base: 25, range: 5 }, angle: { base: -$.PI * 0.5, range: $.PI * 0.025 },
        velocity: { base: 2, range: 0.25 }, acceleration: { base: 0.01, range: 0.01 },
        decay: { base: 0.0075, range: 0 }, hue: { base: 30, range: 0 },
        saturation: { base: 90, range: 0 }, lightness: { base: 50, range: 0 },
        wander: 0.01, blend: 'source-over', fade: false, interval: 2
      }));
      $.particleEmitters.push(new $.ParticleEmitter({
        x: { base: $.w * 0.5, range: 30 }, y: { base: $.h - 20, range: 15 },
        radius: { base: 35, range: 10 }, angle: { base: -$.PI * 0.5, range: $.PI * 0.025 },
        velocity: { base: 2, range: 0.25 }, acceleration: { base: 0.01, range: 0.01 },
        decay: { base: 0.0075, range: 0 }, hue: { base: 0, range: 0 },
        saturation: { base: 90, range: 0 }, lightness: { base: 50, range: 0 },
        wander: 0.01, blend: 'source-over', fade: false, interval: 2
      }));
      $.gradient = $.ctx.createLinearGradient(0, 0, 0, $.h * 0.75);
      $.gradient.addColorStop(0, $.hsla(0, 0, 0, 1));
      $.gradient.addColorStop(1, $.hsla(0, 0, 0, 0));
      var stopped = false;
      var loop = function () {
        if (stopped) return;
        requestAnimationFrame(loop);
        var i = $.particleEmitters.length;
        while (i--) $.particleEmitters[i].step();
        $.tick = ($.tick || 1) + 1;
        $.ctx.clearRect(0, 0, $.w, $.h);
        var j = $.particleEmitters.length;
        while (j--) $.particleEmitters[j].draw();
        $.ctx.globalCompositeOperation = 'destination-out';
        $.ctx.fillStyle = $.gradient;
        $.ctx.fillRect(0, 0, $.w, $.h);
        $.ctx.beginPath();
        $.ctx.globalCompositeOperation = 'source-over';
        $.ctx.arc($.w * 0.5, $.h + 40, 63, 0, $.TAU);
        $.ctx.fillStyle = '#f00';
        $.ctx.fill();
        $.ctx.beginPath();
        $.ctx.globalCompositeOperation = 'source-over';
        $.ctx.arc($.w * 0.5, $.h + 40, 60, 0, $.TAU);
        $.ctx.fillStyle = '#000';
        $.ctx.fill();
      };
      this._stopLoop = function () { stopped = true; };
      loop();
    }
  }
}
</script>

<style lang="less" scoped>
// 与纪念馆祭拜页 .big-fire-box 一致：火炉底图 + canvas 火焰，定位在供品区上方
.prayer-paper-money {
  position: absolute;
  z-index: 1;
  left: 50%;
  margin-left: -50px;
  bottom: ~"calc(max(92px, env(safe-area-inset-bottom) + 82px))";
  width: 100px;
  height: 100px;
  background-image: url('~@/modules/space/components/sacrifice/images/item_huo_lu.png');
  background-size: 100% 100%;
  pointer-events: none;
}
.fire-canvas {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 31px;
  width: 100px;
  height: 100px;
  margin: 0 auto;
  border-radius: 50%;
  animation: prayer-fire-fade 2000ms 1000ms forwards;
  opacity: 0;
}
@keyframes prayer-fire-fade { to { opacity: 1; } }
@media (max-width: 600px) {
  .prayer-paper-money { bottom: ~"calc(max(88px, env(safe-area-inset-bottom) + 78px))"; }
}
</style>
