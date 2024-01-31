import axios, {ResponseType} from 'axios'
import {showFailMessage} from "../utils/message";
import EventBus from "../utils/EventBus";
import Global from "../Global";
import {getLocalStorage, LocalStorageKey} from "../utils/storage";
import {
    BaseAddResultDataType, BaseDeleteResultDataType, BaseGetListParamType,
    BaseModifyParamType,
    BaseModifyResultDataType, BaseRequestType,
    BaseResultType
} from "../types/requestTypes";
import {capitalize} from "lodash";

const config = axios.create({
    baseURL: Global.baseUrl,
    timeout: 10 * 1000,
    withCredentials: true,
})

axios.defaults.headers.post['Content-Type'] = 'application/json;'
// 请求拦截器
config.interceptors.request.use(
    (config) => {
        if ((config as any).cache === 'none' || (config as any).cache === false) { //判断get请求
            config.params = config.params || {};
            config.params.timeStamp = (new Date()).getTime() //添加时间戳
        }
        if(Global.isIpRequest) {
            config.headers = Object.assign(config.headers||{}, {
                'token': getLocalStorage(LocalStorageKey.authToken) as any
            });
        }
        return config
    },
    error => {
        return Promise.reject(error)
    })
//
// 响应拦截器
config.interceptors.response.use(
    response => {
        return Promise.resolve(response)
    },
    // 服务器状态码不是200的情况
    error => {
        console.error(error)
        // if ([401, 402, 403].includes(error.response.status)) {
        //     showThrottleMessage(error.message)
        // }  else
        if(error.response) {
            if (error.response?.status.toString().startsWith('5')) {
                showFailMessage(error.response?.data?.msg || '服务器错误')
            }
            if ([401, 402].includes(error.response?.status)) {
                EventBus.$emit('changeRouterPath', '/')
            }
            return Promise.resolve(error.response)
        }else {
            return Promise.reject(error.message)
        }
    }
)

/**
 * get方法，对应get请求<T=基本返回数据类型，Result=返回数据类型>
 * @param {String} url [请求的url地址]
 * @param {Object} params [请求时携带的参数]
 * @param {Object} options [扩展选项]
 */
export function get<T,Result=undefined>(url: string, params?: any, options?: { cache?: 'none' | boolean, timeout?: number,responseType?:ResponseType,withCredentials?:boolean }): Promise<Result extends undefined?BaseResultType<T>:Result> {
    return new Promise((resolve, reject) => {
        config.get(url, {
            params: params,
            ...options
        }).then(res => {
            resolve(res?.data)
        }).catch(err => {
            reject(err)
        })
    })
}

/**
 * post方法，对应post请求
 * @param {String} url [请求的url地址]
 * @param {Object} params [请求时携带的参数]
 */
export function post<T>(url: string, params?: any): Promise<BaseResultType<T>> {
    return new Promise((resolve, reject) => {
        config.post(url, params)
            .then(res => {
                resolve(res?.data)
            })
            .catch(err => {
                reject(err)
            })
    })
}

export interface GenerateBaseRequestParamsType<T>{
    name:string
    key?:string
    uniqueKey?:(keyof T & string)
    defaultOrderByClause?:string
}

/** 生成基本请求方法 */
export const generateBaseRequest = <T=Record<string, any>,key extends keyof T=any>({name, key = 'id',uniqueKey,defaultOrderByClause}:GenerateBaseRequestParamsType<T>):BaseRequestType<T,key>=> {
    /** 添加 */
    function add(params: Partial<T>) {
        return post<BaseAddResultDataType<T>>(`/${name}/add${capitalize(name)}`, params)
    }
    /** 修改 */
    function modify(params: BaseModifyParamType<T,key>) {
        return post<BaseModifyResultDataType<T>>(`/${name}/modify${capitalize(name)}`, params)
    }
    /** 删除 */
    function deletes(id: string|number) {
        return get<BaseDeleteResultDataType>(`/${name}/delete${capitalize(name)}/${key}/${id}`)
    }
    /** 根据id获取数据 */
    function getById(id: string|number) {
        return get<T>(`/${name}/get${capitalize(name)}/${key}/${id}`)
    }
    /** 获取数据列表 */
    function getList(options: BaseGetListParamType<T>=({} as any)) {
        if(!options?.orderBy){
           options.orderBy = defaultOrderByClause
        }
        return get<T[]>(`/${name}/get${capitalize(name)}List`, options)
    }

    function getByUniqueKey(ukey: string|number) {
        if(!uniqueKey){
            return Promise.reject(`${name}-uniqueKey未定义`)
        }
        return get<T>(`/${name}/get${capitalize(name)}/${uniqueKey}/${ukey}`)
    }

    return {
        add,
        modify,
        deletes,
        getById,
        getList,
        getByUniqueKey
    }
}

