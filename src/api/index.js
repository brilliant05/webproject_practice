import request from '@/utils/request'

export default {
    login(data){
       return request.post('/login',data)
    },
    indexIndex(){
        return request.get('/Index/index')
    },
    //陪诊师列表
    getCompanion(){
        return request.get('/h5/companion')
    },
    orderList(params){
        return request.get('/order/list',{params})
    },
    orderDetail(params){
        return request.get('/order/detail',{params})
    },
    createOrder(data){
        return request.post('/createOrder',data)
    }
}