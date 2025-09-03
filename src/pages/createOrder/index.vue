<template>
  <div class="container">
    <div class="header">
      <van-icon name="arrow-left" size="30" class="header-left" @click="goback" />
      <span>填写服务订单</span>
    </div>

    <status-bar :item="0" />

    <van-cell   value="服务内容" class="cell">
      <template #title>
        <van-image height="25px"  :src="orderData.service.serviceImg"></van-image>
        <span>{{ orderData.service.serviceName }}</span>
      </template>
    </van-cell>

    <van-cell-group class="cell">
      <van-cell title="就诊医院"   @click="showHospital = true" >
        <template #value>
          <span  >
            {{ form.hospital_name}}
          </span>
          <van-icon name="arrow"/>
        </template>
      </van-cell>
      <van-cell title="就诊时间" is-link value="请选择日期" @click="showTime = true" >
        <template #value>
          {{ commonData.time ||'请选择日期' }}
        </template>
      </van-cell>
      <van-cell title="陪诊师" is-link @click="showCompanion = true" >
          <template #value>
          <span  >
            {{ commonData.companionName || '请选择陪诊师'}}
          </span>
        </template>
      </van-cell>
      <van-cell title="接送地址" >
        <template #value>
          <van-field
            input-align="right"
            v-model="form.receiveAddress"
            placeholder="请输入您的地址"
            :rules="[{ required: true, message: '地址不能为空' }]"
        />  
        </template>
      </van-cell>
      <van-cell title="联系电话" >
        <template #value>
          <van-field
            type="tel"
            input-align="right"
            v-model="form.tel"
            placeholder="请输入您的联系电话"
            :rules="[{ required: true, message: '电话号码不能为空' }]"
        />  
        </template>
      </van-cell>
    </van-cell-group>

    <van-cell-group  title="服务需求"  class="cell">
      <van-field
        v-model="form.demand"
        rows="3"
        autosize
        type="textarea"
        placeholder="请简单描述您要就诊的科室..."
      />
    </van-cell-group>


    <van-button  type="primary" native-type="submit" size="large" class="sumbit" @click="submit">
      提交订单
    </van-button>



<van-popup v-model:show="showHospital" position="bottom">
  <van-picker
    :columns="columns"
    @confirm="onConfirm"
    @cancel="showHospital = false"
  />
</van-popup>

<van-popup v-model:show="showTime" position="bottom">
  <van-date-picker @confirm="timeConfirm" @cancel="showTime = false" />
</van-popup>

<van-popup v-model:show="showCompanion" position="bottom">
  <van-picker
    :columns="commonData.companionColumns"
    @confirm="companionConfirm"
    @cancel="showCompanion = false"
  />
</van-popup>

<van-dialog :show-confirm-button="false" v-model:show="showDialog" >
  <van-icon name="cross" class="close" @click="closeCode" />
  <div>微信支付</div>
  <van-image :src="commonData.qrcodeUrl" width="150" height="150"></van-image>
  <div>请使用本人微信扫描二维码</div>
</van-dialog>

</div>

</template>

<script setup>

import statusBar from '@/components/statusBar.vue';
import qrcode from 'qrcode';
import { showNotify } from 'vant';
import { computed, getCurrentInstance, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute()
const router = useRouter()
const {proxy} = getCurrentInstance()

const showDialog = ref(false)
const showCompanion = ref(false)
const showHospital = ref(false)
const showTime = ref(false)
const orderData = reactive({
  companion:[],
  hospitals:[],
  service:{
    serviceName:'',
    serviceImg:''
  }
})

const commonData = reactive({
  hospital:{},
  time:'',
  companionColumns:'',
  companionName:'',
  qrcodeUrl:''
})

const columns = reactive([])
const form = reactive({
  hospital_id:'',
  hospital_name:'',
  demand:'',
  companion_id:0,
  receiveAddress:'',
  tel:'',
  starttime:0
})
onMounted( () => {

  proxy.$api.getCompanion().then(({data}) => {
    Object.assign(orderData,data.data)
    console.log(orderData,'data')

    commonData.hospital = orderData.hospitals.find( item => item.id === Number(route.query.id) )
    form.hospital_name = commonData.hospital.name
    form.hospital_id = commonData.hospital.id
    
    orderData.hospitals.forEach(item => {
      let columnData = {text:'',value:0}
      columnData.text=item.name
      columnData.value=item.id
      columns.push(columnData)
    })

  })
  
} )


const goback = () => {
  router.back(-1)
}
//医院选择
const onConfirm = (data) => {
  console.log(data.selectedOptions[0].text,'selectData')
  form.hospital_name = data.selectedOptions[0].text
  form.hospital_id = data.selectedOptions[0].value
  showHospital.value = false
}
//日期选择
const timeConfirm = ({ selectedValues }) => {
  commonData.time = selectedValues.join('-')
  form.starttime = Date.parse(commonData.time)
  console.log(form.starttime,'timeslot')
  showTime.value = false
}
commonData.companionColumns = computed( () =>{
  return orderData.companion.map( (item) =>{
    return {text:item.name,value:item.id}
  } )
} )
//陪诊师选择
const companionConfirm = ({selectedOptions}) => {
    console.log(selectedOptions,'companion')
    form.companion_id = selectedOptions[0].value
    commonData.companionName = selectedOptions[0].text
    showCompanion.value = false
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
//关闭支付弹窗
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
  padding: 10px 0;
  text-align: center;
  line-height: 30px;
  font-size: 15px;
  .header-left {
    float: left;
  }
}

.cell {
  width: 95%;
  margin: 5px auto;
  background-color: #fff;
  ::v-deep(.van-field__control) {
    color: var(--van-cell-value-color);
  }
  ::v-deep(.van-cell__title) {
	display: flex;
	align-items: center;
  }
  .server-name {
	  margin-left: 10px;
  }
}
.service-text {
  background: url(data:image/png;base64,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) no-repeat center center;
  background-size: 20px;
}
.sumbit {
  position: absolute;
  bottom: 0;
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
