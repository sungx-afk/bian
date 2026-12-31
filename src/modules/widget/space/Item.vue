<template>
  <div class="item" @click.stop="itemPress">
    <img v-if="isPrayer" class="icon prayer-icon" :src="prayerImage" />
    <img v-else class="icon" src="~@/modules/images/candle.png" />
    <div class="text">{{item.name}}</div>
    <span class="kind-tag" :class="isPrayer ? 'kind-tag--prayer' : 'kind-tag--memorial'">
      {{ isPrayer ? $t('祈福馆') : $t('纪念馆') }}
    </span>
    <div class="operate">
      <template v-if="moreMenu">
        <i class="more iconfont icon-gengduo" @click.stop="menuPress"></i>
      </template>
    </div>
  </div>
</template>

<script>
    import { objectForSpace } from '@/modules/prayer/catalog'

    export default {
      name: "Item",
      props: {
        item: {
          type: Object,
          default: {}
        },
        moreMenu:{
          type: Boolean,
          default: false
        }
      },
      computed: {
        isPrayer () {
          return !!(this.item && this.item.spaceKind === 'PRAYER')
        },
        prayerImage () {
          const obj = objectForSpace(this.item)
          return obj ? obj.image : ''
        }
      },
      methods:{
        itemPress () {
          this.$emit('item-press',this.item)
        },
        menuPress(){
          this.$emit('menu-press',this.item)
        }
      }
    }
</script>

<style rel="stylesheet/less" lang="less" scoped>
  @import "~@/config/config.less";

  .item {
    display: flex;
    height: 60px;
    align-items: center;
    border-bottom: 1px solid #f4f4f4;
    padding: 0 20px;
    .icon {
      width: 25px;
      height: 25px;
      &.prayer-icon{
        width: 24px;
        height: 32px;
        object-fit: contain;
        background: #120f0c;
        border-radius: 3px;
      }
    }
    .kind-tag{
      flex: 0 0 auto;
      margin-left: 8px;
      padding: 2px 6px;
      border-radius: 10px;
      font-size: 11px;
      line-height: 1.2;
      white-space: nowrap;
      &.kind-tag--prayer{
        border: 1px solid rgba(193,144,81,.45);
        color: #9c6a2c;
      }
      &.kind-tag--memorial{
        border: 1px solid rgba(150,150,150,.45);
        color: #888;
      }
    }
    .text {
      padding-left: 10px;
      color: #202020;
      flex-grow: 1;
      overflow:hidden;
      text-overflow:ellipsis;
      white-space:nowrap;
      font-size: 16px;
    }
    .operate {
      width: 60px;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      .more {
        
      }
    }
  }
</style>
