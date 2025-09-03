<template>
  <div class="container">
    <div class="header">
      我的订单
    </div>
    <van-tabs v-model:active="active" @click-tab="onClickTab">
      <van-tab title="全部" name=""></van-tab>
      <van-tab title="待支付" name="1"></van-tab>
      <van-tab title="待服务" name="2"></van-tab>
      <van-tab title="已完成" name="3"></van-tab>
      <van-tab title="已取消" name="4"></van-tab>
    </van-tabs>
    <van-row v-for="item in order" :key="item.out_trade_no" @click="goDetail(item)">
      <van-col span="5">
        <van-image width="50"  height="50" :src="item.serviceImg" />
      </van-col>
      <van-col span="14">
        <div class="text1">
          {{ item.service_name }}
        </div>
        <div class="text2">
          <div>{{ item.hospital_name }}</div>
          <div>预约时间:{{ item.starttime }}</div>
        </div>
      </van-col>
      <van-col span="5"  :style="{color: colorMap[item.trade_state]} " class="text2">
        {{ item.trade_state }}
        <counter v-if="item.trade_state === '待支付'" :second="item.timer" />
      </van-col>
    </van-row>
    <div class="bottom-text">
      没有更多了
    </div>

  </div>
</template>

<script setup>
import counter from '@/components/counter.vue';
import { getCurrentInstance, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';


const colorMap = {
  '待支付':'#ffa200',
  '带服务':'#1da6fd',
  '已完成':'#21c521',
  '已取消':''
}

onMounted( () => {
  getOrderList()
} )

const router = useRouter()
const order = ref([])
const { proxy } = getCurrentInstance()
const active = ref('')

const getOrderList = ( state ) => {
  proxy.$api.orderList({state}).then(({data}) => {
    console.log(data,'click-tab-data')
    data.data.forEach( item=> {
      item.timer = item.order_start_time + 7200000 -Date.now()
    });
    order.value = data.data
  })
}

const onClickTab = ( data ) => {
  getOrderList(data.name)
}
//订单的跳转
const goDetail = (item) => {

  router.push(`/detail?oid=${item.out_trade_no}`)

}
//提交表单
const submit = () => {
  const params = [
  "hospital_id",
  "hospital_name",
  "demand",
  "companion_id",
  "receiveAddress",
  "tel",
  "starttime",
  ]
  for(let i of params){
    if(!form[i]){

      showNotify({ type: 'danger', message:'请将表单填写完整' })

      return
    }
  }
  proxy.$api.createOrder(form).then( ({data}) => {
    console.log(data,'submitdata')
    if(data.code === 10000){
      showNotify({message:'提交成功',type:'success'});
      qrcode.toDataURL(data.data.wx_code).then((url) => {
          console.log(url,'qrcodeurl')
          commonData.qrcodeUrl=url
      })
      showDialog.value = true
    }
    else{
      showNotify({ message:'出现错误' ,type:'danger' })
    }
  } )
}
</script>

<style lang="less" scoped>
.container {
    background-color: #f0f0f0;
    height: 100vh;
  }
  .header {
    background-color: #fff;
    line-height: 40px;
    text-align: center;
  }
  .van-row {
    background-color: #fff;
    padding: 10px;
    margin: 5px;
    border-radius: 5px;
    .text1 {
      font-size: 16px;
      line-height: 25px;
      font-weight: bold;
    }
    .text2 {
      font-size: 14px;
      line-height: 20px;
      color: #999999;
    }
  }
  .bottom-text {
    line-height: 50px;
    text-align: center;
    color: #999999;
  }
</style>

