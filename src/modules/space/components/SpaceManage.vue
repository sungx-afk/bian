<template>
  <div class="space-manage-container">
    <page-header :title="detail && detail.name ? detail.name : $t('纪念馆管理')"></page-header>
    <van-tabs v-model="tabActive" @change="onTabChange" color="#825621">
      <van-tab :title="$t('记录')" name="event" v-if="false">
        <template v-if="tabActive === 'event' && detail">
          <event :space.sync="detail"></event>
        </template>
      </van-tab>
      <van-tab :title="$t('到访人员')" name="visitor">
        <template v-if="tabActive === 'visitor' && detail">
          <visitor :space.sync="detail"></visitor>
        </template>
      </van-tab>
      <van-tab :title="$t('设置')" name="setting">
        <template v-if="tabActive === 'setting' && detail">
          <setting :space.sync="detail"></setting>
        </template>
      </van-tab>
    </van-tabs>
  </div>
</template>

<script>
  import Event from './manage/Event'
  import Visitor from './manage/Visitor'
  import Setting from './manage/Setting'
  import PageHeader from '@/modules/widget/PageHeader'
  import constant from '@/config/constant'

    export default {
      name: "SpaceManage",
      components:{
        Event,
        Visitor,
        Setting,
        PageHeader
      },
      data(){
        return{
          tabActive:'visitor',
          spaceId:'',
          detail:null,
        }
      },
      methods:{
        onTabChange(e){

        },
        getSpaceDetail(){
          $API.space.getSpaceDetail({
            sid:this.spaceId
          }, rsp=>{
            // 公开馆（样例馆）没有设置/修改功能，直接拦回列表
            if (rsp && rsp.type === 2){
              this.$toast && this.$toast(this.$t('公开馆不支持修改设置'))
              this.$router.replace('/list')
              return
            }
            this.detail = rsp
          })
        },
        registerEvent(){
          //修改纪念馆成功后刷新详情（本页被 vue-navigation 缓存，created 不会重新执行）
          eventHub.$on(constant.EVENT_MODIFY_SPACE_SUCCESS, this.modifySpaceSuccess)
        },
        modifySpaceSuccess(spaceId){
          if (spaceId && spaceId == this.spaceId){
            this.getSpaceDetail()
          }
        }
      },
      created() {
        if(this.$route.params.id){
          this.spaceId = this.$route.params.id
          if (this.$route.query.active){
            this.tabActive = this.$route.query.active
          }
          this.getSpaceDetail()
          this.registerEvent()
        }
      },
      beforeDestroy() {
        eventHub.$off(constant.EVENT_MODIFY_SPACE_SUCCESS, this.modifySpaceSuccess)
      }
    }
</script>

<style rel="stylesheet/less" lang="less" scoped>
  @import "~@/config/config.less";
  .space-manage-container{
    height: 100%;
    background: @BG_WHITE;
  }

</style>
