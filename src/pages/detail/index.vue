<template>
  <div class="container">
    <div class="header">
      <van-icon name="arrow-left" size="30" class="header-left" @click="goback" />
      <span>订单详情</span>
    </div>
    <status-bar :item="stateMap[detailData.trade_state]" />

    <div class="dzf" v-if="detailData.trade_state === '待支付'">
      <div class="text1">
        订单待支付
      </div>
      <div class="text2">
        请在 <counter :second="detailData.timer"/> 内完成支付，超时订单将被取消
      </div>
      <div class="text3">
        <van-button @click="showDialog = true" type="success">立即支付（{{ detailData.price }}元）</van-button>
      </div>
    </div>
    <div class="dzf" v-if="detailData.trade_state === '待服务'">
        <div class="text1">正在为您安排服务专员...</div>
        <div class="text2">请保持手机通畅，稍后将会有服务专员与您联系</div>
    </div>
    <div class="dzf" v-if="detailData.trade_state === '已完成'">
        <div class="text1">服务已完成</div>
        <div class="text2">感谢您的使用，如有售后问题请联系客服</div>
    </div>
    <div class="dzf" v-if="detailData.trade_state === '已取消'">
        <div class="text1">订单已取消</div>
        <div class="text2">期待下次为您服务，如需帮助请联系客服</div>
    </div>

    <van-cell-group class="card">
      <div class="header-text">预约信息</div>
      <van-cell 
        v-for="(item,key) in mkInfo"
        :key="key"
        :title="item"
        :value="formatData(key)"
      />

    </van-cell-group>

        <van-cell-group class="card">
      <div class="header-text">订单信息</div>
      <van-cell 
        v-for="(item,key) in orderInfo"
        :key="key"
        :title="item"
        :value="formatData(key)"
      />

    </van-cell-group>

    <van-dialog :show-confirm-button="false" v-model:show="showDialog" >
      <van-icon name="cross" class="close" @click="closeCode" />
      <div>微信支付</div>
      <van-image :src="codeImage" width="150" height="150"></van-image>
      <div>请使用本人微信扫描二维码</div>
    </van-dialog>

  </div>
</template>

<script setup>
import counter from '@/components/counter.vue';
import statusBar from '@/components/statusBar.vue';
import qrcode from 'qrcode';
import { getCurrentInstance, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const stateMap = {
  '待支付':10,
  '待服务':20,
  '已完成':30,
  '已取消':40,
}

const route = useRoute()
const router = useRouter()
const detailData = reactive({})

const showDialog = ref(false)

const { proxy } = getCurrentInstance()
const goback = () => {
  router.back(-1)
}
//订单详情
const mkInfo = {
  service_name:'预约服务',
  hospital_name: '就诊医院',
  starttime: '期望就诊时间',
  'client.name': '就诊人',
  'client.mobile': '就诊人电话',
  receiveAddress: '就诊人地址',
  demand: '其他需求'
}

const orderInfo = {
  tel : '联系电话',
  order_start_time : '下单时间',
  price: '应付金额',
  out_trade_no: '订单编号'
}

//数据解析
const formatData = (key) => {
  if (key.indexOf(".") === -1) {
    if (key === "order_start_time") {
      return formatTimestamp(detailData[key]);
    }
    return detailData[key];
  }
  let arr = key.split(".").reduce((o, p) => {
    return (o || {})[p];
  }, detailData);
  return arr;
}
function formatTimestamp(timestamp) {
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0"); // 月份是从0开始的，所以需要+1
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

onMounted( () => {
  proxy.$api.orderDetail(route.query).then(({data}) => {
    console.log(route,'route')
    console.log(data,'detal-data')
    data.data.timer = data.data.order_start_time + 7200000 -Date.now()
    Object.assign(detailData,data.data)
    qrcode.toDataURL(detailData.code_url).then((url) => {
      console.log(url,'qrcodeurl')
      codeImage.value = url
    })
    console.log(detailData,'detal-data')
  })
})

//关闭支付弹窗
const codeImage = ref('')

const closeCode = () => {
  showDialog.value = false
  router.push('/order')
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
    .header-left {
      float: left;
    }
  }
  .card {
    margin: 15px 0;
    padding: 10px;
    .header-text {
      padding-left: 5px;
      line-height: 30px;
      font-size: 16px;
      font-weight: bold;
      border-left: 4px solid red;
    }
  }
  .dzf {
    padding: 20px;
    .text1 {
      font-size: 20px;
      font-weight: bold;
      line-height: 30px;
      color: #666;
    }
    .text2 {
      font-size: 14px;
      color: #666;
    }
    .text3 {
      text-align: center;
      .van-button {
        margin-top: 10px;
        margin-left: 10px;
        width: 80%;
        font-weight: bold;
      }
    }
  }
  ::v-deep(.van-dialog__content) {
    text-align: center;
    padding: 20px;
    .close {
      position: absolute;
      left: 20px;
    }
  }
</style>

